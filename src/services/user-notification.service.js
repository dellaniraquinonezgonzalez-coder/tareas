const User = require('../models/User');
const { enviarPush } = require('../services/push.service');



async function notificarPushUsuario(userId, payload) {

  try {

    const user = await User.findById(userId);


    if (!user) {
      console.log('Usuario no encontrado:', userId);
      return;
    }


    if (!user.pushSubscription) {
      console.log(
        'Usuario sin suscripción push:',
        user.email
      );
      return;
    }


    await enviarPush(
      user.pushSubscription,
      payload
    );


    console.log(
      'Push enviado a:',
      user.email
    );


  } catch(error) {

    console.error(
      'Error enviando push al usuario:',
      error.message
    );

  }

}


module.exports = {
  notificarPushUsuario
};