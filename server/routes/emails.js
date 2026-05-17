const express = require('express');
const router = express.Router();
const { verifyToken, isPremium } = require('../middleware/auth');

// Generate random email address
function generateRandomEmail(userId, domain) {
  const prefixes = ['user', 'temp', 'mail', 'inbox', 'box', 'quick', 'fast', 'neo', 'flash', 'jet'];
  const suffixes = ['mail', 'box', 'inbox', 'temp', 'quick', 'fast', 'pro', 'plus'];
  
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
  const random = Math.random().toString(36).substring(2, 8);
  
  return `${prefix}${random}@${domain}`;
}

// Create new temporary email
router.post('/', verifyToken, async (req, res) => {
  try {
    const db = req.app.get('db');
    const { domain } = req.body;
    
    // Check user's email limit
    const maxEmails = req.user.role === 'premium' ? 10 : 3;
    
    const countResult = await db.query(
      'SELECT COUNT(*) FROM temp_emails WHERE user_id = $1 AND is_active = true',
      [req.user.id]
    );
    
    const currentCount = parseInt(countResult.rows[0].count);
    if (currentCount >= maxEmails) {
      return res.status(403).json({ 
        error: `Email limit reached. Upgrade to premium for more (${maxEmails}/${maxEmails})` 
      });
    }

    // Generate email address
    const emailDomain = domain || process.env.EMAIL_DOMAIN || 'tempmail.onrender.com';
    const email = generateRandomEmail(req.user.id, emailDomain);

    // Calculate expiration
    const expiresIn = req.user.role === 'premium' ? 168 : 24; // 7 days vs 24 hours
    const expiresAt = new Date(Date.now() + expiresIn * 60 * 60 * 1000);

    // Create email
    const result = await db.query(
      `INSERT INTO temp_emails (user_id, email_address, domain, is_premium, expires_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, email, emailDomain, req.user.role === 'premium', expiresAt]
    );

    res.status(201).json({
      message: 'Email created successfully',
      email: result.rows[0]
    });
  } catch (error) {
    console.error('Create email error:', error);
    res.status(500).json({ error: 'Failed to create email' });
  }
});

// Get user's emails
router.get('/', verifyToken, async (req, res) => {
  try {
    const db = req.app.get('db');
    const result = await db.query(
      `SELECT id, email_address, domain, is_premium, created_at, expires_at, is_active
       FROM temp_emails 
       WHERE user_id = $1 
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({ emails: result.rows });
  } catch (error) {
    console.error('Get emails error:', error);
    res.status(500).json({ error: 'Failed to get emails' });
  }
});

// Get specific email details with messages
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const db = req.app.get('db');
    const emailId = req.params.id;

    // Check ownership
    const emailResult = await db.query(
      'SELECT * FROM temp_emails WHERE id = $1 AND user_id = $2',
      [emailId, req.user.id]
    );

    if (emailResult.rows.length === 0) {
      return res.status(404).json({ error: 'Email not found' });
    }

    const email = emailResult.rows[0];

    // Get messages for this email
    const messagesResult = await db.query(
      `SELECT id, from_address, subject, body, html_body, received_at, is_read
       FROM messages 
       WHERE email_id = $1 
       ORDER BY received_at DESC`,
      [emailId]
    );

    res.json({
      email,
      messages: messagesResult.rows
    });
  } catch (error) {
    console.error('Get email details error:', error);
    res.status(500).json({ error: 'Failed to get email details' });
  }
});

// Mark message as read
router.post('/:emailId/messages/:messageId/read', verifyToken, async (req, res) => {
  try {
    const db = req.app.get('db');
    const { emailId, messageId } = req.params;

    await db.query(
      `UPDATE messages SET is_read = true WHERE id = $1 AND email_id = $2`,
      [messageId, emailId]
    );

    res.json({ message: 'Message marked as read' });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ error: 'Failed to mark message as read' });
  }
});

// Delete email
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const db = req.app.get('db');
    const emailId = req.params.id;

    const result = await db.query(
      'UPDATE temp_emails SET is_active = false WHERE id = $1 AND user_id = $2 RETURNING *',
      [emailId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Email not found' });
    }

    res.json({ message: 'Email deleted successfully' });
  } catch (error) {
    console.error('Delete email error:', error);
    res.status(500).json({ error: 'Failed to delete email' });
  }
});

// Refresh messages (polling endpoint)
router.post('/:id/refresh', verifyToken, async (req, res) => {
  try {
    const db = req.app.get('db');
    const emailId = req.params.id;

    // Check ownership
    const emailResult = await db.query(
      'SELECT * FROM temp_emails WHERE id = $1 AND user_id = $2',
      [emailId, req.user.id]
    );

    if (emailResult.rows.length === 0) {
      return res.status(404).json({ error: 'Email not found' });
    }

    // Get latest messages
    const messagesResult = await db.query(
      `SELECT id, from_address, subject, body, html_body, received_at, is_read
       FROM messages 
       WHERE email_id = $1 
       ORDER BY received_at DESC`,
      [emailId]
    );

    res.json({ messages: messagesResult.rows });
  } catch (error) {
    console.error('Refresh messages error:', error);
    res.status(500).json({ error: 'Failed to refresh messages' });
  }
});

module.exports = router;
