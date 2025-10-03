// // // // // const express = require('express');
// // // // // const db = require('../config/db');

// // // // // const router = express.Router();

// // // // // // GET all conversations for a specific user
// // // // // router.get('/conversations/:userId', async (req, res) => {
// // // // //     const { userId } = req.params;
// // // // //     try {
// // // // //         const [conversations] = await db.query(
// // // // //             `SELECT c.id, 
// // // // //                     u.username,
// // // // //                     u.profile_picture_url,
// // // // //                     (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as lastMessage
// // // // //              FROM conversations c
// // // // //              JOIN conversation_participants cp ON cp.conversation_id = c.id
// // // // //              JOIN users u ON u.id = cp.user_id
// // // // //              WHERE c.id IN (SELECT conversation_id FROM conversation_participants WHERE user_id = ?)
// // // // //              AND u.id != ?`,
// // // // //             [userId, userId]
// // // // //         );
// // // // //         res.json(conversations);
// // // // //     } catch (err) {
// // // // //         console.error('Error fetching conversations:', err);
// // // // //         res.status(500).send('Server error');
// // // // //     }
// // // // // });

// // // // // // GET messages for a specific conversation
// // // // // router.get('/messages/:conversationId', async (req, res) => {
// // // // //     const { conversationId } = req.params;
// // // // //     try {
// // // // //         const [messages] = await db.query(
// // // // //             'SELECT m.id, m.content, m.created_at, u.username, u.profile_picture_url, m.sender_id FROM messages m JOIN users u ON m.sender_id = u.id WHERE m.conversation_id = ? ORDER BY m.created_at ASC',
// // // // //             [conversationId]
// // // // //         );
// // // // //         res.json(messages);
// // // // //     } catch (err) {
// // // // //         console.error('Error fetching messages:', err);
// // // // //         res.status(500).send('Server error');
// // // // //     }
// // // // // });

// // // // // // GET user profile by username for search
// // // // // router.get('/users/search', async (req, res) => {
// // // // //     const { q } = req.query;
// // // // //     if (!q) {
// // // // //         return res.status(400).json({ msg: 'Search query is required' });
// // // // //     }
// // // // //     try {
// // // // //         const [users] = await db.query(
// // // // //             'SELECT id, username, profile_picture_url, bio FROM users WHERE username LIKE ? LIMIT 10',
// // // // //             [`%${q}%`]
// // // // //         );
// // // // //         res.json(users);
// // // // //     } catch (err) {
// // // // //         console.error('Error searching for users:', err);
// // // // //         res.status(500).send('Server error');
// // // // //     }
// // // // // });

// // // // // // GET all pending follow requests for a user
// // // // // router.get('/follows/pending/:userId', async (req, res) => {
// // // // //   const { userId } = req.params;
// // // // //   try {
// // // // //       const [requests] = await db.query(
// // // // //           'SELECT f.follower_id, u.username, u.profile_picture_url FROM follows f JOIN users u ON f.follower_id = u.id WHERE f.followed_id = ? AND f.is_accepted = FALSE',
// // // // //           [userId]
// // // // //       );
// // // // //       res.json(requests);
// // // // //   } catch (err) {
// // // // //       console.error('Error fetching pending follow requests:', err);
// // // // //       res.status(500).send('Server error');
// // // // //   }
// // // // // });

// // // // // // Accept a follow request
// // // // // router.post('/follows/accept', async (req, res) => {
// // // // //   const { followerId, followedId } = req.body;
// // // // //   try {
// // // // //       await db.query(
// // // // //           'UPDATE follows SET is_accepted = TRUE WHERE follower_id = ? AND followed_id = ?',
// // // // //           [followerId, followedId]
// // // // //       );
// // // // //       res.status(200).json({ msg: 'Follow request accepted.' });
// // // // //   } catch (err) {
// // // // //       console.error('Error accepting follow request:', err);
// // // // //       res.status(500).send('Server error');
// // // // //   }
// // // // // });


// // // // // // GET a single user's profile by ID
// // // // // router.get('/users/:userId', async (req, res) => {
// // // // //     const { userId } = req.params;
// // // // //     try {
// // // // //         const [user] = await db.query(
// // // // //             'SELECT id, username, email, bio, profile_picture_url FROM users WHERE id = ?',
// // // // //             [userId]
// // // // //         );
// // // // //         if (user.length === 0) {
// // // // //             return res.status(404).json({ msg: 'User not found.' });
// // // // //         }
// // // // //         res.json(user[0]);
// // // // //     } catch (err) {
// // // // //         console.error('Error fetching user profile:', err);
// // // // //         res.status(500).send('Server error');
// // // // //     }
// // // // // });

// // // // // // POST to create a new conversation
// // // // // router.post('/conversations/create', async (req, res) => {
// // // // //   const { user1Id, user2Id } = req.body;
// // // // //   try {
// // // // //       // Check if a conversation already exists between the two users
// // // // //       const [existingConvo] = await db.query(
// // // // //           `SELECT cp.conversation_id FROM conversation_participants cp
// // // // //            JOIN conversation_participants cp2 ON cp.conversation_id = cp2.conversation_id
// // // // //            WHERE cp.user_id = ? AND cp2.user_id = ?`,
// // // // //           [user1Id, user2Id]
// // // // //       );
      
// // // // //       if (existingConvo.length > 0) {
// // // // //           return res.status(200).json({ 
// // // // //               msg: 'Conversation already exists.',
// // // // //               conversationId: existingConvo[0].conversation_id
// // // // //           });
// // // // //       }
      
// // // // //       // If no conversation exists, create a new one
// // // // //       const [newConvo] = await db.query('INSERT INTO conversations () VALUES ()');
// // // // //       const conversationId = newConvo.insertId;

// // // // //       // Add both users to the new conversation
// // // // //       await db.query(
// // // // //           'INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?), (?, ?)',
// // // // //           [conversationId, user1Id, conversationId, user2Id]
// // // // //       );

// // // // //       res.status(201).json({ msg: 'Conversation created successfully.', conversationId });
// // // // //   } catch (err) {
// // // // //       console.error('Error creating conversation:', err);
// // // // //       res.status(500).send('Server error');
// // // // //   }
// // // // // });
// // // // // // GET follow status
// // // // // router.get('/follows/:followerId/:followedId', async (req, res) => {
// // // // //   const { followerId, followedId } = req.params;
// // // // //   try {
// // // // //       const [result] = await db.query(
// // // // //           'SELECT is_accepted FROM follows WHERE follower_id = ? AND followed_id = ?',
// // // // //           [followerId, followedId]
// // // // //       );
// // // // //       if (result.length > 0 && result[0].is_accepted) {
// // // // //           return res.status(200).json({ isFollowing: true });
// // // // //       }
// // // // //       res.status(200).json({ isFollowing: false });
// // // // //   } catch (err) {
// // // // //       console.error('Error fetching follow status:', err);
// // // // //       res.status(500).send('Server error');
// // // // //   }
// // // // // });
// // // // // // GET follow status
// // // // // router.get('/follows/:followerId/:followedId', async (req, res) => {
// // // // //   const { followerId, followedId } = req.params;
// // // // //   try {
// // // // //       const [result] = await db.query(
// // // // //           'SELECT is_accepted FROM follows WHERE follower_id = ? AND followed_id = ?',
// // // // //           [followerId, followedId]
// // // // //       );
// // // // //       if (result.length > 0 && result[0].is_accepted) {
// // // // //           return res.status(200).json({ isFollowing: true });
// // // // //       }
// // // // //       res.status(200).json({ isFollowing: false });
// // // // //   } catch (err) {
// // // // //       console.error('Error fetching follow status:', err);
// // // // //       res.status(500).send('Server error');
// // // // //   }
// // // // // });
// // // // // // Send a follow request
// // // // // // POST to save a new message
// // // // // router.post('/messages', async (req, res) => {
// // // // //   const { conversation_id, sender_id, content, type = 'text' } = req.body;
  
// // // // //   if (!conversation_id || !sender_id || !content) {
// // // // //     return res.status(400).json({ msg: 'Conversation ID, sender ID, and content are required.' });
// // // // //   }

// // // // //   try {
// // // // //     const [result] = await db.query(
// // // // //       'INSERT INTO messages (conversation_id, sender_id, content, type) VALUES (?, ?, ?, ?)',
// // // // //       [conversation_id, sender_id, content, type]
// // // // //     );

// // // // //     // Fetch the created message with user details
// // // // //     const [messages] = await db.query(
// // // // //       `SELECT m.id, m.content, m.created_at, m.type, u.username, u.profile_picture_url, m.sender_id 
// // // // //        FROM messages m 
// // // // //        JOIN users u ON m.sender_id = u.id 
// // // // //        WHERE m.id = ?`,
// // // // //       [result.insertId]
// // // // //     );

// // // // //     res.status(201).json(messages[0]);
// // // // //   } catch (err) {
// // // // //     console.error('Error saving message:', err);
// // // // //     res.status(500).send('Server error');
// // // // //   }
// // // // // });

// // // // // // FIXED: GET conversations with proper participant info
// // // // // router.get('/conversations/:userId', async (req, res) => {
// // // // //   const { userId } = req.params;
// // // // //   try {
// // // // //     const [conversations] = await db.query(
// // // // //       `SELECT 
// // // // //         c.id, 
// // // // //         u.id as otherParticipantId,
// // // // //         u.username,
// // // // //         u.profile_picture_url,
// // // // //         (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as lastMessage,
// // // // //         (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as lastMessageTime
// // // // //        FROM conversations c
// // // // //        JOIN conversation_participants cp ON cp.conversation_id = c.id
// // // // //        JOIN users u ON u.id = cp.user_id
// // // // //        WHERE c.id IN (SELECT conversation_id FROM conversation_participants WHERE user_id = ?)
// // // // //        AND u.id != ?`,
// // // // //       [userId, userId]
// // // // //     );
// // // // //     res.json(conversations);
// // // // //   } catch (err) {
// // // // //     console.error('Error fetching conversations:', err);
// // // // //     res.status(500).send('Server error');
// // // // //   }
// // // // // });

// // // // // // DELETE a conversation
// // // // // router.delete('/conversations/:conversationId', async (req, res) => {
// // // // //   const { conversationId } = req.params;
// // // // //   const { userId } = req.body;

// // // // //   try {
// // // // //     // Verify user is participant
// // // // //     const [participants] = await db.query(
// // // // //       'SELECT * FROM conversation_participants WHERE conversation_id = ? AND user_id = ?',
// // // // //       [conversationId, userId]
// // // // //     );

// // // // //     if (participants.length === 0) {
// // // // //       return res.status(403).json({ msg: 'Not authorized to delete this conversation.' });
// // // // //     }

// // // // //     await db.query('DELETE FROM messages WHERE conversation_id = ?', [conversationId]);
// // // // //     await db.query('DELETE FROM conversation_participants WHERE conversation_id = ?', [conversationId]);
// // // // //     await db.query('DELETE FROM conversations WHERE id = ?', [conversationId]);

// // // // //     res.json({ msg: 'Conversation deleted successfully.' });
// // // // //   } catch (err) {
// // // // //     console.error('Error deleting conversation:', err);
// // // // //     res.status(500).send('Server error');
// // // // //   }
// // // // // });

// // // // // // Mark messages as read
// // // // // router.put('/messages/read', async (req, res) => {
// // // // //   const { conversationId, userId } = req.body;

// // // // //   try {
// // // // //     await db.query(
// // // // //       'UPDATE messages SET is_read = TRUE WHERE conversation_id = ? AND sender_id != ? AND is_read = FALSE',
// // // // //       [conversationId, userId]
// // // // //     );

// // // // //     res.json({ msg: 'Messages marked as read.' });
// // // // //   } catch (err) {
// // // // //     console.error('Error marking messages as read:', err);
// // // // //     res.status(500).send('Server error');
// // // // //   }
// // // // // });
// // // // // // POST to save a new message
// // // // // router.post('/messages', async (req, res) => {
// // // // //   const { conversation_id, sender_id, content, type = 'text' } = req.body;
  
// // // // //   if (!conversation_id || !sender_id || !content) {
// // // // //     return res.status(400).json({ msg: 'Conversation ID, sender ID, and content are required.' });
// // // // //   }

// // // // //   try {
// // // // //     const [result] = await db.query(
// // // // //       'INSERT INTO messages (conversation_id, sender_id, content, type) VALUES (?, ?, ?, ?)',
// // // // //       [conversation_id, sender_id, content, type]
// // // // //     );

// // // // //     // Fetch the created message with user details
// // // // //     const [messages] = await db.query(
// // // // //       `SELECT m.id, m.content, m.created_at, m.type, u.username, u.profile_picture_url, m.sender_id 
// // // // //        FROM messages m 
// // // // //        JOIN users u ON m.sender_id = u.id 
// // // // //        WHERE m.id = ?`,
// // // // //       [result.insertId]
// // // // //     );

// // // // //     res.status(201).json(messages[0]);
// // // // //   } catch (err) {
// // // // //     console.error('Error saving message:', err);
// // // // //     res.status(500).send('Server error');
// // // // //   }
// // // // // });
// // // // // // Get unread message count
// // // // // router.get('/messages/unread/:userId', async (req, res) => {
// // // // //   const { userId } = req.params;

// // // // //   try {
// // // // //     const [result] = await db.query(
// // // // //       `SELECT COUNT(*) as unreadCount 
// // // // //        FROM messages m
// // // // //        JOIN conversation_participants cp ON m.conversation_id = cp.conversation_id
// // // // //        WHERE cp.user_id = ? AND m.sender_id != ? AND m.is_read = FALSE`,
// // // // //       [userId, userId]
// // // // //     );

// // // // //     res.json({ unreadCount: result[0].unreadCount });
// // // // //   } catch (err) {
// // // // //     console.error('Error fetching unread count:', err);
// // // // //     res.status(500).send('Server error');
// // // // //   }
// // // // // });
// // // // // router.post('/follows/request', async (req, res) => {
// // // // //     const { followerId, followedId } = req.body;
// // // // //     try {
// // // // //         // Check if the request already exists or they already follow each other
// // // // //         const [existing] = await db.query('SELECT * FROM follows WHERE follower_id = ? AND followed_id = ?', [followerId, followedId]);
// // // // //         if (existing.length > 0) {
// // // // //             return res.status(400).json({ msg: 'Follow request already sent or user already followed.' });
// // // // //         }
        
// // // // //         await db.query('INSERT INTO follows (follower_id, followed_id) VALUES (?, ?)', [followerId, followedId]);
// // // // //         res.status(201).json({ msg: 'Follow request sent successfully.' });
// // // // //     } catch (err) {
// // // // //         console.error('Error sending follow request:', err);
// // // // //         res.status(500).send('Server error');
// // // // //     }
    
// // // // // });

// // // // // module.exports = router;
// // // // const express = require('express');
// // // // const db = require('../config/db');

// // // // const router = express.Router();

// // // // // =============================================
// // // // // USER APIs
// // // // // =============================================

// // // // // GET user profile by ID
// // // // router.get('/users/:userId', async (req, res) => {
// // // //     const { userId } = req.params;
// // // //     try {
// // // //         const [user] = await db.query(
// // // //             'SELECT id, username, email, bio, profile_picture_url FROM users WHERE id = ?',
// // // //             [userId]
// // // //         );
// // // //         if (user.length === 0) {
// // // //             return res.status(404).json({ msg: 'User not found.' });
// // // //         }
// // // //         res.json(user[0]);
// // // //     } catch (err) {
// // // //         console.error('Error fetching user profile:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // GET user profile by username for search
// // // // router.get('/users/search', async (req, res) => {
// // // //     const { q, currentUserId } = req.query;
// // // //     if (!q) {
// // // //         return res.status(400).json({ msg: 'Search query is required' });
// // // //     }
// // // //     try {
// // // //         const [users] = await db.query(
// // // //             'SELECT id, username, profile_picture_url, bio FROM users WHERE username LIKE ? AND id != ? LIMIT 10',
// // // //             [`%${q}%`, currentUserId || 0]
// // // //         );
// // // //         res.json(users);
// // // //     } catch (err) {
// // // //         console.error('Error searching for users:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // =============================================
// // // // // FOLLOW SYSTEM APIs
// // // // // =============================================

// // // // // GET follow status
// // // // router.get('/follows/:followerId/:followedId', async (req, res) => {
// // // //     const { followerId, followedId } = req.params;
    
// // // //     // Prevent self-follow
// // // //     if (followerId === followedId) {
// // // //         return res.status(400).json({ msg: 'Cannot follow yourself.' });
// // // //     }
    
// // // //     try {
// // // //         const [result] = await db.query(
// // // //             'SELECT is_accepted FROM follows WHERE follower_id = ? AND followed_id = ?',
// // // //             [followerId, followedId]
// // // //         );
// // // //         if (result.length > 0 && result[0].is_accepted) {
// // // //             return res.status(200).json({ isFollowing: true });
// // // //         }
// // // //         if (result.length > 0 && !result[0].is_accepted) {
// // // //             return res.status(200).json({ isFollowing: false, status: 'pending' });
// // // //         }
// // // //         res.status(200).json({ isFollowing: false });
// // // //     } catch (err) {
// // // //         console.error('Error fetching follow status:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // GET all pending follow requests for a user
// // // // // GET user profile by username for search
// // // // router.get('/users/search', async (req, res) => {
// // // //     const { q, currentUserId } = req.query;
// // // //     if (!q) {
// // // //         return res.status(400).json({ msg: 'Search query is required' });
// // // //     }
// // // //     try {
// // // //         const [users] = await db.query(
// // // //             'SELECT id, username, profile_picture_url, bio FROM users WHERE username LIKE ? AND id != ? LIMIT 10',
// // // //             [`%${q}%`, currentUserId || 0]
// // // //         );
// // // //         res.json(users);
// // // //     } catch (err) {
// // // //         console.error('Error searching for users:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // Send a follow request
// // // // router.post('/follows/request', async (req, res) => {
// // // //     const { followerId, followedId } = req.body;
    
// // // //     // Prevent self-follow
// // // //     if (followerId === followedId) {
// // // //         return res.status(400).json({ msg: 'Cannot follow yourself.' });
// // // //     }
    
// // // //     try {
// // // //         // Check if the request already exists or they already follow each other
// // // //         const [existing] = await db.query(
// // // //             'SELECT * FROM follows WHERE follower_id = ? AND followed_id = ?', 
// // // //             [followerId, followedId]
// // // //         );
        
// // // //         if (existing.length > 0) {
// // // //             if (existing[0].is_accepted) {
// // // //                 return res.status(400).json({ msg: 'You are already following this user.' });
// // // //             }
// // // //             return res.status(400).json({ msg: 'Follow request already sent.' });
// // // //         }
        
// // // //         await db.query(
// // // //             'INSERT INTO follows (follower_id, followed_id) VALUES (?, ?)', 
// // // //             [followerId, followedId]
// // // //         );
// // // //         res.status(201).json({ msg: 'Follow request sent successfully.' });
// // // //     } catch (err) {
// // // //         console.error('Error sending follow request:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // Accept a follow request
// // // // router.post('/follows/accept', async (req, res) => {
// // // //     const { followerId, followedId } = req.body;
    
// // // //     // Prevent self-follow
// // // //     if (followerId === followedId) {
// // // //         return res.status(400).json({ msg: 'Invalid request.' });
// // // //     }
    
// // // //     try {
// // // //         await db.query(
// // // //             'UPDATE follows SET is_accepted = TRUE WHERE follower_id = ? AND followed_id = ?',
// // // //             [followerId, followedId]
// // // //         );
// // // //         res.status(200).json({ msg: 'Follow request accepted.' });
// // // //     } catch (err) {
// // // //         console.error('Error accepting follow request:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // =============================================
// // // // // CONVERSATION APIs
// // // // // =============================================

// // // // // GET all conversations for a specific user
// // // // router.get('/conversations/:userId', async (req, res) => {
// // // //     const { userId } = req.params;
// // // //     try {
// // // //         const [conversations] = await db.query(
// // // //             `SELECT 
// // // //                 c.id, 
// // // //                 u.id as otherParticipantId,
// // // //                 u.username,
// // // //                 u.profile_picture_url,
// // // //                 (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as lastMessage,
// // // //                 (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as lastMessageTime,
// // // //                 (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id AND sender_id != ? AND is_read = FALSE) as unreadCount
// // // //              FROM conversations c
// // // //              JOIN conversation_participants cp1 ON c.id = cp1.conversation_id
// // // //              JOIN conversation_participants cp2 ON c.id = cp2.conversation_id
// // // //              JOIN users u ON u.id = cp2.user_id
// // // //              WHERE cp1.user_id = ? 
// // // //              AND cp2.user_id != ?`,
// // // //             [userId, userId, userId]
// // // //         );
// // // //         res.json(conversations);
// // // //     } catch (err) {
// // // //         console.error('Error fetching conversations:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // POST to create a new conversation
// // // // router.post('/conversations/create', async (req, res) => {
// // // //     const { user1Id, user2Id } = req.body;
    
// // // //     // Prevent self-conversation
// // // //     if (user1Id === user2Id) {
// // // //         return res.status(400).json({ msg: 'Cannot create conversation with yourself.' });
// // // //     }
    
// // // //     try {
// // // //         // Check if a conversation already exists between the two users
// // // //         const [existingConvo] = await db.query(
// // // //             `SELECT cp.conversation_id FROM conversation_participants cp
// // // //              JOIN conversation_participants cp2 ON cp.conversation_id = cp2.conversation_id
// // // //              WHERE cp.user_id = ? AND cp2.user_id = ?`,
// // // //             [user1Id, user2Id]
// // // //         );
        
// // // //         if (existingConvo.length > 0) {
// // // //             return res.status(200).json({ 
// // // //                 msg: 'Conversation already exists.',
// // // //                 conversationId: existingConvo[0].conversation_id
// // // //             });
// // // //         }
        
// // // //         // If no conversation exists, create a new one
// // // //         const [newConvo] = await db.query('INSERT INTO conversations () VALUES ()');
// // // //         const conversationId = newConvo.insertId;

// // // //         // Add both users to the new conversation
// // // //         await db.query(
// // // //             'INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?), (?, ?)',
// // // //             [conversationId, user1Id, conversationId, user2Id]
// // // //         );

// // // //         res.status(201).json({ msg: 'Conversation created successfully.', conversationId });
// // // //     } catch (err) {
// // // //         console.error('Error creating conversation:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // DELETE a conversation
// // // // router.delete('/conversations/:conversationId', async (req, res) => {
// // // //     const { conversationId } = req.params;
// // // //     const { userId } = req.body;

// // // //     try {
// // // //         // Verify user is participant
// // // //         const [participants] = await db.query(
// // // //             'SELECT * FROM conversation_participants WHERE conversation_id = ? AND user_id = ?',
// // // //             [conversationId, userId]
// // // //         );

// // // //         if (participants.length === 0) {
// // // //             return res.status(403).json({ msg: 'Not authorized to delete this conversation.' });
// // // //         }

// // // //         await db.query('DELETE FROM messages WHERE conversation_id = ?', [conversationId]);
// // // //         await db.query('DELETE FROM conversation_participants WHERE conversation_id = ?', [conversationId]);
// // // //         await db.query('DELETE FROM conversations WHERE id = ?', [conversationId]);

// // // //         res.json({ msg: 'Conversation deleted successfully.' });
// // // //     } catch (err) {
// // // //         console.error('Error deleting conversation:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // =============================================
// // // // // MESSAGE APIs
// // // // // =============================================

// // // // // GET messages for a specific conversation
// // // // router.get('/messages/:conversationId', async (req, res) => {
// // // //     const { conversationId } = req.params;
// // // //     try {
// // // //         const [messages] = await db.query(
// // // //             'SELECT m.id, m.content, m.created_at, u.username, u.profile_picture_url, m.sender_id FROM messages m JOIN users u ON m.sender_id = u.id WHERE m.conversation_id = ? ORDER BY m.created_at ASC',
// // // //             [conversationId]
// // // //         );
// // // //         res.json(messages);
// // // //     } catch (err) {
// // // //         console.error('Error fetching messages:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // POST to save a new message
// // // // router.post('/messages', async (req, res) => {
// // // //     const { conversation_id, sender_id, content, type = 'text' } = req.body;
    
// // // //     if (!conversation_id || !sender_id || !content) {
// // // //         return res.status(400).json({ msg: 'Conversation ID, sender ID, and content are required.' });
// // // //     }

// // // //     try {
// // // //         // Verify user is part of the conversation
// // // //         const [participants] = await db.query(
// // // //             'SELECT * FROM conversation_participants WHERE conversation_id = ? AND user_id = ?',
// // // //             [conversation_id, sender_id]
// // // //         );

// // // //         if (participants.length === 0) {
// // // //             return res.status(403).json({ msg: 'Not authorized to send messages in this conversation.' });
// // // //         }

// // // //         const [result] = await db.query(
// // // //             'INSERT INTO messages (conversation_id, sender_id, content, type) VALUES (?, ?, ?, ?)',
// // // //             [conversation_id, sender_id, content, type]
// // // //         );

// // // //         // Fetch the created message with user details
// // // //         const [messages] = await db.query(
// // // //             `SELECT m.id, m.content, m.created_at, m.type, u.username, u.profile_picture_url, m.sender_id 
// // // //              FROM messages m 
// // // //              JOIN users u ON m.sender_id = u.id 
// // // //              WHERE m.id = ?`,
// // // //             [result.insertId]
// // // //         );

// // // //         res.status(201).json(messages[0]);
// // // //     } catch (err) {
// // // //         console.error('Error saving message:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // Mark messages as read
// // // // router.put('/messages/read', async (req, res) => {
// // // //     const { conversationId, userId } = req.body;

// // // //     try {
// // // //         await db.query(
// // // //             'UPDATE messages SET is_read = TRUE WHERE conversation_id = ? AND sender_id != ? AND is_read = FALSE',
// // // //             [conversationId, userId]
// // // //         );

// // // //         res.json({ msg: 'Messages marked as read.' });
// // // //     } catch (err) {
// // // //         console.error('Error marking messages as read:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // // Get unread message count
// // // // router.get('/messages/unread/:userId', async (req, res) => {
// // // //     const { userId } = req.params;

// // // //     try {
// // // //         const [result] = await db.query(
// // // //             `SELECT COUNT(*) as unreadCount 
// // // //              FROM messages m
// // // //              JOIN conversation_participants cp ON m.conversation_id = cp.conversation_id
// // // //              WHERE cp.user_id = ? AND m.sender_id != ? AND m.is_read = FALSE`,
// // // //             [userId, userId]
// // // //         );

// // // //         res.json({ unreadCount: result[0].unreadCount });
// // // //     } catch (err) {
// // // //         console.error('Error fetching unread count:', err);
// // // //         res.status(500).send('Server error');
// // // //     }
// // // // });

// // // // module.exports = router;
// // // // ... (The rest of your imports and setup)

// // // // =============================================
// // // // USER APIs
// // // // =============================================

// // // // GET user profile by ID
// // // const express = require('express');
// // // const router = express.Router();
// // // router.get('/users/:userId', async (req, res) => {
// // //   const { userId } = req.params;
// // //   try {
// // //       const [user] = await db.query(
// // //           'SELECT id, username, email, bio, profile_picture_url FROM users WHERE id = ?',
// // //           [userId]
// // //       );
// // //       if (user.length === 0) {
// // //           return res.status(404).json({ msg: 'User not found.' });
// // //       }
// // //       res.json(user[0]);
// // //   } catch (err) {
// // //       console.error('Error fetching user profile:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // // GET user profile by username for search
// // // router.get('/users/search', async (req, res) => {
// // //   const { q, currentUserId } = req.query;
// // //   if (!q) {
// // //       return res.status(400).json({ msg: 'Search query is required' });
// // //   }
// // //   try {
// // //       const [users] = await db.query(
// // //           'SELECT id, username, profile_picture_url, bio FROM users WHERE username LIKE ? AND id != ? LIMIT 10',
// // //           [`%${q}%`, currentUserId || 0]
// // //       );
// // //       res.json(users);
// // //   } catch (err) {
// // //       console.error('Error searching for users:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // // =============================================
// // // // FOLLOW SYSTEM APIs
// // // // =============================================

// // // // GET all pending follow requests for a user
// // // router.get('/follows/pending/:userId', async (req, res) => {
// // //   const { userId } = req.params;
// // //   try {
// // //       const [requests] = await db.query(
// // //           `SELECT u.id as follower_id, u.username, u.profile_picture_url
// // //            FROM follows f
// // //            JOIN users u ON f.follower_id = u.id
// // //            WHERE f.followed_id = ? AND f.is_accepted = FALSE`,
// // //           [userId]
// // //       );
// // //       res.json(requests);
// // //   } catch (err) {
// // //       console.error('Error fetching pending requests:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // // Send a follow request
// // // router.post('/follows/request', async (req, res) => {
// // //   const { followerId, followedId } = req.body;
// // //   if (followerId === followedId) {
// // //       return res.status(400).json({ msg: 'Cannot follow yourself.' });
// // //   }
// // //   try {
// // //       const [existing] = await db.query(
// // //           'SELECT * FROM follows WHERE follower_id = ? AND followed_id = ?',
// // //           [followerId, followedId]
// // //       );
// // //       if (existing.length > 0) {
// // //           if (existing[0].is_accepted) {
// // //               return res.status(400).json({ msg: 'You are already following this user.' });
// // //           }
// // //           return res.status(400).json({ msg: 'Follow request already sent.' });
// // //       }
// // //       await db.query(
// // //           'INSERT INTO follows (follower_id, followed_id) VALUES (?, ?)',
// // //           [followerId, followedId]
// // //       );
// // //       res.status(201).json({ msg: 'Follow request sent successfully.' });
// // //   } catch (err) {
// // //       console.error('Error sending follow request:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // // Accept a follow request
// // // router.post('/follows/accept', async (req, res) => {
// // //   const { followerId, followedId } = req.body;
// // //   if (followerId === followedId) {
// // //       return res.status(400).json({ msg: 'Invalid request.' });
// // //   }
// // //   try {
// // //       await db.query(
// // //           'UPDATE follows SET is_accepted = TRUE WHERE follower_id = ? AND followed_id = ?',
// // //           [followerId, followedId]
// // //       );
// // //       res.status(200).json({ msg: 'Follow request accepted.' });
// // //   } catch (err) {
// // //       console.error('Error accepting follow request:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // // =============================================
// // // // CONVERSATION APIs
// // // // =============================================

// // // // GET all conversations for a specific user
// // // router.get('/conversations/:userId', async (req, res) => {
// // //   const { userId } = req.params;
// // //   try {
// // //       const [conversations] = await db.query(
// // //           `SELECT
// // //               c.id,
// // //               u.id as otherParticipantId,
// // //               u.username,
// // //               u.profile_picture_url,
// // //               (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as lastMessage,
// // //               (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as lastMessageTime,
// // //               (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id AND sender_id != ? AND is_read = FALSE) as unreadCount
// // //            FROM conversations c
// // //            JOIN conversation_participants cp1 ON c.id = cp1.conversation_id
// // //            JOIN conversation_participants cp2 ON c.id = cp2.conversation_id
// // //            JOIN users u ON u.id = cp2.user_id
// // //            WHERE cp1.user_id = ?
// // //            AND cp2.user_id != ?`,
// // //           [userId, userId, userId]
// // //       );
// // //       res.json(conversations);
// // //   } catch (err) {
// // //       console.error('Error fetching conversations:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // // POST to create a new conversation
// // // router.post('/conversations/create', async (req, res) => {
// // //   const { user1Id, user2Id } = req.body;
// // //   if (user1Id === user2Id) {
// // //       return res.status(400).json({ msg: 'Cannot create conversation with yourself.' });
// // //   }
// // //   try {
// // //       const [existingConvo] = await db.query(
// // //           `SELECT cp.conversation_id FROM conversation_participants cp
// // //            JOIN conversation_participants cp2 ON cp.conversation_id = cp2.conversation_id
// // //            WHERE cp.user_id = ? AND cp2.user_id = ?`,
// // //           [user1Id, user2Id]
// // //       );
// // //       if (existingConvo.length > 0) {
// // //           return res.status(200).json({
// // //               msg: 'Conversation already exists.',
// // //               conversationId: existingConvo[0].conversation_id
// // //           });
// // //       }
// // //       const [newConvo] = await db.query('INSERT INTO conversations () VALUES ()');
// // //       const conversationId = newConvo.insertId;
// // //       await db.query(
// // //           'INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?), (?, ?)',
// // //           [conversationId, user1Id, conversationId, user2Id]
// // //       );
// // //       res.status(201).json({ msg: 'Conversation created successfully.', conversationId });
// // //   } catch (err) {
// // //       console.error('Error creating conversation:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // // DELETE a conversation
// // // router.delete('/conversations/:conversationId', async (req, res) => {
// // //   const { conversationId } = req.params;
// // //   const { userId } = req.body;
// // //   try {
// // //       const [participants] = await db.query(
// // //           'SELECT * FROM conversation_participants WHERE conversation_id = ? AND user_id = ?',
// // //           [conversationId, userId]
// // //       );
// // //       if (participants.length === 0) {
// // //           return res.status(403).json({ msg: 'Not authorized to delete this conversation.' });
// // //       }
// // //       await db.query('DELETE FROM messages WHERE conversation_id = ?', [conversationId]);
// // //       await db.query('DELETE FROM conversation_participants WHERE conversation_id = ?', [conversationId]);
// // //       await db.query('DELETE FROM conversations WHERE id = ?', [conversationId]);
// // //       res.json({ msg: 'Conversation deleted successfully.' });
// // //   } catch (err) {
// // //       console.error('Error deleting conversation:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // // =============================================
// // // // MESSAGE APIs
// // // // =============================================

// // // // GET messages for a specific conversation
// // // router.get('/messages/:conversationId', async (req, res) => {
// // //   const { conversationId } = req.params;
// // //   try {
// // //       const [messages] = await db.query(
// // //           'SELECT m.id, m.content, m.created_at, u.username, u.profile_picture_url, m.sender_id FROM messages m JOIN users u ON m.sender_id = u.id WHERE m.conversation_id = ? ORDER BY m.created_at ASC',
// // //           [conversationId]
// // //       );
// // //       res.json(messages);
// // //   } catch (err) {
// // //       console.error('Error fetching messages:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // // POST to save a new message
// // // router.post('/messages', async (req, res) => {
// // //   const { conversation_id, sender_id, content, type = 'text' } = req.body;
// // //   if (!conversation_id || !sender_id || !content) {
// // //       return res.status(400).json({ msg: 'Conversation ID, sender ID, and content are required.' });
// // //   }
// // //   try {
// // //       const [participants] = await db.query(
// // //           'SELECT * FROM conversation_participants WHERE conversation_id = ? AND user_id = ?',
// // //           [conversation_id, sender_id]
// // //       );
// // //       if (participants.length === 0) {
// // //           return res.status(403).json({ msg: 'Not authorized to send messages in this conversation.' });
// // //       }
// // //       const [result] = await db.query(
// // //           'INSERT INTO messages (conversation_id, sender_id, content, type) VALUES (?, ?, ?, ?)',
// // //           [conversation_id, sender_id, content, type]
// // //       );
// // //       const [messages] = await db.query(
// // //           `SELECT m.id, m.content, m.created_at, m.type, u.username, u.profile_picture_url, m.sender_id
// // //            FROM messages m
// // //            JOIN users u ON m.sender_id = u.id
// // //            WHERE m.id = ?`,
// // //           [result.insertId]
// // //       );
// // //       res.status(201).json(messages[0]);
// // //   } catch (err) {
// // //       console.error('Error saving message:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // // Mark messages as read
// // // router.put('/messages/read', async (req, res) => {
// // //   const { conversationId, userId } = req.body;
// // //   try {
// // //       await db.query(
// // //           'UPDATE messages SET is_read = TRUE WHERE conversation_id = ? AND sender_id != ? AND is_read = FALSE',
// // //           [conversationId, userId]
// // //       );
// // //       res.json({ msg: 'Messages marked as read.' });
// // //   } catch (err) {
// // //       console.error('Error marking messages as read:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // // Get unread message count
// // // router.get('/messages/unread/:userId', async (req, res) => {
// // //   const { userId } = req.params;
// // //   try {
// // //       const [result] = await db.query(
// // //           `SELECT COUNT(*) as unreadCount
// // //            FROM messages m
// // //            JOIN conversation_participants cp ON m.conversation_id = cp.conversation_id
// // //            WHERE cp.user_id = ? AND m.sender_id != ? AND m.is_read = FALSE`,
// // //           [userId, userId]
// // //       );
// // //       res.json({ unreadCount: result[0].unreadCount });
// // //   } catch (err) {
// // //       console.error('Error fetching unread count:', err);
// // //       res.status(500).send('Server error');
// // //   }
// // // });

// // // module.exports = router;
// // const express = require('express');
// // const router = express.Router();
// // const db = require('../config/db');

// // // ======================= USERS =======================

// // // Get user by ID
// // router.get('/users/:userId', async (req, res) => {
// //   try {
// //     const [rows] = await db.query(
// //       'SELECT id, username, email, bio, profile_picture_url FROM users WHERE id = ?',
// //       [req.params.userId]
// //     );
// //     if (rows.length === 0) return res.status(404).json({ msg: 'User not found' });
// //     res.json(rows[0]);
// //   } catch (err) {
// //     console.error('Error fetching user:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // // Search users
// // router.get('/users/search', async (req, res) => {
// //   const { q, currentUserId } = req.query;
// //   if (!q) return res.status(400).json({ msg: 'Search query is required' });
// //   try {
// //     const [rows] = await db.query(
// //       'SELECT id, username, profile_picture_url, bio FROM users WHERE username LIKE ? AND id != ? LIMIT 10',
// //       [`%${q}%`, currentUserId || 0]
// //     );
// //     res.json(rows);
// //   } catch (err) {
// //     console.error('Error searching users:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // // ======================= FOLLOWS =======================

// // // Pending follow requests
// // router.get('/follows/pending/:userId', async (req, res) => {
// //   try {
// //     const [rows] = await db.query(
// //       `SELECT u.id as follower_id, u.username, u.profile_picture_url
// //        FROM follows f
// //        JOIN users u ON f.follower_id = u.id
// //        WHERE f.followed_id = ? AND f.is_accepted = FALSE`,
// //       [req.params.userId]
// //     );
// //     res.json(rows);
// //   } catch (err) {
// //     console.error('Error fetching pending requests:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // // Send follow request
// // router.post('/follows/request', async (req, res) => {
// //   const { followerId, followedId } = req.body;
// //   if (followerId === followedId) return res.status(400).json({ msg: 'Cannot follow yourself' });

// //   try {
// //     const [existing] = await db.query(
// //       'SELECT * FROM follows WHERE follower_id = ? AND followed_id = ?',
// //       [followerId, followedId]
// //     );
// //     if (existing.length > 0) {
// //       return res.status(400).json({
// //         msg: existing[0].is_accepted ? 'Already following' : 'Request already sent'
// //       });
// //     }
// //     await db.query(
// //       'INSERT INTO follows (follower_id, followed_id) VALUES (?, ?)',
// //       [followerId, followedId]
// //     );
// //     res.status(201).json({ msg: 'Follow request sent' });
// //   } catch (err) {
// //     console.error('Error sending request:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // // Accept follow request
// // router.post('/follows/accept', async (req, res) => {
// //   const { followerId, followedId } = req.body;
// //   try {
// //     await db.query(
// //       'UPDATE follows SET is_accepted = TRUE WHERE follower_id = ? AND followed_id = ?',
// //       [followerId, followedId]
// //     );
// //     res.json({ msg: 'Request accepted' });
// //   } catch (err) {
// //     console.error('Error accepting request:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // // ======================= CONVERSATIONS =======================

// // // Get conversations for user
// // router.get('/conversations/:userId', async (req, res) => {
// //   const { userId } = req.params;
// //   try {
// //     const [rows] = await db.query(
// //       `SELECT
// //           c.id,
// //           u.id as otherParticipantId,
// //           u.username,
// //           u.profile_picture_url,
// //           (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as lastMessage,
// //           (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as lastMessageTime,
// //           (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id AND sender_id != ? AND is_read = FALSE) as unreadCount
// //        FROM conversations c
// //        JOIN conversation_participants cp1 ON c.id = cp1.conversation_id
// //        JOIN conversation_participants cp2 ON c.id = cp2.conversation_id
// //        JOIN users u ON u.id = cp2.user_id
// //        WHERE cp1.user_id = ? AND cp2.user_id != ?`,
// //       [userId, userId, userId]
// //     );
// //     res.json(rows);
// //   } catch (err) {
// //     console.error('Error fetching conversations:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // // Create conversation
// // router.post('/conversations/create', async (req, res) => {
// //   const { user1Id, user2Id } = req.body;
// //   if (user1Id === user2Id) return res.status(400).json({ msg: 'Cannot create with yourself' });

// //   try {
// //     const [existing] = await db.query(
// //       `SELECT cp1.conversation_id
// //        FROM conversation_participants cp1
// //        JOIN conversation_participants cp2 ON cp1.conversation_id = cp2.conversation_id
// //        WHERE cp1.user_id = ? AND cp2.user_id = ?`,
// //       [user1Id, user2Id]
// //     );
// //     if (existing.length > 0) {
// //       return res.json({ msg: 'Conversation exists', conversationId: existing[0].conversation_id });
// //     }

// //     const [newConvo] = await db.query('INSERT INTO conversations (created_at) VALUES (NOW())');
// //     const conversationId = newConvo.insertId;

// //     await db.query(
// //       'INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?), (?, ?)',
// //       [conversationId, user1Id, conversationId, user2Id]
// //     );

// //     res.status(201).json({ msg: 'Conversation created', conversationId });
// //   } catch (err) {
// //     console.error('Error creating conversation:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // // Delete conversation
// // router.delete('/conversations/:conversationId', async (req, res) => {
// //   const { conversationId } = req.params;
// //   const { userId } = req.body;
// //   try {
// //     const [check] = await db.query(
// //       'SELECT * FROM conversation_participants WHERE conversation_id = ? AND user_id = ?',
// //       [conversationId, userId]
// //     );
// //     if (check.length === 0) return res.status(403).json({ msg: 'Not authorized' });

// //     await db.query('DELETE FROM messages WHERE conversation_id = ?', [conversationId]);
// //     await db.query('DELETE FROM conversation_participants WHERE conversation_id = ?', [conversationId]);
// //     await db.query('DELETE FROM conversations WHERE id = ?', [conversationId]);

// //     res.json({ msg: 'Conversation deleted' });
// //   } catch (err) {
// //     console.error('Error deleting conversation:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // // ======================= MESSAGES =======================

// // // Get messages
// // router.get('/messages/:conversationId', async (req, res) => {
// //   try {
// //     const [rows] = await db.query(
// //       `SELECT m.id, m.content, m.created_at, m.type, u.username, u.profile_picture_url, m.sender_id
// //        FROM messages m
// //        JOIN users u ON m.sender_id = u.id
// //        WHERE m.conversation_id = ?
// //        ORDER BY m.created_at ASC`,
// //       [req.params.conversationId]
// //     );
// //     res.json(rows);
// //   } catch (err) {
// //     console.error('Error fetching messages:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // // Send message
// // router.post('/messages', async (req, res) => {
// //   const { conversation_id, sender_id, content, type = 'text' } = req.body;
// //   if (!conversation_id || !sender_id || !content)
// //     return res.status(400).json({ msg: 'Conversation ID, sender ID, content required' });

// //   try {
// //     const [check] = await db.query(
// //       'SELECT * FROM conversation_participants WHERE conversation_id = ? AND user_id = ?',
// //       [conversation_id, sender_id]
// //     );
// //     if (check.length === 0) return res.status(403).json({ msg: 'Not authorized' });

// //     const [insert] = await db.query(
// //       'INSERT INTO messages (conversation_id, sender_id, content, type) VALUES (?, ?, ?, ?)',
// //       [conversation_id, sender_id, content, type]
// //     );

// //     const [msg] = await db.query(
// //       `SELECT m.id, m.content, m.created_at, m.type, u.username, u.profile_picture_url, m.sender_id
// //        FROM messages m
// //        JOIN users u ON m.sender_id = u.id
// //        WHERE m.id = ?`,
// //       [insert.insertId]
// //     );

// //     res.status(201).json(msg[0]);
// //   } catch (err) {
// //     console.error('Error saving message:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // // Mark messages as read
// // router.put('/messages/read', async (req, res) => {
// //   const { conversationId, userId } = req.body;
// //   try {
// //     await db.query(
// //       'UPDATE messages SET is_read = TRUE WHERE conversation_id = ? AND sender_id != ? AND is_read = FALSE',
// //       [conversationId, userId]
// //     );
// //     res.json({ msg: 'Marked as read' });
// //   } catch (err) {
// //     console.error('Error marking read:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // // Unread count
// // router.get('/messages/unread/:userId', async (req, res) => {
// //   try {
// //     const [rows] = await db.query(
// //       `SELECT COUNT(*) as unreadCount
// //        FROM messages m
// //        JOIN conversation_participants cp ON m.conversation_id = cp.conversation_id
// //        WHERE cp.user_id = ? AND m.sender_id != ? AND m.is_read = FALSE`,
// //       [req.params.userId, req.params.userId]
// //     );
// //     res.json({ unreadCount: rows[0].unreadCount });
// //   } catch (err) {
// //     console.error('Error unread count:', err);
// //     res.status(500).send('Server error');
// //   }
// // });

// // module.exports = router;

// // routes/social.js
// const express = require('express');
// const db = require('../config/db');
// const router = express.Router();

// /**
//  * @swagger
//  * tags:
//  *   - name: Users
//  *     description: User management endpoints
//  *   - name: Follows
//  *     description: Follow/unfollow, pending requests
//  *   - name: Conversations
//  *     description: Conversation and participants management
//  *   - name: Messages
//  *     description: Messaging operations
//  */

// /**
//  * @swagger
//  * /social/users:
//  *   get:
//  *     summary: Get all users
//  *     tags: [Users]
//  *     responses:
//  *       200:
//  *         description: Array of users
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: array
//  *               items:
//  *                 $ref: '#/components/schemas/User'
//  */
// router.get('/users', async (req, res) => {
//   try {
//     const [rows] = await db.query('SELECT id, username, email, bio, profile_picture_url, created_at FROM users');
//     res.json(rows);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/users:
//  *   post:
//  *     summary: Create a new user
//  *     tags: [Users]
//  *     requestBody:
//  *       description: New user object
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             $ref: '#/components/schemas/NewUser'
//  *     responses:
//  *       201:
//  *         description: Created user
//  *         content:
//  *           application/json:
//  *             schema:
//  *               $ref: '#/components/schemas/User'
//  *       400:
//  *         description: Validation error
//  */
// router.post('/users', async (req, res) => {
//   const { username, email, password, bio = null, profile_picture_url = null } = req.body;
//   if (!username || !email || !password) return res.status(400).json({ error: 'username,email,password required' });
//   try {
//     const [result] = await db.query(
//       'INSERT INTO users (username, email, password, bio, profile_picture_url) VALUES (?, ?, ?, ?, ?)',
//       [username, email, password, bio, profile_picture_url]
//     );
//     const [rows] = await db.query('SELECT id, username, email, bio, profile_picture_url, created_at FROM users WHERE id = ?', [result.insertId]);
//     res.status(201).json(rows[0]);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/users/{id}:
//  *   get:
//  *     summary: Get user by ID
//  *     tags: [Users]
//  *     parameters:
//  *       - in: path
//  *         name: id
//  *         required: true
//  *         schema: { type: integer }
//  *         description: User ID
//  *     responses:
//  *       200:
//  *         description: User object
//  *         content:
//  *           application/json:
//  *             schema: { $ref: '#/components/schemas/User' }
//  *       404:
//  *         description: Not found
//  */
// router.get('/users/:id', async (req, res) => {
//   try {
//     const [rows] = await db.query('SELECT id, username, email, bio, profile_picture_url, created_at FROM users WHERE id = ?', [req.params.id]);
//     if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
//     res.json(rows[0]);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/users/{id}:
//  *   put:
//  *     summary: Update a user
//  *     tags: [Users]
//  *     parameters:
//  *       - in: path
//  *         name: id
//  *         required: true
//  *         schema: { type: integer }
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             $ref: '#/components/schemas/UpdateUser'
//  *     responses:
//  *       200:
//  *         description: Updated user object
//  */
// router.put('/users/:id', async (req, res) => {
//   const { username, email, bio, profile_picture_url } = req.body;
//   try {
//     await db.query(
//       'UPDATE users SET username = COALESCE(?, username), email = COALESCE(?, email), bio = COALESCE(?, bio), profile_picture_url = COALESCE(?, profile_picture_url) WHERE id = ?',
//       [username, email, bio, profile_picture_url, req.params.id]
//     );
//     const [rows] = await db.query('SELECT id, username, email, bio, profile_picture_url, created_at FROM users WHERE id = ?', [req.params.id]);
//     res.json(rows[0]);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/users/{id}:
//  *   delete:
//  *     summary: Delete a user
//  *     tags: [Users]
//  *     parameters:
//  *       - in: path
//  *         name: id
//  *         required: true
//  *         schema: { type: integer }
//  *     responses:
//  *       200:
//  *         description: Deletion success
//  *         content:
//  *           application/json:
//  *             schema:
//  *               $ref: '#/components/schemas/SuccessResponse'
//  */
// router.delete('/users/:id', async (req, res) => {
//   try {
//     await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
//     res.json({ msg: 'User deleted' });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });
// /*****************************
//  * FOLLOW ROUTES (robust)
//  *****************************/

// /**
//  * Normalize follower / following param names coming from client.
//  * Accepts follower_id, followerId, follower and
//  * following_id, followingId, followedId, followed_id, following.
//  */
// function normalizeFollowParams(body = {}, params = {}) {
//     // Try body first, then URL params
//     const followerId =
//       body.follower_id ??
//       body.followerId ??
//       body.follower ??
//       params.followerId ??
//       params.follower_id ??
//       null;
  
//     const followingId =
//       body.following_id ??
//       body.followingId ??
//       body.followedId ??
//       body.followed_id ??
//       body.following ??
//       params.followingId ??
//       params.following_id ??
//       null;
  
//     // convert to number when possible
//     return {
//       followerId: followerId !== null ? Number(followerId) : null,
//       followingId: followingId !== null ? Number(followingId) : null
//     };
//   }
  
//   /**
//    * @swagger
//    * /social/follows:
//    *   post:
//    *     summary: Send a follow request (or follow)
//    *     tags: [Follows]
//    *     requestBody:
//    *       required: true
//    *       content:
//    *         application/json:
//    *           schema:
//    *             type: object
//    *             required: [follower_id, following_id]
//    *             properties:
//    *               follower_id: { type: integer }
//    *               following_id: { type: integer }
//    *     responses:
//    *       201:
//    *         description: Follow request created
//    */
//   async function handleCreateFollow(req, res) {
//     try {
//       const { followerId, followingId } = normalizeFollowParams(req.body, req.params);
  
//       if (!followerId || !followingId) {
//         return res.status(400).json({ error: 'follower_id and following_id are required.' });
//       }
//       if (followerId === followingId) {
//         return res.status(400).json({ error: 'Cannot follow yourself.' });
//       }
  
//       // check existing follow / request
//       const [existing] = await db.query(
//         'SELECT id, is_accepted FROM follows WHERE follower_id = ? AND following_id = ?',
//         [followerId, followingId]
//       );
  
//       if (existing.length > 0) {
//         const e = existing[0];
//         if (e.is_accepted) {
//           return res.status(400).json({ error: 'You are already following this user.' });
//         } else {
//           return res.status(400).json({ error: 'Follow request already sent.' });
//         }
//       }
  
//       // create new follow request (is_accepted default FALSE)
//       const [result] = await db.query(
//         'INSERT INTO follows (follower_id, following_id, is_accepted, created_at) VALUES (?, ?, FALSE, NOW())',
//         [followerId, followingId]
//       );
  
//       // fetch and return created row
//       const [rows] = await db.query(
//         'SELECT id, follower_id, following_id, is_accepted, created_at FROM follows WHERE id = ?',
//         [result.insertId]
//       );
  
//       return res.status(201).json(rows[0]);
//     } catch (err) {
//       // duplicate key might throw ER_DUP_ENTRY (if unique constraint exists)
//       if (err && err.code === 'ER_DUP_ENTRY') {
//         return res.status(400).json({ error: 'Follow request already exists.' });
//       }
//       console.error('Error in POST /follows:', err);
//       return res.status(500).json({ error: 'Server error' });
//     }
//   }
  
//   // main endpoint
//   router.post('/follows', handleCreateFollow);
//   // backward-compatible alias (old frontends)
//   router.post('/follows/request', handleCreateFollow);
  
//   /**
//    * @swagger
//    * /social/follows/{followerId}/{followingId}:
//    *   delete:
//    *     summary: Unfollow a user (delete follow relationship)
//    *     tags: [Follows]
//    *     parameters:
//    *       - in: path
//    *         name: followerId
//    *         required: true
//    *         schema: { type: integer }
//    *       - in: path
//    *         name: followingId
//    *         required: true
//    *         schema: { type: integer }
//    *     responses:
//    *       200:
//    *         description: Unfollow successful
//    */
//   router.delete('/follows/:followerId/:followingId', async (req, res) => {
//     try {
//       const followerId = Number(req.params.followerId);
//       const followingId = Number(req.params.followingId);
//       const [result] = await db.query(
//         'DELETE FROM follows WHERE follower_id = ? AND following_id = ?',
//         [followerId, followingId]
//       );
  
//       if (result.affectedRows === 0) {
//         return res.status(404).json({ error: 'Follow relationship not found.' });
//       }
  
//       res.json({ msg: 'Unfollowed' });
//     } catch (err) {
//       console.error('Error in DELETE /follows/:followerId/:followingId:', err);
//       res.status(500).json({ error: 'Server error' });
//     }
//   });
  
//   /**
//    * @swagger
//    * /social/follows/followers/{userId}:
//    *   get:
//    *     summary: Get followers for a user (accepted)
//    *     tags: [Follows]
//    */
//   router.get('/follows/followers/:userId', async (req, res) => {
//     try {
//       const userId = Number(req.params.userId);
//       const [rows] = await db.query(
//         `SELECT u.id, u.username, u.profile_picture_url
//          FROM follows f
//          JOIN users u ON f.follower_id = u.id
//          WHERE f.following_id = ? AND f.is_accepted = TRUE`,
//         [userId]
//       );
//       res.json(rows);
//     } catch (err) {
//       console.error('Error in GET /follows/followers/:userId:', err);
//       res.status(500).json({ error: 'Server error' });
//     }
//   });
  
//   /**
//    * @swagger
//    * /social/follows/following/{userId}:
//    *   get:
//    *     summary: Get users that a user is following (accepted)
//    *     tags: [Follows]
//    */
//   router.get('/follows/following/:userId', async (req, res) => {
//     try {
//       const userId = Number(req.params.userId);
//       const [rows] = await db.query(
//         `SELECT u.id, u.username, u.profile_picture_url
//          FROM follows f
//          JOIN users u ON f.following_id = u.id
//          WHERE f.follower_id = ? AND f.is_accepted = TRUE`,
//         [userId]
//       );
//       res.json(rows);
//     } catch (err) {
//       console.error('Error in GET /follows/following/:userId:', err);
//       res.status(500).json({ error: 'Server error' });
//     }
//   });
  
//   /**
//    * @swagger
//    * /social/follows/pending/{userId}:
//    *   get:
//    *     summary: Get pending follow requests for a user (requests where user is being followed)
//    *     tags: [Follows]
//    */
//   router.get('/follows/pending/:userId', async (req, res) => {
//     try {
//       const userId = Number(req.params.userId);
//       const [rows] = await db.query(
//         `SELECT f.id, f.follower_id, u.username, u.profile_picture_url, f.created_at
//          FROM follows f
//          JOIN users u ON f.follower_id = u.id
//          WHERE f.following_id = ? AND f.is_accepted = FALSE`,
//         [userId]
//       );
//       res.json(rows);
//     } catch (err) {
//       console.error('Error in GET /follows/pending/:userId:', err);
//       res.status(500).json({ error: 'Server error' });
//     }
//   });
  
//   /**
//    * @swagger
//    * /social/follows/accept:
//    *   post:
//    *     summary: Accept a follow request (set is_accepted = true)
//    *     tags: [Follows]
//    *     requestBody:
//    *       required: true
//    *       content:
//    *         application/json:
//    *           schema:
//    *             type: object
//    *             required: [follower_id, following_id]
//    *             properties:
//    *               follower_id: { type: integer }
//    *               following_id: { type: integer }
//    */
//   router.post('/follows/accept', async (req, res) => {
//     try {
//       const { followerId, followingId } = normalizeFollowParams(req.body, req.params);
//       if (!followerId || !followingId) return res.status(400).json({ error: 'follower_id & following_id required' });
  
//       const [result] = await db.query(
//         'UPDATE follows SET is_accepted = TRUE WHERE follower_id = ? AND following_id = ?',
//         [followerId, followingId]
//       );
  
//       if (result.affectedRows === 0) {
//         return res.status(404).json({ error: 'Follow request not found.' });
//       }
  
//       // Optionally return updated row
//       const [rows] = await db.query('SELECT id, follower_id, following_id, is_accepted, created_at FROM follows WHERE follower_id = ? AND following_id = ?', [followerId, followingId]);
//       res.json(rows[0]);
//     } catch (err) {
//       console.error('Error in POST /follows/accept:', err);
//       res.status(500).json({ error: 'Server error' });
//     }
//   });
  
// /**
//  * @swagger
//  * /social/conversations:
//  *   post:
//  *     summary: Create a conversation (private or group)
//  *     tags: [Conversations]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             $ref: '#/components/schemas/NewConversation'
//  *     responses:
//  *       201:
//  *         description: Conversation created
//  *         content:
//  *           application/json:
//  *             schema:
//  *               $ref: '#/components/schemas/Conversation'
//  */
// router.post('/conversations', async (req, res) => {
//   const { participants = [], title = null, is_group = false } = req.body;
//   if (!Array.isArray(participants) || participants.length < 1) return res.status(400).json({ error: 'participants array required' });
//   try {
//     const [conv] = await db.query('INSERT INTO conversations (title, is_group, created_at) VALUES (?, ?, NOW())', [title, is_group ? 1 : 0]);
//     const conversationId = conv.insertId;
//     const values = participants.map((p) => [conversationId, p]);
//     // Bulk insert participants
//     await db.query('INSERT INTO conversation_participants (conversation_id, user_id) VALUES ?', [values]);
//     const [created] = await db.query('SELECT id, title, is_group, created_at FROM conversations WHERE id = ?', [conversationId]);
//     res.status(201).json(created[0]);
//   } catch (err) {
//     // Fallback if mysql2 doesn't accept array-of-arrays bulk insert: do sequential inserts
//     if (err && err.code === 'ER_WRONG_VALUE_COUNT_ON_ROW') {
//       try {
//         const [conv2] = await db.query('INSERT INTO conversations (title, is_group, created_at) VALUES (?, ?, NOW())', [title, is_group ? 1 : 0]);
//         const conversationId = conv2.insertId;
//         for (const p of participants) {
//           await db.query('INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?)', [conversationId, p]);
//         }
//         const [created] = await db.query('SELECT id, title, is_group, created_at FROM conversations WHERE id = ?', [conversationId]);
//         res.status(201).json(created[0]);
//       } catch (e2) {
//         console.error(e2);
//         res.status(500).json({ error: 'Server error' });
//       }
//     } else {
//       console.error(err);
//       res.status(500).json({ error: 'Server error' });
//     }
//   }
// });

// /**
//  * @swagger
//  * /social/conversations/{userId}:
//  *   get:
//  *     summary: Get all conversations of a user (with last message preview & unread count)
//  *     tags: [Conversations]
//  *     parameters:
//  *       - in: path
//  *         name: userId
//  *         required: true
//  *         schema: { type: integer }
//  *     responses:
//  *       200:
//  *         description: Conversations list
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: array
//  *               items:
//  *                 type: object
//  *                 properties:
//  *                   conversation:
//  *                     $ref: '#/components/schemas/Conversation'
//  *                   lastMessage:
//  *                     $ref: '#/components/schemas/Message'
//  *                   unreadCount:
//  *                     type: integer
//  */
// router.get('/conversations/:userId', async (req, res) => {
//   const userId = req.params.userId;
//   try {
//     const [rows] = await db.query(
//       `SELECT c.id as conversation_id, c.title, c.is_group,
//               (SELECT m.content FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS lastMessage,
//               (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id AND m.sender_id != ? AND m.is_read = FALSE) AS unreadCount,
//               c.created_at
//        FROM conversations c
//        JOIN conversation_participants cp ON c.id = cp.conversation_id
//        WHERE cp.user_id = ?`,
//       [userId, userId]
//     );
//     res.json(rows);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/conversations/{conversationId}:
//  *   get:
//  *     summary: Get conversation details and participants
//  *     tags: [Conversations]
//  *     parameters:
//  *       - in: path
//  *         name: conversationId
//  *         required: true
//  *         schema: { type: integer }
//  */
// router.get('/conversations/details/:conversationId', async (req, res) => {
//   try {
//     const [conv] = await db.query('SELECT id, title, is_group, created_at FROM conversations WHERE id = ?', [req.params.conversationId]);
//     if (conv.length === 0) return res.status(404).json({ error: 'Conversation not found' });

//     const [participants] = await db.query(
//       `SELECT u.id, u.username, u.profile_picture_url
//        FROM conversation_participants cp
//        JOIN users u ON cp.user_id = u.id
//        WHERE cp.conversation_id = ?`,
//       [req.params.conversationId]
//     );
//     res.json({ ...conv[0], participants });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/conversations/{conversationId}:
//  *   put:
//  *     summary: Update conversation metadata (title, is_group)
//  *     tags: [Conversations]
//  *     parameters:
//  *       - in: path
//  *         name: conversationId
//  *         required: true
//  *         schema: { type: integer }
//  *     requestBody:
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               title: { type: string }
//  *               is_group: { type: boolean }
//  */
// router.put('/conversations/:conversationId', async (req, res) => {
//   const { title, is_group } = req.body;
//   try {
//     await db.query('UPDATE conversations SET title = COALESCE(?, title), is_group = COALESCE(?, is_group) WHERE id = ?', [title, is_group === undefined ? undefined : (is_group ? 1 : 0), req.params.conversationId]);
//     const [conv] = await db.query('SELECT id, title, is_group, created_at FROM conversations WHERE id = ?', [req.params.conversationId]);
//     res.json(conv[0]);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/conversations/{conversationId}:
//  *   delete:
//  *     summary: Delete a conversation (and its messages)
//  *     tags: [Conversations]
//  *     parameters:
//  *       - in: path
//  *         name: conversationId
//  *         required: true
//  *         schema: { type: integer }
//  */
// router.delete('/conversations/:conversationId', async (req, res) => {
//   try {
//     await db.query('DELETE FROM messages WHERE conversation_id = ?', [req.params.conversationId]);
//     await db.query('DELETE FROM conversation_participants WHERE conversation_id = ?', [req.params.conversationId]);
//     await db.query('DELETE FROM conversations WHERE id = ?', [req.params.conversationId]);
//     res.json({ msg: 'Conversation deleted' });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/conversations/{conversationId}/participants:
//  *   post:
//  *     summary: Add participant(s) to conversation (for group chats)
//  *     tags: [Conversations]
//  *     parameters:
//  *       - in: path
//  *         name: conversationId
//  *         required: true
//  *         schema: { type: integer }
//  *     requestBody:
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               participants:
//  *                 type: array
//  *                 items: { type: integer }
//  */
// router.post('/conversations/:conversationId/participants', async (req, res) => {
//   const { participants = [] } = req.body;
//   const conversationId = req.params.conversationId;
//   if (!Array.isArray(participants) || participants.length === 0) return res.status(400).json({ error: 'participants array required' });
//   try {
//     for (const p of participants) {
//       await db.query('INSERT IGNORE INTO conversation_participants (conversation_id, user_id) VALUES (?, ?)', [conversationId, p]);
//     }
//     const [rows] = await db.query(
//       `SELECT u.id, u.username, u.profile_picture_url
//        FROM conversation_participants cp JOIN users u ON cp.user_id = u.id
//        WHERE cp.conversation_id = ?`,
//       [conversationId]
//     );
//     res.json({ participants: rows });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/conversations/{conversationId}/participants/{userId}:
//  *   delete:
//  *     summary: Remove a participant from a conversation
//  *     tags: [Conversations]
//  *     parameters:
//  *       - in: path
//  *         name: conversationId
//  *         required: true
//  *         schema: { type: integer }
//  *       - in: path
//  *         name: userId
//  *         required: true
//  *         schema: { type: integer }
//  */
// router.delete('/conversations/:conversationId/participants/:userId', async (req, res) => {
//   try {
//     await db.query('DELETE FROM conversation_participants WHERE conversation_id = ? AND user_id = ?', [req.params.conversationId, req.params.userId]);
//     res.json({ msg: 'Participant removed' });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/messages:
//  *   post:
//  *     summary: Send a message (saves to DB and returns saved message)
//  *     tags: [Messages]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             $ref: '#/components/schemas/NewMessage'
//  *     responses:
//  *       201:
//  *         description: Message created
//  *         content:
//  *           application/json:
//  *             schema:
//  *               $ref: '#/components/schemas/Message'
//  */
// router.post('/messages', async (req, res) => {
//   const { sender_id, conversation_id, content, type = 'text' } = req.body;
//   if (!sender_id || !conversation_id || !content) return res.status(400).json({ error: 'sender_id, conversation_id, content required' });
//   try {
//     const [participantCheck] = await db.query('SELECT * FROM conversation_participants WHERE conversation_id = ? AND user_id = ?', [conversation_id, sender_id]);
//     if (participantCheck.length === 0) return res.status(403).json({ error: 'Sender is not a participant of conversation' });

//     const [result] = await db.query('INSERT INTO messages (conversation_id, sender_id, content, type, is_read, created_at) VALUES (?, ?, ?, ?, FALSE, NOW())', [conversation_id, sender_id, content, type]);
//     const [rows] = await db.query(
//       `SELECT m.id, m.conversation_id, m.sender_id, m.content, m.type, m.is_read, m.created_at, u.username, u.profile_picture_url
//        FROM messages m JOIN users u ON m.sender_id = u.id
//        WHERE m.id = ?`,
//       [result.insertId]
//     );
//     const saved = rows[0];
//     // NOTE: if Socket.IO is integrated, you should emit to the conversation room here (server.js's io)
//     res.status(201).json(saved);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/messages/{conversationId}:
//  *   get:
//  *     summary: Get messages in a conversation (supports optional pagination query params)
//  *     tags: [Messages]
//  *     parameters:
//  *       - in: path
//  *         name: conversationId
//  *         required: true
//  *         schema: { type: integer }
//  *       - in: query
//  *         name: limit
//  *         schema: { type: integer }
//  *         description: Number of messages to return (default 100)
//  *       - in: query
//  *         name: before
//  *         schema: { type: integer }
//  *         description: message id to paginate before (for infinite scroll)
//  *     responses:
//  *       200:
//  *         description: Array of message objects
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: array
//  *               items:
//  *                 $ref: '#/components/schemas/Message'
//  */
// router.get('/messages/:conversationId', async (req, res) => {
//   const { conversationId } = req.params;
//   const limit = parseInt(req.query.limit) || 100;
//   const before = req.query.before ? parseInt(req.query.before) : null;
//   try {
//     let sql = `SELECT m.id, m.conversation_id, m.sender_id, m.content, m.type, m.is_read, m.created_at, u.username, u.profile_picture_url
//                FROM messages m JOIN users u ON m.sender_id = u.id
//                WHERE m.conversation_id = ?`;
//     const params = [conversationId];
//     if (before) {
//       sql += ' AND m.id < ?';
//       params.push(before);
//     }
//     sql += ' ORDER BY m.created_at DESC LIMIT ?';
//     params.push(limit);
//     const [rows] = await db.query(sql, params);
//     // return reversed so clients get chronological (oldest first)
//     res.json(rows.reverse());
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/messages/{messageId}:
//  *   put:
//  *     summary: Edit a sent message (if permitted)
//  *     tags: [Messages]
//  *     parameters:
//  *       - in: path
//  *         name: messageId
//  *         required: true
//  *         schema: { type: integer }
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               content: { type: string }
//  *     responses:
//  *       200:
//  *         description: Updated message
//  */
// router.put('/messages/:messageId', async (req, res) => {
//   const { content } = req.body;
//   try {
//     await db.query('UPDATE messages SET content = ?, edited_at = NOW() WHERE id = ?', [content, req.params.messageId]);
//     const [rows] = await db.query('SELECT * FROM messages WHERE id = ?', [req.params.messageId]);
//     res.json(rows[0]);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/messages/{messageId}:
//  *   delete:
//  *     summary: Delete a message
//  *     tags: [Messages]
//  *     parameters:
//  *       - in: path
//  *         name: messageId
//  *         required: true
//  *         schema: { type: integer }
//  */
// router.delete('/messages/:messageId', async (req, res) => {
//   try {
//     await db.query('DELETE FROM messages WHERE id = ?', [req.params.messageId]);
//     res.json({ msg: 'Message deleted' });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/messages/read/{conversationId}/{userId}:
//  *   put:
//  *     summary: Mark all messages in a conversation as read for a user (marks messages not from user as read)
//  *     tags: [Messages]
//  *     parameters:
//  *       - in: path
//  *         name: conversationId
//  *         required: true
//  *         schema: { type: integer }
//  *       - in: path
//  *         name: userId
//  *         required: true
//  *         schema: { type: integer }
//  */
// router.put('/messages/read/:conversationId/:userId', async (req, res) => {
//   try {
//     await db.query('UPDATE messages SET is_read = TRUE WHERE conversation_id = ? AND sender_id != ?', [req.params.conversationId, req.params.userId]);
//     res.json({ msg: 'Messages marked as read' });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// /**
//  * @swagger
//  * /social/messages/unread/{userId}:
//  *   get:
//  *     summary: Get unread counts grouped by conversation for a user
//  *     tags: [Messages]
//  *     parameters:
//  *       - in: path
//  *         name: userId
//  *         required: true
//  *         schema: { type: integer }
//  */
// router.get('/messages/unread/:userId', async (req, res) => {
//   try {
//     const [rows] = await db.query(
//       `SELECT m.conversation_id, COUNT(*) as unreadCount
//        FROM messages m
//        JOIN conversation_participants cp ON m.conversation_id = cp.conversation_id
//        WHERE cp.user_id = ? AND m.sender_id != ? AND m.is_read = FALSE
//        GROUP BY m.conversation_id`,
//       [req.params.userId, req.params.userId]
//     );
//     res.json(rows);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// module.exports = router;
const express = require('express');
const db = require('../config/db');

const router = express.Router();

// Utility function
function toInt(value) {
  if (value === null || value === undefined) return null;
  const num = parseInt(value, 10);
  return isNaN(num) ? null : num;
}

/* ==================== USER ENDPOINTS ==================== */

/**
 * @swagger
 * /social/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: List of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
router.get('/users', async (req, res) => {
  try {
    const [users] = await db.execute(
      'SELECT id, username, email, bio, profile_picture_url, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

/**
 * @swagger
 * /social/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: User not found
 */
router.get('/users/:id', async (req, res) => {
  try {
    const userId = toInt(req.params.id);
    if (!userId) return res.status(400).json({ error: 'Invalid user ID' });

    const [users] = await db.execute(
      'SELECT id, username, email, bio, profile_picture_url, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

/**
 * @swagger
 * /social/users/search:
 *   get:
 *     summary: Search users by username or email
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: exclude
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of matching users
 */
router.get('/users/search', async (req, res) => {
  try {
    const query = req.query.q;
    const exclude = toInt(req.query.exclude);

    if (!query) {
      return res.status(400).json({ error: 'Search query (q) is required' });
    }

    let sql = `SELECT id, username, email, bio, profile_picture_url 
               FROM users 
               WHERE (username LIKE ? OR email LIKE ?)`;
    const params = [`%${query}%`, `%${query}%`];

    if (exclude) {
      sql += ' AND id != ?';
      params.push(exclude);
    }

    sql += ' LIMIT 20';

    const [users] = await db.execute(sql, params);
    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

/**
 * @swagger
 * /social/users/{id}:
 *   put:
 *     summary: Update user profile
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               bio:
 *                 type: string
 *               profile_picture_url:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated
 */
router.put('/users/:id', async (req, res) => {
  try {
    const userId = toInt(req.params.id);
    const { username, email, bio, profile_picture_url } = req.body;

    if (!userId) return res.status(400).json({ error: 'Invalid user ID' });

    await db.execute(
      'UPDATE users SET username = COALESCE(?, username), email = COALESCE(?, email), bio = COALESCE(?, bio), profile_picture_url = COALESCE(?, profile_picture_url) WHERE id = ?',
      [username, email, bio, profile_picture_url, userId]
    );

    const [users] = await db.execute(
      'SELECT id, username, email, bio, profile_picture_url, created_at FROM users WHERE id = ?',
      [userId]
    );

    res.json(users[0]);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

module.exports = router;