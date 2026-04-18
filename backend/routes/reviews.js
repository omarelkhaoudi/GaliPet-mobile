const express = require('express');
const { getDatabase } = require('../config/database');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.use(verifyToken);

// Get user's reviews
router.get('/my-reviews', async (req, res) => {
  try {
    const db = getDatabase();

    const reviews = await new Promise((resolve, reject) => {
      db.all(
        `SELECT 
          r.*,
          u.fullName as professionalName,
          p.specialty as professionalSpecialty,
          b.serviceName,
          pet.name as petName
        FROM reviews r
        JOIN professionals prof ON r.professionalId = prof.id
        JOIN users u ON prof.userId = u.id
        LEFT JOIN bookings b ON r.bookingId = b.id
        LEFT JOIN pets pet ON b.petId = pet.id
        WHERE r.clientId = ?
        ORDER BY r.createdAt DESC`,
        [req.user.userId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ success: true, data: { reviews } });

  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ success: false, message: 'Failed to get reviews' });
  }
});

// Get pending reviews (bookings without reviews)
router.get('/pending', async (req, res) => {
  try {
    const db = getDatabase();

    const pending = await new Promise((resolve, reject) => {
      db.all(
        `SELECT 
          b.id as bookingId,
          b.serviceName,
          b.date as bookingDate,
          prof.id as professionalId,
          u.fullName as professionalName,
          p.specialty as professionalSpecialty,
          pet.name as petName
        FROM bookings b
        JOIN professionals prof ON b.professionalId = prof.id
        JOIN users u ON prof.userId = u.id
        LEFT JOIN pets pet ON b.petId = pet.id
        LEFT JOIN reviews r ON b.id = r.bookingId
        WHERE b.clientId = ? 
        AND b.status = 'completed' 
        AND r.id IS NULL
        AND b.date <= date('now')
        ORDER BY b.date DESC`,
        [req.user.userId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ success: true, data: { pending } });

  } catch (error) {
    console.error('Get pending reviews error:', error);
    res.status(500).json({ success: false, message: 'Failed to get pending reviews' });
  }
});

// Create review
router.post('/', async (req, res) => {
  try {
    const { professionalId, bookingId, rating, comment } = req.body;
    const db = getDatabase();

    // Verify booking exists and belongs to user
    if (bookingId) {
      const booking = await new Promise((resolve, reject) => {
        db.get(
          'SELECT * FROM bookings WHERE id = ? AND clientId = ? AND status = "completed"',
          [bookingId, req.user.userId],
          (err, row) => {
            if (err) reject(err);
            else resolve(row);
          }
        );
      });

      if (!booking) {
        return res.status(404).json({ success: false, message: 'Booking not found or not completed' });
      }
    }

    // Check if review already exists for this booking
    if (bookingId) {
      const existing = await new Promise((resolve, reject) => {
        db.get('SELECT id FROM reviews WHERE bookingId = ?', [bookingId], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });

      if (existing) {
        return res.status(409).json({ success: false, message: 'Review already exists for this booking' });
      }
    }

    const reviewId = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO reviews (clientId, professionalId, bookingId, rating, comment) VALUES (?, ?, ?, ?, ?)',
        [req.user.userId, professionalId, bookingId, rating, comment],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });

    // Update professional rating
    await updateProfessionalRating(db, professionalId);

    const review = await new Promise((resolve, reject) => {
      db.get(
        `SELECT r.*, u.fullName as professionalName
         FROM reviews r
         JOIN professionals prof ON r.professionalId = prof.id
         JOIN users u ON prof.userId = u.id
         WHERE r.id = ?`,
        [reviewId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    res.status(201).json({ success: true, data: { review } });

  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ success: false, message: 'Failed to create review' });
  }
});

// Mark review as helpful
router.post('/:id/helpful', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();

    await new Promise((resolve, reject) => {
      db.run(
        'UPDATE reviews SET helpfulCount = helpfulCount + 1 WHERE id = ?',
        [id],
        function(err) {
          if (err) reject(err);
          else resolve(this.changes);
        }
      );
    });

    res.json({ success: true, message: 'Marked as helpful' });

  } catch (error) {
    console.error('Mark helpful error:', error);
    res.status(500).json({ success: false, message: 'Failed to mark as helpful' });
  }
});

// Get reviews for a professional (public)
router.get('/professional/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const reviews = await new Promise((resolve, reject) => {
      db.all(
        `SELECT 
          r.*,
          u.fullName as clientName
        FROM reviews r
        JOIN users u ON r.clientId = u.id
        WHERE r.professionalId = ?
        ORDER BY r.createdAt DESC`,
        [id],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    // Get rating distribution
    const distribution = await new Promise((resolve, reject) => {
      db.all(
        `SELECT rating, COUNT(*) as count
        FROM reviews
        WHERE professionalId = ?
        GROUP BY rating
        ORDER BY rating DESC`,
        [id],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ 
      success: true, 
      data: { 
        reviews,
        distribution,
        total: reviews.length
      } 
    });

  } catch (error) {
    console.error('Get professional reviews error:', error);
    res.status(500).json({ success: false, message: 'Failed to get reviews' });
  }
});

// Helper function to update professional rating
async function updateProfessionalRating(db, professionalId) {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE professionals 
       SET rating = (SELECT AVG(rating) FROM reviews WHERE professionalId = ?),
           reviewCount = (SELECT COUNT(*) FROM reviews WHERE professionalId = ?)
       WHERE id = ?`,
      [professionalId, professionalId, professionalId],
      function(err) {
        if (err) reject(err);
        else resolve(this.changes);
      }
    );
  });
}

module.exports = router;
