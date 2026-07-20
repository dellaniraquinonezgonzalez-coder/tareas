const cron = require('node-cron');
const Task = require('../models/Task');
const { enviarCorreo, plantillaRecordatorioTarea } = require('../services/email.service');

// Corre todos los días (por defecto 8:00am, configurable con REMINDER_CRON).
// Busca tareas cuya fechaLimite sea "mañana" y aún no estén terminadas,
// para avisarle a la persona asignada que se le acaba el tiempo.
function iniciarRecordatorioTareas() {
  const expresion = process.env.REMINDER_CRON || '0 8 * * *';

  cron.schedule(expresion, async () => {
    try {
      const inicioManana = new Date();
      inicioManana.setDate(inicioManana.getDate() + 1);
      inicioManana.setHours(0, 0, 0, 0);

      const finManana = new Date(inicioManana);
      finManana.setHours(23, 59, 59, 999);

      const tareas = await Task.find({
        estado: { $ne: 'terminada' },
        recordatorioEnviado: false,
        fechaLimite: { $gte: inicioManana, $lte: finManana }
      }).populate('asignadoA', 'nombre email');

      for (const tarea of tareas) {
        const { destinatarios, asunto, cuerpoHtml } = plantillaRecordatorioTarea(tarea, tarea.asignadoA);
        await enviarCorreo({ destinatarios, asunto, cuerpoHtml });
        tarea.recordatorioEnviado = true;
        await tarea.save();
      }

      if (tareas.length) {
        console.log(`📧 Recordatorios enviados: ${tareas.length} tarea(s)`);
      }
    } catch (error) {
      console.error('❌ Error en el job de recordatorios:', error.message);
    }
  });
}

module.exports = iniciarRecordatorioTareas;
