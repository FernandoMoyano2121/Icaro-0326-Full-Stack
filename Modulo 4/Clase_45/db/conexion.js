import "dotenv/config";
import { Sequelize } from "sequelize";

const host = process.env.DB_HOST || "localhost";
const isLocalHost = ["localhost", "127.0.0.1", "::1"].includes(host);

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host,
    port: process.env.DB_PORT || 3306,
    dialect: "mysql", // le indica a Sequelize qué motor de BD usar
    dialectOptions: {
      allowPublicKeyRetrieval: isLocalHost,
    },

    // Oculta los logs SQL en consola. Cambiar a console.log para verlos.
    logging: false,
  },
);

export default sequelize;
