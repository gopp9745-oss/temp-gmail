const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');

// Middleware to ensure admin access
router.use(verifyToken, isAdmin);

// Get dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const db = req.app.get('db');

    const [usersCount, emailsCount, messagesCount, paymentsCount] = await Promise.all([
      db.query('SELECT COUNT(*) FROM users'),
      db.query('SELECT COUNT(*) FROM temp_emails WHERE is_active = true'),
      db.query('SELECT COUNT(*) FROM messages'),
      db.query('SELECT COUNT(*) FROM payments WHERE status = $1', ['completed'])
    ]);

    const premiumUsers = await db.query("SELECT COUNT(*) FROM users WHERE role = 'premium'");
    const totalRevenue = await db.query(
      "SELECT SUM(amount) as total FROM payments WHERE status = 'completed'"
    );

    res.json({
      stats: {
        totalUsers: parseInt(usersCount.rows[0].count),
        activeEmails: parseInt(emailsCount.rows[0].count),
        totalMessages: parseInt(messagesCount.rows[0].count),
        premiumUsers: parseInt(premiumUsers.rows[0].count),
        totalPayments: parseInt(paymentsCount.rows[0].count),
        totalRevenue: totalRevenue.rows[0].total || 0
      }
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Failed to get statistics' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const db = req.app.get('db');
    const { page = 1, limit = 20, role } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, email, role, created_at FROM users';
    const queryParams = [];

    if (role) {
      query += ' WHERE role = $1';
      queryParams.push(role);
    }

    query += ' ORDER BY created_at DESC LIMIT $1 OFFSET $2';
    queryParams.push(parseInt(limit), parseInt(offset));

    const result = await db.query(query, queryParams);
    const countResult = await db.query('SELECT COUNT(*) FROM users');

    res.json({
      users: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to get users' });
  }
});

// Update user role
router.put('/users/:id/role', async (req, res) => {
  try {
    const db = req.app.get('db');
    const { userId } = req.params;
    const { role } = req.body;

    if (!['user', 'premium', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const result = await db.query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, email, role',
      [role, parseInt(userId)]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User role updated', user: result.rows[0] });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const db = req.app.get('db');
    const { userId } = req.params;

    // Prevent admin from deleting themselves
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete yourself' });
    }

    const result = await db.query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [parseInt(userId)]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Get all emails
router.get('/emails', async (req, res) => {
  try {
    const db = req.app.get('db');
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const result = await db.query(
      `SELECT te.id, te.email_address, te.domain, te.created_at, te.expires_at, 
              te.is_active, u.email as user_email
       FROM temp_emails te
       JOIN users u ON te.user_id = u.id
       ORDER BY te.created_at DESC LIMIT $1 OFFSET $2`,
      [parseInt(limit), parseInt(offset)]
    );

    const countResult = await db.query('SELECT COUNT(*) FROM temp_emails');

    res.json({
      emails: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get emails error:', error);
    res.status(500).json({ error: 'Failed to get emails' });
  }
});

// Get payment history
router.get('/payments', async (req, res) => {
  try {
    const db = req.app.get('db');
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, u.email as user_email 
      FROM payments p
      JOIN users u ON p.user_id = u.id
    `;
    const queryParams = [];

    if (status) {
      query += ' WHERE p.status = $1';
      queryParams.push(status);
    }

    query += ' ORDER BY p.created_at DESC LIMIT $1 OFFSET $2';
    queryParams.push(parseInt(limit), parseInt(offset));

    const result = await db.query(query, queryParams);
    const countResult = await db.query('SELECT COUNT(*) FROM payments');

    res.json({
      payments: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ error: 'Failed to get payments' });
  }
});

module.exports = router;
