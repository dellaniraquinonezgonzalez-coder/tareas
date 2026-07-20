const cron = require('node-cron');
const Task = require('../models/Task');

const {
  enviarCorreo,
  plantillaRecordatorioTarea
} = require('../services/email.service');

function iniciarRecordatorioTareas() {

  const expresion =
    process.env.REMINDER_CRON || '0 8 * * *';

  cron.schedule(expresion, async () => {

    try {

      console.log('⏰ Ejecutando recordatorio diario de tareas...');

      // Hoy 00:00
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);

      // Dentro de 3 días 23:59
      const limite = new Date();
      limite.setDate(limite.getDate() + 3);
      limite.setHours(23, 59, 59, 999);

      const tareas = await Task.find({
        estado: {
          $ne: 'terminada'
        },
        fechaLimite: {
          $gte: hoy,
          $lte: limite
        }
      })
        .populate('asignadoA', 'nombre email')
        .populate('proyecto', 'nombre')
        .sort({
          fechaLimite: 1
        });

      if (!tareas.length) {

        console.log(
          '✅ No existen tareas próximas a vencer.'
        );

        return;
      }

      // Agrupar tareas por usuario
      const usuarios = {};

      for (const tarea of tareas) {

        if (!tarea.asignadoA) continue;

        const id =
          tarea.asignadoA._id.toString();

        if (!usuarios[id]) {

          usuarios[id] = {

            usuario: tarea.asignadoA,

            tareas: []

          };

        }

        usuarios[id].tareas.push(tarea);

      }

      // Enviar un correo por usuario
      for (const item of Object.values(usuarios)) {

        const { usuario, tareas } = item;

        const {
          destinatarios,
          asunto,
          cuerpoHtml
        } = plantillaRecordatorioTarea(
          usuario,
          tareas
        );

        await enviarCorreo({
          destinatarios,
          asunto,
          cuerpoHtml
        });

        console.log(
          `📧 Recordatorio enviado a ${usuario.email} (${tareas.length} tarea(s))`
        );

      }

      console.log(
        '✅ Finalizó el envío de recordatorios.'
      );

    } catch (error) {

      console.error(
        '❌ Error en el recordatorio diario:',
        error
      );

    }

  });

}

module.exports = iniciarRecordatorioTareas;