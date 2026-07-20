const router = require('express').Router();
const auth = require('../middleware/auth');
const Task = require('../models/Task');
const { notificarPushUsuario } = require('../services/user-notification.service');
const { notificarUsuario } = require('../services/socket.service');

router.use(auth);

// GET /api/tareas?estado=&asignadoA=&proyecto=  (dashboard principal)
router.get('/', async (req, res) => {
  const { estado, asignadoA, proyecto } = req.query;
  const filtro = {};
  if (estado) filtro.estado = estado;
  if (asignadoA) filtro.asignadoA = asignadoA;
  if (proyecto) filtro.proyecto = proyecto;

  const tareas = await Task.find(filtro)
    .populate('asignadoA', 'nombre email')
    .populate('asignadoPor', 'nombre email')
    .populate('proyecto', 'nombre orientacion')
    .sort({ fechaLimite: 1 });

  res.json(tareas);
});

// GET /api/tareas/metricas  (métricas globales para el dashboard)
router.get('/metricas', async (req, res) => {
  const [porEstado, total, vencidas] = await Promise.all([
    Task.aggregate([{ $group: { _id: '$estado', total: { $sum: 1 } } }]),
    Task.countDocuments(),
    Task.countDocuments({ estado: { $ne: 'terminada' }, fechaLimite: { $lt: new Date() } })
  ]);
  res.json({ total, vencidas, porEstado });
});

// POST /api/tareas
router.post('/', async (req, res) => {
  const { titulo, descripcion, proyecto, asignadoA, prioridad, fechaLimite } = req.body;
  if (!titulo || !proyecto || !asignadoA || !fechaLimite) {
    return res.status(400).json({ mensaje: 'titulo, proyecto, asignadoA y fechaLimite son obligatorios' });
  }

  const tarea = await Task.create({
    titulo,
    descripcion,
    proyecto,
    asignadoA,
    asignadoPor: req.user.id,
    prioridad,
    fechaLimite
  });

  notificarUsuario(asignadoA, 'tarea:asignada', { tareaId: tarea._id, titulo: tarea.titulo });
  res.status(201).json(tarea);
});

// PATCH /api/tareas/:id  (editar datos generales de la tarea)
router.patch('/:id', async (req, res) => {
  const { titulo, descripcion, asignadoA, prioridad, fechaLimite } = req.body;

  const tarea = await Task.findByIdAndUpdate(
    req.params.id,
    {
      titulo,
      descripcion,
      asignadoA,
      prioridad,
      fechaLimite,
      recordatorioEnviado: false
    },
    {
      returnDocument: 'after'
    }
  );

  console.log(tarea);

  if (!tarea) {
    return res.status(404).json({ mensaje: 'Tarea no encontrada' });
  }

  res.json(tarea);
});

// PATCH /api/tareas/:id/estado  { estado }
router.patch('/:id/estado', async (req, res) => {
  const { estado } = req.body;

  const cambios = { estado };

  if (estado === 'terminada') {
    cambios.fechaCompletado = new Date();
  }

  const tarea = await Task.findByIdAndUpdate(
    req.params.id,
    cambios,
    { returnDocument: 'after' }
  ).populate('asignadoPor asignadoA', 'nombre email');

  if (!tarea) {
    return res.status(404).json({ mensaje: 'Tarea no encontrada' });
  }

  if (estado === 'terminada') {
    notificarUsuario(tarea.asignadoPor._id, 'tarea:terminada', {
      tareaId: tarea._id,
      titulo: tarea.titulo,
      completadaPor: tarea.asignadoA.nombre
    });
    await notificarPushUsuario(
  tarea.asignadoPor._id.toString(),
  {
    title:'Tarea completada ✅',
    message:`${tarea.asignadoA.nombre} terminó la tarea ${tarea.titulo}`,
    url:'/tareas'
  }
);

  }

  res.json(tarea);
});



module.exports = router;
