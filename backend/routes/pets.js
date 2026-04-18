const express = require('express');
const { body, param } = require('express-validator');
const { getDatabase } = require('../config/database');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Get user's pets
router.get('/', async (req, res) => {
  try {
    const db = getDatabase();
    const pets = await new Promise((resolve, reject) => {
      db.all(
        `SELECT p.*, 
          (SELECT COUNT(*) FROM vaccinations WHERE petId = p.id) as vaccinationCount,
          (SELECT MAX(date) FROM vaccinations WHERE petId = p.id) as lastVaccination
        FROM pets p 
        WHERE p.ownerId = ? 
        ORDER BY p.createdAt DESC`,
        [req.user.userId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ success: true, data: { pets } });

  } catch (error) {
    console.error('Get pets error:', error);
    res.status(500).json({ success: false, message: 'Failed to get pets' });
  }
});

// Create pet
router.post('/', [
  body('name').trim().isLength({ min: 1 }),
  body('type').trim().isLength({ min: 1 }),
  body('breed').optional().trim(),
  body('age').optional().isFloat({ min: 0 }),
  body('weight').optional().isFloat({ min: 0 }),
  body('gender').optional().isIn(['male', 'female'])
], async (req, res) => {
  try {
    const { name, type, breed, age, weight, gender, color, allergies, medicalNotes } = req.body;
    const db = getDatabase();

    const petId = await new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO pets (ownerId, name, type, breed, age, weight, gender, color, allergies, medicalNotes) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.userId, name, type, breed, age, weight, gender, color, allergies, medicalNotes],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });

    const pet = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM pets WHERE id = ?', [petId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    res.status(201).json({ success: true, data: { pet } });

  } catch (error) {
    console.error('Create pet error:', error);
    res.status(500).json({ success: false, message: 'Failed to create pet' });
  }
});

// Get pet by ID
router.get('/:id', param('id').isInt(), async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const pet = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM pets WHERE id = ? AND ownerId = ?',
        [id, req.user.userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!pet) {
      return res.status(404).json({ success: false, message: 'Pet not found' });
    }

    // Get vaccinations
    const vaccinations = await new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM vaccinations WHERE petId = ? ORDER BY date DESC',
        [id],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ success: true, data: { pet: { ...pet, vaccinations } } });

  } catch (error) {
    console.error('Get pet error:', error);
    res.status(500).json({ success: false, message: 'Failed to get pet' });
  }
});

// Update pet
router.put('/:id', param('id').isInt(), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const db = getDatabase();

    // Verify ownership
    const pet = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM pets WHERE id = ? AND ownerId = ?',
        [id, req.user.userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!pet) {
      return res.status(404).json({ success: false, message: 'Pet not found' });
    }

    const allowedFields = ['name', 'type', 'breed', 'age', 'weight', 'gender', 'color', 'allergies', 'medicalNotes', 'avatar'];
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update' });
    }

    values.push(id);

    await new Promise((resolve, reject) => {
      db.run(
        `UPDATE pets SET ${fields.join(', ')}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
        values,
        function(err) {
          if (err) reject(err);
          else resolve(this.changes);
        }
      );
    });

    const updatedPet = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM pets WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    res.json({ success: true, data: { pet: updatedPet } });

  } catch (error) {
    console.error('Update pet error:', error);
    res.status(500).json({ success: false, message: 'Failed to update pet' });
  }
});

// Delete pet
router.delete('/:id', param('id').isInt(), async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const result = await new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM pets WHERE id = ? AND ownerId = ?',
        [id, req.user.userId],
        function(err) {
          if (err) reject(err);
          else resolve(this.changes);
        }
      );
    });

    if (result === 0) {
      return res.status(404).json({ success: false, message: 'Pet not found' });
    }

    res.json({ success: true, message: 'Pet deleted successfully' });

  } catch (error) {
    console.error('Delete pet error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete pet' });
  }
});

// Add vaccination
router.post('/:id/vaccinations', param('id').isInt(), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, date, nextDue, veterinarian, notes } = req.body;
    const db = getDatabase();

    // Verify pet ownership
    const pet = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM pets WHERE id = ? AND ownerId = ?',
        [id, req.user.userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!pet) {
      return res.status(404).json({ success: false, message: 'Pet not found' });
    }

    const vacId = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO vaccinations (petId, name, date, nextDue, veterinarian, notes) VALUES (?, ?, ?, ?, ?, ?)',
        [id, name, date, nextDue, veterinarian, notes],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });

    const vaccination = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM vaccinations WHERE id = ?', [vacId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    res.status(201).json({ success: true, data: { vaccination } });

  } catch (error) {
    console.error('Add vaccination error:', error);
    res.status(500).json({ success: false, message: 'Failed to add vaccination' });
  }
});

module.exports = router;
