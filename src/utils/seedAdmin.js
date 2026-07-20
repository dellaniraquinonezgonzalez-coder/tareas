// Script único para crear el primer usuario administrador,
// ya que el login es por código y no hay contraseña de por medio.
// Ejecutar con: npm run seed:admin
require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const generarCodigoAcceso = require('./generateCode');

async function seed() {
  await connectDB();

  const existente = await User.findOne({ rol: 'admin' });
  if (existente) {
    if (existente.codigoAcceso) {
      console.log('Ya existe un admin. Código actual:', existente.codigoAcceso);
      process.exit(0);
    }

    // Admin encontrado pero sin código (quedó de una prueba anterior) → se repara
    let codigoAcceso;
    let existeCodigo = true;
    while (existeCodigo) {
      codigoAcceso = generarCodigoAcceso();
      existeCodigo = await User.exists({ codigoAcceso });
    }
    existente.codigoAcceso = codigoAcceso;
    await existente.save();

    console.log('⚠️  El admin no tenía código. Se generó uno nuevo:');
    console.log('   ', existente.codigoAcceso);
    process.exit(0);
  }

  const codigoAcceso = generarCodigoAcceso();
  const admin = await User.create({
    nombre: 'Administrador',
    email: 'admin@tuempresa.com',
    rol: 'admin',
    codigoAcceso
  });

  console.log('✅ Admin creado. Guarda este código de acceso:');
  console.log('   ', admin.codigoAcceso);
  process.exit(0);
}

seed();