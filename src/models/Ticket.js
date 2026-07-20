const mongoose = require('mongoose');

const ESTADOS = ['abierto', 'en_proceso', 'cerrado'];

const ticketSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true },
    proyecto: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    // por ahora solo usuarios con rol (admin/desarrollador/soporte) pueden crear tickets.
    // más adelante el usuario final podrá solicitarlos, por eso este campo ya
    // referencia User y no un modelo de "cliente" aparte.
    solicitadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    atendidoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    estado: { type: String, enum: ESTADOS, default: 'abierto' },
    prioridad: { type: String, enum: ['baja', 'media', 'alta'], default: 'media' },
    fechaCierre: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ticket', ticketSchema);
module.exports.ESTADOS = ESTADOS;
