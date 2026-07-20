const axios = require('axios');

/**
 * Envuelve tu endpoint de correo ya existente (POST con body).
 * AJUSTA los nombres de los campos del body según el contrato real
 * de tu endpoint (aquí se dejan nombres genéricos y comentados los que
 * usaste antes en el proyecto de intranet: emailEnvio, asunto, body,
 * destinatarios, archivos).
 */
async function enviarCorreo({ destinatarios, asunto, cuerpoHtml, archivos = [] }) {
  if (!process.env.EMAIL_API_URL) {
    console.warn('⚠️  EMAIL_API_URL no configurado, se omite el envío de correo');
    return;
  }

   const body = {
      emailEnvio: process.env.EMAIL_FROM,
      asunto: subject,
      body: html,
      destinatarios: [
        {
          email: to,
          emailCC: cc,
          emailBCC: bcc
        }
      ],
      archivos: archivos.length > 0 ? archivos : []
    };

  try {
    await axios.post(process.env.EMAIL_API_URL, body);
  } catch (error) {
    console.error('❌ Error enviando correo:', error.response?.data || error.message);
  }
}

function plantillaRecordatorioTarea(task, usuario) {
  const fecha = new Date(task.fechaLimite).toLocaleDateString('es-ES');
  return {
    destinatarios: [usuario.email],
    asunto: `Recordatorio: la tarea "${task.titulo}" vence mañana`,
    cuerpoHtml: `
      <p>Hola ${usuario.nombre},</p>
      <p>Te recordamos que la tarea <strong>${task.titulo}</strong> tiene como fecha
      límite de resolución el <strong>${fecha}</strong> (mañana).</p>
      <p>Estado actual: <strong>${task.estado}</strong></p>
      <p>Por favor revisa el sistema para actualizar su avance a tiempo.</p>
    `
  };
}

module.exports = { enviarCorreo, plantillaRecordatorioTarea };
