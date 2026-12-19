import express from "express";
import morgan from "morgan";
import winston from "winston";

const app = express();
const PORT = 3002;

winston.addColors({
  error: "red",
  warn: "yellow",
  info: "blue",
  http: "magenta",
  debug: "green",
});

const logger = winston.createLogger({
  level: "debug",
  format: winston.format.combine(
    winston.format.colorize({ all: true }),
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.printf(({ level, message, timestamp }) => {
      return `${timestamp} - [${level}] - ${message}`;
    }),
  ),
  transports: [new winston.transports.Console()],
});

app.use(
  morgan(":method :url :status :response-time ms", {
    stream: { write: (msg) => logger.http(msg.trim()) },
  }),
);

app.get("/ping", (_req, res) => {
  logger.info("request recibida");
  res.send("Pong");
});

app.get("/users", (_req, res) => {
  logger.info("Listando usuarios");
  res.json([
    { id: 1, name: "Ana" },
    { id: 2, name: "Bruno" },
  ]);
});

app.get("/error-demo", (_req, _res) => {
  // Simulamos un error para ver cómo se ve en el log
  logger.error("Algo salió muy mal en /error-demo");
  throw new Error("Error de prueba");
});

app.listen(PORT, () => {
  logger.info(`Servidor corriendo en http://localhost:${PORT}`);
});
