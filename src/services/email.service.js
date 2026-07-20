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
      emailEnvio: process.env.EMAIL_REMITENTE,
      asunto: asunto,
      body: cuerpoHtml,
      destinatarios: [
        {
          email: destinatarios.to,
          emailCC: destinatarios.cc,
          emailBCC: destinatarios.bcc
        }
      ],
      archivos: archivos.length > 0 ? archivos : []
    };
    console.log(body);
    
  try {
    await axios.post(process.env.EMAIL_API_URL, body);
  } catch (error) {
    console.error('❌ Error enviando correo:', error.response?.data || error.message);
  }
}

function plantillaRecordatorioTarea(usuario,tareas) {
 
  const filas = tareas.map(tarea => {

    const fecha = new Date(
      tarea.fechaLimite
    ).toLocaleDateString('es-ES');

    const dias = Math.ceil(
      (new Date(tarea.fechaLimite) - new Date()) /
      (1000 * 60 * 60 * 24)
    );

    return `
      <tr>
        <td style="padding:10px;border:1px solid #ddd;">${tarea.proyecto?.nombre || '-'}</td>
        <td style="padding:10px;border:1px solid #ddd;">${tarea.titulo}</td>
        <td style="padding:10px;border:1px solid #ddd;">${tarea.prioridad}</td>
        <td style="padding:10px;border:1px solid #ddd;">${fecha}</td>
        <td style="padding:10px;border:1px solid #ddd;">${dias}</td>
      </tr>
    `;

  }).join('');

  return {

    destinatarios: {

    to: usuario.email,

    cc: '',

    bcc: ''

  },

    asunto: `Recordatorio de tareas pendientes (${tareas.length})`,

    cuerpoHtml: `
      <div style="font-family:Arial,sans-serif;background:#f5f7fb;padding:30px">

        <div style="max-width:800px;margin:auto;background:#fff;border-radius:10px;padding:30px">

          <h2 style="color:#01268F;margin-top:0">
            Recordatorio de tareas
          </h2>

          <p>
            Hola <strong>${usuario.nombre}</strong>,
          </p>

          <p>
            Estas son las tareas pendientes que vencen en los próximos
            <strong>3 días</strong>.
          </p>

          <table style="width:100%;border-collapse:collapse">

            <thead>

              <tr style="background:#01268F;color:#fff">

                <th style="padding:12px">Proyecto</th>

                <th>Tarea</th>

                <th>Prioridad</th>

                <th>Fecha límite</th>

                <th>Días restantes</th>

              </tr>

            </thead>

            <tbody>

              ${filas}

            </tbody>

          </table>

          <p style="margin-top:25px">
            Este es un recordatorio automático del sistema de gestión de tareas.
          </p>

        </div>

      </div>
    `
  };
}

module.exports = { enviarCorreo, plantillaRecordatorioTarea };
