const express = require('express');
const db = require('../config/db');

const router = express.Router();

// Utility functions
function toInt(value) {
  if (value === null || value === undefined) return null;
  const num = parseInt(value, 10);
  return isNaN(num) ? null : num;
}

// Helper function to create or get 1:1 conversation
async function createOrGetConversation(userId1, userId2) {
  try {
    // Check if conversation already exists
    const [existing] = await db.execute(
      `SELECT c.id 
       FROM conversations c
       JOIN conversation_participants cp1 ON c.id = cp1.conversation_id
       JOIN conversation_participants cp2 ON c.id = cp2.conversation_id
       WHERE cp1.user_id = ? AND cp2.user_id = ? AND c.is_group = FALSE`,
      [userId1, userId2]
    );

    if (existing.length > 0) {
      return existing[0].id;
    }

    // Create new conversation
    const [result] = await db.execute(
      'INSERT INTO conversations (is_group, created_at) VALUES (FALSE, NOW())'
    );

    const conversationId = result.insertId;

    // Add both participants
    await db.execute(
      'INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?), (?, ?)',
      [conversationId, userId1, conversationId, userId2]
    );

    return conversationId;

  } catch (error) {
    console.error('❌ Error in createOrGetConversation:', error);
    throw error;
  }
}

/* ==================== FOLLOW ENDPOINTS ==================== */

/**
 * @swagger
 * /follows:
 *   post:
 *     summary: Follow a user or send follow request
 *     tags: [Follows]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [follower_id, following_id]
 *             properties:
 *               follower_id:
 *                 type: integer
 *                 example: 1
 *               following_id:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       201:
 *         description: Follow request sent or accepted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 is_accepted:
 *                   type: boolean
 *                 conversation_id:
 *                   type: integer
 *       400:
 *         description: Invalid request
 *       500:
 *         description: Server error
 */
router.post('/', async (req, res) => {
  console.log('📥 POST /follows - Body:', req.body);
  
  try {
    const { follower_id, following_id } = req.body;
    
    if (!follower_id || !following_id) {
      return res.status(400).json({ error: 'follower_id and following_id are required' });
    }

    const followerId = toInt(follower_id);
    const followingId = toInt(following_id);

    if (!followerId || !followingId) {
      return res.status(400).json({ error: 'Invalid user IDs' });
    }

    if (followerId === followingId) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    // Check if both users exist
    const [users] = await db.execute(
      'SELECT id FROM users WHERE id IN (?, ?)',
      [followerId, followingId]
    );

    if (users.length !== 2) {
      return res.status(400).json({ error: 'One or both users not found' });
    }

    // Check if follow relationship already exists
    const [existing] = await db.execute(
      'SELECT is_accepted FROM followers WHERE follower_id = ? AND following_id = ?',
      [followerId, followingId]
    );

    if (existing.length > 0) {
      const isAccepted = existing[0].is_accepted;
      return res.status(400).json({ 
        error: isAccepted ? 'Already following this user' : 'Follow request already pending' 
      });
    }

    // Check if the other user is already following you (for auto-accept)
    const [mutualFollow] = await db.execute(
      'SELECT is_accepted FROM followers WHERE follower_id = ? AND following_id = ? AND is_accepted = TRUE',
      [followingId, followerId]
    );

    const is_accepted = mutualFollow.length > 0;

    // Create follow relationship
    await db.execute(
      'INSERT INTO followers (follower_id, following_id, is_accepted, created_at) VALUES (?, ?, ?, NOW())',
      [followerId, followingId, is_accepted]
    );

    // If mutual follow exists, create conversation
    let conversationId = null;
    if (is_accepted) {
      conversationId = await createOrGetConversation(followerId, followingId);
    }

    res.status(201).json({
      message: is_accepted ? 'Followed successfully' : 'Follow request sent',
      is_accepted,
      conversation_id: conversationId
    });

  } catch (error) {
    console.error('❌ Follow error:', error);
    res.status(500).json({ 
      error: 'Failed to process follow request',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @swagger
 * /follows/accept:
 *   post:
 *     summary: Accept a follow request
 *     tags: [Follows]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [follower_id, following_id]
 *             properties:
 *               follower_id:
 *                 type: integer
 *                 example: 1
 *               following_id:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Follow request accepted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 conversation_id:
 *                   type: integer
 *       404:
 *         description: Follow request not found
 *       500:
 *         description: Server error
 */
router.post('/accept', async (req, res) => {
  console.log('📥 POST /follows/accept - Body:', req.body);
  
  try {
    const { follower_id, following_id } = req.body;
    
    if (!follower_id || !following_id) {
      return res.status(400).json({ error: 'follower_id and following_id are required' });
    }

    const followerId = toInt(follower_id);
    const followingId = toInt(following_id);

    // Update follow request
    const [result] = await db.execute(
      'UPDATE followers SET is_accepted = TRUE WHERE follower_id = ? AND following_id = ? AND is_accepted = FALSE',
      [followerId, followingId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Follow request not found or already accepted' });
    }

    // Create conversation for the two users
    const conversationId = await createOrGetConversation(followerId, followingId);

    res.json({
      message: 'Follow request accepted',
      conversation_id: conversationId
    });

  } catch (error) {
    console.error('❌ Accept follow error:', error);
    res.status(500).json({ 
      error: 'Failed to accept follow request',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @swagger
 * /follows/{followerId}/{followingId}:
 *   delete:
 *     summary: Unfollow a user
 *     tags: [Follows]
 *     parameters:
 *       - in: path
 *         name: followerId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *       - in: path
 *         name: followingId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 2
 *     responses:
 *       200:
 *         description: Unfollowed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid IDs
 *       500:
 *         description: Server error
 */
router.delete('/:followerId/:followingId', async (req, res) => {
  console.log('🗑️ DELETE /follows - Params:', req.params);
  
  try {
    const followerId = toInt(req.params.followerId);
    const followingId = toInt(req.params.followingId);

    if (!followerId || !followingId) {
      return res.status(400).json({ error: 'Invalid IDs' });
    }

    await db.execute(
      'DELETE FROM followers WHERE follower_id = ? AND following_id = ?',
      [followerId, followingId]
    );

    res.json({ message: 'Unfollowed successfully' });
  } catch (error) {
    console.error('❌ Unfollow error:', error);
    res.status(500).json({ 
      error: 'Failed to unfollow',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @swagger
 * /follows/followers/{userId}:
 *   get:
 *     summary: Get user's followers
 *     tags: [Follows]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: List of followers
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   username:
 *                     type: string
 *                   profile_picture_url:
 *                     type: string
 *                   created_at:
 *                     type: string
 *                     format: date-time
 *       400:
 *         description: Invalid user ID
 *       500:
 *         description: Server error
 */
router.get('/followers/:userId', async (req, res) => {
  console.log('📥 GET /follows/followers - User ID:', req.params.userId);
  
  try {
    const userId = toInt(req.params.userId);
    if (!userId) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const [followers] = await db.execute(
      `SELECT u.id, u.username, u.profile_picture_url, f.created_at 
       FROM followers f 
       JOIN users u ON f.follower_id = u.id 
       WHERE f.following_id = ? AND f.is_accepted = TRUE 
       ORDER BY f.created_at DESC`,
      [userId]
    );

    res.json(followers);
  } catch (error) {
    console.error('❌ Get followers error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch followers',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @swagger
 * /follows/following/{userId}:
 *   get:
 *     summary: Get users followed by a user
 *     tags: [Follows]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: List of followed users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   username:
 *                     type: string
 *                   profile_picture_url:
 *                     type: string
 *                   created_at:
 *                     type: string
 *                     format: date-time
 *       400:
 *         description: Invalid user ID
 *       500:
 *         description: Server error
 */
router.get('/following/:userId', async (req, res) => {
  console.log('📥 GET /follows/following - User ID:', req.params.userId);
  
  try {
    const userId = toInt(req.params.userId);
    if (!userId) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const [following] = await db.execute(
      `SELECT u.id, u.username, u.profile_picture_url, f.created_at 
       FROM followers f 
       JOIN users u ON f.following_id = u.id 
       WHERE f.follower_id = ? AND f.is_accepted = TRUE 
       ORDER BY f.created_at DESC`,
      [userId]
    );

    res.json(following);
  } catch (error) {
    console.error('❌ Get following error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch following',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @swagger
 * /follows/pending/{userId}:
 *   get:
 *     summary: Get pending follow requests for a user
 *     tags: [Follows]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: List of pending follow requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   follower_id:
 *                     type: integer
 *                   username:
 *                     type: string
 *                   profile_picture_url:
 *                     type: string
 *                   created_at:
 *                     type: string
 *                     format: date-time
 *       400:
 *         description: Invalid user ID
 *       500:
 *         description: Server error
 */
router.get('/pending/:userId', async (req, res) => {
  console.log('📥 GET /follows/pending - User ID:', req.params.userId);
  
  try {
    const userId = toInt(req.params.userId);
    if (!userId) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const [pending] = await db.execute(
      `SELECT f.follower_id, u.username, u.profile_picture_url, f.created_at 
       FROM followers f 
       JOIN users u ON f.follower_id = u.id 
       WHERE f.following_id = ? AND f.is_accepted = FALSE 
       ORDER BY f.created_at DESC`,
      [userId]
    );

    res.json(pending);
  } catch (error) {
    console.error('❌ Get pending follows error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch pending follow requests',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @swagger
 * /follows/status/{followerId}/{followingId}:
 *   get:
 *     summary: Check follow status between two users
 *     tags: [Follows]
 *     parameters:
 *       - in: path
 *         name: followerId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *       - in: path
 *         name: followingId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 2
 *     responses:
 *       200:
 *         description: Follow status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [not_following, requested, following]
 *                 created_at:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Invalid IDs
 *       500:
 *         description: Server error
 */
router.get('/status/:followerId/:followingId', async (req, res) => {
  console.log('📥 GET /follows/status - Params:', req.params);
  
  try {
    const followerId = toInt(req.params.followerId);
    const followingId = toInt(req.params.followingId);

    if (!followerId || !followingId) {
      return res.status(400).json({ error: 'Invalid IDs' });
    }

    const [follow] = await db.execute(
      'SELECT is_accepted, created_at FROM followers WHERE follower_id = ? AND following_id = ?',
      [followerId, followingId]
    );

    if (follow.length === 0) {
      res.json({ status: 'not_following' });
    } else {
      res.json({
        status: follow[0].is_accepted ? 'following' : 'requested',
        created_at: follow[0].created_at
      });
    }
  } catch (error) {
    console.error('❌ Get follow status error:', error);
    res.status(500).json({ 
      error: 'Failed to check follow status',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @swagger
 * /follows/debug:
 *   get:
 *     summary: Debug endpoint to check database and table status
 *     tags: [Follows]
 *     responses:
 *       200:
 *         description: Debug information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                 followersTable:
 *                   type: array
 *                 currentFollows:
 *                   type: array
 *       500:
 *         description: Debug failed
 */
router.get('/debug', async (req, res) => {
  try {
    console.log('🔍 Testing database connection...');
    
    // Test users table
    const [users] = await db.execute('SELECT id, username FROM users LIMIT 5');
    console.log('✅ Users found:', users);
    
    // Test followers table structure
    const [followers] = await db.execute('DESCRIBE followers');
    console.log('✅ Followers table structure:', followers);
    
    // Test current follows
    const [currentFollows] = await db.execute('SELECT * FROM followers LIMIT 5');
    console.log('✅ Current follows:', currentFollows);
    
    res.json({
      users,
      followersTable: followers,
      currentFollows
    });
  } catch (error) {
    console.error('❌ Debug error:', error);
    res.status(500).json({ 
      error: 'Database connection failed',
      details: error.message 
    });
  }
});

/**
 * @swagger
 * /follows/test:
 *   get:
 *     summary: Test follow API
 *     tags: [Follows]
 *     responses:
 *       200:
 *         description: Test successful
 */
router.get('/test', async (req, res) => {
  try {
    // Test database connection
    const [users] = await db.execute('SELECT id, username FROM users LIMIT 2');
    
    // Test followers table
    const [followers] = await db.execute('SELECT * FROM followers LIMIT 5');
    
    res.json({
      message: 'Follow API is working!',
      users: users,
      existing_follows: followers,
      test_data: {
        user1: users[0]?.id || 1,
        user2: users[1]?.id || 2
      }
    });
  } catch (error) {
    console.error('Test error:', error);
    res.status(500).json({ 
      error: 'Test failed',
      details: error.message 
    });
  }
});

module.exports = router;