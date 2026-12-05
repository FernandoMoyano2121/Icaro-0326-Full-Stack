import transporter from "../transporter.js";

async function verificarConexion() {
  console.log("Verificando conexion a servidor SMTP");
  try {
    await transporter.verify();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

const mailOptions = {
  from: process.env.MAIL_FROM,
  to: "alumno@ejemplo.com",
  subject: "¡Bienvenido a Tienda Icaro!",
  text: `
        Hola!

        Gracias por registrarte en Tienda Icaro.
        Tu cuenta fue creada exitosamente.

        Si no creaste esta cuenta, ignorá este mensaje.

        Saludos,
        El equipo de Tienda Icaro
  `,
};

async function enviarCorreo() {
  await transporter.sendMail(mailOptions);
}

async function main() {
  try {
    await verificarConexion();
    await enviarCorreo();
  } catch (error) {
    console.log(error);
  }
}

main();
