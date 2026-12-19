// Importamos Express para crear el servidor HTTP
import express from "express";
// multer procesa formularios multipart/form-data (subida de archivos)
import multer from "multer";
// path arma rutas compatibles con cualquier sistema operativo
import path from "path";
// fileURLToPath convierte una URL file:/// en ruta del sistema
import { fileURLToPath } from "url";
// dirname devuelve la carpeta que contiene a un archivo
import { dirname } from "path";
// Versión de fs con promesas, para poder usar await
import { promises as fs } from "fs";

// ============================================================
// ⚙️ CONFIGURACIÓN INICIAL
// ============================================================
// En ES Modules no existen __filename ni __dirname: los reconstruimos
const __filename = fileURLToPath(import.meta.url);
// Nos quedamos con la carpeta donde está este index.js
const __dirname = dirname(__filename);

// Creamos la aplicación de Express
const app = express();
// Puerto donde va a escuchar el servidor
const PORT = 3000;

// Ruta absoluta a "uploads", donde se guardan los archivos subidos
const UPLOADS_DIR = path.join(__dirname, "uploads");
// Creamos "uploads" si no existe (recursive evita el error)
await fs.mkdir(UPLOADS_DIR, { recursive: true });

// ============================================================
// 💾 CONFIGURACIÓN DE STORAGE (multer.diskStorage)
// ============================================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    const nombreBase = path.basename(file.originalname, extension);
    const nombreFinal = `${Date.now()}-${nombreBase}-${extension}`;
    cb(null, nombreFinal);
  },
});

const fileFilter = (req, file, cb) => {
  const tiposPermitidos = ["image/png", "image/jpeg"];

  if (tiposPermitidos.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Tipo de archivo no permitido: ${file.mimetype}. Solo se aceptan imágenes JPEG y PNG`,
      ),
    );
  }
};

const upload = multer({
  storage, // dónde y con qué nombre guardar
  fileFilter, // qué tipos de archivo aceptar
  limits: {
    // Tamaño máximo por archivo: 2 MB expresado en bytes
    fileSize: 2 * 1024 * 1024, //2mb
  },
});

app.post("/upload", upload.single("imagen"), (req, res) => {
  // Si no llegó archivo, respondemos 400 (Bad Request)
  if (!req.file) {
    return res.status(400).json({ error: "No se escribio ningun archivo" });
  }

  // Respondemos 201 (Created) con los datos del archivo
  res.status(201).json({
    mensaje: "Imagen recibida",
    nombreOriginal: req.file.originalname, // nombre que tenía en la PC
    nombreGuardado: req.file.filename, // nombre final generado en "filename"
    tipo: req.file.mimetype, // tipo MIME (ej: "image/png")
    tamaño: `${(req.file.size / 1024).toFixed(2)} KB`, // bytes pasados a KB
  });
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "El archivo supera los 2 MB" });
    }
    return res.status(400).json({ error: err.message, codigo: err.code });
  }
  return res.status(400).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Servidor en http://localhost:${PORT}`);
});
