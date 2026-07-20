const mongoose = require('mongoose');

// "orientacion" define a qué rol pertenece el proyecto, para poder mostrar
// el módulo de proyectos de forma distinta según el rol del usuario.
const ORIENTACIONES = ['desarrollo', 'soporte', 'general'];

const projectSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true },
    orientacion: { type: String, enum: ORIENTACIONES, default: 'general' },
    estado: { type: String, enum: ['activo', 'inactivo'], default: 'activo' },
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
module.exports.ORIENTACIONES = ORIENTACIONES;
