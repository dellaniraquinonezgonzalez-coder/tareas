const router = require('express').Router();
const auth = require('../middleware/auth');
const allow = require('../middleware/roles');
const User = require('../models/User');
const generarCodigoAcceso = require('../utils/generateCode');

// GET /api/usuarios/basico  (cualquier usuario autenticado; solo para poblar
// selects de "asignar a" en tareas/tickets — no expone el código de acceso)
router.get('/basico', auth, async (req, res) => {
  const usuarios = await User.find({ activo: true }, 'nombre email rol');
    
  res.json(usuarios);
});

router.use(auth, allow('admin'));

// GET /api/usuarios
router.get('/', async (req, res) => {
  const usuarios = await User.find().sort({ createdAt: -1 });

  res.json(usuarios);
});

// POST /api/usuarios  { nombre, email, rol }
// Genera automáticamente el código único de acceso y lo devuelve
// para que el admin se lo comparta al usuario.
router.post('/', async (req, res) => {
  const { nombre, email, rol } = req.body;

  if (!nombre || !email || !rol) {
    return res.status(400).json({ mensaje: 'nombre, email y rol son obligatorios' });
  }

  let codigoAcceso;
  let existe = true;
  while (existe) {
    codigoAcceso = generarCodigoAcceso();
    existe = await User.exists({ codigoAcceso });
  }

  try {
    const user = await User.create({ nombre, email, rol, codigoAcceso });
    res.status(201).json({ ...user.toSafeJSON(), codigoAcceso });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' });
    }
    res.status(500).json({ mensaje: 'Error creando usuario' });
  }
});

// PATCH /api/usuarios/:id/estado  { activo }
router.patch('/:id/estado', async (req, res) => {
  const { activo } = req.body;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { activo },
    { returnDocument: 'after' }
  );

  if (!user) {
    return res.status(404).json({ mensaje: 'Usuario no encontrado' });
  }

  res.json(user.toSafeJSON());
});

// PATCH /api/usuarios/:id/regenerar-codigo
router.patch('/:id/regenerar-codigo', async (req, res) => {
  let codigoAcceso;
  let existe = true;

  while (existe) {
    codigoAcceso = generarCodigoAcceso();
    existe = await User.exists({ codigoAcceso });
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { codigoAcceso },
    { returnDocument: 'after' }
  );

  if (!user) {
    return res.status(404).json({ mensaje: 'Usuario no encontrado' });
  }

  res.json({
    ...user.toSafeJSON(),
    codigoAcceso
  });
});

router.patch('/me/push-subscription', auth, async (req, res) => {

  try {

    const { subscription } = req.body;


    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        pushSubscription: subscription
      },
      {
        returnDocument: 'after'
      }
    );


    if (!user) {
      return res.status(404).json({
        mensaje: 'Usuario no encontrado'
      });
    }


    res.json({
      mensaje: 'Suscripción push registrada'
    });


  } catch(error) {

    res.status(500).json({
      mensaje:'Error guardando suscripción',
      error:error.message
    });

  }

});

module.exports = router;
