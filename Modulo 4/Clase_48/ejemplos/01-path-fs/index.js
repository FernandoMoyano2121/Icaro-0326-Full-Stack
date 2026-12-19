import path from "path";
import { promises as fs } from "fs";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function demoPath() {
  const rutaJoin = path.join("upload", "usuario", "avatar.png");
  console.log("path join", rutaJoin);

  const rutaResolve = path.resolve("upload", "avatar.png");
  console.log("pat resolve", rutaResolve);
}

async function demoEscritura() {
  const carpetaSandbox = path.join(__dirname, "sandbox");
  await fs.mkdir(carpetaSandbox, { recursive: true });
  console.log("carpeta creada ", carpetaSandbox);

  const rutaArchivo = path.join(carpetaSandbox, "notas.txt");
  const contenido = `Notas de clase 48: Enrique, Romina, Alvaro David`;
  await fs.writeFile(rutaArchivo, contenido, "utf-8");
}

async function demoLectura() {
  const rutaArchivo = path.join(__dirname, "sandbox", "notas.txt");
  const contenido = await fs.readFile(rutaArchivo, "utf-8");
  console.log("Contenido leido: ");
  console.log(contenido);
}

async function main() {
  try {
    demoPath();
    await demoEscritura();
    await demoLectura();
  } catch (error) {
    console.error(error);
  }
}

main();
