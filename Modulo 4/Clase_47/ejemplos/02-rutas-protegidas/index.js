import "dotenv/config";
import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { body } from "express-validator";

const app = express();
const SECRET = process.env.JWT_SECRET || "mi_clave_secreta";
const PORT = process.env.PORT || 3000;
app.use(express.json());

let nextId = 1;
const usuarios = [];

const reglasRegistro = [
  body("nombre").trim().notEmpty().withMessage("El nombre es requerido"),

  body("email")
    // 🗣️ trim() quita espacios al inicio/final
    .trim()
    // 🗣️ normalizeEmail() estandariza el email: "Juan@Gmail.COM" → "juan@gmail.com"
    .normalizeEmail()
    .notEmpty()
    .withMessage("El email es requerido.")
    .isEmail()
    .withMessage("El email no tiene formato válido."),

  body("password")
    .notEmpty()
    .withMessage("La contraseña es requerida.")
    .isLength({ min: 8 })
    .withMessage("La contraseña debe tener al menos 8 caracteres."),
];

app.post("/register", reglasRegistro, async (req, res, next) => {
  const { nombre, email, password } = req.body;

  const existe = usuarios.find((u) => u.email === email);

  if (existe) {
    return res.status(409).json("error: El email ya está registrado");
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    const nuevoUsuario = {
      id: nextId++,
      nombre: nombre,
      email: email,
      password: passwordHash,
    };

    usuarios.push(nuevoUsuario);

    res.status(201).json({
      mensaje: "Usuario creado exitosamente",
      usuario: { email, nombre },
    });
  } catch (error) {
    next(error);
  }
});

app.post("/login", async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email y contraseña son requeridos" });
  }

  const usuario = usuarios.find((u) => u.email === email);
  if (!usuario) {
    return res.status(401).json({ error: "Credenciales incorrectas" });
  }

  try {
    const passwordValida = await bcrypt.compare(password, usuario.password);
    if (!passwordValida) {
      return res.status(401).json({ error: "Credenciales incorrectas" });
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
      },
      SECRET,
      { expiresIn: "2h" },
    );

    res.json({
      mensaje: "Login exitoso",
      token,
    });
  } catch (error) {
    next(error);
  }
});

const verificarToken = (req, res, next) => {
  // 1. Leer el header Authorization
  const authHeader = req.headers["authorization"];

  // 2. Si no hay header, respondemos 401 (no autenticado)
  if (!authHeader) {
    return res.status(401).json({ mensaje: "Token no proporcionado" });
  }

  // 3. El header viene así: "Bearer eyJhbGci..."
  //    Separamos por espacio y tomamos la segunda parte (índice 1)
  const token = authHeader.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ mensaje: "Formato de token inválido. Usar: Bearer <token>" });
  }

  try {
    // 4. Verificamos el token con jwt.verify()
    //    - Si es válido: decoded contiene el payload original
    //    - Si es inválido o expiró: lanza un error
    const decoded = jwt.verify(token, SECRET);

    // 5. Guardamos los datos decodificados en req para usarlos en la ruta
    req.usuarioLogueado = decoded;

    // 6. Llamamos a next() para pasar al handler de la ruta
    next();
  } catch (error) {
    return res.status(403).json({ mensaje: "Token inválido o expirado" });
  }
};

app.get("/perfil", verificarToken, (req, res) => {
  const usuario = usuarios.find((u) => u.id === req.usuarioLogueado.id);

  if (!usuario) {
    return res.status(400).json({ error: "Usuario no encontrado" });
  }

  res.json({
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Servidor en http://localhost:${PORT}`);
});
