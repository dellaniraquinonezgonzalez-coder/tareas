const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST /api/auth/login  { codigoAcceso }
router.post('/login', async (req, res) => {
  const { codigoAcceso } = req.body;

  if (!codigoAcceso) {
    return res.status(400).json({ mensaje: 'Debes ingresar tu código de acceso' });
  }

  const user = await User.findOne({ codigoAcceso: codigoAcceso.trim().toUpperCase() });

  if (!user || !user.activo) {
    return res.status(401).json({ mensaje: 'Código inválido o usuario inactivo' });
  }

  const token = jwt.sign(
    { id: user._id, nombre: user.nombre, rol: user.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  res.json({ token, usuario: user.toSafeJSON() });
});

// GET /api/auth/me  (requiere token; útil para rehidratar sesión en el front)
const auth = require('../middleware/auth');
router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
  res.json(user.toSafeJSON());
});

module.exports = router;
