// Uso: allow('admin'), allow('admin', 'desarrollador'), etc.
function allow(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user || !rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({ mensaje: 'No tienes permisos para esta acción' });
    }
    next();
  };
}

module.exports = allow;
