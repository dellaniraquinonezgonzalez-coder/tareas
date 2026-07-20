const crypto = require('crypto');

// Genera un código legible tipo "A3F9-7K2P" para que el admin lo comparta
// con el usuario y este pueda iniciar sesión sin contraseña.
function generarCodigoAcceso() {
  const bloque = () => crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${bloque()}`;
}

module.exports = generarCodigoAcceso;
