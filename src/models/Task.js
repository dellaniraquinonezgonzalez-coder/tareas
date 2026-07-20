const mongoose = require('mongoose');

const ESTADOS = ['asignada', 'en_curso', 'terminada'];
const PRIORIDADES = ['baja', 'media', 'alta'];

const taskSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true },
    proyecto: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    estado: { type: String, enum: ESTADOS, default: 'asignada' },
    prioridad: { type: String, enum: PRIORIDADES, default: 'media' },
    asignadoA: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    asignadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fechaLimite: { type: Date, required: true },
    fechaCompletado: { type: Date },
    // evita reenviar el correo de recordatorio más de una vez por tarea
    recordatorioEnviado: { type: Boolean, default: false }
  },
  { timestamps: true }
);

taskSchema.index({ estado: 1 });
taskSchema.index({ asignadoA: 1 });
taskSchema.index({ proyecto: 1 });

module.exports = mongoose.model('Task', taskSchema);
module.exports.ESTADOS = ESTADOS;
module.exports.PRIORIDADES = PRIORIDADES;
