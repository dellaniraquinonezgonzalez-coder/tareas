require('dotenv').config();

const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initSocket } = require('./services/socket.service');
const iniciarRecordatorioTareas = require('./jobs/deadlineReminder.job');


const PORT = process.env.PORT || 3000;


async function start() {

  try {

    await connectDB();


    const server = http.createServer(app);


    initSocket(server);


    iniciarRecordatorioTareas();


    server.listen(PORT, () => {

      console.log(
        `🚀 Servidor escuchando en puerto ${PORT}`
      );

    });


  } catch(error) {

    console.error(
      '❌ Error iniciando servidor:',
      error
    );


    process.exit(1);

  }

}


start();