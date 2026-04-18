const bcrypt = require('bcryptjs');
const { initializeDatabase, getDatabase } = require('../config/database');

async function seed() {
  console.log('🌱 Seeding database...');
  
  await initializeDatabase();
  const db = getDatabase();

  // Clear existing data
  await new Promise((resolve, reject) => {
    db.run('DELETE FROM favorites', () => resolve());
  });
  await new Promise((resolve, reject) => {
    db.run('DELETE FROM reviews', () => resolve());
  });
  await new Promise((resolve, reject) => {
    db.run('DELETE FROM bookings', () => resolve());
  });
  await new Promise((resolve, reject) => {
    db.run('DELETE FROM services', () => resolve());
  });
  await new Promise((resolve, reject) => {
    db.run('DELETE FROM vaccinations', () => resolve());
  });
  await new Promise((resolve, reject) => {
    db.run('DELETE FROM pets', () => resolve());
  });
  await new Promise((resolve, reject) => {
    db.run('DELETE FROM professionals', () => resolve());
  });
  await new Promise((resolve, reject) => {
    db.run('DELETE FROM users', () => resolve());
  });

  // Hash password
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Insert users
  const users = [
    { email: 'client@galipet.fr', fullName: 'Jean Dupont', phone: '+33 6 12 34 56 78', role: 'client' },
    { email: 'pro1@galipet.fr', fullName: 'Dr. Sarah Martin', phone: '+33 1 42 60 00 00', role: 'professional' },
    { email: 'pro2@galipet.fr', fullName: 'Marie Dubois', phone: '+33 1 42 99 00 00', role: 'professional' },
    { email: 'pro3@galipet.fr', fullName: 'John Walker', phone: '+33 6 12 34 56 78', role: 'professional' },
    { email: 'admin@galipet.fr', fullName: 'Admin User', phone: '+33 6 00 00 00 00', role: 'admin' },
  ];

  const userIds = {};
  
  for (const user of users) {
    const id = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO users (email, password, fullName, phone, role) VALUES (?, ?, ?, ?, ?)',
        [user.email, hashedPassword, user.fullName, user.phone, user.role],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
    userIds[user.email] = id;
    console.log(`  ✓ User created: ${user.fullName} (${user.role})`);
  }

  // Insert professionals
  const professionals = [
    { userId: userIds['pro1@galipet.fr'], specialty: 'Veterinarian', bio: 'Veterinarian with 10+ years of experience. Specialized in small animal care and surgery.', location: '15 Rue de la Paix, 75002 Paris', latitude: 48.8689, longitude: 2.3317, isAvailable: true },
    { userId: userIds['pro2@galipet.fr'], specialty: 'Pet Groomer', bio: 'Certified pet groomer with 5 years of experience. I treat every pet like my own!', location: '28 Avenue des Champs-Élysées, 75008 Paris', latitude: 48.8738, longitude: 2.2950, isAvailable: true },
    { userId: userIds['pro3@galipet.fr'], specialty: 'Dog Walker', bio: 'Dog lover and experienced walker. I guarantee your dog will have a great time!', location: 'Mobile service - Paris area', latitude: 48.8566, longitude: 2.3522, isAvailable: true },
  ];

  const professionalIds = {};

  for (const pro of professionals) {
    const id = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO professionals (userId, specialty, bio, location, latitude, longitude, isAvailable, rating, reviewCount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [pro.userId, pro.specialty, pro.bio, pro.location, pro.latitude, pro.longitude, pro.isAvailable, 4.8, 100],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
    
    // Get user email for mapping
    const userEmail = Object.keys(userIds).find(key => userIds[key] === pro.userId);
    professionalIds[userEmail] = id;
    console.log(`  ✓ Professional created: ${pro.specialty}`);
  }

  // Insert services
  const services = [
    { professionalId: professionalIds['pro1@galipet.fr'], name: 'General Checkup', price: 45, duration: 30 },
    { professionalId: professionalIds['pro1@galipet.fr'], name: 'Vaccination', price: 35, duration: 15 },
    { professionalId: professionalIds['pro1@galipet.fr'], name: 'Emergency Visit', price: 80, duration: 45 },
    { professionalId: professionalIds['pro2@galipet.fr'], name: 'Full Grooming', price: 55, duration: 90 },
    { professionalId: professionalIds['pro2@galipet.fr'], name: 'Bath & Dry', price: 30, duration: 45 },
    { professionalId: professionalIds['pro2@galipet.fr'], name: 'Nail Trimming', price: 15, duration: 15 },
    { professionalId: professionalIds['pro3@galipet.fr'], name: '30min Walk', price: 15, duration: 30 },
    { professionalId: professionalIds['pro3@galipet.fr'], name: '1h Walk', price: 25, duration: 60 },
    { professionalId: professionalIds['pro3@galipet.fr'], name: 'Group Walk', price: 20, duration: 60 },
  ];

  for (const service of services) {
    await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO services (professionalId, name, price, duration) VALUES (?, ?, ?, ?)',
        [service.professionalId, service.name, service.price, service.duration],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  }
  console.log(`  ✓ ${services.length} services created`);

  // Insert pets for client
  const pets = [
    { ownerId: userIds['client@galipet.fr'], name: 'Rex', type: 'dog', breed: 'Golden Retriever', age: 3, weight: 28, gender: 'male', color: '#f59e0b', allergies: 'Chicken, Beef', medicalNotes: 'Healthy and active. Needs regular exercise.' },
    { ownerId: userIds['client@galipet.fr'], name: 'Luna', type: 'cat', breed: 'Persian', age: 2, weight: 4.5, gender: 'female', color: '#8b5cf6' },
    { ownerId: userIds['client@galipet.fr'], name: 'Pip', type: 'bird', breed: 'Parakeet', age: 1, weight: 0.03, gender: 'male', color: '#22c55e' },
  ];

  const petIds = {};

  for (const pet of pets) {
    const id = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO pets (ownerId, name, type, breed, age, weight, gender, color, allergies, medicalNotes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [pet.ownerId, pet.name, pet.type, pet.breed, pet.age, pet.weight, pet.gender, pet.color, pet.allergies || null, pet.medicalNotes || null],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
    petIds[pet.name] = id;
    console.log(`  ✓ Pet created: ${pet.name}`);
  }

  // Insert vaccinations
  const vaccinations = [
    { petId: petIds['Rex'], name: 'Rabies', date: '2025-03-15', nextDue: '2026-03-15' },
    { petId: petIds['Rex'], name: 'DHPP', date: '2025-03-15', nextDue: '2026-03-15' },
    { petId: petIds['Luna'], name: 'FVRCP', date: '2025-02-20', nextDue: '2026-02-20' },
  ];

  for (const vac of vaccinations) {
    await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO vaccinations (petId, name, date, nextDue) VALUES (?, ?, ?, ?)',
        [vac.petId, vac.name, vac.date, vac.nextDue],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  }
  console.log(`  ✓ ${vaccinations.length} vaccinations created`);

  // Insert sample bookings
  const bookings = [
    { clientId: userIds['client@galipet.fr'], professionalId: professionalIds['pro1@galipet.fr'], petId: petIds['Rex'], serviceName: 'General Checkup', price: 45, duration: '30 min', date: '2026-04-18', time: '10:00', status: 'confirmed', location: 'Vet Clinic Paris' },
    { clientId: userIds['client@galipet.fr'], professionalId: professionalIds['pro3@galipet.fr'], petId: petIds['Rex'], serviceName: '1h Walk', price: 25, duration: '1h', date: '2026-04-19', time: '17:00', status: 'pending', location: 'Bois de Boulogne' },
    { clientId: userIds['client@galipet.fr'], professionalId: professionalIds['pro2@galipet.fr'], petId: petIds['Luna'], serviceName: 'Full Grooming', price: 55, duration: '1h 30min', date: '2026-04-10', time: '14:00', status: 'completed', location: 'Salon Marie' },
  ];

  for (const booking of bookings) {
    await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO bookings (clientId, professionalId, petId, serviceName, price, duration, date, time, status, location) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [booking.clientId, booking.professionalId, booking.petId, booking.serviceName, booking.price, booking.duration, booking.date, booking.time, booking.status, booking.location],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  }
  console.log(`  ✓ ${bookings.length} bookings created`);

  // Insert favorites
  const favorites = [
    { clientId: userIds['client@galipet.fr'], professionalId: professionalIds['pro1@galipet.fr'] },
    { clientId: userIds['client@galipet.fr'], professionalId: professionalIds['pro2@galipet.fr'] },
    { clientId: userIds['client@galipet.fr'], professionalId: professionalIds['pro3@galipet.fr'] },
  ];

  for (const fav of favorites) {
    await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO favorites (clientId, professionalId) VALUES (?, ?)',
        [fav.clientId, fav.professionalId],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  }
  console.log(`  ✓ ${favorites.length} favorites created`);

  // Insert sample reviews
  const reviews = [
    { clientId: userIds['client@galipet.fr'], professionalId: professionalIds['pro1@galipet.fr'], rating: 5, comment: 'Dr. Martin was absolutely amazing with Rex! Highly recommend!', helpfulCount: 12 },
    { clientId: userIds['client@galipet.fr'], professionalId: professionalIds['pro2@galipet.fr'], rating: 5, comment: 'Luna came back looking like a princess! Will definitely book again.', helpfulCount: 8 },
  ];

  for (const review of reviews) {
    await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO reviews (clientId, professionalId, rating, comment, helpfulCount) VALUES (?, ?, ?, ?, ?)',
        [review.clientId, review.professionalId, review.rating, review.comment, review.helpfulCount],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  }
  console.log(`  ✓ ${reviews.length} reviews created`);

  console.log('\n✅ Database seeded successfully!');
  console.log('\nLogin credentials:');
  console.log('  Client: client@galipet.fr / password123');
  console.log('  Pro 1: pro1@galipet.fr / password123');
  console.log('  Pro 2: pro2@galipet.fr / password123');
  console.log('  Pro 3: pro3@galipet.fr / password123');
  console.log('  Admin: admin@galipet.fr / password123');
  
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
