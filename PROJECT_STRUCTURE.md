# Gali'Pet - Project Structure

Organisation claire du projet Gali'Pet (React Native + Node.js)

## 📁 Structure Générale

```
Galipetmobile/
├── 📱 Frontend (React Native + Expo)
│   ├── app/                    # Expo Router - Pages
│   │   ├── (tabs)/            # Tab navigation screens
│   │   │   ├── _layout.tsx    # Tab layout config
│   │   │   ├── home.tsx       # Dashboard client
│   │   │   ├── search.tsx     # Recherche pros
│   │   │   ├── booking.tsx    # Réservations
│   │   │   ├── messages.tsx   # Messagerie
│   │   │   └── profile.tsx    # Profil utilisateur
│   │   ├── pet/[id].tsx       # Détail animal
│   │   ├── pro/[id].tsx       # Détail professionnel
│   │   ├── login.tsx          # Connexion
│   │   ├── register.tsx       # Inscription
│   │   ├── add-pet.tsx        # Ajouter animal
│   │   ├── pets.tsx           # Liste animaux
│   │   ├── favorites.tsx      # Favoris
│   │   ├── reviews.tsx        # Avis
│   │   ├── wallet.tsx         # Portefeuille
│   │   ├── checkout.tsx       # Paiement
│   │   ├── conversation.tsx   # Conversation
│   │   ├── booking-success.tsx # Confirmation
│   │   ├── _layout.tsx        # Root layout
│   │   └── index.tsx          # Entry point
│   │
│   ├── components/            # Composants React
│   │   ├── animations/        # 🎬 Composants d'animation
│   │   │   ├── fade-in.tsx
│   │   │   ├── slide-up.tsx
│   │   │   ├── pressable-scale.tsx
│   │   │   ├── stagger-list.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── lottie-success.tsx
│   │   │   ├── pulse.tsx
│   │   │   ├── count-up.tsx
│   │   │   ├── loader.tsx
│   │   │   └── index.ts
│   │   ├── ui/                # 🧩 Composants UI
│   │   │   ├── app-button.tsx
│   │   │   └── app-text-field.tsx
│   │   ├── themed-text.tsx    # Texte avec thème
│   │   └── themed-view.tsx    # View avec thème
│   │
│   ├── auth/                  # 🔐 Authentification
│   │   ├── auth-context.tsx   # Contexte auth
│   │   ├── auth-storage.ts    # Stockage web
│   │   └── auth-storage.native.ts # Stockage mobile
│   │
│   ├── services/              # 🔌 API Services
│   │   └── api.ts             # Tous les appels API
│   │
│   ├── hooks/                 # 🪝 Custom Hooks
│   │   ├── use-theme-color.ts
│   │   ├── use-color-scheme.ts
│   │   └── use-color-scheme.web.ts
│   │
│   ├── constants/             # 📋 Constantes
│   │   └── theme.ts           # Thème de l'app
│   │
│   ├── assets/                # 🎨 Images & fonts
│   ├── package.json           # Dépendances frontend
│   └── tsconfig.json          # Config TypeScript
│
├── 🖥️ Backend (Node.js + Express)
│   ├── config/
│   │   └── database.js        # SQLite config
│   │
│   ├── middleware/
│   │   └── auth.js            # JWT middleware
│   │
│   ├── routes/                # API Routes
│   │   ├── auth.js            # Auth (login/register)
│   │   ├── users.js           # Utilisateurs
│   │   ├── pets.js            # Animaux
│   │   ├── professionals.js   # Pros
│   │   ├── bookings.js        # Réservations
│   │   ├── reviews.js         # Avis
│   │   └── favorites.js       # Favoris
│   │
│   ├── scripts/
│   │   └── seed.js            # Données de test
│   │
│   ├── server.js              # Entry point
│   ├── package.json           # Dépendances backend
│   ├── .env.example           # Variables d'env
│   └── README.md              # Doc backend
│
└── 📝 Configuration
    ├── .gitignore
    ├── .vscode/               # Settings VS Code
    ├── app.json              # Config Expo
    └── README.md             # Doc principale
```

## 🚀 Démarrage Rapide

### Frontend
```bash
npm install
npx expo start
```

### Backend
```bash
cd backend
npm install
npm run seed   # Données de test
npm run dev    # Server: localhost:3000
```

## 🔗 Connexion Frontend ↔ Backend

```
Frontend (Expo)        Backend (Express)
     │                       │
     │  ←── API Calls ──→    │  http://localhost:3000/api
     │                       │
services/api.ts         routes/*.js
```

## 📦 Dépendances Principales

**Frontend:**
- React Native + Expo
- Expo Router (navigation)
- AsyncStorage (auth)
- Ionicons (icons)

**Backend:**
- Express.js
- SQLite (better-sqlite3)
- JWT (jsonwebtoken)
- bcrypt (hashing)
- Helmet + CORS (sécurité)

---
*Structure propre et maintenable ✨*
