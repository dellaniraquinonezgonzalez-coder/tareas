const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL, credentials: true }
  });

  // Autenticación del socket con el mismo JWT del login
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = payload;
      next();
    } catch (err) {
      next(new Error('Socket no autenticado'));
    }
  });

  io.on('connection', (socket) => {
    // Cada usuario se une a su propia "room" para recibir notificaciones dirigidas
    socket.join(`user:${socket.user.id}`);
    

    socket.on('disconnect', () => {
      // no-op, socket.io limpia la room automáticamente
    });
  });

  return io;
}

// Envía una notificación push a un usuario específico
function notificarUsuario(userId, evento, payload) {
  if (!io) return;

  const room = io.sockets.adapter.rooms.get(`user:${userId}`);

  console.log('Enviando evento:', evento);
  console.log('Room destino:', `user:${userId}`);
  console.log('Sockets en room:', room);

  io.to(`user:${userId}`).emit(evento, payload);
}

module.exports = { initSocket, notificarUsuario };
