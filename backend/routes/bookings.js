const express = require('express');
const { getDatabase } = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(verifyToken);

// Get user's bookings
router.get('/', async (req, res) => {
  try {
    const { status, upcoming } = req.query;
    const db = getDatabase();

    let query = `
      SELECT 
        b.*,
        u.fullName as professionalName,
        p.specialty as professionalSpecialty,
        p.avatar as professionalAvatar,
        pet.name as petName,
        pet.type as petType
      FROM bookings b
      JOIN professionals prof ON b.professionalId = prof.id
      JOIN users u ON prof.userId = u.id
      LEFT JOIN pets pet ON b.petId = pet.id
      WHERE b.clientId = ?
    `;
    const params = [req.user.userId];

    if (status) {
      query += ' AND b.status = ?';
      params.push(status);
    }

    if (upcoming === 'true') {
      query += ' AND b.date >= date("now") AND b.status IN ("pending", "confirmed")';
    } else if (upcoming === 'false') {
      query += ' AND (b.date < date("now") OR b.status IN ("completed", "cancelled"))';
    }

    query += ' ORDER BY b.date DESC, b.time ASC';

    const bookings = await new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    res.json({ success: true, data: { bookings } });

  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ success: false, message: 'Failed to get bookings' });
  }
});

// Create booking
router.post('/', async (req, res) => {
  try {
    const {
      professionalId,
      petId,
      serviceId,
      serviceName,
      price,
      duration,
      date,
      time,
      location,
      notes
    } = req.body;

    const db = getDatabase();

    // Verify professional exists and is available
    const professional = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM professionals WHERE id = ? AND isAvailable = 1',
        [professionalId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!professional) {
      return res.status(400).json({ success: false, message: 'Professional not available' });
    }

    // Check for conflicts
    const conflict = await new Promise((resolve, reject) => {
      db.get(
        'SELECT id FROM bookings WHERE professionalId = ? AND date = ? AND time = ? AND status IN ("pending", "confirmed")',
        [professionalId, date, time],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (conflict) {
      return res.status(409).json({ success: false, message: 'Time slot not available' });
    }

    const bookingId = await new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO bookings 
         (clientId, professionalId, petId, serviceId, serviceName, price, duration, date, time, location, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.userId, professionalId, petId, serviceId, serviceName, price, duration, date, time, location, notes],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });

    const booking = await new Promise((resolve, reject) => {
      db.get(
        `SELECT b.*, u.fullName as professionalName, p.specialty as professionalSpecialty
         FROM bookings b
         JOIN professionals prof ON b.professionalId = prof.id
         JOIN users u ON prof.userId = u.id
         WHERE b.id = ?`,
        [bookingId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    res.status(201).json({ success: true, data: { booking } });

  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ success: false, message: 'Failed to create booking' });
  }
});

// Get booking by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const booking = await new Promise((resolve, reject) => {
      db.get(
        `SELECT b.*, 
          u.fullName as professionalName, p.specialty as professionalSpecialty,
          pet.name as petName, pet.type as petType, pet.breed as petBreed
        FROM bookings b
        JOIN professionals prof ON b.professionalId = prof.id
        JOIN users u ON prof.userId = u.id
        LEFT JOIN pets pet ON b.petId = pet.id
        WHERE b.id = ? AND (b.clientId = ? OR prof.userId = ?)`,
        [id, req.user.userId, req.user.userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.json({ success: true, data: { booking } });

  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ success: false, message: 'Failed to get booking' });
  }
});

// Update booking status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const db = getDatabase();

    const allowedStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    // Verify user has permission
    const booking = await new Promise((resolve, reject) => {
      db.get(
        `SELECT b.*, prof.userId as proUserId 
         FROM bookings b
         JOIN professionals prof ON b.professionalId = prof.id
         WHERE b.id = ?`,
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const isClient = booking.clientId === req.user.userId;
    const isProfessional = booking.proUserId === req.user.userId;
    const isAdmin = req.user.role === 'admin';

    if (!isClient && !isProfessional && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Clients can only cancel their own bookings
    if (isClient && !isProfessional && !isAdmin && status !== 'cancelled') {
      return res.status(403).json({ success: false, message: 'Clients can only cancel bookings' });
    }

    await new Promise((resolve, reject) => {
      db.run(
        'UPDATE bookings SET status = ? WHERE id = ?',
        [status, id],
        function(err) {
          if (err) reject(err);
          else resolve(this.changes);
        }
      );
    });

    res.json({ success: true, message: 'Status updated' });

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ success: false, message: 'Failed to update status' });
  }
});

// Get professional's bookings (for pros)
router.get('/professional/schedule', requireRole('professional', 'admin'), async (req, res) => {
  try {
    const { date } = req.query;
    const db = getDatabase();

    // Get professional ID from user ID
    const professional = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM professionals WHERE userId = ?', [req.user.userId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!professional) {
      return res.status(404).json({ success: false, message: 'Professional profile not found' });
    }

    let query = `
      SELECT 
        b.*,
        u.fullName as clientName,
        pet.name as petName, pet.type as petType
      FROM bookings b
      JOIN users u ON b.clientId = u.id
      LEFT JOIN pets pet ON b.petId = pet.id
      WHERE b.professionalId = ?
    `;
    const params = [professional.id];

    if (date) {
      query += ' AND b.date = ?';
      params.push(date);
    }

    query += ' AND b.status IN ("pending", "confirmed") ORDER BY b.time ASC';

    const bookings = await new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    res.json({ success: true, data: { bookings } });

  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(500).json({ success: false, message: 'Failed to get schedule' });
  }
});

module.exports = router;
