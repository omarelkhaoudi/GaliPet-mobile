const express = require('express');
const bcrypt = require('bcryptjs');
const { getDatabase } = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(verifyToken);

// Get current user profile
router.get('/profile', async (req, res) => {
  try {
    const db = getDatabase();

    const user = await new Promise((resolve, reject) => {
      db.get(
        `SELECT id, email, fullName, phone, role, avatar, address, createdAt 
         FROM users WHERE id = ?`,
        [req.user.userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get stats based on role
    let stats = {};
    
    if (user.role === 'client') {
      const [pets, bookings, reviews, favorites] = await Promise.all([
        new Promise((resolve, reject) => {
          db.get('SELECT COUNT(*) as count FROM pets WHERE ownerId = ?', [req.user.userId], (err, row) => {
            if (err) reject(err);
            else resolve(row?.count || 0);
          });
        }),
        new Promise((resolve, reject) => {
          db.get('SELECT COUNT(*) as count FROM bookings WHERE clientId = ?', [req.user.userId], (err, row) => {
            if (err) reject(err);
            else resolve(row?.count || 0);
          });
        }),
        new Promise((resolve, reject) => {
          db.get('SELECT COUNT(*) as count FROM reviews WHERE clientId = ?', [req.user.userId], (err, row) => {
            if (err) reject(err);
            else resolve(row?.count || 0);
          });
        }),
        new Promise((resolve, reject) => {
          db.get('SELECT COUNT(*) as count FROM favorites WHERE clientId = ?', [req.user.userId], (err, row) => {
            if (err) reject(err);
            else resolve(row?.count || 0);
          });
        })
      ]);
      stats = { pets, bookings, reviews, favorites };
    } else if (user.role === 'professional') {
      const pro = await new Promise((resolve, reject) => {
        db.get('SELECT id FROM professionals WHERE userId = ?', [req.user.userId], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });
      
      if (pro) {
        const [bookings, reviews, rating] = await Promise.all([
          new Promise((resolve, reject) => {
            db.get('SELECT COUNT(*) as count FROM bookings WHERE professionalId = ?', [pro.id], (err, row) => {
              if (err) reject(err);
              else resolve(row?.count || 0);
            });
          }),
          new Promise((resolve, reject) => {
            db.get('SELECT COUNT(*) as count FROM reviews WHERE professionalId = ?', [pro.id], (err, row) => {
              if (err) reject(err);
              else resolve(row?.count || 0);
            });
          }),
          new Promise((resolve, reject) => {
            db.get('SELECT AVG(rating) as avg FROM reviews WHERE professionalId = ?', [pro.id], (err, row) => {
              if (err) reject(err);
              else resolve(row?.avg || 0);
            });
          })
        ]);
        stats = { bookings, reviews, rating: parseFloat(rating).toFixed(1) };
      }
    }

    res.json({ success: true, data: { user, stats } });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to get profile' });
  }
});

// Update user profile
router.put('/profile', async (req, res) => {
  try {
    const { fullName, phone, avatar, address } = req.body;
    const db = getDatabase();

    const updates = [];
    const values = [];

    if (fullName !== undefined) {
      updates.push('fullName = ?');
      values.push(fullName);
    }
    if (phone !== undefined) {
      updates.push('phone = ?');
      values.push(phone);
    }
    if (avatar !== undefined) {
      updates.push('avatar = ?');
      values.push(avatar);
    }
    if (address !== undefined) {
      updates.push('address = ?');
      values.push(address);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    values.push(req.user.userId);

    await new Promise((resolve, reject) => {
      db.run(
        `UPDATE users SET ${updates.join(', ')}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
        values,
        function(err) {
          if (err) reject(err);
          else resolve(this.changes);
        }
      );
    });

    const user = await new Promise((resolve, reject) => {
      db.get(
        'SELECT id, email, fullName, phone, role, avatar, address, createdAt FROM users WHERE id = ?',
        [req.user.userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    res.json({ success: true, data: { user } });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
});

// Change password
router.put('/password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const db = getDatabase();

    // Get current user with password
    const user = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE id = ?', [req.user.userId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await new Promise((resolve, reject) => {
      db.run(
        'UPDATE users SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
        [hashedPassword, req.user.userId],
        function(err) {
          if (err) reject(err);
          else resolve(this.changes);
        }
      );
    });

    res.json({ success: true, message: 'Password updated successfully' });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Failed to change password' });
  }
});

// Delete account
router.delete('/account', async (req, res) => {
  try {
    const db = getDatabase();

    await new Promise((resolve, reject) => {
      db.run('DELETE FROM users WHERE id = ?', [req.user.userId], function(err) {
        if (err) reject(err);
        else resolve(this.changes);
      });
    });

    res.json({ success: true, message: 'Account deleted successfully' });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete account' });
  }
});

// Get all users (admin only)
router.get('/', requireRole('admin'), async (req, res) => {
  try {
    const db = getDatabase();

    const users = await new Promise((resolve, reject) => {
      db.all(
        'SELECT id, email, fullName, phone, role, avatar, createdAt FROM users ORDER BY createdAt DESC',
        [],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ success: true, data: { users } });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ success: false, message: 'Failed to get users' });
  }
});

module.exports = router;
