// // // const socketIO = require('socket.io');

// // // let io;

// // // const initializeSocket = (server) => {
// // //   io = socketIO(server, {
// // //     cors: {
// // //       origin: "http://localhost:3000",
// // //       methods: ["GET", "POST"]
// // //     }
// // //   });

// // //   const userSockets = new Map();

// // //   io.on('connection', (socket) => {
// // //     console.log('User connected:', socket.id);

// // //     // User joins with their ID
// // //     socket.on('user_connected', (userId) => {
// // //       userSockets.set(userId, socket.id);
// // //       console.log(`User ${userId} connected with socket ${socket.id}`);
// // //     });

// // //     // Join conversation room
// // //     socket.on('join_conversation', (conversationId) => {
// // //       socket.join(conversationId);
// // //       console.log(`User joined conversation: ${conversationId}`);
// // //     });

// // //     // Leave conversation room
// // //     socket.on('leave_conversation', (conversationId) => {
// // //       socket.leave(conversationId);
// // //       console.log(`User left conversation: ${conversationId}`);
// // //     });

// // //     // Handle sending messages
// // //     socket.on('send_message', async (messageData) => {
// // //       try {
// // //         // Save to database first
// // //         const db = require('./config/db');
// // //         const [result] = await db.query(
// // //           'INSERT INTO messages (conversation_id, sender_id, content, type) VALUES (?, ?, ?, ?)',
// // //           [messageData.conversation_id, messageData.sender_id, messageData.content, messageData.type || 'text']
// // //         );

// // //         // Fetch the complete message
// // //         const [messages] = await db.query(
// // //           `SELECT m.id, m.content, m.created_at, m.type, u.username, u.profile_picture_url, m.sender_id 
// // //            FROM messages m 
// // //            JOIN users u ON m.sender_id = u.id 
// // //            WHERE m.id = ?`,
// // //           [result.insertId]
// // //         );

// // //         const savedMessage = messages[0];

// // //         // Broadcast to all users in the conversation
// // //         io.to(messageData.conversation_id).emit('new_message', savedMessage);

// // //         // Notify participants about new message (for notifications)
// // //         const [participants] = await db.query(
// // //           'SELECT user_id FROM conversation_participants WHERE conversation_id = ? AND user_id != ?',
// // //           [messageData.conversation_id, messageData.sender_id]
// // //         );

// // //         participants.forEach(participant => {
// // //           const participantSocketId = userSockets.get(participant.user_id);
// // //           if (participantSocketId) {
// // //             io.to(participantSocketId).emit('message_notification', {
// // //               conversationId: messageData.conversation_id,
// // //               message: savedMessage.content,
// // //               sender: savedMessage.username
// // //             });
// // //           }
// // //         });

// // //       } catch (error) {
// // //         console.error('Error handling message:', error);
// // //         socket.emit('message_error', { error: 'Failed to send message' });
// // //       }
// // //     });

// // //     // Typing indicators
// // //     socket.on('typing_start', (data) => {
// // //       socket.to(data.conversationId).emit('user_typing', {
// // //         userId: data.userId,
// // //         username: data.username,
// // //         conversationId: data.conversationId
// // //       });
// // //     });

// // //     socket.on('typing_stop', (data) => {
// // //       socket.to(data.conversationId).emit('user_stop_typing', {
// // //         userId: data.userId,
// // //         conversationId: data.conversationId
// // //       });
// // //     });

// // //     // Online status
// // //     socket.on('user_online', (userId) => {
// // //       socket.broadcast.emit('user_status_change', {
// // //         userId: userId,
// // //         status: 'online'
// // //       });
// // //     });

// // //     socket.on('disconnect', () => {
// // //       // Remove user from online list
// // //       for (let [userId, socketId] of userSockets.entries()) {
// // //         if (socketId === socket.id) {
// // //           userSockets.delete(userId);
// // //           socket.broadcast.emit('user_status_change', {
// // //             userId: userId,
// // //             status: 'offline'
// // //           });
// // //           break;
// // //         }
// // //       }
// // //       console.log('User disconnected:', socket.id);
// // //     });
// // //   });

// // //   return io;
// // // };

// // // const getIO = () => {
// // //   if (!io) {
// // //     throw new Error('Socket.io not initialized');
// // //   }
// // //   return io;
// // // };

// // // module.exports = { initializeSocket, getIO };
// // const socketIO = require('socket.io');

// // let io;
// // const userSockets = new Map();

// // const initializeSocket = (server) => {
// //   io = socketIO(server, {
// //     cors: {
// //       origin: "http://localhost:3000",
// //       methods: ["GET", "POST"]
// //     }
// //   });

// //   io.on('connection', (socket) => {
// //     console.log('User connected:', socket.id);

// //     socket.on('user_connected', (userId) => {
// //       userSockets.set(userId, socket.id);
// //       console.log(`User ${userId} connected with socket ${socket.id}`);
// //     });

// //     socket.on('join_conversation', (conversationId) => {
// //       socket.join(conversationId.toString());
// //       console.log(`User joined conversation: ${conversationId}`);
// //     });

// //     socket.on('leave_conversation', (conversationId) => {
// //       socket.leave(conversationId.toString());
// //       console.log(`User left conversation: ${conversationId}`);
// //     });

// //     socket.on('send_message', async (messageData) => {
// //       try {
// //         console.log('Received message via socket:', messageData);

// //         const db = require('./config/db');

// //         const [result] = await db.query(
// //           'INSERT INTO messages (conversation_id, sender_id, content, type) VALUES (?, ?, ?, ?)',
// //           [messageData.conversation_id, messageData.sender_id, messageData.content, messageData.type || 'text']
// //         );

// //         const [messages] = await db.query(
// //           `SELECT m.id, m.content, m.created_at, m.type, u.username, u.profile_picture_url, m.sender_id
// //            FROM messages m
// //            JOIN users u ON m.sender_id = u.id
// //            WHERE m.id = ?`,
// //           [result.insertId]
// //         );

// //         const savedMessage = messages[0];
// //         console.log('Message saved to DB:', savedMessage);

// //         io.to(messageData.conversation_id.toString()).emit('new_message', savedMessage);
// //         console.log(`Message broadcasted to conversation: ${messageData.conversation_id}`);

// //         const [participants] = await db.query(
// //           'SELECT user_id FROM conversation_participants WHERE conversation_id = ? AND user_id != ?',
// //           [messageData.conversation_id, messageData.sender_id]
// //         );

// //         participants.forEach(participant => {
// //           const participantSocketId = userSockets.get(participant.user_id);
// //           if (participantSocketId) {
// //             io.to(participantSocketId).emit('message_notification', {
// //               conversationId: messageData.conversation_id,
// //               message: savedMessage.content,
// //               sender: savedMessage.username
// //             });
// //           }
// //         });

// //       } catch (error) {
// //         console.error('Error handling message:', error);
// //         socket.emit('message_error', { error: 'Failed to send message' });
// //       }
// //     });

// //     socket.on('typing_start', (data) => {
// //       console.log('User started typing:', data);
// //       socket.to(data.conversationId.toString()).emit('user_typing', {
// //         userId: data.userId,
// //         username: data.username,
// //         conversationId: data.conversationId
// //       });
// //     });

// //     socket.on('stop_typing', (data) => {
// //       console.log('User stopped typing:', data);
// //       socket.to(data.conversationId.toString()).emit('user_stop_typing', {
// //         userId: data.userId,
// //         conversationId: data.conversationId
// //       });
// //     });

// //     socket.on('disconnect', () => {
// //       for (let [userId, socketId] of userSockets.entries()) {
// //         if (socketId === socket.id) {
// //           userSockets.delete(userId);
// //           console.log(`User ${userId} disconnected`);
// //           break;
// //         }
// //       }
// //     });
// //   });

// //   return io;
// // };

// // const getIO = () => {
// //   if (!io) {
// //     throw new Error('Socket.io not initialized');
// //   }
// //   return io;
// // };

// // module.exports = { initializeSocket, getIO };
// const socketIO = require('socket.io');

// let io;
// const userSockets = new Map();

// const initializeSocket = (server) => {
//   io = socketIO(server, {
//     cors: {
//       origin: process.env.FRONTEND_URL || "http://localhost:3000",
//       methods: ["GET", "POST"]
//     }
//   });

//   io.on('connection', (socket) => {
//     console.log('User connected:', socket.id);

//     // User connects with their user ID
//     socket.on('user_connected', (userId) => {
//       userSockets.set(userId, socket.id);
//       console.log(`User ${userId} connected with socket ${socket.id}`);
//     });

//     // Join conversation room
//     socket.on('join_conversation', (conversationId) => {
//       socket.join(conversationId.toString());
//       console.log(`User joined conversation: ${conversationId}`);
//     });

//     // Leave conversation room
//     socket.on('leave_conversation', (conversationId) => {
//       socket.leave(conversationId.toString());
//       console.log(`User left conversation: ${conversationId}`);
//     });

//     // Handle real-time messaging
//     socket.on('send_message', async (messageData) => {
//       try {
//         const db = require('./db');
        
//         // Save message to database
//         const [result] = await db.execute(
//           'INSERT INTO messages (conversation_id, sender_id, content, type, is_read) VALUES (?, ?, ?, ?, FALSE)',
//           [messageData.conversation_id, messageData.sender_id, messageData.content, messageData.type || 'text']
//         );

//         // Get the saved message with user info
//         const [messages] = await db.execute(
//           `SELECT m.*, u.username, u.profile_picture_url 
//            FROM messages m 
//            JOIN users u ON m.sender_id = u.id 
//            WHERE m.id = ?`,
//           [result.insertId]
//         );

//         const savedMessage = messages[0];

//         // Broadcast to conversation room
//         io.to(messageData.conversation_id.toString()).emit('new_message', savedMessage);

//         // Notify other participants
//         const [participants] = await db.execute(
//           'SELECT user_id FROM conversation_participants WHERE conversation_id = ? AND user_id != ?',
//           [messageData.conversation_id, messageData.sender_id]
//         );

//         participants.forEach(participant => {
//           const participantSocketId = userSockets.get(participant.user_id);
//           if (participantSocketId) {
//             io.to(participantSocketId).emit('message_notification', {
//               conversation_id: messageData.conversation_id,
//               message: savedMessage.content,
//               sender: savedMessage.username
//             });
//           }
//         });

//       } catch (error) {
//         console.error('Error handling message:', error);
//         socket.emit('message_error', { error: 'Failed to send message' });
//       }
//     });

//     // Typing indicators
//     socket.on('typing_start', (data) => {
//       socket.to(data.conversationId.toString()).emit('user_typing', {
//         userId: data.userId,
//         username: data.username,
//         conversationId: data.conversationId
//       });
//     });

//     socket.on('stop_typing', (data) => {
//       socket.to(data.conversationId.toString()).emit('user_stop_typing', {
//         userId: data.userId,
//         conversationId: data.conversationId
//       });
//     });

//     // Handle disconnect
//     socket.on('disconnect', () => {
//       for (let [userId, socketId] of userSockets.entries()) {
//         if (socketId === socket.id) {
//           userSockets.delete(userId);
//           console.log(`User ${userId} disconnected`);
//           break;
//         }
//       }
//     });
//   });

//   return io;
// };

// const getIO = () => {
//   if (!io) {
//     throw new Error('Socket.io not initialized');
//   }
//   return io;
// };

// module.exports = { initializeSocket, getIO };

const socketIO = require('socket.io');

let io;
const userSockets = new Map();

const initializeSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('user_connected', (userId) => {
      userSockets.set(userId, socket.id);
      console.log(`User ${userId} connected with socket ${socket.id}`);
    });

    socket.on('join_conversation', (conversationId) => {
      if (!conversationId) {
        console.error('❌ join_conversation: conversationId is null or undefined');
        return;
      }
      socket.join(conversationId.toString());
      console.log(`User joined conversation: ${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
      if (!conversationId) {
        console.error('❌ leave_conversation: conversationId is null or undefined');
        return;
      }
      socket.leave(conversationId.toString());
      console.log(`User left conversation: ${conversationId}`);
    });

    socket.on('send_message', async (messageData) => {
      try {
        console.log('Received message via socket:', messageData);

        // Validate required fields
        if (!messageData || !messageData.conversation_id || !messageData.sender_id || !messageData.content) {
          console.error('❌ Invalid message data:', messageData);
          socket.emit('message_error', { error: 'Invalid message data' });
          return;
        }

        const db = require('./db');

        // Save message to database
        const [result] = await db.execute(
          'INSERT INTO messages (conversation_id, sender_id, content, type, is_read) VALUES (?, ?, ?, ?, FALSE)',
          [messageData.conversation_id, messageData.sender_id, messageData.content, messageData.type || 'text']
        );

        // Get the saved message with user info
        const [messages] = await db.execute(
          `SELECT m.*, u.username, u.profile_picture_url 
           FROM messages m 
           JOIN users u ON m.sender_id = u.id 
           WHERE m.id = ?`,
          [result.insertId]
        );

        const savedMessage = messages[0];
        console.log('Message saved to DB:', savedMessage);

        // Broadcast to conversation room
        io.to(messageData.conversation_id.toString()).emit('new_message', savedMessage);
        console.log(`Message broadcasted to conversation: ${messageData.conversation_id}`);

        // Notify other participants
        const [participants] = await db.execute(
          'SELECT user_id FROM conversation_participants WHERE conversation_id = ? AND user_id != ?',
          [messageData.conversation_id, messageData.sender_id]
        );

        participants.forEach(participant => {
          const participantSocketId = userSockets.get(participant.user_id);
          if (participantSocketId) {
            io.to(participantSocketId).emit('message_notification', {
              conversationId: messageData.conversation_id,
              message: savedMessage.content,
              sender: savedMessage.username
            });
          }
        });

      } catch (error) {
        console.error('Error handling message:', error);
        socket.emit('message_error', { error: 'Failed to send message' });
      }
    });

    socket.on('typing_start', (data) => {
      if (!data || !data.conversationId) {
        console.error('❌ typing_start: Invalid data');
        return;
      }
      console.log('User started typing:', data);
      socket.to(data.conversationId.toString()).emit('user_typing', {
        userId: data.userId,
        username: data.username,
        conversationId: data.conversationId
      });
    });

    socket.on('stop_typing', (data) => {
      if (!data || !data.conversationId) {
        console.error('❌ stop_typing: Invalid data');
        return;
      }
      console.log('User stopped typing:', data);
      socket.to(data.conversationId.toString()).emit('user_stop_typing', {
        userId: data.userId,
        conversationId: data.conversationId
      });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      for (let [userId, socketId] of userSockets.entries()) {
        if (socketId === socket.id) {
          userSockets.delete(userId);
          console.log(`User ${userId} disconnected`);
          break;
        }
      }
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

module.exports = { initializeSocket, getIO };