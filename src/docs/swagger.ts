import swaggerJSDoc from "swagger-jsdoc";
import path from "path";

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "AppifyLabs API",
    version: "1.0.0",
    description: "API documentation for AppifyLabs",
    contact: {
      name: "API Support",
      email: "adnanhjoy@gmail.com",
    },
  },
  servers: [
    {
      url: "http://localhost:5000/api/v1",
      description: "Development server",
    },
    {
      url: "https://api.example.com/api/v1",
      description: "Production server",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Enter your Bearer token",
      },
    },
  },

  // global security
  security: [
    {
      bearerAuth: [],
    },
  ],
  tags: [
    {
      name: "User",
      description: "User management endpoints",
    },
    {
      name: "Auth",
      description: "Auth management endpoints",
    },
    {
      name: "Posts",
      description: "Post management endpoints",
    },
    {
      name: "Engagement",
      description: "Engagement endpoints - likes, comments, replies",
    },
  ],
};

const options = {
  definition: swaggerDefinition,
  apis: [
    path.join(__dirname, "../app/modules/**/*.routes.ts").replace(/\\/g, "/"),
    path.join(__dirname, "../app/modules/**/*.swagger.ts").replace(/\\/g, "/"),
  ],
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;

export const swaggerUIOptions = {
  explorer: true,
  customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info { margin: 20px 0; }
  `,
  customSiteTitle: "AppifyLabs API Docs",
  customfavIcon: "/assets/favicon.ico",
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
  },
};
