const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'database.sqlite');

let db = null;

function getDatabase() {
  if (!db) {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error opening database:', err);
      } else {
        console.log('✅ Connected to SQLite database');
      }
    });
  }
  return db;
}

async function initializeDatabase() {
  const database = getDatabase();
  
  return new Promise((resolve, reject) => {
    database.serialize(() => {
      // Users table
      database.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          fullName TEXT NOT NULL,
          phone TEXT,
          role TEXT DEFAULT 'client' CHECK(role IN ('client', 'professional', 'admin')),
          avatar TEXT,
          address TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Professionals table (extends users)
      database.run(`
        CREATE TABLE IF NOT EXISTS professionals (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER NOT NULL,
          specialty TEXT NOT NULL,
          bio TEXT,
          experience INTEGER,
          rating REAL DEFAULT 0,
          reviewCount INTEGER DEFAULT 0,
          location TEXT,
          latitude REAL,
          longitude REAL,
          isAvailable BOOLEAN DEFAULT 1,
          availabilityHours TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // Services table
      database.run(`
        CREATE TABLE IF NOT EXISTS services (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          professionalId INTEGER NOT NULL,
          name TEXT NOT NULL,
          description TEXT,
          price REAL NOT NULL,
          duration INTEGER NOT NULL,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (professionalId) REFERENCES professionals(id) ON DELETE CASCADE
        )
      `);

      // Pets table
      database.run(`
        CREATE TABLE IF NOT EXISTS pets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          ownerId INTEGER NOT NULL,
          name TEXT NOT NULL,
          type TEXT NOT NULL,
          breed TEXT,
          age REAL,
          weight REAL,
          gender TEXT CHECK(gender IN ('male', 'female')),
          color TEXT,
          allergies TEXT,
          medicalNotes TEXT,
          avatar TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (ownerId) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // Bookings table
      database.run(`
        CREATE TABLE IF NOT EXISTS bookings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          clientId INTEGER NOT NULL,
          professionalId INTEGER NOT NULL,
          petId INTEGER,
          serviceId INTEGER,
          serviceName TEXT NOT NULL,
          price REAL NOT NULL,
          duration TEXT,
          date TEXT NOT NULL,
          time TEXT NOT NULL,
          status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'completed', 'cancelled')),
          location TEXT,
          notes TEXT,
          paymentStatus TEXT DEFAULT 'pending' CHECK(paymentStatus IN ('pending', 'paid', 'refunded')),
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (clientId) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (professionalId) REFERENCES professionals(id) ON DELETE CASCADE,
          FOREIGN KEY (petId) REFERENCES pets(id) ON DELETE SET NULL
        )
      `);

      // Reviews table
      database.run(`
        CREATE TABLE IF NOT EXISTS reviews (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          clientId INTEGER NOT NULL,
          professionalId INTEGER NOT NULL,
          bookingId INTEGER,
          rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
          comment TEXT,
          helpfulCount INTEGER DEFAULT 0,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (clientId) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (professionalId) REFERENCES professionals(id) ON DELETE CASCADE,
          FOREIGN KEY (bookingId) REFERENCES bookings(id) ON DELETE SET NULL
        )
      `);

      // Favorites table
      database.run(`
        CREATE TABLE IF NOT EXISTS favorites (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          clientId INTEGER NOT NULL,
          professionalId INTEGER NOT NULL,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (clientId) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (professionalId) REFERENCES professionals(id) ON DELETE CASCADE,
          UNIQUE(clientId, professionalId)
        )
      `);

      // Vaccinations table
      database.run(`
        CREATE TABLE IF NOT EXISTS vaccinations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          petId INTEGER NOT NULL,
          name TEXT NOT NULL,
          date TEXT NOT NULL,
          nextDue TEXT,
          veterinarian TEXT,
          notes TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (petId) REFERENCES pets(id) ON DELETE CASCADE
        )
      `);

      // Messages table
      database.run(`
        CREATE TABLE IF NOT EXISTS messages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          senderId INTEGER NOT NULL,
          receiverId INTEGER NOT NULL,
          content TEXT NOT NULL,
          isRead BOOLEAN DEFAULT 0,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (senderId) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (receiverId) REFERENCES users(id) ON DELETE CASCADE
        )
      `, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('✅ Database tables initialized');
          resolve();
        }
      });
    });
  });
}

module.exports = {
  getDatabase,
  initializeDatabase
};
