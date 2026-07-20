const router = require('express').Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const allow = require('../middleware/roles');
const Project = require('../models/Project');
const Task = require('../models/Task');

router.use(auth);

// Mapea el rol del usuario logueado a la orientación de proyecto que debe ver.
// admin ve todo; desarrollador ve "desarrollo" + "general"; soporte ve "soporte" + "general".
function orientacionesPorRol(rol) {
  if (rol === 'admin') return null; // sin filtro
  if (rol === 'desarrollador') return ['desarrollo', 'general'];
  if (rol === 'soporte') return ['soporte', 'general'];
  return [];
}

// GET /api/proyectos  (orientado al rol de quien consulta)
router.get('/', async (req, res) => {
  const orientaciones = orientacionesPorRol(req.user.rol);
  const filtro = { estado: req.query.estado || 'activo' };
  if (orientaciones) filtro.orientacion = { $in: orientaciones };

  const proyectos = await Project.find(filtro).sort({ createdAt: -1 });
  res.json(proyectos);
});

// POST /api/proyectos  (solo admin crea proyectos)
router.post('/', allow('admin'), async (req, res) => {
  const { nombre, descripcion, orientacion } = req.body;
  if (!nombre) return res.status(400).json({ mensaje: 'El nombre es obligatorio' });

  const proyecto = await Project.create({
    nombre,
    descripcion,
    orientacion: orientacion || 'general',
    creadoPor: req.user.id
  });
  res.status(201).json(proyecto);
});

// PATCH /api/proyectos/:id  (editar, solo admin)
router.patch('/:id', allow('admin'), async (req, res) => {
  const { nombre, descripcion, orientacion } = req.body;

  const proyecto = await Project.findByIdAndUpdate(
    req.params.id,
    { nombre, descripcion, orientacion },
    { returnDocument: 'after' }
  );

  if (!proyecto) {
    return res.status(404).json({ mensaje: 'Proyecto no encontrado' });
  }

  res.json(proyecto);
});
// PATCH /api/proyectos/:id/estado  (activar / desactivar, solo admin)
router.patch('/:id/estado', allow('admin'), async (req, res) => {
  const { estado } = req.body;

  const proyecto = await Project.findByIdAndUpdate(
    req.params.id,
    { estado },
    { returnDocument: 'after' }
  );

  if (!proyecto) {
    return res.status(404).json({ mensaje: 'Proyecto no encontrado' });
  }

  res.json(proyecto);
});

// GET /api/proyectos/:id  (detalle)
router.get('/:id', async (req, res) => {
  const proyecto = await Project.findById(req.params.id);
  if (!proyecto) return res.status(404).json({ mensaje: 'Proyecto no encontrado' });
  res.json(proyecto);
});

// GET /api/proyectos/:id/tareas?estado=&asignadoA=  (lista de tareas del proyecto con filtros)
router.get('/:id/tareas', async (req, res) => {
  const { estado, asignadoA } = req.query;
  const filtro = { proyecto: req.params.id };
  if (estado) filtro.estado = estado;
  if (asignadoA) filtro.asignadoA = asignadoA;

  const tareas = await Task.find(filtro)
    .populate('asignadoA', 'nombre email')
    .populate('asignadoPor', 'nombre email')
    .sort({ fechaLimite: 1 });
  res.json(tareas);
});

// GET /api/proyectos/:id/metricas  (métricas de todas las tareas del proyecto)
router.get('/:id/metricas', async (req, res) => {
  const proyectoId = req.params.id;

  const [porEstado, porAsignado, total, vencidas] = await Promise.all([
    Task.aggregate([
      { $match: { proyecto: proyecto_id(proyectoId) } },
      { $group: { _id: '$estado', total: { $sum: 1 } } }
    ]),
    Task.aggregate([
      { $match: { proyecto: proyecto_id(proyectoId) } },
      { $group: { _id: '$asignadoA', total: { $sum: 1 } } }
    ]),
    Task.countDocuments({ proyecto: proyectoId }),
    Task.countDocuments({
      proyecto: proyectoId,
      estado: { $ne: 'terminada' },
      fechaLimite: { $lt: new Date() }
    })
  ]);

  res.json({ total, vencidas, porEstado, porAsignado });
});

function proyecto_id(id) {
  return new mongoose.Types.ObjectId(id);
}

module.exports = router;
