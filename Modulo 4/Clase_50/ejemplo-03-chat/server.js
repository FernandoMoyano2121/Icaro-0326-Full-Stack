// EJEMPLO 03: chat privado entre dos personas
// Es el servidor del ejemplo 01 + una página HTML + salas (rooms).
//
// Analogía: cada sala es una línea telefónica privada. Quienes están en la
// misma línea se escuchan entre sí, y los de otras líneas no oyen nada.
//
//   Ana ──┐                      Carla ──┐
//         ├── sala "azul"                ├── sala "roja"
//   Beto ─┘                      Dani ───┘
//
// Cómo probarlo (desde la carpeta Clase_49):
//   1. npm run 03
//   2. Abrir http://localhost:3003 en DOS pestañas
//   3. Poner nombres distintos y la MISMA sala
//   4. Abrir una tercera pestaña con esa sala: no la deja entrar

import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { fileURLToPath } from "url";

// Acá se ve bien para qué comparten el mismo server (ver ejemplo 01):
//   app (Express)  -> entrega la página HTML
//   io (Socket.IO) -> maneja los mensajes del chat
const app = express();
const server = createServer(app);

// No hace falta cors: la página y el socket salen del mismo origen
// (http://localhost:3003). Haría falta si el front estuviera en otro
// puerto, por ejemplo, un proyecto de React con Vite.
const io = new Server(server);

// Servimos la carpeta public: al entrar a "/" se muestra index.html.
// Armamos la ruta completa para que funcione desde cualquier carpeta.
app.use(express.static(fileURLToPath(new URL("./public", import.meta.url))));

// Se ejecuta una vez por cada pestaña que abre la página.
io.on("connection", (socket) => {
  // Datos que el cliente mandó al conectarse (ver "auth" en index.html).
  const { nombre, sala } = socket.handshake.auth;

  // ¿Cuántas personas hay en la sala? Si nadie entró todavía, la sala
  // no existe: por eso el ?. y el ?? 0.
  const personas = io.sockets.adapter.rooms.get(sala)?.size ?? 0;

  // Si ya hay dos, avisamos y cortamos. El return evita seguir.
  if (personas >= 2) {
    socket.emit("sala llena");
    socket.disconnect();
    return;
  }

  // Entramos a la sala. No hay que crearla antes: se crea sola.
  socket.join(sala);
  console.log(`${nombre} entró a la sala ${sala}`);

  // LA CLAVE DEL EJEMPLO: a quién le llega cada mensaje.
  //   io.emit(...)          -> a TODOS los conectados (ejemplo 01)
  //   socket.emit(...)      -> solo a este cliente    (ejemplo 02)
  //   io.to(sala).emit(...) -> solo a los de esa sala (este ejemplo)
  socket.on("chat message", (texto) => {
    // El cliente manda solo el texto. Nosotros le agregamos QUIÉN lo mandó:
    //   nombre -> para mostrarlo en pantalla
    //   id     -> para que cada página sepa si el mensaje es suyo o del otro
    // (No usamos el nombre para eso porque podría haber dos "Ana").
    io.to(sala).emit("chat message", { id: socket.id, nombre, texto });
  });

  // Se dispara al cerrar o recargar la pestaña. Socket.IO lo saca de la
  // sala automáticamente, así que queda el lugar libre.
  socket.on("disconnect", () => {
    console.log(`${nombre} salió de la sala ${sala}`);
  });
});

const PORT = 3003;

// Ojo: esta privacidad es básica. Los mensajes no llegan a otras salas, pero
// quien sepa el nombre de la sala puede entrar si hay lugar. Para asegurar
// QUIÉN entra hace falta un login (ver el desafío de JWT en el README).
server.listen(PORT, () => {
  console.log(`Chat disponible en http://localhost:${PORT}`);
});
