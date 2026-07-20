const webpush = require('web-push');


webpush.setVapidDetails(
  'mailto:yilson.mitte@aguasplendor.com.ec',
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);


async function enviarPush(subscription, data) {

  try {

    await webpush.sendNotification(
      subscription,
      JSON.stringify(data)
    );

  } catch (error) {

    console.error(
      'Error enviando push:',
      error.message
    );

  }

}


module.exports = {
  enviarPush
};