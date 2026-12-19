import swaggerJSDOC from "swagger-jsdoc";

export const swaggerSpec = swaggerJSDOC({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Api de ejemplo",
      version: "1.0.0",
      description: "Documentación generada por swaggerJSDOC",
    },

    servers: [{ url: "http://localhost:3001" }],
  },

  apis: ["./ejemplo-02-swagger-basico/index.js"],
});
