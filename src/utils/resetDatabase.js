// Borra POR COMPLETO la base de datos configurada en MONGO_URI y la deja
// lista para empezar de cero. Úsalo cuando quieras descartar datos de
// pruebas anteriores.
// Ejecutar con: npm run reset:db
require('dotenv').config();
const mongoose = require('mongoose');

async function resetDB() {
  await mongoose.connect(process.env.MONGO_URI);
  const nombreDB = mongoose.connection.name;

  await mongoose.connection.dropDatabase();
  console.log(`🗑️  Base de datos "${nombreDB}" eliminada por completo.`);
  console.log('   Ahora corre: npm run seed:admin');

  await mongoose.disconnect();
  process.exit(0);
}

resetDB().catch((err) => {
  console.error('❌ Error al eliminar la base de datos:', err.message);
  process.exit(1);
});
