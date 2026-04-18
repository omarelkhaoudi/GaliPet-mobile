# Gali'Pet Backend API

Backend API pour l'application Gali'Pet - Une plateforme de services pour animaux de compagnie.

## 🚀 Démarrage rapide

### Prérequis
- Node.js 16+
- npm ou yarn

### Installation

```bash
# Naviguer dans le dossier backend
cd backend

# Installer les dépendances
npm install

# Créer le fichier .env
cp .env.example .env

# Initialiser la base de données avec les données de test
npm run seed

# Démarrer le serveur en mode développement
npm run dev
```

Le serveur démarre sur `http://localhost:3000`

## 📚 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur connecté

### Utilisateurs
- `GET /api/users/profile` - Profil détaillé avec stats
- `PUT /api/users/profile` - Mise à jour du profil
- `PUT /api/users/password` - Changement de mot de passe
- `DELETE /api/users/account` - Suppression du compte

### Animaux (Pets)
- `GET /api/pets` - Liste des animaux
- `POST /api/pets` - Ajouter un animal
- `GET /api/pets/:id` - Détails d'un animal
- `PUT /api/pets/:id` - Modifier un animal
- `DELETE /api/pets/:id` - Supprimer un animal
- `POST /api/pets/:id/vaccinations` - Ajouter une vaccination

### Professionnels
- `GET /api/professionals` - Liste des pros (public)
- `GET /api/professionals/:id` - Détails d'un pro (public)
- `POST /api/professionals` - Créer un profil pro
- `PATCH /api/professionals/:id/availability` - Modifier disponibilité

### Réservations (Bookings)
- `GET /api/bookings` - Mes réservations
- `POST /api/bookings` - Créer une réservation
- `GET /api/bookings/:id` - Détails d'une réservation
- `PATCH /api/bookings/:id/status` - Modifier le statut
- `GET /api/bookings/professional/schedule` - Agenda pro

### Avis (Reviews)
- `GET /api/reviews/my-reviews` - Mes avis
- `GET /api/reviews/pending` - Avis en attente
- `POST /api/reviews` - Créer un avis
- `POST /api/reviews/:id/helpful` - Marquer comme utile
- `GET /api/reviews/professional/:id` - Avis d'un pro

### Favoris
- `GET /api/favorites` - Mes favoris
- `POST /api/favorites` - Ajouter aux favoris
- `DELETE /api/favorites/:professionalId` - Retirer des favoris
- `GET /api/favorites/check/:professionalId` - Vérifier statut favori

## 🗄️ Base de données

SQLite est utilisé pour la simplicité. Le fichier `database.sqlite` est créé automatiquement.

### Tables principales :
- **users** - Utilisateurs (clients, pros, admins)
- **professionals** - Profils professionnels
- **services** - Services proposés
- **pets** - Animaux
- **bookings** - Réservations
- **reviews** - Avis et notations
- **favorites** - Favoris
- **vaccinations** - Vaccinations
- **messages** - Messages entre users

## 🔐 Authentification

JWT (JSON Web Token) est utilisé pour l'authentification.

```
Authorization: Bearer <token>
```

## 📊 Réponse API

Format standard de réponse :

```json
{
  "success": true,
  "data": { ... },
  "message": "..."
}
```

En cas d'erreur :

```json
{
  "success": false,
  "message": "Error description",
  "error": "..." // En mode développement
}
```

## 🛡️ Sécurité

- Helmet.js pour les headers HTTP
- Rate limiting (100 requêtes / 15 min)
- CORS configuré
- JWT avec expiration (7 jours)
- Hashage des mots de passe (bcrypt)
- Validation des entrées (express-validator)

## 📝 Scripts

- `npm start` - Démarrer en production
- `npm run dev` - Démarrer avec hot-reload (nodemon)
- `npm run seed` - Remplir la base avec des données de test

## 🔌 Connexion Frontend

Pour connecter le frontend à ce backend :

1. Créer le fichier `services/api.js` dans le frontend
2. Configurer l'URL de l'API
3. Utiliser les endpoints documentés ci-dessus

Exemple de configuration dans le frontend :
```javascript
const API_URL = 'http://localhost:3000/api';
```
