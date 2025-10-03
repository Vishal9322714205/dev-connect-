const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DevConnect Social API',
      version: '1.0.0',
      description: 'A social media API for user interactions, messaging, and follows.',
    },
    servers: [
      {
        url: 'http://localhost:5000/api', // Corrected to the base API URL
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        }
      }
    }
  },
  // Corrected to include all route files
  apis: [
    './Routes/social.js',
    './Routes/auth.js',
    './Routes/follows.js',
    './routes/conversations.js'
  ],
};

const specs = swaggerJsdoc(options);

module.exports = specs;