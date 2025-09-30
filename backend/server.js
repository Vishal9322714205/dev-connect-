// server.js

// 1. Import required libraries
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./config/db'); // Import the database connection
const authRoutes = require('./Routes/auth'); // Import the authentication routes

dotenv.config(); // Load environment variables from .env

// 2. Initialize Express app and HTTP server
const app = express();
const server = http.createServer(app);

// 3. Attach Socket.IO to the HTTP server
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// 4. Middleware
app.use(express.json()); // Enable parsing of JSON request bodies
app.use(cors()); // Enable CORS for all routes

// 5. API Routes
app.use('/api/auth', authRoutes); // Use the authentication routes

// 6. Basic Express route to check if the server is running
app.get('/', (req, res) => {
  res.send('Backend server is running!');
});

// 7. Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Example: Handling a direct message
  socket.on('chat message', async ({ sender_id, receiver_id, content }) => {
    try {
      // Find or create a conversation between the two users
      let conversationId;
      const [conversations] = await db.query(
        'SELECT conversation_id FROM conversation_participants WHERE user_id = ? AND conversation_id IN (SELECT conversation_id FROM conversation_participants WHERE user_id = ?)',
        [sender_id, receiver_id]
      );

      if (conversations.length > 0) {
        conversationId = conversations[0].conversation_id;
      } else {
        const [newConvo] = await db.query('INSERT INTO conversations () VALUES ()');
        conversationId = newConvo.insertId;
        await db.query(
          'INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?), (?, ?)',
          [conversationId, sender_id, conversationId, receiver_id]
        );
      }

      // Save the message to the database
      const [result] = await db.query(
        'INSERT INTO messages (sender_id, conversation_id, content) VALUES (?, ?, ?)',
        [sender_id, conversationId, content]
      );

      // In a real application, you would use Socket.IO rooms to emit to a specific conversation, but for this example,
      // we'll broadcast to all connected clients.
      io.emit('chat message', {
        id: result.insertId,
        sender_id,
        conversation_id: conversationId,
        content,
        created_at: new Date()
      });

    } catch (err) {
      console.error('Error saving message:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// 8. Start the server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is listening on port  http://localhost:${PORT}`);
});