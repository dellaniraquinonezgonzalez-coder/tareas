const router = require('express').Router();
const auth = require('../middleware/auth');
const Ticket = require('../models/Ticket');

router.use(auth);

// GET /api/tickets?estado=
router.get('/', async (req, res) => {
  const filtro = {};
  if (req.query.estado) filtro.estado = req.query.estado;

  const tickets = await Ticket.find(filtro)
    .populate('solicitadoPor', 'nombre email')
    .populate('atendidoPor', 'nombre email')
    .populate('proyecto', 'nombre')
    .sort({ createdAt: -1 });
  res.json(tickets);
});

// POST /api/tickets
// Por ahora solo usuarios con rol (admin/desarrollador/soporte) pueden crear tickets.
router.post('/', async (req, res) => {
  const { titulo, descripcion, proyecto, prioridad } = req.body;
  if (!titulo) return res.status(400).json({ mensaje: 'El título es obligatorio' });

  const ticket = await Ticket.create({
    titulo,
    descripcion,
    proyecto,
    prioridad,
    solicitadoPor: req.user.id
  });
  res.status(201).json(ticket);
});

// PATCH /api/tickets/:id/asignar  (soporte se autoasigna o admin asigna)
router.patch('/:id/asignar', async (req, res) => {
  const { atendidoPor } = req.body;

  const ticket = await Ticket.findByIdAndUpdate(
    req.params.id,
    {
      atendidoPor: atendidoPor || req.user.id,
      estado: 'en_proceso'
    },
    { returnDocument: 'after' }
  );

  if (!ticket) {
    return res.status(404).json({ mensaje: 'Ticket no encontrado' });
  }

  res.json(ticket);
});

// PATCH /api/tickets/:id/estado  { estado }
router.patch('/:id/estado', async (req, res) => {
  const { estado } = req.body;

  const cambios = { estado };

  if (estado === 'cerrado') {
    cambios.fechaCierre = new Date();
  }

  const ticket = await Ticket.findByIdAndUpdate(
    req.params.id,
    cambios,
    { returnDocument: 'after' }
  );

  if (!ticket) {
    return res.status(404).json({ mensaje: 'Ticket no encontrado' });
  }

  res.json(ticket);
});

module.exports = router;
