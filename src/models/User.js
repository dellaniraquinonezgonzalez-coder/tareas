const mongoose = require('mongoose');

const ROLES = ['admin', 'desarrollador', 'soporte'];

const userSchema = new mongoose.Schema(
  {
    nombre: { 
      type: String, 
      required: true, 
      trim: true 
    },

    email: { 
      type: String, 
      required: true, 
      trim: true, 
      lowercase: true, 
      unique: true 
    },

    rol: { 
      type: String, 
      enum: ROLES, 
      required: true 
    },

    codigoAcceso: { 
      type: String, 
      required: true, 
      unique: true, 
      index: true 
    },

    activo: { 
      type: Boolean, 
      default: true 
    },

    // Suscripción para notificaciones push PWA
    pushSubscription: {
      endpoint: {
        type: String
      },
      keys: {
        p256dh: {
          type: String
        },
        auth: {
          type: String
        }
      }
    }

  },
  { timestamps: true }
);


userSchema.methods.toSafeJSON = function () {

  const { 
    _id, 
    nombre, 
    email, 
    rol, 
    activo, 
    createdAt 
  } = this;

  return { 
    id: _id, 
    nombre, 
    email, 
    rol, 
    activo, 
    createdAt 
  };

};


module.exports = mongoose.model('User', userSchema);
module.exports.ROLES = ROLES;