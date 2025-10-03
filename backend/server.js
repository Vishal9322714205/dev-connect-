// // // // server.js

// // // // 1. Import required libraries
// // // const express = require('express');
// // // const http = require('http');
// // // const { Server } = require('socket.io');
// // // const cors = require('cors');
// // // const dotenv = require('dotenv');
// // // const db = require('./config/db'); // Import the database connection
// // // const authRoutes = require('./Routes/auth'); // Import the authentication routes
// // // const socialRoutes = require('./routes/social'); // Import the social routes

// // // dotenv.config(); // Load environment variables from .env

// // // // 2. Initialize Express app and HTTP server
// // // const app = express();
// // // const server = http.createServer(app);


// // // // 3. Attach Socket.IO to the HTTP server
// // // const io = new Server(server, {
// // //   cors: {
// // //     origin: 'http://localhost:3000',
// // //     methods: ['GET', 'POST']
// // //   }
// // // });

// // // // 4. Middleware
// // // app.use(express.json()); // Enable parsing of JSON request bodies
// // // app.use(cors()); // Enable CORS for all routes

// // // // 5. API Routes
// // // app.use('/api/auth', authRoutes); // Use the authentication routes
// // // app.use('/api/social', socialRoutes); // Use the social routes

// // // // 6. Basic Express route to check if the server is running
// // // app.get('/', (req, res) => {
// // //   res.send('Backend server is running!');
// // // });

// // // // 7. Socket.IO connection handling
// // // io.on('connection', (socket) => {
// // //   console.log('A user connected:', socket.id);

// // //   // New: A user joins a specific conversation room
// // //   socket.on('join conversation', (conversationId) => {
// // //     socket.join(conversationId);
// // //     console.log(`User ${socket.id} joined room ${conversationId}`);
// // //   });

// // //   // New: A user leaves a specific conversation room
// // //   socket.on('leave conversation', (conversationId) => {
// // //     socket.leave(conversationId);
// // //     console.log(`User ${socket.id} left room ${conversationId}`);
// // //   });

// // //   // Modify: Handling a direct message
// // //   socket.on('chat message', async ({ sender_id, receiver_id, content }) => {
// // //     try {
// // //       // Find or create a conversation between the two users
// // //       let conversationId;
// // //       const [conversations] = await db.query(
// // //         'SELECT conversation_id FROM conversation_participants WHERE user_id = ? AND conversation_id IN (SELECT conversation_id FROM conversation_participants WHERE user_id = ?)',
// // //         [sender_id, receiver_id]
// // //       );

// // //       if (conversations.length > 0) {
// // //         conversationId = conversations[0].conversation_id;
// // //       } else {
// // //         const [newConvo] = await db.query('INSERT INTO conversations () VALUES ()');
// // //         conversationId = newConvo.insertId;
// // //         await db.query(
// // //           'INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?), (?, ?)',
// // //           [conversationId, sender_id, conversationId, receiver_id]
// // //         );
// // //       }

// // //       // Save the message to the database
// // //       const [result] = await db.query(
// // //         'INSERT INTO messages (sender_id, conversation_id, content) VALUES (?, ?, ?)',
// // //         [sender_id, conversationId, content]
// // //       );

// // //       // Change: Emit the message only to the specific conversation room
// // //       io.to(conversationId).emit('chat message', {
// // //         id: result.insertId,
// // //         sender_id,
// // //         conversation_id: conversationId,
// // //         content,
// // //         created_at: new Date()
// // //       });

// // //     } catch (err) {
// // //       console.error('Error saving message:', err);
// // //     }
// // //   });

// // //   socket.on('disconnect', () => {
// // //     console.log('User disconnected:', socket.id);
// // //   });
  
// // // });

// // // // 8. Start the server
// // // const PORT = process.env.PORT || 5000;
// // // server.listen(PORT, () => {
// // //   console.log(`Server is listening on port http://localhost:${PORT}`);
// // // });

// // // 1. Import required libraries
// // const express = require('express');
// // const http = require('http');
// // const { Server } = require('socket.io');
// // const cors = require('cors');
// // const dotenv = require('dotenv');
// // const db = require('./config/db'); // DB connection (mysql2/promise)
// // const authRoutes = require('./routes/auth'); // Auth routes
// // const socialRoutes = require('./routes/social'); // Social routes

// // dotenv.config();

// // // 2. Initialize Express app and HTTP server
// // const app = express();
// // const server = http.createServer(app);

// // // 3. Attach Socket.IO
// // const io = new Server(server, {
// //   cors: {
// //     origin: 'http://localhost:3000',
// //     methods: ['GET', 'POST']
// //   }
// // });

// // // 4. Middleware
// // app.use(express.json());
// // app.use(cors());

// // // 5. API Routes
// // app.use('/api/auth', authRoutes);
// // app.use('/api/social', socialRoutes);

// // // 6. Basic test route
// // app.get('/', (req, res) => {
// //   res.send('✅ Backend server is running!');
// // });

// // // 7. Socket.IO handlers
// // io.on('connection', (socket) => {
// //   console.log('🔗 User connected:', socket.id);

// //   // Join conversation room
// //   socket.on('join conversation', (conversationId) => {
// //     socket.join(conversationId);
// //     console.log(`User ${socket.id} joined room ${conversationId}`);
// //   });

// //   // Leave conversation room
// //   socket.on('leave conversation', (conversationId) => {
// //     socket.leave(conversationId);
// //     console.log(`User ${socket.id} left room ${conversationId}`);
// //   });

// //   // Send message event
// //   socket.on('chat message', async ({ sender_id, receiver_id, content }) => {
// //     try {
// //       let conversationId;

// //       // Check if conversation exists between sender and receiver
// //       const [existing] = await db.query(
// //         `SELECT cp1.conversation_id
// //          FROM conversation_participants cp1
// //          JOIN conversation_participants cp2 ON cp1.conversation_id = cp2.conversation_id
// //          WHERE cp1.user_id = ? AND cp2.user_id = ?`,
// //         [sender_id, receiver_id]
// //       );

// //       if (existing.length > 0) {
// //         conversationId = existing[0].conversation_id;
// //       } else {
// //         // Create new conversation
// //         const [newConvo] = await db.query(
// //           'INSERT INTO conversations (created_at) VALUES (NOW())'
// //         );
// //         conversationId = newConvo.insertId;

// //         await db.query(
// //           'INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?), (?, ?)',
// //           [conversationId, sender_id, conversationId, receiver_id]
// //         );
// //       }

// //       // Save message
// //       const [result] = await db.query(
// //         'INSERT INTO messages (sender_id, conversation_id, content) VALUES (?, ?, ?)',
// //         [sender_id, conversationId, content]
// //       );

// //       // Emit to room
// //       io.to(conversationId).emit('chat message', {
// //         id: result.insertId,
// //         sender_id,
// //         conversation_id: conversationId,
// //         content,
// //         created_at: new Date()
// //       });

// //     } catch (err) {
// //       console.error('❌ Error saving message:', err);
// //     }
// //   });

// //   socket.on('disconnect', () => {
// //     console.log('🔌 User disconnected:', socket.id);
// //   });
// // });

// // // 8. Start server
// // const PORT = process.env.PORT || 5000;
// // server.listen(PORT, () => {
// //   console.log(`🚀 Server running at http://localhost:${PORT}`);
// // });

// const express = require('express');
// const http = require('http');
// const cors = require('cors');
// const dotenv = require('dotenv');
// const swaggerJsdoc = require('swagger-jsdoc');
// const swaggerUi = require('swagger-ui-express');

// const db = require('./config/db');
// const authRoutes = require('./routes/auth');
// const socialRoutes = require('./routes/social');
// const { initializeSocket } = require('./config/socket');

// dotenv.config();

// const app = express();
// const server = http.createServer(app);

// // Initialize Socket.IO
// initializeSocket(server);

// // Middleware
// app.use(cors({
//   origin: process.env.FRONTEND_URL || 'http://localhost:3000',
//   credentials: true
// }));

// app.use(express.json({ limit: '10mb' }));
// app.use(express.urlencoded({ extended: true }));

// // Swagger Configuration
// const swaggerOptions = {
//   definition: {
//     openapi: '3.0.0',
//     info: {
//       title: 'DevConnect Social API',
//       version: '1.0.0',
//       description: 'Complete social media API with authentication, follows, chat, and posts'
//     },
//     servers: [
//       { 
//         url: `http://localhost:${process.env.PORT || 5000}/api`,
//         description: 'Development server'
//       }
//     ],
//     components: {
//       securitySchemes: {
//         bearerAuth: {
//           type: 'http',
//           scheme: 'bearer',
//           bearerFormat: 'JWT',
//         }
//       },
//       schemas: {
//         User: {
//           type: 'object',
//           properties: {
//             id: { type: 'integer', example: 1 },
//             username: { type: 'string', example: 'john_doe' },
//             email: { type: 'string', example: 'john@example.com' },
//             bio: { type: 'string', example: 'Software developer' },
//             profile_picture_url: { type: 'string', example: 'https://example.com/avatar.jpg' },
//             created_at: { type: 'string', format: 'date-time' }
//           }
//         },
//         AuthResponse: {
//           type: 'object',
//           properties: {
//             token: { type: 'string' },
//             user: { $ref: '#/components/schemas/User' }
//           }
//         },
//         Follow: {
//           type: 'object',
//           properties: {
//             id: { type: 'integer' },
//             follower_id: { type: 'integer' },
//             followed_id: { type: 'integer' },
//             is_accepted: { type: 'boolean' },
//             created_at: { type: 'string', format: 'date-time' }
//           }
//         },
//         Conversation: {
//           type: 'object',
//           properties: {
//             id: { type: 'integer' },
//             title: { type: 'string' },
//             is_group: { type: 'boolean' },
//             created_at: { type: 'string', format: 'date-time' }
//           }
//         },
//         Message: {
//           type: 'object',
//           properties: {
//             id: { type: 'integer' },
//             conversation_id: { type: 'integer' },
//             sender_id: { type: 'integer' },
//             content: { type: 'string' },
//             type: { type: 'string', enum: ['text', 'image', 'file'] },
//             is_read: { type: 'boolean' },
//             created_at: { type: 'string', format: 'date-time' },
//             username: { type: 'string' },
//             profile_picture_url: { type: 'string' }
//           }
//         }
//       }
//     }
//   },
//   apis: ['./routes/*.js']
// };

// const swaggerSpec = swaggerJsdoc(swaggerOptions);
// app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// // Routes
// app.use('/api/auth', authRoutes);
// app.use('/api/social', socialRoutes);

// // Health Check
// app.get('/health', async (req, res) => {
//   try {
//     await db.execute('SELECT 1');
//     res.status(200).json({
//       status: 'OK',
//       message: 'Server and database are running',
//       timestamp: new Date().toISOString()
//     });
//   } catch (error) {
//     res.status(500).json({
//       status: 'ERROR',
//       message: 'Database connection failed',
//       timestamp: new Date().toISOString()
//     });
//   }
// });

// // Root endpoint
// app.get('/', (req, res) => {
//   res.json({
//     message: 'DevConnect API Server',
//     version: '1.0.0',
//     docs: '/api-docs',
//     health: '/health'
//   });
// });

// // 404 Handler - FIXED: Use a proper catch-all route
// app.use((req, res) => {
//   res.status(404).json({ error: 'Route not found' });
// });

// // Global Error Handler
// app.use((err, req, res, next) => {
//   console.error('❌ Server Error:', err.stack);
//   res.status(500).json({
//     error: 'Internal server error',
//     ...(process.env.NODE_ENV === 'development' && { details: err.message })
//   });
// });

// // Start Server
// const PORT = process.env.PORT || 5000;
// server.listen(PORT, () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
//   console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
//   console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
// });
const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const db = require('./config/db');
const authRoutes = require('./Routes/auth');
const socialRoutes = require('./Routes/social');
const followRoutes = require('./Routes/follows');
const conversationRoutes = require('./Routes/conversations');
const { initializeSocket } = require('./config/socket');

dotenv.config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
initializeSocket(server);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Swagger Configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DevConnect Social API',
      version: '1.0.0',
      description: 'Complete social media API with authentication, follows, chat, and posts'
    },
    servers: [
      { 
        url: `http://localhost:${process.env.PORT || 5000}/api`,
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            username: { type: 'string', example: 'john_doe' },
            email: { type: 'string', example: 'john@example.com' },
            bio: { type: 'string', example: 'Software developer' },
            profile_picture_url: { type: 'string', example: 'https://example.com/avatar.jpg' },
            created_at: { type: 'string', format: 'date-time' }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            token: { type: 'string' },
            user: { $ref: '#/components/schemas/User' }
          }
        },
        Follow: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            follower_id: { type: 'integer' },
            followed_id: { type: 'integer' },
            is_accepted: { type: 'boolean' },
            created_at: { type: 'string', format: 'date-time' }
          }
        },
        Conversation: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            title: { type: 'string' },
            is_group: { type: 'boolean' },
            created_at: { type: 'string', format: 'date-time' }
          }
        },
        Message: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            conversation_id: { type: 'integer' },
            sender_id: { type: 'integer' },
            content: { type: 'string' },
            type: { type: 'string', enum: ['text', 'image', 'file'] },
            is_read: { type: 'boolean' },
            created_at: { type: 'string', format: 'date-time' },
            username: { type: 'string' },
            profile_picture_url: { type: 'string' }
          }
        }
      }
    }
  },
  apis: ['./routes/*.js'] // This will automatically include all route files
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/social', socialRoutes); // For user-related endpoints
app.use('/api/follows', followRoutes); // For follow-related endpoints
app.use('/api/conversations', conversationRoutes); // For conversation and message endpoints

// Health Check
app.get('/health', async (req, res) => {
  try {
    await db.execute('SELECT 1');
    res.status(200).json({
      status: 'OK',
      message: 'Server and database are running',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      message: 'Database connection failed',
      timestamp: new Date().toISOString()
    });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'DevConnect API Server',
    version: '1.0.0',
    docs: '/api-docs',
    health: '/health'
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(500).json({
    error: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { details: err.message })
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
});