const express = require('express');
const { getDatabase } = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all professionals (public)
router.get('/', async (req, res) => {
  try {
    const { specialty, lat, lng, radius = 10 } = req.query;
    const db = getDatabase();

    let query = `
      SELECT 
        p.id, p.userId, p.specialty, p.bio, p.experience, p.rating, p.reviewCount,
        p.location, p.latitude, p.longitude, p.isAvailable,
        u.fullName, u.avatar, u.email,
        (SELECT COUNT(*) FROM services WHERE professionalId = p.id) as serviceCount
      FROM professionals p
      JOIN users u ON p.userId = u.id
      WHERE 1=1
    `;
    const params = [];

    if (specialty && specialty !== 'All') {
      query += ' AND p.specialty = ?';
      params.push(specialty);
    }

    if (req.query.available === 'true') {
      query += ' AND p.isAvailable = 1';
    }

    query += ' ORDER BY p.rating DESC, p.reviewCount DESC';

    const professionals = await new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // Calculate distance if lat/lng provided
    let results = professionals;
    if (lat && lng) {
      const userLat = parseFloat(lat);
      const userLng = parseFloat(lng);
      const maxRadius = parseFloat(radius);

      results = professionals.map(pro => {
        if (pro.latitude && pro.longitude) {
          const distance = calculateDistance(userLat, userLng, pro.latitude, pro.longitude);
          return { ...pro, distance: parseFloat(distance.toFixed(1)) };
        }
        return { ...pro, distance: null };
      }).filter(pro => !maxRadius || !pro.distance || pro.distance <= maxRadius);
    }

    res.json({ success: true, data: { professionals: results } });

  } catch (error) {
    console.error('Get professionals error:', error);
    res.status(500).json({ success: false, message: 'Failed to get professionals' });
  }
});

// Get professional by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const professional = await new Promise((resolve, reject) => {
      db.get(
        `SELECT 
          p.*, u.fullName, u.avatar, u.email, u.phone,
          (SELECT AVG(rating) FROM reviews WHERE professionalId = p.id) as avgRating,
          (SELECT COUNT(*) FROM reviews WHERE professionalId = p.id) as totalReviews
        FROM professionals p
        JOIN users u ON p.userId = u.id
        WHERE p.id = ?`,
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!professional) {
      return res.status(404).json({ success: false, message: 'Professional not found' });
    }

    // Get services
    const services = await new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM services WHERE professionalId = ?',
        [id],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    // Get recent reviews
    const reviews = await new Promise((resolve, reject) => {
      db.all(
        `SELECT r.*, u.fullName as clientName 
         FROM reviews r
         JOIN users u ON r.clientId = u.id
         WHERE r.professionalId = ?
         ORDER BY r.createdAt DESC
         LIMIT 10`,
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
        professional: { 
          ...professional, 
          services, 
          recentReviews: reviews 
        } 
      } 
    });

  } catch (error) {
    console.error('Get professional error:', error);
    res.status(500).json({ success: false, message: 'Failed to get professional' });
  }
});

// Create professional profile (requires auth)
router.post('/', verifyToken, requireRole('professional', 'admin'), async (req, res) => {
  try {
    const { specialty, bio, experience, location, latitude, longitude, availabilityHours } = req.body;
    const db = getDatabase();

    // Check if professional profile already exists
    const existing = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM professionals WHERE userId = ?', [req.user.userId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'Professional profile already exists' });
    }

    const proId = await new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO professionals (userId, specialty, bio, experience, location, latitude, longitude, availabilityHours) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.userId, specialty, bio, experience, location, latitude, longitude, availabilityHours],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });

    res.status(201).json({ success: true, data: { professionalId: proId } });

  } catch (error) {
    console.error('Create professional error:', error);
    res.status(500).json({ success: false, message: 'Failed to create professional profile' });
  }
});

// Update professional availability
router.patch('/:id/availability', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;
    const db = getDatabase();

    // Verify ownership or admin
    const professional = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM professionals WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!professional) {
      return res.status(404).json({ success: false, message: 'Professional not found' });
    }

    if (professional.userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    await new Promise((resolve, reject) => {
      db.run(
        'UPDATE professionals SET isAvailable = ? WHERE id = ?',
        [isAvailable ? 1 : 0, id],
        function(err) {
          if (err) reject(err);
          else resolve(this.changes);
        }
      );
    });

    res.json({ success: true, message: 'Availability updated' });

  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({ success: false, message: 'Failed to update availability' });
  }
});

// Haversine distance calculation
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

module.exports = router;
