const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const projectRoutes = require('./routes/project.routes');
const taskRoutes = require('./routes/task.routes');
const ticketRoutes = require('./routes/ticket.routes');

const app = express();
console.log(
  'CLIENT_URL:',
  process.env.CLIENT_URL
);
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/usuarios', userRoutes);
app.use('/api/proyectos', projectRoutes);
app.use('/api/tareas', taskRoutes);
app.use('/api/tickets', ticketRoutes);

app.get('/api/salud', (req, res) => res.json({ ok: true }));

app.use((req, res) => res.status(404).json({ mensaje: 'Ruta no encontrada' }));

module.exports = app;
