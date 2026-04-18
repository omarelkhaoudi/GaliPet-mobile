const express = require('express');
const { getDatabase } = require('../config/database');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.use(verifyToken);

// Get user's favorites
router.get('/', async (req, res) => {
  try {
    const db = getDatabase();

    const favorites = await new Promise((resolve, reject) => {
      db.all(
        `SELECT 
          f.*,
          prof.id as professionalId,
          prof.specialty,
          prof.bio,
          prof.rating,
          prof.reviewCount,
          prof.isAvailable,
          prof.location,
          u.fullName as professionalName,
          u.avatar,
          (SELECT COUNT(*) FROM bookings WHERE professionalId = prof.id AND clientId = f.clientId) as bookingCount,
          (SELECT MAX(date) FROM bookings WHERE professionalId = prof.id AND clientId = f.clientId AND status = 'completed') as lastBooked
        FROM favorites f
        JOIN professionals prof ON f.professionalId = prof.id
        JOIN users u ON prof.userId = u.id
        WHERE f.clientId = ?
        ORDER BY f.createdAt DESC`,
        [req.user.userId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ success: true, data: { favorites } });

  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ success: false, message: 'Failed to get favorites' });
  }
});

// Add to favorites
router.post('/', async (req, res) => {
  try {
    const { professionalId } = req.body;
    const db = getDatabase();

    // Check if professional exists
    const professional = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM professionals WHERE id = ?', [professionalId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!professional) {
      return res.status(404).json({ success: false, message: 'Professional not found' });
    }

    // Check if already favorited
    const existing = await new Promise((resolve, reject) => {
      db.get(
        'SELECT id FROM favorites WHERE clientId = ? AND professionalId = ?',
        [req.user.userId, professionalId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (existing) {
      return res.status(409).json({ success: false, message: 'Already in favorites' });
    }

    const favoriteId = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO favorites (clientId, professionalId) VALUES (?, ?)',
        [req.user.userId, professionalId],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });

    res.status(201).json({ success: true, message: 'Added to favorites', data: { favoriteId } });

  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ success: false, message: 'Failed to add favorite' });
  }
});

// Remove from favorites
router.delete('/:professionalId', async (req, res) => {
  try {
    const { professionalId } = req.params;
    const db = getDatabase();

    const result = await new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM favorites WHERE clientId = ? AND professionalId = ?',
        [req.user.userId, professionalId],
        function(err) {
          if (err) reject(err);
          else resolve(this.changes);
        }
      );
    });

    if (result === 0) {
      return res.status(404).json({ success: false, message: 'Favorite not found' });
    }

    res.json({ success: true, message: 'Removed from favorites' });

  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ success: false, message: 'Failed to remove favorite' });
  }
});

// Check if professional is favorited
router.get('/check/:professionalId', async (req, res) => {
  try {
    const { professionalId } = req.params;
    const db = getDatabase();

    const favorite = await new Promise((resolve, reject) => {
      db.get(
        'SELECT id FROM favorites WHERE clientId = ? AND professionalId = ?',
        [req.user.userId, professionalId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    res.json({ success: true, data: { isFavorite: !!favorite } });

  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({ success: false, message: 'Failed to check favorite status' });
  }
});

module.exports = router;
