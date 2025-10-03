const express = require('express');
const db = require('../config/db');

const router = express.Router();

// Utility function
function toInt(value) {
  if (value === null || value === undefined) return null;
  const num = parseInt(value, 10);
  return isNaN(num) ? null : num;
}

/* ==================== CONVERSATION ENDPOINTS ==================== */

/**
 * @swagger
 * /conversations:
 *   post:
 *     summary: Create a conversation
 *     tags: [Conversations]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [participants]
 *             properties:
 *               participants:
 *                 type: array
 *                 items:
 *                   type: integer
 *               title:
 *                 type: string
 *               is_group:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Conversation created
 */
router.post('/', async (req, res) => {
  try {
    const { participants, title, is_group = false } = req.body;

    if (!Array.isArray(participants) || participants.length < 2) {
      return res.status(400).json({ error: 'At least 2 participants are required' });
    }

    // Create conversation
    const [result] = await db.execute(
      'INSERT INTO conversations (title, is_group, created_at) VALUES (?, ?, NOW())',
      [title, is_group]
    );

    const conversationId = result.insertId;

    // Add participants
    const participantValues = participants.map(userId => [conversationId, userId]);
    await db.execute(
      'INSERT INTO conversation_participants (conversation_id, user_id) VALUES ?',
      [participantValues]
    );

    const [conversations] = await db.execute(
      'SELECT id, title, is_group, created_at FROM conversations WHERE id = ?',
      [conversationId]
    );

    res.status(201).json(conversations[0]);
  } catch (error) {
    console.error('Create conversation error:', error);
    res.status(500).json({ error: 'Failed to create conversation' });
  }
});

/**
 * @swagger
 * /conversations/user/{userId}:
 *   get:
 *     summary: Get user's conversations
 *     tags: [Conversations]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of conversations
 */
router.get('/user/:userId', async (req, res) => {
  try {
    const userId = toInt(req.params.userId);
    if (!userId) return res.status(400).json({ error: 'Invalid user ID' });

    const [conversations] = await db.execute(
      `SELECT DISTINCT c.id, c.title, c.is_group, c.created_at,
              (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
              (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_time
       FROM conversations c
       JOIN conversation_participants cp ON c.id = cp.conversation_id
       WHERE cp.user_id = ?
       ORDER BY last_message_time DESC NULLS LAST, c.created_at DESC`,
      [userId]
    );

    res.json(conversations);
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

/**
 * @swagger
 * /conversations/{conversationId}:
 *   get:
 *     summary: Get conversation details
 *     tags: [Conversations]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Conversation details with participants
 */
router.get('/:conversationId', async (req, res) => {
  try {
    const conversationId = toInt(req.params.conversationId);
    if (!conversationId) return res.status(400).json({ error: 'Invalid conversation ID' });

    // Get conversation
    const [conversations] = await db.execute(
      'SELECT id, title, is_group, created_at FROM conversations WHERE id = ?',
      [conversationId]
    );

    if (conversations.length === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Get participants
    const [participants] = await db.execute(
      `SELECT u.id, u.username, u.profile_picture_url 
       FROM conversation_participants cp 
       JOIN users u ON cp.user_id = u.id 
       WHERE cp.conversation_id = ?`,
      [conversationId]
    );

    res.json({
      ...conversations[0],
      participants
    });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
});

/**
 * @swagger
 * /conversations/{conversationId}/participants:
 *   post:
 *     summary: Add participants to a conversation
 *     tags: [Conversations]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [participants]
 *             properties:
 *               participants:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       200:
 *         description: Participants added
 */
router.post('/:conversationId/participants', async (req, res) => {
  try {
    const conversationId = toInt(req.params.conversationId);
    const participants = Array.isArray(req.body.participants) ? req.body.participants.map(toInt) : [];

    if (!conversationId) return res.status(400).json({ error: 'Invalid conversation ID' });
    if (participants.length === 0) return res.status(400).json({ error: 'Participants array required' });

    // Add participants
    for (const userId of participants) {
      if (userId) {
        await db.execute(
          'INSERT IGNORE INTO conversation_participants (conversation_id, user_id) VALUES (?, ?)',
          [conversationId, userId]
        );
      }
    }

    res.json({ message: 'Participants added successfully' });
  } catch (error) {
    console.error('Add participants error:', error);
    res.status(500).json({ error: 'Failed to add participants' });
  }
});

/* ==================== MESSAGE ENDPOINTS ==================== */

/**
 * @swagger
 * /conversations/{conversationId}/messages:
 *   post:
 *     summary: Send a message in a conversation
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [sender_id, content]
 *             properties:
 *               sender_id:
 *                 type: integer
 *               content:
 *                 type: string
 *               type:
 *                 type: string
 *                 default: text
 *     responses:
 *       201:
 *         description: Message sent
 */
router.post('/:conversationId/messages', async (req, res) => {
  try {
    const conversationId = toInt(req.params.conversationId);
    const { sender_id, content, type = 'text' } = req.body;

    if (!conversationId || !sender_id || !content) {
      return res.status(400).json({ error: 'conversation_id, sender_id, and content are required' });
    }

    // Verify sender is participant
    const [participants] = await db.execute(
      'SELECT user_id FROM conversation_participants WHERE conversation_id = ? AND user_id = ?',
      [conversationId, sender_id]
    );

    if (participants.length === 0) {
      return res.status(403).json({ error: 'User is not a participant in this conversation' });
    }

    // Insert message
    const [result] = await db.execute(
      'INSERT INTO messages (sender_id, conversation_id, content, type, is_read, created_at) VALUES (?, ?, ?, ?, FALSE, NOW())',
      [sender_id, conversationId, content, type]
    );

    // Get created message with user info
    const [messages] = await db.execute(
      `SELECT m.*, u.username, u.profile_picture_url 
       FROM messages m 
       JOIN users u ON m.sender_id = u.id 
       WHERE m.id = ?`,
      [result.insertId]
    );

    res.status(201).json(messages[0]);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

/**
 * @swagger
 * /conversations/{conversationId}/messages:
 *   get:
 *     summary: Get messages in a conversation
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of messages
 */
router.get('/:conversationId/messages', async (req, res) => {
  try {
    const conversationId = toInt(req.params.conversationId);
    if (!conversationId) return res.status(400).json({ error: 'Invalid conversation ID' });

    const [messages] = await db.execute(
      `SELECT m.*, u.username, u.profile_picture_url 
       FROM messages m 
       JOIN users u ON m.sender_id = u.id 
       WHERE m.conversation_id = ? 
       ORDER BY m.created_at ASC`,
      [conversationId]
    );

    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

/**
 * @swagger
 * /conversations/messages/{messageId}:
 *   put:
 *     summary: Edit a message
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content:
 *                 type: string
 *     responses:
 *       200:
 *         description: Message updated
 */
router.put('/messages/:messageId', async (req, res) => {
  try {
    const messageId = toInt(req.params.messageId);
    const { content } = req.body;

    if (!messageId) return res.status(400).json({ error: 'Invalid message ID' });
    if (!content) return res.status(400).json({ error: 'Content is required' });

    await db.execute(
      'UPDATE messages SET content = ? WHERE id = ?',
      [content, messageId]
    );

    const [messages] = await db.execute(
      'SELECT m.*, u.username, u.profile_picture_url FROM messages m JOIN users u ON m.sender_id = u.id WHERE m.id = ?',
      [messageId]
    );

    res.json(messages[0]);
  } catch (error) {
    console.error('Edit message error:', error);
    res.status(500).json({ error: 'Failed to edit message' });
  }
});

/**
 * @swagger
 * /conversations/messages/{messageId}:
 *   delete:
 *     summary: Delete a message
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Message deleted
 */
router.delete('/messages/:messageId', async (req, res) => {
  try {
    const messageId = toInt(req.params.messageId);
    if (!messageId) return res.status(400).json({ error: 'Invalid message ID' });

    await db.execute('DELETE FROM messages WHERE id = ?', [messageId]);
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

module.exports = router;