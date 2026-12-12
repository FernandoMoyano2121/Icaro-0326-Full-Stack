import express, { json } from "express";
import { body, validationResult } from "express-validator";

const app = express();
const PORT = 3000;

app.use(json());

const reglasRegistro = [
  body("nombre")
    .notEmpty()
    .withMessage("El nombre es requerido")
    .isLength({ min: 3, max: 20 })
    .withMessage("El nomre debe tener entre 3 y 20 caracteres"),

  body("email")
    .notEmpty()
    .withMessage("El email es requerido")
    .isEmail()
    .withMessage("El email no tiene un formato valido"),

  body("password")
    .notEmpty()
    .withMessage("La contraseña es requerida.")
    .isLength({ min: 8 })
    .withMessage("La contraseña debe tener al menos 8 caracteres."),

  body("edad")
    .optional()
    .isInt({ min: 18, max: 100 })
    .withMessage("La edad debe ser un número entero entre 18 y 100."),

  body("username")
    .notEmpty()
    .withMessage("El username es requerido")
    .custom((valor) => {
      if (!/^[a-zA-Z0-9_]+$/.test(valor)) {
        throw new error(
          "El username solo puede contener letras, numeros y guión bajo",
        );
      }
      return true;
    }),
];

app.post("/registro", reglasRegistro, (req, res) => {
  const errores = validationResult(req);

  if (!errores.isEmpty()) {
    return res.status(400).json({
      mensaje: "los datos enviados no son validos",
      errores: errores.array(),
    });
  }

  const { nombre, email, username } = req.body;
  res.status(201).json({
    mensaje: "Datos validos, usuario creado!",
    usuario: { nombre, email, username },
  });
});

app.listen(PORT, () => {
  console.log(`\nServidor corriendo en http://localhost:${PORT}`);
});
