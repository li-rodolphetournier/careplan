# Guide Complet d'Installation - Architecture Microservices React/TypeScript/GraphQL

## Table des Matières

1. [Vue d'ensemble](#vue-densemble)
2. [Prérequis](#prérequis)
3. [Architecture du Projet](#architecture-du-projet)
4. [Règles de Développement et Conventions](#règles-de-développement-et-conventions)
5. [Configuration des Services Backend](#configuration-des-services-backend)
6. [Configuration Frontend](#configuration-frontend)
7. [Configuration Docker](#configuration-docker)
8. [Système d'Authentification](#système-dauthentification)
9. [Configuration des Tests](#configuration-des-tests)
10. [Qualité de Code](#qualité-de-code)
11. [Variables d'Environnement](#variables-denvironnement)
12. [Installation et Démarrage](#installation-et-démarrage)
13. [Commandes de Développement](#commandes-de-développement)

---

## Vue d'ensemble

### Stack Technique Principale

- **Frontend** : React 19 + TypeScript 5.8 + Vite 6 + TailwindCSS 4
- **Backend** : Microservices Node.js 22 LTS + TypeScript 5.8 + Express/GraphQL
- **Base de données** : PostgreSQL 17.4
- **Cache** : Redis 7.4
- **Orchestration** : Docker 25 + Docker Compose 2.24
- **Tests** : Jest 30 + Playwright 1.45
- **Code Quality** : ESLint 9 + Prettier 3.3 + Husky 9 + Lint-staged 15

### Architecture Microservices

1. **auth-service** : Authentification et autorisation (port 3001)
2. **appointment-service** : API GraphQL principale (port 3002)
3. **email-service** : Service d'envoi d'emails (port 3004)
4. **upload-service** : Gestion des fichiers (port 5000)
5. **frontend** : Interface utilisateur React (port 5173)
6. **gateway** : Nginx reverse proxy (port 7700)

---

## Prérequis

### Logiciels Requis

- **Node.js** : Version 22 LTS+ (recommandé : 22.15 pour les performances et la sécurité)
- **Docker** : Version 25+ (support ARM64 amélioré, sécurité renforcée)
- **Docker Compose** : Version 2.24+ (nouvelles fonctionnalités de gestion)
- **Git** : Version 2.45+ (améliorations de performance)
- **Make** : Pour les commandes automatisées

### Vérification des Prérequis (Versions Recommandées 2024)

```bash
node --version    # Doit être >= 22.0.0 (LTS recommandé)
docker --version  # Doit être >= 25.0.0
docker compose version  # Doit être >= 2.24.0
git --version     # Doit être >= 2.45.0
make --version    # Doit être installé
```

### Technologies Utilisées (Versions Recommandées 2024)

- **Frontend** : React 19, TypeScript 5.8, Vite 6, TailwindCSS 4, Shadcn UI, Headless UI, Apollo Client 4, React Router 6, React Hook Form 7, Joi (client-side validation), CASL (permissions), Framer Motion 11, Lucide React 0.400, React Email
- **Backend** : Node.js 22 LTS, TypeScript 5.8, Express.js 5, Apollo Server 4, TypeGraphQL 1.2, TypeORM 0.3, PostgreSQL 17.4, Redis 7.4, JWT, Argon2, Nodemailer 6, Handlebars 4, Winston 3.14 (logging), Joi (server-side validation)
- **DevOps/Infrastructure** : Docker 25, Docker Compose 2.24, Nginx 1.25 (reverse proxy), Makefile
- **Testing** : Jest 30 (unit/integration), Playwright 1.45 (E2E)
- **Code Quality** : ESLint 9, Prettier 3.3, Husky 9, Lint-staged 15, GraphQL Codegen 5

---

## Architecture du Projet

### Structure des Dossiers

```
project-root/
├── backend/
│   ├── auth-service/          # Service d'authentification
│   │   ├── src/
│   │   │   ├── controllers/   # Contrôleurs Express
│   │   │   ├── middleware/    # Middlewares d'authentification
│   │   │   ├── repository/    # Accès aux données
│   │   │   ├── router/        # Définition des routes
│   │   │   ├── schemas/       # Schémas de validation
│   │   │   ├── services/      # Logique métier
│   │   │   ├── types/         # Types TypeScript
│   │   │   └── utils/         # Utilitaires
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── appointment-service/    # Service GraphQL principal
│   │   ├── src/
│   │   │   ├── entities/      # Entités TypeORM
│   │   │   ├── resolvers/      # Résolveurs GraphQL
│   │   │   ├── schemas/        # Schémas GraphQL
│   │   │   ├── services/       # Services métier
│   │   │   ├── middlewares/    # Middlewares GraphQL
│   │   │   ├── types/          # Types TypeScript
│   │   │   └── utils/          # Utilitaires
│   │   ├── src/tests-integration/ # Tests d'intégration
│   │   ├── Dockerfile
│   │   ├── jest.integration.config.ts
│   │   └── package.json
│   ├── email-service/         # Service d'emails
│   └── upload-service/        # Service de fichiers
├── frontend/                  # Application React
│   ├── src/
│   │   ├── components/       # Composants React
│   │   │   ├── ui/           # Composants UI de base
│   │   │   ├── consultation/ # Composants métier
│   │   │   ├── patients/     # Composants patients
│   │   │   └── ...
│   │   ├── context/          # Contextes React
│   │   ├── gql/              # Types GraphQL générés
│   │   ├── lib/              # Configuration clients
│   │   ├── pages/            # Pages de l'application
│   │   ├── router/           # Configuration routing
│   │   ├── schemas/           # Schémas GraphQL
│   │   ├── types/            # Types TypeScript
│   │   └── utils/            # Utilitaires
│   ├── tests/                # Tests Playwright
│   ├── Dockerfile
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
├── files/                     # Configuration et données
│   ├── nginx.conf
│   └── .env-dev-default
├── docker-compose.yml         # Configuration Docker
├── docker-compose.dev.yml     # Configuration développement
├── docker-compose.test.yml    # Configuration tests
├── Makefile                   # Commandes automatisées
├── lint-staged.config.js      # Configuration lint-staged
└── package.json               # Configuration root
```

---

## Règles de Développement et Conventions

### 🏥 À propos du Projet Care Plan

**Care Plan** est une application web moderne conçue pour optimiser la gestion des rendez-vous et des utilisateurs dans un environnement hospitalier. Développée pour répondre aux besoins spécifiques des établissements de santé, cette solution permet une coordination fluide entre les agents d'accueil, secrétaires, professionnels de santé et administrateurs grâce à des fonctionnalités clés :

- 👨⚕️ Gestion des plannings médicaux
- 📅 Prise de rendez-vous intelligente
- 🔐 Contrôle granulaire des accès utilisateurs
- 📤 Notifications automatisées par email
- 🗂 Archivage sécurisé des dossiers patients

### 👥 Rôles & Permissions

| Rôle                          | Droits & Accès                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 🟢 **Agent**                  | - Accès mobile uniquement<br>- Recherche patient (nom / n° sécu)<br>- Affichage du lieu et horaire du rendez-vous                                                                                                                                                                                                                                                                                                                                      |
| 🟡 **Secrétaire**             | - Gestion complète des rendez-vous (créer, modifier, supprimer)<br>- Accès à l'emploi du temps de tous les professionnels de santé<br>- Consultation des absences et congés du personnel médical<br>- Aucun accès aux dossiers médicaux<br>- Ne peut pas poser de congés ou indiquer une absence                                                                                                                                                       |
| 🔵 **Professionnel de santé** | - Consultation et historique de ses rendez-vous<br>- Consultation de ses anciennes consultations<br>- Accès à tous les dossiers médicaux<br>- Rédaction obligatoire d'un compte rendu par consultation<br>- Ne peut pas modifier ni supprimer un compte rendu<br>- Peut rédiger un compte rendu correctif<br>- Peut consulter son propre planning<br>- Peut faire une demande de congé ou d'absence<br>- Ne peut pas voir le planning de ses collègues |
| 🔴 **Admin**                  | - Création, modification, suppression d'utilisateurs<br>- Modification des rôles utilisateurs<br>- Accès au planning de tout le personnel (agents, secrétaires, professionnels de santé, admins)<br>- Peut modifier le planning de tout le personnel<br>- Aucun accès aux dossiers médicaux ni aux rendez-vous des patients                                                                                                                            |

### 🔐 Modèle de Permissions

| Rôle       | Dossiers patients     | RDV | Congés / Absences                 | Planning              | Comptes utilisateurs |
| ---------- | --------------------- | --- | --------------------------------- | --------------------- | -------------------- |
| Agent      | ❌                    | ✅  | ❌                                | ❌                    | ❌                   |
| Secrétaire | ❌                    | ✅  | Lecture seule congés/absences pro | Lecture planning pro  | ❌                   |
| Médecin    | ✅ Lecture / Ajout CR | ✅  | ✅ (sur soi-même)                 | ✅ (perso uniquement) | ❌                   |
| Admin      | ❌                    | ❌  | ✅ (tout personnel)               | ✅ (tout personnel)   | ✅ (CRUD + rôles)    |

### 🧱 Architecture Technique

L'application repose sur une architecture **microservices** pour une meilleure scalabilité et séparation des responsabilités. Chaque microservice communique via **GraphQL**.

### 🚀 Technologies Utilisées

#### Frontend

- ⚛️ **React** - Interfaces dynamiques
- 🔷 **TypeScript** - Typage statique robuste
- 🎨 **TailwindCSS v4** - Framework CSS utilitaire
- 🧩 **Shadcn UI** - Composants UI accessibles
- 🔍 **@headlessui/react** - Composants UI accessibles sans styles
- 🔄 **GraphQL** - API flexible
- 🔌 **TypeORM** - ORM TypeScript
- 📅 **casl** - Gestion des permissions
- 🖼️ **Framer Motion** - Animations fluides
- 🔍 **Lucide React** - Icônes pour React
- ✉️ **React Email** - Templates email responsive
- 🧹 **eslint** - Linter de code
- 🔷 **prettier** - Formattage de code
- 🔍 **husky** - Pré-commit hook
- 🧪 **playwright** - Tests UI

#### Backend

- 🗄️ **PostgreSQL** - Base de données relationnelle
- 📧 **Nodemailer** - Emails transactionnels
- 🎨 **Redis** - Cache performant
- 🔍 **Nginx** - Proxy inverse
- 🐳 **Docker** - Conteneurisation
- 📅 **Day.js** - Gestion des dates
- 🔐 **JWT** - Authentification sécurisée
- 🔑 **Argon2** - Hachage sécurisé

### 📝 Conventions de Code

#### Style et Structure

- Écrire du code TypeScript concis en utilisant des patterns fonctionnels et déclaratifs
- Éviter les classes ; préférer l'itération et la modularisation plutôt que la duplication de code
- Utiliser des noms de variables descriptifs avec des verbes auxiliaires (ex: `isLoading`, `hasError`)
- Structurer les fichiers en : conteneurs Docker, microservices, composants exportés, sous-composants, helpers, contenu statique, et types

#### Conventions de Nommage

- Utiliser des minuscules avec des tirets pour les répertoires (ex: `components/auth-wizard`)
- Utiliser le snake_case
- Favoriser les exports nommés pour les composants

#### Utilisation TypeScript

- Utiliser TypeScript pour tout le code ; préférer les types aux interfaces
- Éviter les enums ; utiliser des maps à la place
- Utiliser des composants fonctionnels avec des types TypeScript

#### Syntaxe et Formatage

- Éviter les accolades inutiles dans les conditionnels : utiliser une syntaxe concise

#### Base de Données

- **GraphQL** - Langage de requête pour API flexible et efficace
- **PostgreSQL** - Système de gestion de base de données relationnelle
- **TypeORM** - ORM TypeScript pour la gestion des entités

#### Conventions Clés

- Utiliser 'nugs' pour la gestion d'état des paramètres de recherche URL
- Optimiser les Web Vitals (LCP, CLS, FID)

#### UI et Styling

- Utiliser Tailwind pour les composants et le styling
- Implémenter un design responsive avec Tailwind CSS en utilisant une approche mobile-first

#### Optimisation des Performances

- Minimiser `use client`, `useEffect`, et `setState` ; favoriser les React Server Components (RSC)
- Envelopper les composants client dans `Suspense` avec fallback
- Utiliser le chargement dynamique pour les composants non critiques
- Optimiser les images : utiliser le format WebP, inclure les données de taille, et implémenter le lazy loading

#### Règles Générales

- **Toujours utiliser npm** pour la gestion des packages
- **Toujours récupérer la documentation** en utilisant context7 MCP
- **Écrire toutes les réponses en français**

---

## Configuration des Services Backend

### 1. Auth Service (Express + JWT)

#### Package.json

```json
{
  "name": "auth-service",
  "version": "1.0.0",
  "main": "src/index.ts",
  "scripts": {
    "start": "node dist/index.js",
    "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
    "build": "tsc --build",
    "test": "echo \"Error: no test specified\" && exit 1",
    "commit": "bash git-commit"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "description": "",
  "dependencies": {
    "argon2": "^0.41.1",
    "axios": "^1.9.0",
    "cookie-parser": "^1.4.7",
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "joi": "^17.13.3",
    "jsonwebtoken": "^9.0.2",
    "pg": "^8.16.0",
    "ts-node": "^10.9.2",
    "typescript": "^5.7.3"
  },
  "devDependencies": {
    "@types/argon2": "^0.14.1",
    "@types/cookie-parser": "^1.4.8",
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.0",
    "@types/jsonwebtoken": "^9.0.8",
    "@types/node": "^22.13.1",
    "@types/pg": "^8.15.2",
    "ts-node-dev": "^2.0.0"
  },
  "engines": {
    "node": ">=16.0.0"
  }
}
```

#### Structure du Service

```typescript
// src/index.ts
import express, { Request, Response } from 'express';
import router from './router/router';
import cors from 'cors';
import cookieParser from 'cookie-parser';

const app = express();

app.use(
  cors({
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json());
app.use('/auth', router);

app.get('/', (req: Request, res: Response) => {
  res.status(200).send('API CarePlan');
});

app.use(async (req: Request, res: Response) => {
  res.sendStatus(404);
});

app.listen(9500, () => {
  console.info(`Server lancé sur http://localhost:7000/auth`);
});
```

#### Dockerfile

```dockerfile
FROM node:22.15-alpine3.20 AS dev
WORKDIR /app
COPY package.json package-lock.json* tsconfig.json ./
RUN npm install
CMD ["npm", "run", "dev"]

FROM node:22.15-alpine3.20 AS build
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build

FROM node:22.15-alpine3.20 AS prod
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY package.json package-lock.json* ./
RUN npm install --production
CMD ["node", "dist/index.js"]
```

### 2. Appointment Service (GraphQL + TypeORM)

#### Package.json

```json
{
  "name": "appointment-service",
  "version": "1.0.0",
  "description": "",
  "license": "ISC",
  "author": "",
  "type": "commonjs",
  "main": "index.js",
  "scripts": {
    "dev": "ts-node-dev ./src/index.ts",
    "build": "tsc --build",
    "test:integration": "jest --config ./jest.integration.config.ts"
  },
  "devDependencies": {
    "@types/graphql": "^14.2.3",
    "@types/jest": "^29.5.14",
    "@types/jsonwebtoken": "^9.0.10",
    "@types/node": "^22.15.3",
    "graphql-tag": "^2.12.6",
    "jest": "^29.7.0",
    "ts-jest": "^29.3.4",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.8.3",
    "typescript-eslint": "^8.31.1"
  },
  "dependencies": {
    "@apollo/server": "^4.12.0",
    "@types/winston": "^2.4.4",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.2",
    "dotenv": "^16.5.0",
    "graphql": "^16.11.0",
    "jsonwebtoken": "^9.0.2",
    "pg": "^8.15.6",
    "redis": "^4.7.1",
    "reflect-metadata": "^0.2.2",
    "type-graphql": "^2.0.0-rc.2",
    "typeorm": "^0.3.22",
    "winston": "^3.17.0"
  }
}
```

#### Configuration TypeORM

```typescript
// src/services/client.service.ts
import { DataSource } from 'typeorm';
import CityEntity from '../entities/city.entity';
import ConsultationEntity from '../entities/consultation.entity';
import { ConsultationReason } from '../entities/consultation-reason.entity';
import FileEntity from '../entities/file.entity';
import NoteSecretaryEntity from '../entities/note-secretary.entity';
import PatientEntity from '../entities/patient.entity';
import RestEntity from '../entities/rest.entity';
import RoleEntity from '../entities/role.entity';
import ServiceEntity from '../entities/service.entity';
import SsnEntity from '../entities/ssn.entity';
import UserEntity from '../entities/user.entity';

const port = process.env.DATABASE_PORT ? +process.env.DATABASE_PORT : 5432;
const sync = process.env.DATABASE_SYNC === 'true' ? true : false;

export const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  database: process.env.DATABASE_NAME || '',
  username: process.env.DATABASE_USER || '',
  password: process.env.DATABASE_PASSWORD || '',
  port: port,
  entities: [
    CityEntity,
    ConsultationEntity,
    FileEntity,
    NoteSecretaryEntity,
    PatientEntity,
    RestEntity,
    RoleEntity,
    ServiceEntity,
    SsnEntity,
    UserEntity,
    ConsultationReason,
  ],
  synchronize: sync,
  extra: {
    charset: 'utf8mb4',
  },
});
```

#### Configuration Redis

```typescript
// src/services/cache.service.ts
import { createClient } from 'redis';

const redisClient = createClient({
  url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`,
});

export default redisClient;
```

#### Configuration Winston Logger

```typescript
// src/services/logger.service.ts
import { createLogger, format, transports } from 'winston';

const toText = format.printf(({ timestamp, message, level }) => {
  return `${timestamp} [${level}] ${JSON.stringify(message)}`;
});

const loggerTransporter = [];

loggerTransporter.push(
  new transports.Console({
    format: format.combine(format.timestamp(), toText),
  })
);

const logger = createLogger({
  transports: loggerTransporter,
});

export default logger;
```

#### Serveur Apollo GraphQL

```typescript
// src/index.ts
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import 'dotenv/config';
import { dataSource } from './services/client.service';
import logger from './services/logger.service';
import redisClient from './services/cache.service';
import getSchema from './schemas/schemas';
import { Context } from './types/context.type';

const port = process.env.API_PORT ? +process.env.API_PORT : 4000;

(async () => {
  await dataSource.initialize();

  try {
    await redisClient.connect();
    logger.info(`Redis cache is ready`);
  } catch (err) {
    logger.error('Failed to init redis');
    logger.error(err);
  }

  const schema = await getSchema();

  const server = new ApolloServer<Context>({
    schema,
  });

  const { url } = await startStandaloneServer(server, {
    listen: { port: port },
    context: async ({ req }): Promise<Context> => {
      return {
        authorization: req.headers.authorization,
      };
    },
  });

  logger.info(`Server ready at: ${url}`);
})();
```

### 3. Email Service

#### Package.json

```json
{
  "name": "email-service",
  "version": "1.0.0",
  "description": "",
  "license": "ISC",
  "author": "",
  "type": "commonjs",
  "main": "index.js",
  "scripts": {
    "dev": "ts-node-dev ./src/index.ts",
    "build": "tsc --build",
    "test:integration": "jest --config ./jest.integration.config.ts"
  },
  "devDependencies": {
    "@types/express": "^5.0.3",
    "@types/handlebars": "^4.0.40",
    "@types/jest": "^29.5.14",
    "@types/node": "^24.0.1",
    "@types/nodemailer": "^6.4.17",
    "jest": "^30.0.0",
    "ts-jest": "^29.4.0",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.8.3"
  },
  "dependencies": {
    "@types/joi": "^17.2.2",
    "@types/jsonwebtoken": "^9.0.9",
    "@types/winston": "^2.4.4",
    "dotenv": "^16.5.0",
    "express": "^5.1.0",
    "handlebars": "^4.7.8",
    "joi": "^17.13.3",
    "jsonwebtoken": "^9.0.2",
    "nodemailer": "^7.0.3",
    "pg": "^8.16.0",
    "winston": "^3.17.0"
  }
}
```

### 4. Upload Service

#### Package.json

```json
{
  "name": "upload-service",
  "version": "1.0.0",
  "description": "",
  "license": "ISC",
  "author": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1",
    "start": "node dist/index.js",
    "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
    "build": "tsc --build"
  },
  "dependencies": {
    "cookie-parser": "^1.4.7",
    "cors": "^2.8.5",
    "dotenv": "^16.5.0",
    "express": "^5.1.0",
    "jsonwebtoken": "^9.0.2",
    "multer": "^2.0.1"
  },
  "devDependencies": {
    "@types/cookie-parser": "^1.4.9",
    "@types/cors": "^2.8.19",
    "@types/express": "^5.0.3",
    "@types/jsonwebtoken": "^9.0.10",
    "@types/multer": "^1.4.13",
    "@types/node": "^24.0.1",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.8.3"
  }
}
```

---

## Configuration Frontend

### Package.json Frontend

```json
{
  "name": "care-plan-frontend",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "description": "Application de gestion médicale intelligente pour les établissements de santé",
  "scripts": {
    "build": "tsc && vite build",
    "dev": "vite",
    "preview": "vite preview",
    "test": "playwright test",
    "test:ui": "playwright test --ui",
    "test:report": "playwright show-report",
    "codegen": "graphql-codegen --config codegen.ts",
    "test:unit": "jest"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "@apollo/client": "^3.13.8",
    "@casl/ability": "^6.6.1",
    "@casl/react": "^3.1.0",
    "@headlessui/react": "^1.7.18",
    "@radix-ui/react-dialog": "^1.1.13",
    "@radix-ui/react-label": "^2.1.4",
    "@radix-ui/react-select": "^2.2.5",
    "@radix-ui/react-slot": "^1.2.0",
    "@react-email/components": "^0.0.1",
    "@types/react-big-calendar": "^1.16.1",
    "axios": "^1.9.0",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "date-fns": "^4.1.0",
    "dayjs": "^1.11.10",
    "framer-motion": "^11.0.5",
    "graphql": "^15.8.0",
    "history": "^5.3.0",
    "joi": "^17.13.3",
    "lucide-react": "^0.331.0",
    "react": "^18.3.1",
    "react-big-calendar": "^1.18.0",
    "react-day-picker": "^9.7.0",
    "react-dom": "^18.2.0",
    "react-hook-form": "^7.58.0",
    "react-router": "^7.5.3",
    "react-toastify": "^11.0.5",
    "tailwindcss": "^4.1.4"
  },
  "devDependencies": {
    "@graphql-codegen/cli": "^5.0.6",
    "@graphql-codegen/typescript": "^4.1.6",
    "@graphql-codegen/typescript-operations": "^4.6.1",
    "@graphql-codegen/typescript-react-apollo": "^4.3.2",
    "@playwright/test": "^1.42.1",
    "@tailwindcss/vite": "^4.1.4",
    "@types/jest": "^30.0.0",
    "@types/node": "^20.11.19",
    "@types/react": "^18.3.23",
    "@types/react-dom": "^18.3.6",
    "@vitejs/plugin-react": "4.4.1",
    "jest": "^30.0.0",
    "tailwind-merge": "^3.2.0",
    "tailwindcss-animate": "^1.0.7",
    "ts-jest": "^29.4.0",
    "typescript": "^5.3.3",
    "vite": "^5.4.18"
  },
  "overrides": {
    "glob": "^9.3.5",
    "rimraf": "^5.0.5",
    "striptags": "^3.2.0"
  }
}
```

### Configuration Vite

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    root: './',
    publicDir: './public',
    server: {
      host: true,
      watch: {
        usePolling: true,
      },
      port: 5173,
    },
    preview: {
      host: true,
      port: 5173,
    },
  };
});
```

### Configuration TailwindCSS

```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  plugins: [
    // Décommentez les plugins que vous utilisez réellement
    // require('@tailwindcss/forms'),
    // require('@tailwindcss/typography'),
    // require('tailwindcss-animate'),
  ],
};
```

### Configuration Apollo Client

```typescript
// src/lib/apollo-client.ts
import { ApolloClient, InMemoryCache } from '@apollo/client';

export const apolloClient = new ApolloClient({
  uri: `/graphql`,
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'network-only',
    },
    query: {
      fetchPolicy: 'network-only',
      errorPolicy: 'all',
    },
  },
  connectToDevTools: true,
});
```

### Configuration GraphQL Codegen

```typescript
// codegen.ts
import 'vite';
import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  schema: 'http://localhost:7000/graphql',
  documents: ['src/schemas/**/*.ts'],
  generates: {
    './src/gql/graphql-types.ts': {
      plugins: ['typescript', 'typescript-operations', 'typescript-react-apollo'],
      config: {
        withHooks: true,
        scalars: {
          DateTimeISO: 'Date',
          Date: 'Date',
        },
        strictScalars: true,
        avoidOptionals: true,
      },
    },
  },
  overwrite: true,
};

export default config;
```

### Configuration Axios Client

```typescript
// src/lib/axios-client.ts
import axios from 'axios';

const axiosClient = axios.create({
  baseURL: `/`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosClient;
```

### Configuration Router

```typescript
// src/router/router.tsx
import AdminPage from '../pages/AdminPage';
import AgentPage from '../pages/AgentPage';
import App from '../App';
import ConsultationDetails from '@/components/consultation/ConsultationDetails';
import CreateAppointmentDialog from '@/components/consultation/CreateAppointmentDialog';
import CreatePatient from '@/components/patients/CreatePatient';
import DoctorPage from '../pages/DoctorPage';
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import Modal from '@/components/Modal';
import SecretaryPage from '../pages/SecretaryPage';
import { createBrowserRouter } from 'react-router';
import RestPassword from '@/components/user/RestPassword';

const router = createBrowserRouter([
  {
    path: '/',
    element: <LoginPage />,
  },
  {
    path: '/password',
    element: <HomePage />,
    children: [
      {
        path: 'reset',
        element: <RestPassword />,
      },
    ],
  },
  {
    path: '/',
    element: <App />,
    children: [
      {
        path: 'secretary',
        element: <SecretaryPage />,
        children: [
          {
            path: 'patient/creation',
            element: (
              <Modal>
                <CreatePatient />
              </Modal>
            ),
          },
          {
            path: 'appointment/creation',
            element: (
              <Modal>
                <CreateAppointmentDialog />
              </Modal>
            ),
          },
          {
            path: 'consultation/:id',
            element: (
              <Modal>
                <ConsultationDetails />
              </Modal>
            ),
          },
        ],
      },
      {
        path: 'doctor',
        element: <DoctorPage />,
      },
      {
        path: 'agent',
        element: <AgentPage />,
      },
      {
        path: 'admin',
        element: <AdminPage />,
      },
    ],
  },
]);
export default router;
```

### Dockerfile Frontend

```dockerfile
FROM node:lts-alpine AS dev
WORKDIR /app
COPY *.json *.ts *.js index.html ./
COPY public/ public/
RUN npm install
CMD ["npm", "run", "dev"]

FROM node:lts-alpine AS preview
WORKDIR /app
COPY . .
RUN npm install && npm run build
CMD ["npm", "run", "preview"]
```

---

## Configuration Docker

### Docker Compose Development

```yaml
# docker-compose.dev.yml
services:
  ### Service graphql ###
  appointment-service:
    build:
      context: ./backend/appointment-service
      target: dev
    environment:
      DATABASE_HOST: ${DATABASE_HOST}
      DATABASE_USER: ${DATABASE_USER}
      DATABASE_PASSWORD: ${DATABASE_PASSWORD}
      DATABASE_NAME: ${DATABASE_NAME}
      DATABASE_SYNC: ${DATABASE_SYNC}
      REDIS_PORT: ${REDIS_PORT}
      REDIS_HOST: ${REDIS_HOST}
      SECRET_KEY_TOKEN_SERVER: ${SECRET_KEY_TOKEN_SERVER}
    volumes:
      - ./backend/appointment-service/src:/app/src
    depends_on:
      database:
        condition: service_healthy
      cache:
        condition: service_healthy

  ### Base de donnees postgres ###
  database:
    image: 'postgres:17.4-alpine'
    environment:
      POSTGRES_USER: ${DATABASE_USER}
      POSTGRES_PASSWORD: ${DATABASE_PASSWORD}
      POSTGRES_DB: ${DATABASE_NAME}
    volumes:
      - care-plan-db:/var/lib/postgresql/data/
    healthcheck:
      test: pg_isready -U ${DATABASE_USER} -d ${DATABASE_NAME}
      interval: 5s
      timeout: 3s
      retries: 5

  ### Adminer ###
  adminer:
    image: adminer
    ports:
      - ${ADMINER_PORT}:8080
    environment:
      ADMINER_DEFAULT_SERVER: database
    depends_on:
      database:
        condition: service_healthy

  ### Frontend ###
  frontend:
    build:
      context: ./frontend
      target: dev
    volumes:
      - ./frontend/src:/app/src
    restart: always

  cache:
    image: redis
    healthcheck:
      test: ['CMD', 'redis-cli', 'ping']
      interval: 2s
      timeout: 10s
      retries: 5

  ### Auth-Service ###
  auth-service:
    container_name: auth-service
    build:
      context: ./backend/auth-service
      target: dev
    environment:
      DATABASE_HOST: ${DATABASE_HOST}
      DATABASE_USER: ${DATABASE_USER}
      DATABASE_PASSWORD: ${DATABASE_PASSWORD}
      DATABASE_NAME: ${DATABASE_NAME}
      SECRET_KEY_TOKEN_SERVER: ${SECRET_KEY_TOKEN_SERVER}
      DEFAULT_PASSWORD: ${DEFAULT_PASSWORD}
    restart: unless-stopped
    volumes:
      - ./backend/auth-service/src:/app/src
    depends_on:
      database:
        condition: service_healthy

  ### Email-Service ###
  email-service:
    container_name: email-service
    build:
      context: ./backend/email-service
      target: dev
    environment:
      SECRET_KEY_TOKEN_SERVER: ${SECRET_KEY_TOKEN_SERVER}
      SECRET_KEY_TOKEN_EMAIL: ${SECRET_KEY_TOKEN_EMAIL}
      SMTP_USER: ${MAIL_SERVER_ADMIN}
      SMTP_PASSWORD: ${MAIL_PASSWORD}
    restart: unless-stopped
    volumes:
      - ./backend/email-service/src:/app/src
    depends_on:
      database:
        condition: service_healthy

  ### Upload-Service ###
  upload-service:
    build:
      context: ./backend/upload-service
      target: dev
    restart: unless-stopped
    volumes:
      - ./backend/upload-service/src:/app/src
      - care-plan-files:/app/uploads
    depends_on:
      database:
        condition: service_healthy
    environment:
      UPLOAD_SERVICE_PORT: ${UPLOAD_SERVICE_PORT}
      DATABASE_HOST: ${DATABASE_HOST}
      DATABASE_USER: ${DATABASE_USER}
      DATABASE_PASSWORD: ${DATABASE_PASSWORD}
      DATABASE_NAME: ${DATABASE_NAME}
      DATABASE_SYNC: ${DATABASE_SYNC}
      SECRET_KEY_TOKEN_SERVER: ${SECRET_KEY_TOKEN_SERVER}

  gateway:
    image: nginx
    ports:
      - 7700:80
    volumes:
      - ./files/nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - appointment-service
      - frontend
      - auth-service
    restart: always

volumes:
  care-plan-db:
  care-plan-files:
```

### Docker Compose Production

```yaml
# docker-compose.yml
version: '3.8'

services:
  auth-service:
    build: ./backend/auth-service
    container_name: auth-service
    ports:
      - '3001:3000'
    restart: unless-stopped

  appointment-service:
    build: ./backend/appointment-service
    container_name: appointment-service
    ports:
      - '3002:3000'
    restart: unless-stopped

  email-service:
    build: ./backend/email-service
    container_name: email-service
    ports:
      - '3004:3000'
    restart: unless-stopped
```

### Docker Compose Tests

```yaml
# docker-compose.test.yml
version: '3.8'

services:
  appointment-service-test:
    build:
      context: ./backend/appointment-service
      target: dev
    environment:
      DATABASE_HOST: database-test
      DATABASE_USER: ${DATABASE_USER}
      DATABASE_PASSWORD: ${DATABASE_PASSWORD}
      DATABASE_NAME: ${DATABASE_NAME}_test
      DATABASE_SYNC: true
      REDIS_PORT: ${REDIS_PORT}
      REDIS_HOST: cache-test
      SECRET_KEY_TOKEN_SERVER: ${SECRET_KEY_TOKEN_SERVER}
    depends_on:
      database-test:
        condition: service_healthy
      cache-test:
        condition: service_healthy

  database-test:
    image: 'postgres:17.4-alpine'
    environment:
      POSTGRES_USER: ${DATABASE_USER}
      POSTGRES_PASSWORD: ${DATABASE_PASSWORD}
      POSTGRES_DB: ${DATABASE_NAME}_test
    healthcheck:
      test: pg_isready -U ${DATABASE_USER} -d ${DATABASE_NAME}_test
      interval: 5s
      timeout: 3s
      retries: 5

  cache-test:
    image: redis
    healthcheck:
      test: ['CMD', 'redis-cli', 'ping']
      interval: 2s
      timeout: 10s
      retries: 5
```

### Configuration Nginx

```nginx
# files/nginx.conf
events {}

http {
  server {
    listen 80;

    location / {
      proxy_pass http://frontend:5173;
      proxy_http_version 1.1;
      proxy_set_header Connection "upgrade";
      proxy_set_header Host localhost;
      proxy_set_header Upgrade $http_upgrade;
      proxy_cache_bypass $http_upgrade;
    }

    location /graphql {
      proxy_pass http://appointment-service:4000;
      proxy_http_version 1.1;
      proxy_set_header Host $host;
    }

    location /auth {
      proxy_pass http://auth-service:9500;
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /upload/ {
      proxy_pass http://upload-service:5000/;
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
  }
}
```

---

## Système d'Authentification

### Types d'Utilisateur

```typescript
// src/types/DataUser.type.ts
type DataUserType = {
  firstname: string;
  lastname: string;
  genre: string;
  email: string;
  role_id: number; // 1: Admin, 2: Doctor, 3: Secretary, 4: Agent
  service_id: number;
  created_at: string;
  exp: number; // Date d'expiration du token
};

export default DataUserType;
```

### Context d'Authentification React

```typescript
// src/context/Auth.context.tsx
import { createContext, useContext, useMemo, useState } from 'react';
import DataUserType from '../types/DataUser.type';

interface AuthContextType {
  user: DataUserType | null;
  setUser: React.Dispatch<React.SetStateAction<DataUserType | null>>;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<DataUserType | null>(null);
  const value = useMemo(() => ({ user, setUser }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider.");
  }
  return context;
};
```

### Middleware d'Authentification GraphQL

```typescript
// src/middlewares/auth.middleware.ts
import { MiddlewareFn } from 'type-graphql';
import jwt from 'jsonwebtoken';
import { Context } from '../types/context.type';
import { payloadType } from '../types/payload.type';

export const AuthMiddleware: MiddlewareFn<Context> = async ({ context }, next) => {
  try {
    const SECRET_KEY_TOKEN_SERVER = process.env.SECRET_KEY_TOKEN_SERVER;
    if (!SECRET_KEY_TOKEN_SERVER) {
      throw new Error('SECRET_KEY_TOKEN_SERVER is not defined');
    }

    if (!context.authorization) {
      throw new Error("Token d'authentification manquant");
    }

    if (!context.authorization.startsWith('Bearer ')) {
      throw new Error('Format de token incorrect');
    }

    const token = context.authorization.replace('Bearer ', '');
    const payload = jwt.verify(token, SECRET_KEY_TOKEN_SERVER) as payloadType;
    context.user = payload;

    return next();
  } catch (error) {
    throw new Error('Token invalide ou expiré');
  }
};

export const AuthRoleMiddleware = (allowedRoles: number[]): MiddlewareFn<Context> => {
  return async ({ context }, next) => {
    if (!context.user) {
      throw new Error('Utilisateur non authentifié');
    }

    if (!allowedRoles.includes(context.user.role_id)) {
      throw new Error("Accès refusé : vous n'avez pas les permissions nécessaires");
    }

    return next();
  };
};
```

### Composant de Login

```typescript
// src/components/LoginRoot/LoginRoot.tsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import axiosClient from '../../lib/axios-client.ts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/Auth.context';
import { validateFormLogin } from '@/utils/validateFormLogin.utility';
import IllustrationLogin from '/login.webp';
import LogoCarePlanFull from '/logo-cp-full.svg';
import { ToastContainer } from 'react-toastify';

export default function LoginRoot() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setUser } = useAuth();

  async function formulaireLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    const erreurs = validateFormLogin(email, password);
    if (erreurs.length > 0) {
      setError(erreurs.join('\n'));
      return;
    }

    try {
      const response = await axiosClient.post('auth/login', { email, password });
      const { data } = response.data;
      setUser(data);

      if (data.role_id === 1) return navigate('/admin');
      if (data.role_id === 2) return navigate('/doctor');
      if (data.role_id === 3) return navigate('/secretary');
      if (data.role_id === 4) return navigate('/agent');

      throw new Error(`utilisateur inconnu`);
    } catch {
      setError('Identifiants ou mot de passe incorrects.');
    }
  }

  return (
    <section className="w-full min-h-screen flex flex-row" role="main">
      <aside
        className="hidden md:flex w-1/2 items-center justify-center bg-white"
        aria-hidden="true"
      >
        <img src={IllustrationLogin} alt="" className="max-w-full h-auto" />
      </aside>
      <section className="w-full md:w-1/2 p-4 flex flex-col items-center justify-center gap-4 bg-turquoise-50">
        <img
          src={LogoCarePlanFull}
          alt="Logo de l'application Care Plan"
          className="w-56 md:w-72 my-12"
        />

        <form
          onSubmit={formulaireLogin}
          className="w-full flex flex-col items-center gap-4"
          aria-label="Formulaire de connexion"
        >
          <div className="w-full max-w-sm">
            <Label htmlFor="email" className="ml-2 text-sm font-normal">
              Identifiant
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="monemail@exemple.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-2 border border-turquoise-500 rounded-sm bg-white"
            />
          </div>
          <div className="w-full max-w-sm">
            <Label htmlFor="password" className="ml-2 text-sm font-normal">
              Mot de passe
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="************"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="px-4 py-2 border border-turquoise-500 rounded-sm bg-white"
            />
          </div>
          <Button
            type="submit"
            className="w-full max-w-sm py-2 px-4 rounded-sm font-bold text-white bg-turquoise-500 hover:bg-turquoise-600"
          >
            Se connecter
          </Button>
          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="max-w-sm text-red-600 text-sm font-semibold"
            >
              {error}
            </div>
          )}
        </form>
        <Link
          to="/password/reset"
          className="w-full max-w-sm text-sm text-right text-turquoise-500 hover:text-turquoise-600 bg-transparent border-none cursor-pointer"
        >
          Mot de passe perdu ?
        </Link>
      </section>
      <ToastContainer />
    </section>
  );
}
```

---

## Configuration des Tests

### Tests d'Intégration (Jest)

```typescript
// jest.integration.config.ts
import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['<rootDir>/src/tests-integration/**/*.test.ts'],
  moduleFileExtensions: ['js', 'ts'],
  setupFilesAfterEnv: ['./jest.integration.setup.ts'],
  maxWorkers: 1,
};

export default config;
```

### Tests E2E (Playwright)

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});
```

### Tests Unitaires (Jest Frontend)

```javascript
// jest.config.cjs
const { createDefaultPreset } = require('ts-jest');

const tsJestTransformCfg = createDefaultPreset().transform;

module.exports = {
  testEnvironment: 'node',
  testPathIgnorePatterns: ['/node_modules/', '/tests/'],
  transform: {
    ...tsJestTransformCfg,
  },
};
```

---

## Qualité de Code

### Configuration ESLint + Prettier + Husky

```json
// package.json (root)
{
  "scripts": {
    "commit": "bash git-commit",
    "format": "prettier --check .",
    "format:fix": "prettier --write .",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "prepare": "husky"
  },
  "devDependencies": {
    "@types/node": "^22.15.18",
    "@typescript-eslint/eslint-plugin": "^7.18.0",
    "@typescript-eslint/parser": "^7.18.0",
    "eslint": "^8.57.1",
    "eslint-plugin-jsx-a11y": "^6.10.2",
    "eslint-plugin-node": "^11.1.0",
    "eslint-plugin-react": "^7.37.5",
    "eslint-plugin-react-hooks": "^5.2.0",
    "eslint-plugin-react-refresh": "^0.4.20",
    "husky": "^9.1.7",
    "prettier": "^3.5.3"
  },
  "lint-staged": {
    "src/**/*.{js,jsx,ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.md": ["prettier --write"]
  }
}
```

### Configuration Lint-staged

```javascript
// lint-staged.config.js
module.exports = {
  'frontend/src/**/*.{js,jsx,ts,tsx}': (filenames) => {
    const paths = filenames.map((filename) => `"${filename}"`);
    return [
      `eslint --fix --rule 'no-console: [error, { allow: ["warn", "error", "info"] }]' ${paths.join(' ')}`,
      `prettier --write ${paths.join(' ')}`,
    ];
  },
  'backend/*/src/**/*.{js,jsx,ts,tsx}': (filenames) => {
    const paths = filenames.map((filename) => `"${filename}"`);
    return [
      `eslint --fix --rule 'no-console: [error, { allow: ["warn", "error", "info"] }]' ${paths.join(' ')}`,
      `prettier --write ${paths.join(' ')}`,
    ];
  },
  '*.{css,scss}': (filenames) => {
    const paths = filenames.map((filename) => `"${filename}"`);
    return [`prettier --write ${paths.join(' ')}`];
  },
  '*.{json,md}': (filenames) => {
    const paths = filenames.map((filename) => `"${filename}"`);
    return [`prettier --write ${paths.join(' ')}`];
  },
  '*.{yml,yaml}': (filenames) => {
    const paths = filenames.map((filename) => `"${filename}"`);
    return [`prettier --write ${paths.join(' ')}`];
  },
  '*.{js,jsx,ts,tsx}': (filenames) => {
    const rootFiles = filenames.filter(
      (file) =>
        !file.startsWith('frontend/') &&
        !file.startsWith('backend/') &&
        !file.endsWith('.eslintrc.js') &&
        !file.endsWith('lint-staged.config.js') &&
        !file.endsWith('commitlint.config.js')
    );
    if (rootFiles.length === 0) return [];
    const paths = rootFiles.map((filename) => `"${filename}"`);
    return [
      `eslint --fix --rule 'no-console: [error, { allow: ["warn", "error", "info"] }]' ${paths.join(' ')}`,
      `prettier --write ${paths.join(' ')}`,
    ];
  },
};
```

---

## Variables d'Environnement

### Fichier .env-dev-default

```bash
# Base de données
DATABASE_HOST=database
DATABASE_USER=postgres
DATABASE_PASSWORD=password123
DATABASE_NAME=care_plan
DATABASE_SYNC=true
DATABASE_PORT=5432

# Redis
REDIS_HOST=cache
REDIS_PORT=6379

# JWT
SECRET_KEY_TOKEN_SERVER=your-super-secret-jwt-key-here
SECRET_KEY_TOKEN_EMAIL=your-email-secret-key-here

# Services
API_PORT=4000
UPLOAD_SERVICE_PORT=5000
ADMINER_PORT=8080

# Email
MAIL_SERVER_ADMIN=admin@example.com
MAIL_PASSWORD=your-email-password

# Defaults
DEFAULT_PASSWORD=default-password-123
```

---

## Patterns de Code et Bonnes Pratiques

### Exemples de Code Suivant les Conventions Care Plan

#### 1. Composant React avec Conventions TypeScript

```typescript
// ✅ Bon : Composant fonctionnel avec types TypeScript
import { useState, useMemo } from 'react';
import { useAuth } from '@/context/Auth.context';

type LoginFormProps = {
  onSubmit: (data: LoginData) => Promise<void>;
  isLoading: boolean;
  hasError: boolean;
};

type LoginData = {
  email: string;
  password: string;
};

export default function LoginForm({ onSubmit, isLoading, hasError }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { setUser } = useAuth();

  // ✅ Bon : Variable descriptive avec verbe auxiliaire
  const isFormValid = useMemo(() =>
    email.length > 0 && password.length > 0,
    [email, password]
  );

  // ✅ Bon : Fonction déclarative
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    await onSubmit({ email, password });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm">
      {/* Formulaire */}
    </form>
  );
}

// ❌ Éviter : Classes et interfaces
// class LoginForm extends React.Component { ... }
// interface LoginFormProps { ... }
```

#### 2. Entité TypeORM avec Conventions

```typescript
// ✅ Bon : Entité avec snake_case et types TypeScript
import { Field, ObjectType } from 'type-graphql';
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@ObjectType()
@Entity('user')
class UserEntity extends BaseEntity {
  @Field()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ type: 'varchar', length: 64, nullable: false })
  firstname: string;

  @Field()
  @Column({ type: 'varchar', length: 64, nullable: false })
  lastname: string;

  @Field()
  @Column({ type: 'char', length: 1, nullable: false })
  genre: string;

  @Field()
  @Column({ type: 'varchar', length: 255, unique: true, nullable: false })
  email: string;

  // ✅ Bon : Champ non exposé à GraphQL
  @Column({ type: 'varchar', length: 255, nullable: false })
  password: string;

  @Field()
  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Field()
  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}

export default UserEntity;
```

#### 3. Résolveur GraphQL avec Middleware

```typescript
// ✅ Bon : Résolveur avec middleware et conventions
import { Query, Resolver, Arg, Int, UseMiddleware } from 'type-graphql';
import UserEntity from '../entities/user.entity';
import { AuthMiddleware, AuthRoleMiddleware } from '../middlewares/auth.middleware';

@Resolver(() => UserEntity)
export class UserResolver {
  @Query(() => [UserEntity])
  @UseMiddleware(AuthMiddleware)
  @UseMiddleware(AuthRoleMiddleware([1, 2])) // Admin et Doctor seulement
  async getUsers(): Promise<UserEntity[]> {
    return UserEntity.find();
  }

  @Query(() => [UserEntity])
  @UseMiddleware(AuthMiddleware)
  async doctorsByService(@Arg('serviceId', () => Int) serviceId: number): Promise<UserEntity[]> {
    return UserEntity.find({
      where: {
        service: { id: serviceId },
        role: { id: 2 },
        is_active: true,
      },
      relations: ['service', 'role'],
    });
  }
}

export default UserResolver;
```

#### 4. Service avec Cache Redis et Logging

```typescript
// ✅ Bon : Service avec cache et logging suivant les conventions
import { DataSource } from 'typeorm';
import redisClient from './cache.service';
import logger from './logger.service';
import UserEntity from '../entities/user.entity';

export class UserService {
  async getUserById(id: string): Promise<UserEntity | null> {
    try {
      // ✅ Bon : Vérification du cache en premier
      const cached = await redisClient.get(`user:${id}`);
      if (cached) {
        logger.info(`User ${id} retrieved from cache`);
        return JSON.parse(cached);
      }

      // ✅ Bon : Requête base de données
      const user = await UserEntity.findOne({ where: { id } });
      if (user) {
        // ✅ Bon : Mise en cache avec expiration
        await redisClient.setEx(`user:${id}`, 3600, JSON.stringify(user));
        logger.info(`User ${id} retrieved from database and cached`);
      }

      return user;
    } catch (error) {
      logger.error(`Error retrieving user ${id}:`, error);
      throw error;
    }
  }

  // ✅ Bon : Fonction utilitaire avec nom descriptif
  async isUserActive(userId: string): Promise<boolean> {
    const user = await this.getUserById(userId);
    return user?.is_active ?? false;
  }
}
```

#### 5. Validation avec Joi (Conventions Frontend)

```typescript
// ✅ Bon : Validation côté client avec messages en français
import Joi from 'joi';

const loginSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      'string.empty': 'Le champ email est requis.',
      'string.email': 'Le champ email doit être une adresse email valide.',
    }),
  password: Joi.string()
    .pattern(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{12,}$/)
    .required()
    .messages({
      'string.empty': 'Le champ mot de passe est requis.',
      'string.pattern.base':
        'Le mot de passe doit contenir au minimum 12 caractères, une majuscule, un chiffre et un caractère spécial.',
    }),
});

// ✅ Bon : Fonction utilitaire avec nom descriptif
export function validateFormLogin(email: string, password: string): string[] {
  const { error } = loginSchema.validate({ email, password }, { abortEarly: false });

  if (error) {
    return error.details.map((detail) => detail.message);
  }

  return [];
}
```

#### 6. Structure de Dossiers (Conventions)

```
src/
├── components/           # ✅ Composants React
│   ├── ui/              # ✅ Composants UI de base
│   ├── auth-wizard/     # ✅ Nommage avec tirets
│   └── consultation/    # ✅ Composants métier
├── context/             # ✅ Contextes React
├── entities/            # ✅ Entités TypeORM
├── middlewares/         # ✅ Middlewares
├── resolvers/           # ✅ Résolveurs GraphQL
├── services/            # ✅ Services métier
├── types/               # ✅ Types TypeScript
└── utils/               # ✅ Utilitaires
```

#### 7. Configuration TailwindCSS (Mobile-First)

```typescript
// ✅ Bon : Approche mobile-first avec TailwindCSS
export default function ResponsiveCard() {
  return (
    <div className="
      w-full p-4           // Mobile : pleine largeur, padding 4
      md:w-1/2 md:p-6      // Tablette : moitié largeur, padding 6
      lg:w-1/3 lg:p-8      // Desktop : tiers largeur, padding 8
      xl:w-1/4 xl:p-10     // Large desktop : quart largeur, padding 10
    ">
      <h2 className="
        text-lg font-bold mb-2    // Mobile : texte normal
        md:text-xl md:mb-4         // Tablette : texte plus grand
        lg:text-2xl lg:mb-6        // Desktop : texte encore plus grand
      ">
        Titre Responsive
      </h2>
    </div>
  );
}
```

#### 8. Gestion des Permissions avec CASL

```typescript
// ✅ Bon : Gestion des permissions suivant les rôles Care Plan
import { defineAbility } from '@casl/ability';

type UserRole = 1 | 2 | 3 | 4; // Admin, Doctor, Secretary, Agent

export function defineUserAbility(roleId: UserRole) {
  return defineAbility((can, cannot) => {
    switch (roleId) {
      case 1: // Admin
        can('manage', 'User');
        can('manage', 'Planning');
        can('read', 'Absence');
        cannot('read', 'Patient');
        cannot('read', 'Consultation');
        break;

      case 2: // Doctor
        can('read', 'Patient');
        can('create', 'ConsultationReport');
        can('read', 'OwnPlanning');
        can('create', 'OwnAbsence');
        cannot('read', 'OtherPlanning');
        break;

      case 3: // Secretary
        can('manage', 'Appointment');
        can('read', 'Planning');
        can('read', 'Absence');
        cannot('read', 'Patient');
        break;

      case 4: // Agent
        can('read', 'Appointment');
        cannot('read', 'Patient');
        cannot('read', 'Planning');
        break;
    }
  });
}
```

---

## Plan de Réinstallation de la Base de Données PostgreSQL

### 🗄️ Architecture de la Base de Données

La base de données PostgreSQL du projet Care Plan utilise une architecture relationnelle avec les entités suivantes :

#### Entités Principales

- **user** : Utilisateurs du système (Admin, Médecin, Secrétaire, Agent)
- **role** : Rôles utilisateurs (1: Admin, 2: Médecin, 3: Secrétaire, 4: Agent)
- **service** : Services médicaux (Cardiologie, Urgences, etc.)
- **patient** : Patients du système
- **consultation** : Rendez-vous médicaux
- **city** : Villes françaises
- **ssn** : Numéros de sécurité sociale
- **file** : Fichiers attachés aux consultations
- **note_secretary** : Notes des secrétaires
- **rest** : Périodes de repos/congés
- **reason_consultation** : Raisons de consultation

### 📋 Script de Création des Tables

#### 1. Script Principal de Création

```sql
-- ========================================
-- SCRIPT DE CRÉATION COMPLET - BASE DE DONNÉES CARE PLAN
-- ========================================

-- 🔄 SUPPRESSION DES TABLES EXISTANTES (dans l'ordre des dépendances)
DROP TABLE IF EXISTS file CASCADE;
DROP TABLE IF EXISTS note_secretary CASCADE;
DROP TABLE IF EXISTS consultation CASCADE;
DROP TABLE IF EXISTS rest CASCADE;
DROP TABLE IF EXISTS patient CASCADE;
DROP TABLE IF EXISTS "user" CASCADE;
DROP TABLE IF EXISTS role CASCADE;
DROP TABLE IF EXISTS service CASCADE;
DROP TABLE IF EXISTS city CASCADE;
DROP TABLE IF EXISTS ssn CASCADE;
DROP TABLE IF EXISTS reason_consultation CASCADE;

-- 🏗️ CRÉATION DES TABLES (dans l'ordre des dépendances)

-- Table ROLE
CREATE TABLE role (
    id SERIAL PRIMARY KEY,
    name VARCHAR(64) NOT NULL UNIQUE
);

-- Table SERVICE
CREATE TABLE service (
    id SERIAL PRIMARY KEY,
    name VARCHAR(64) NOT NULL UNIQUE
);

-- Table CITY
CREATE TABLE city (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(128) NOT NULL UNIQUE,
    zip_code VARCHAR(16) NOT NULL UNIQUE
);

-- Table SSN (Numéro de Sécurité Sociale)
CREATE TABLE ssn (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    number VARCHAR(15) NOT NULL UNIQUE CHECK (number ~ '^[0-9]{15}$')
);

-- Table USER
CREATE TABLE "user" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    firstname VARCHAR(64) NOT NULL,
    lastname VARCHAR(64) NOT NULL,
    genre CHAR(1) NOT NULL CHECK (genre IN ('M', 'F')),
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    service_id INT,
    role_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_service FOREIGN KEY (service_id) REFERENCES service(id) ON DELETE SET NULL,
    CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES role(id) ON DELETE SET NULL
);

-- Table PATIENT
CREATE TABLE patient (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    firstname VARCHAR(64) NOT NULL,
    lastname VARCHAR(64) NOT NULL,
    birthdate TIMESTAMPTZ NOT NULL,
    gender CHAR(1) NOT NULL CHECK (gender IN ('M', 'F')),
    email VARCHAR(128) NOT NULL,
    ssn_id UUID NOT NULL,
    city_id UUID NOT NULL,
    CONSTRAINT fk_patient_ssn FOREIGN KEY (ssn_id) REFERENCES ssn(id) ON DELETE CASCADE,
    CONSTRAINT fk_patient_city FOREIGN KEY (city_id) REFERENCES city(id) ON DELETE CASCADE
);

-- Table REASON_CONSULTATION
CREATE TABLE reason_consultation (
    id SERIAL PRIMARY KEY,
    name VARCHAR(128) NOT NULL UNIQUE
);

-- Table CONSULTATION
CREATE TABLE consultation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date_start TIMESTAMPTZ NOT NULL,
    date_end TIMESTAMPTZ NOT NULL,
    patient_id UUID NOT NULL,
    doctor_assigned_id UUID NOT NULL,
    reason_consultation_id INT,
    note_secretary_id UUID,
    CONSTRAINT fk_consultation_patient FOREIGN KEY (patient_id) REFERENCES patient(id) ON DELETE CASCADE,
    CONSTRAINT fk_consultation_doctor FOREIGN KEY (doctor_assigned_id) REFERENCES "user"(id) ON DELETE CASCADE,
    CONSTRAINT fk_consultation_reason FOREIGN KEY (reason_consultation_id) REFERENCES reason_consultation(id) ON DELETE SET NULL,
    CONSTRAINT chk_consultation_dates CHECK (date_end > date_start)
);

-- Table NOTE_SECRETARY
CREATE TABLE note_secretary (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    text VARCHAR(512),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    consultation_id UUID NOT NULL UNIQUE,
    CONSTRAINT fk_note_consultation FOREIGN KEY (consultation_id) REFERENCES consultation(id) ON DELETE CASCADE
);

-- Table FILE
CREATE TABLE file (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    path VARCHAR(255) NOT NULL,
    is_confidential BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,
    consultation_id UUID NOT NULL,
    CONSTRAINT fk_file_consultation FOREIGN KEY (consultation_id) REFERENCES consultation(id) ON DELETE CASCADE
);

-- Table REST (Congés/Absences)
CREATE TABLE rest (
    id SERIAL PRIMARY KEY,
    type VARCHAR(16) NOT NULL CHECK (type IN ('Maladie', 'Congé', 'Formation', 'RTT')),
    date_start TIMESTAMPTZ NOT NULL,
    date_end TIMESTAMPTZ NOT NULL,
    user_id UUID NOT NULL,
    CONSTRAINT fk_rest_user FOREIGN KEY (user_id) REFERENCES "user"(id) ON DELETE CASCADE,
    CONSTRAINT chk_rest_dates CHECK (date_end > date_start)
);

-- 🔗 AJOUT DES CONTRAINTES DE CLÉ ÉTRANGÈRE MANQUANTES
ALTER TABLE consultation
ADD CONSTRAINT fk_consultation_note_secretary
FOREIGN KEY (note_secretary_id) REFERENCES note_secretary(id) ON DELETE SET NULL;

-- 📊 CRÉATION DES INDEX POUR OPTIMISER LES PERFORMANCES
CREATE INDEX idx_user_email ON "user"(email);
CREATE INDEX idx_user_role_id ON "user"(role_id);
CREATE INDEX idx_user_service_id ON "user"(service_id);
CREATE INDEX idx_patient_ssn_id ON patient(ssn_id);
CREATE INDEX idx_patient_city_id ON patient(city_id);
CREATE INDEX idx_consultation_patient_id ON consultation(patient_id);
CREATE INDEX idx_consultation_doctor_id ON consultation(doctor_assigned_id);
CREATE INDEX idx_consultation_dates ON consultation(date_start, date_end);
CREATE INDEX idx_file_consultation_id ON file(consultation_id);
CREATE INDEX idx_rest_user_id ON rest(user_id);
CREATE INDEX idx_rest_dates ON rest(date_start, date_end);
CREATE INDEX idx_ssn_number ON ssn(number);
CREATE INDEX idx_city_zip_code ON city(zip_code);

-- 🔄 TRIGGERS POUR MISE À JOUR AUTOMATIQUE
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_note_secretary_updated_at
    BEFORE UPDATE ON note_secretary
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

#### 2. Script d'Insertion des Données de Base

```sql
-- ========================================
-- INSERTION DES DONNÉES DE BASE
-- ========================================

-- 1. INSERTION DES RÔLES
INSERT INTO role (name) VALUES
('admin'),
('médecin'),
('secrétaire'),
('agent');

-- 2. INSERTION DES SERVICES MÉDICAUX
INSERT INTO service (name) VALUES
('Administration'),
('Cardiologie'),
('Urgences'),
('Pédiatrie'),
('Orthopédie'),
('Dermatologie'),
('Neurologie'),
('Gynécologie'),
('Radiologie'),
('Ophtalmologie'),
('Psychiatrie'),
('Pneumologie'),
('Rhumatologie'),
('Endocrinologie'),
('Gastroentérologie'),
('Oncologie'),
('Anesthésie'),
('Podologie');

-- 3. INSERTION DES VILLES FRANÇAISES
INSERT INTO city (id, name, zip_code) VALUES
('11111111-1111-1111-1111-111111111111', 'Paris', '75000'),
('22222222-2222-2222-2222-222222222222', 'Lyon', '69000'),
('33333333-3333-3333-3333-333333333333', 'Marseille', '13000'),
('44444444-4444-4444-4444-444444444444', 'Lille', '59000'),
('55555555-5555-5555-5555-555555555555', 'Toulouse', '31000'),
('790321b2-3765-4447-bda9-cad86126999c', 'Ain', '01000'),
('f04b4168-8d98-44ca-a286-ceab028de146', 'Aisne', '02000'),
('3f87af63-9990-4537-95f5-33ce278ecdff', 'Allier', '03000'),
('f3cb570c-759c-4de6-adf3-5586360a0ac6', 'Alpes-de-Haute-Provence', '04000'),
('fc7ac145-62a0-41b0-96ec-05fcedf62eb7', 'Hautes-Alpes', '05000'),
('1ee150fe-569e-4016-9e25-8767e8006376', 'Alpes-Maritimes', '06000'),
('ffa6298c-ce06-4c25-9464-91fe48b00b60', 'Ardèche', '07000'),
('ba03f3f5-a770-47bd-bd26-d862f31c0564', 'Ardennes', '08000'),
('b8f00549-8124-4788-a531-a72d1b414029', 'Ariège', '09000'),
('76dd465c-9c54-43d1-96b6-b020c5a571a2', 'Aube', '10000'),
('964adbd8-e83f-4132-ada8-eb1c90faa2c6', 'Aude', '11000'),
('d13313c9-750c-4906-9506-5cf241944bd2', 'Aveyron', '12000'),
('9d397275-e05d-4e9e-acb0-7f1bc7a5bed1', 'Bouches-du-Rhône', '13000'),
('e4b39a55-348b-4f5d-a234-27955016179c', 'Calvados', '14000'),
('59321b81-931b-4fc8-86c7-88846e0d51fe', 'Cantal', '15000');

-- 4. INSERTION DES RAISONS DE CONSULTATION
INSERT INTO reason_consultation (name) VALUES
('Consultation de routine'),
('Urgence médicale'),
('Suivi de traitement'),
('Bilan de santé'),
('Consultation spécialisée'),
('Contrôle post-opératoire'),
('Consultation préventive'),
('Consultation d''urgence'),
('Bilan cardiologique'),
('Consultation dermatologique');

-- 5. INSERTION DES UTILISATEURS DE TEST
INSERT INTO "user" (id, firstname, lastname, genre, email, password, is_active, role_id, service_id) VALUES
-- Admin
('550e8400-e29b-41d4-a716-446655440000', 'Ryan', 'DECIAN', 'M', 'ryan.decian.pro@gmail.com', '$argon2id$v=19$m=65536,t=3,p=4$be3rg+9ItyN6mweKYXf0Zg$3tsq+63Nxsazz/liXvgWrDfP2eICsboTOnMyq6C85qg', true, 1, 1),
-- Médecins
('550e8400-e29b-41d4-a716-446655440001', 'Sophie', 'Martin', 'F', 'sophie.medecin@hopital.gouv.fr', '$argon2id$v=19$m=65536,t=3,p=4$9kLwM2LM5p75Np20DrNYEw$PXT8wNdqLDdAyaMns9PabvaVJvy24XJBx7fIdEM/2Rk', true, 2, 2),
('550e8400-e29b-41d4-a716-446655440002', 'Jean', 'Dupont', 'M', 'jean.dupont@hopital.gouv.fr', '$argon2id$v=19$m=65536,t=3,p=4$9kLwM2LM5p75Np20DrNYEw$PXT8wNdqLDdAyaMns9PabvaVJvy24XJBx7fIdEM/2Rk', true, 2, 3),
('550e8400-e29b-41d4-a716-446655440003', 'Marie', 'Dubois', 'F', 'marie.dubois@hopital.gouv.fr', '$argon2id$v=19$m=65536,t=3,p=4$9kLwM2LM5p75Np20DrNYEw$PXT8wNdqLDdAyaMns9PabvaVJvy24XJBx7fIdEM/2Rk', true, 2, 4),
-- Secrétaire
('550e8400-e29b-41d4-a716-446655440004', 'Paul', 'Bernard', 'M', 'paul.secretaire@hopital.gouv.fr', '$argon2id$v=19$m=65536,t=3,p=4$9kLwM2LM5p75Np20DrNYEw$PXT8wNdqLDdAyaMns9PabvaVJvy24XJBx7fIdEM/2Rk', true, 3, 2),
-- Agent
('550e8400-e29b-41d4-a716-446655440005', 'Emma', 'Lefevre', 'F', 'emma.agent@hopital.gouv.fr', '$argon2id$v=19$m=65536,t=3,p=4$9kLwM2LM5p75Np20DrNYEw$PXT8wNdqLDdAyaMns9PabvaVJvy24XJBx7fIdEM/2Rk', true, 4, 3);
```

#### 3. Script d'Insertion des Patients et Consultations

```sql
-- ========================================
-- INSERTION DES PATIENTS ET CONSULTATIONS
-- ========================================

-- 1. INSERTION DES NUMÉROS DE SÉCURITÉ SOCIALE
INSERT INTO ssn (id, number) VALUES
('9f52541f-6fd1-46f6-82e5-9e03144af896', '123456789012345'),
('e0eb73a4-7b3c-46bb-af57-870505fc035d', '987654321098765'),
('c219f71d-ef14-417a-8223-b897b3a51f64', '111223334445556'),
('2ec072e5-0c7d-4377-9d67-898c46fb73b9', '444556667778889'),
('d4e1296e-98eb-4b5b-a470-d818b9b51db9', '777889990001112'),
('03e99762-848b-47ac-9b33-225ab6def832', '222334445556667'),
('53af8f15-9de3-44d4-b848-15dc898bb9d3', '555667778889990'),
('9bd0799c-99f7-4449-8879-5302b3687a36', '888990000111222'),
('9d7e85e5-0969-43f2-8670-3a9d5a765f9d', '333445556667778'),
('82fe462b-a4f1-4803-a3e8-29083185a16a', '666778889990001');

-- 2. INSERTION DES PATIENTS
INSERT INTO patient (id, firstname, lastname, ssn_id, city_id, gender, email, birthdate) VALUES
('11111111-1111-1111-1111-000000000001', 'Jean', 'Dupont', '9f52541f-6fd1-46f6-82e5-9e03144af896', '11111111-1111-1111-1111-111111111111', 'M', 'jean.dupont@email.com', '1980-01-01 00:00:00+00'),
('11111111-1111-1111-1111-000000000002', 'Marie', 'Curie', 'e0eb73a4-7b3c-46bb-af57-870505fc035d', '22222222-2222-2222-2222-222222222222', 'F', 'marie.curie@email.com', '1867-11-07 00:00:00+00'),
('11111111-1111-1111-1111-000000000003', 'Paul', 'Morel', 'c219f71d-ef14-417a-8223-b897b3a51f64', '33333333-3333-3333-3333-333333333333', 'M', 'paul.morel@email.com', '1975-05-12 00:00:00+00'),
('11111111-1111-1111-1111-000000000004', 'Sophie', 'Martin', '2ec072e5-0c7d-4377-9d67-898c46fb73b9', '44444444-4444-4444-4444-444444444444', 'F', 'sophie.martin@email.com', '1990-03-20 00:00:00+00'),
('11111111-1111-1111-1111-000000000005', 'Luc', 'Durand', 'd4e1296e-98eb-4b5b-a470-d818b9b51db9', '55555555-5555-5555-5555-555555555555', 'M', 'luc.durand@email.com', '1985-09-15 00:00:00+00'),
('11111111-1111-1111-1111-000000000006', 'Camille', 'Robert', '03e99762-848b-47ac-9b33-225ab6def832', '790321b2-3765-4447-bda9-cad86126999c', 'F', 'camille.robert@email.com', '1992-06-10 00:00:00+00'),
('11111111-1111-1111-1111-000000000007', 'Julien', 'Lemoine', '53af8f15-9de3-44d4-b848-15dc898bb9d3', 'f04b4168-8d98-44ca-a286-ceab028de146', 'M', 'julien.lemoine@email.com', '1988-04-18 00:00:00+00'),
('11111111-1111-1111-1111-000000000008', 'Claire', 'Faure', '9bd0799c-99f7-4449-8879-5302b3687a36', '3f87af63-9990-4537-95f5-33ce278ecdff', 'F', 'claire.faure@email.com', '1991-07-22 00:00:00+00'),
('11111111-1111-1111-1111-000000000009', 'Hugo', 'Garcia', '9d7e85e5-0969-43f2-8670-3a9d5a765f9d', 'f3cb570c-759c-4de6-adf3-5586360a0ac6', 'M', 'hugo.garcia@email.com', '1987-12-03 00:00:00+00'),
('11111111-1111-1111-1111-000000000010', 'Emma', 'Benoit', '82fe462b-a4f1-4803-a3e8-29083185a16a', 'fc7ac145-62a0-41b0-96ec-05fcedf62eb7', 'F', 'emma.benoit@email.com', '1993-11-30 00:00:00+00');

-- 3. INSERTION DES CONSULTATIONS
INSERT INTO consultation (id, date_start, date_end, patient_id, doctor_assigned_id, reason_consultation_id) VALUES
(gen_random_uuid(), '2024-01-15 10:30:00+00', '2024-01-15 11:30:00+00', '11111111-1111-1111-1111-000000000001', '550e8400-e29b-41d4-a716-446655440001', 1),
(gen_random_uuid(), '2024-01-15 14:00:00+00', '2024-01-15 15:00:00+00', '11111111-1111-1111-1111-000000000002', '550e8400-e29b-41d4-a716-446655440002', 2),
(gen_random_uuid(), '2024-01-15 16:30:00+00', '2024-01-15 17:30:00+00', '11111111-1111-1111-1111-000000000003', '550e8400-e29b-41d4-a716-446655440003', 3),
(gen_random_uuid(), '2024-01-16 09:00:00+00', '2024-01-16 10:00:00+00', '11111111-1111-1111-1111-000000000004', '550e8400-e29b-41d4-a716-446655440001', 4),
(gen_random_uuid(), '2024-01-16 11:15:00+00', '2024-01-16 12:15:00+00', '11111111-1111-1111-1111-000000000005', '550e8400-e29b-41d4-a716-446655440002', 5),
(gen_random_uuid(), '2024-01-16 14:30:00+00', '2024-01-16 15:30:00+00', '11111111-1111-1111-1111-000000000006', '550e8400-e29b-41d4-a716-446655440003', 1),
(gen_random_uuid(), '2024-01-17 09:30:00+00', '2024-01-17 10:30:00+00', '11111111-1111-1111-1111-000000000007', '550e8400-e29b-41d4-a716-446655440001', 2),
(gen_random_uuid(), '2024-01-17 11:00:00+00', '2024-01-17 12:00:00+00', '11111111-1111-1111-1111-000000000008', '550e8400-e29b-41d4-a716-446655440002', 3),
(gen_random_uuid(), '2024-01-17 14:00:00+00', '2024-01-17 15:00:00+00', '11111111-1111-1111-1111-000000000009', '550e8400-e29b-41d4-a716-446655440003', 4),
(gen_random_uuid(), '2024-01-18 10:00:00+00', '2024-01-18 11:00:00+00', '11111111-1111-1111-1111-000000000010', '550e8400-e29b-41d4-a716-446655440001', 5);
```

#### 4. Script d'Insertion des Données Complémentaires

```sql
-- ========================================
-- INSERTION DES DONNÉES COMPLÉMENTAIRES
-- ========================================

-- 1. INSERTION DES NOTES DE SECRÉTAIRE
WITH consultation_ids AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY date_start) as rn
    FROM consultation
    LIMIT 5
)
INSERT INTO note_secretary (id, text, created_at, updated_at, consultation_id)
SELECT
    gen_random_uuid(),
    CASE rn
        WHEN 1 THEN 'Patient ponctuel, consultation normale'
        WHEN 2 THEN 'Urgence médicale, traitement prescrit'
        WHEN 3 THEN 'Suivi de traitement, amélioration constatée'
        WHEN 4 THEN 'Bilan de santé complet effectué'
        WHEN 5 THEN 'Consultation spécialisée, orientation vers un confrère'
    END,
    CURRENT_TIMESTAMP - INTERVAL '1 hour',
    CURRENT_TIMESTAMP - INTERVAL '1 hour',
    id
FROM consultation_ids;

-- 2. INSERTION DES FICHIERS
WITH consultation_ids AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY date_start) as rn
    FROM consultation
    LIMIT 5
)
INSERT INTO file (id, name, created_at, path, is_confidential, is_deleted, consultation_id)
SELECT
    gen_random_uuid(),
    CASE rn
        WHEN 1 THEN 'Rapport_Medical_001.pdf'
        WHEN 2 THEN 'Analyse_Sang_001.pdf'
        WHEN 3 THEN 'Radiographie_001.jpg'
        WHEN 4 THEN 'Ordonnance_001.pdf'
        WHEN 5 THEN 'Certificat_Medical_001.pdf'
    END,
    CURRENT_TIMESTAMP - INTERVAL '2 hours',
    CASE rn
        WHEN 1 THEN '/files/consultations/rapport_001.pdf'
        WHEN 2 THEN '/files/consultations/analyse_001.pdf'
        WHEN 3 THEN '/files/consultations/radio_001.jpg'
        WHEN 4 THEN '/files/consultations/ordo_001.pdf'
        WHEN 5 THEN '/files/consultations/cert_001.pdf'
    END,
    CASE rn WHEN 1 THEN true ELSE false END,
    false,
    id
FROM consultation_ids;

-- 3. INSERTION DES PÉRIODES DE REPOS
INSERT INTO rest (type, date_start, date_end, user_id) VALUES
('Maladie', date_trunc('day', NOW()), date_trunc('day', NOW() + INTERVAL '1 day'), '550e8400-e29b-41d4-a716-446655440001'),
('Congé', date_trunc('day', NOW() + INTERVAL '2 day'), date_trunc('day', NOW() + INTERVAL '3 day'), '550e8400-e29b-41d4-a716-446655440002'),
('Formation', date_trunc('day', NOW() + INTERVAL '4 day'), date_trunc('day', NOW() + INTERVAL '5 day'), '550e8400-e29b-41d4-a716-446655440003'),
('RTT', date_trunc('day', NOW() + INTERVAL '6 day'), date_trunc('day', NOW() + INTERVAL '7 day'), '550e8400-e29b-41d4-a716-446655440001'),
('Maladie', date_trunc('day', NOW() + INTERVAL '8 day'), date_trunc('day', NOW() + INTERVAL '9 day'), '550e8400-e29b-41d4-a716-446655440002);
```

### 🔧 Commandes d'Installation

#### 1. Installation via Docker

```bash
# 1. Démarrer les services Docker
make run

# 2. Attendre que la base de données soit prête
docker exec -it cda-projet-2-team-1-database-1 pg_isready -U postgres -d care_plan

# 3. Exécuter le script de création des tables
docker exec -i cda-projet-2-team-1-database-1 psql -U postgres -d care_plan < ./files/datatest/schema-express-login.sql

# 4. Exécuter le script d'insertion des données
docker exec -i cda-projet-2-team-1-database-1 psql -U postgres -d care_plan < ./files/datatest/dataSet_global.sql
```

#### 2. Installation Manuelle

```bash
# 1. Se connecter à PostgreSQL
psql -U postgres -d care_plan

# 2. Exécuter les scripts dans l'ordre
\i ./files/datatest/schema-express-login.sql
\i ./files/datatest/dataSet_global.sql
\i ./files/datatest/dataSetPatient.sql
\i ./files/datatest/rest.sql
```

#### 3. Script d'Installation Automatisé

```bash
#!/bin/bash
# install_database.sh

echo "🗄️ Installation de la base de données Care Plan..."

# Variables
DB_NAME="care_plan"
DB_USER="postgres"
CONTAINER_NAME="cda-projet-2-team-1-database-1"

# Vérifier que le conteneur est en cours d'exécution
if ! docker ps | grep -q $CONTAINER_NAME; then
    echo "❌ Le conteneur de base de données n'est pas en cours d'exécution"
    echo "💡 Lancez d'abord: make run"
    exit 1
fi

# Attendre que la base de données soit prête
echo "⏳ Attente de la disponibilité de la base de données..."
until docker exec $CONTAINER_NAME pg_isready -U $DB_USER -d $DB_NAME; do
    sleep 2
done

echo "✅ Base de données prête"

# Exécuter les scripts dans l'ordre
echo "📋 Création des tables..."
docker exec -i $CONTAINER_NAME psql -U $DB_USER -d $DB_NAME < ./files/datatest/schema-express-login.sql

echo "📊 Insertion des données de base..."
docker exec -i $CONTAINER_NAME psql -U $DB_USER -d $DB_NAME < ./files/datatest/dataSet_global.sql

echo "👥 Insertion des patients..."
docker exec -i $CONTAINER_NAME psql -U $DB_USER -d $DB_NAME < ./files/datatest/dataSetPatient.sql

echo "🏖️ Insertion des périodes de repos..."
docker exec -i $CONTAINER_NAME psql -U $DB_USER -d $DB_NAME < ./files/datatest/rest.sql

echo "🎉 Installation terminée avec succès!"
echo ""
echo "📋 Comptes de test disponibles:"
echo "   Admin: ryan.decian.pro@gmail.com"
echo "   Médecin: sophie.medecin@hopital.gouv.fr"
echo "   Secrétaire: paul.secretaire@hopital.gouv.fr"
echo "   Agent: emma.agent@hopital.gouv.fr"
echo "   Mot de passe: Abc123456789@"
```

### 🔍 Vérification de l'Installation

#### 1. Script de Vérification

```sql
-- ========================================
-- SCRIPT DE VÉRIFICATION DE L'INSTALLATION
-- ========================================

-- Vérifier les tables créées
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- Vérifier les données insérées
SELECT 'Roles' as table_name, COUNT(*) as count FROM role
UNION ALL
SELECT 'Services', COUNT(*) FROM service
UNION ALL
SELECT 'Utilisateurs', COUNT(*) FROM "user"
UNION ALL
SELECT 'Villes', COUNT(*) FROM city
UNION ALL
SELECT 'SSN', COUNT(*) FROM ssn
UNION ALL
SELECT 'Patients', COUNT(*) FROM patient
UNION ALL
SELECT 'Consultations', COUNT(*) FROM consultation
UNION ALL
SELECT 'Fichiers', COUNT(*) FROM file
UNION ALL
SELECT 'Notes Secrétaire', COUNT(*) FROM note_secretary
UNION ALL
SELECT 'Périodes de Repos', COUNT(*) FROM rest
UNION ALL
SELECT 'Raisons Consultation', COUNT(*) FROM reason_consultation;

-- Vérifier les contraintes de clés étrangères
SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
ORDER BY tc.table_name, tc.constraint_name;
```

#### 2. Commandes de Test

```bash
# Tester la connexion
docker exec -it cda-projet-2-team-1-database-1 psql -U postgres -d care_plan -c "SELECT version();"

# Vérifier les tables
docker exec -it cda-projet-2-team-1-database-1 psql -U postgres -d care_plan -c "\dt"

# Vérifier les données
docker exec -it cda-projet-2-team-1-database-1 psql -U postgres -d care_plan -c "SELECT COUNT(*) FROM \"user\";"

# Tester une requête complexe
docker exec -it cda-projet-2-team-1-database-1 psql -U postgres -d care_plan -c "
SELECT
    u.firstname || ' ' || u.lastname as medecin,
    s.name as service,
    COUNT(c.id) as nb_consultations
FROM \"user\" u
JOIN service s ON u.service_id = s.id
LEFT JOIN consultation c ON u.id = c.doctor_assigned_id
WHERE u.role_id = 2
GROUP BY u.id, u.firstname, u.lastname, s.name
ORDER BY nb_consultations DESC;
"
```

### 📊 Données de Test Disponibles

#### Utilisateurs de Test

| Rôle       | Email                           | Mot de passe  | Service        |
| ---------- | ------------------------------- | ------------- | -------------- |
| Admin      | ryan.decian.pro@gmail.com       | Abc123456789@ | Administration |
| Médecin    | sophie.medecin@hopital.gouv.fr  | Abc123456789@ | Cardiologie    |
| Médecin    | jean.dupont@hopital.gouv.fr     | Abc123456789@ | Urgences       |
| Médecin    | marie.dubois@hopital.gouv.fr    | Abc123456789@ | Pédiatrie      |
| Secrétaire | paul.secretaire@hopital.gouv.fr | Abc123456789@ | Cardiologie    |
| Agent      | emma.agent@hopital.gouv.fr      | Abc123456789@ | Urgences       |

#### Données de Test Incluses

- **10 patients** avec numéros de sécurité sociale valides
- **10 consultations** réparties sur plusieurs jours
- **5 notes de secrétaire** associées aux consultations
- **5 fichiers** attachés aux consultations
- **5 périodes de repos** pour les médecins
- **10 villes françaises** avec codes postaux
- **10 raisons de consultation** prédéfinies
- **18 services médicaux** complets

### 🔧 Maintenance et Sauvegarde

#### 1. Script de Sauvegarde

```bash
#!/bin/bash
# backup_database.sh

BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/care_plan_backup_$DATE.sql"

mkdir -p $BACKUP_DIR

echo "💾 Sauvegarde de la base de données..."
docker exec cda-projet-2-team-1-database-1 pg_dump -U postgres -d care_plan > $BACKUP_FILE

echo "✅ Sauvegarde terminée: $BACKUP_FILE"
```

#### 2. Script de Restauration

```bash
#!/bin/bash
# restore_database.sh

if [ -z "$1" ]; then
    echo "❌ Usage: $0 <fichier_backup.sql>"
    exit 1
fi

BACKUP_FILE=$1

if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Fichier de sauvegarde non trouvé: $BACKUP_FILE"
    exit 1
fi

echo "🔄 Restauration de la base de données..."
docker exec -i cda-projet-2-team-1-database-1 psql -U postgres -d care_plan < $BACKUP_FILE

echo "✅ Restauration terminée"
```

---

## 🔄 Veille Technologique et Mises à Jour Recommandées (2024)

### 📊 Résumé des Mises à Jour Critiques

| Technologie     | Version Actuelle | Version Recommandée | Améliorations Principales                                                       |
| --------------- | ---------------- | ------------------- | ------------------------------------------------------------------------------- |
| **React**       | 18.2.0           | **19.0.0**          | Server Components, performances optimisées, meilleure gestion d'erreurs         |
| **TypeScript**  | 5.0              | **5.8**             | Support amélioré des types, performances compilateur, nouvelles fonctionnalités |
| **Node.js**     | 18 LTS           | **22 LTS**          | Support natif ESM, performances V8 améliorées, nouvelles API async              |
| **PostgreSQL**  | 15               | **17.4**            | Requêtes parallèles optimisées, nouveaux types de données, sécurité renforcée   |
| **Docker**      | 20.10            | **25.0**            | Support ARM64 amélioré, sécurité conteneurs, gestion volumes optimisée          |
| **Vite**        | 5.0              | **6.0**             | Build times réduits, HMR amélioré, support frameworks étendu                    |
| **TailwindCSS** | 3.4              | **4.0**             | CSS-in-JS natif, performances améliorées, nouvelles fonctionnalités             |
| **Jest**        | 29.0             | **30.0**            | Tests parallèles optimisés, meilleure intégration TypeScript                    |
| **Playwright**  | 1.40             | **1.45**            | Nouvelles APIs de test, meilleure stabilité, support navigateurs étendu         |

### 🚀 Améliorations Majeures par Technologie

#### **React 19 - Nouvelles Fonctionnalités**

```typescript
// Server Components - Rendu côté serveur optimisé
async function ServerComponent() {
  const data = await fetch('https://api.example.com/data');
  return <div>{data.title}</div>;
}

// Actions - Gestion des formulaires simplifiée
function ContactForm() {
  async function submitAction(formData: FormData) {
    'use server';
    // Logique de soumission côté serveur
  }

  return (
    <form action={submitAction}>
      <input name="email" type="email" />
      <button type="submit">Envoyer</button>
    </form>
  );
}
```

#### **TypeScript 5.8 - Améliorations Types**

```typescript
// Nouveaux utilitaires de types
type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'guest';
};

// Type narrowing amélioré
function processUser(user: User | null) {
  if (user?.role === 'admin') {
    // TypeScript sait que user n'est pas null et role est 'admin'
    console.log(`Admin: ${user.name}`);
  }
}

// Support amélioré des modules ESM
import type { User } from './types.js';
```

#### **Node.js 22 LTS - Performances et Sécurité**

```javascript
// Support natif des modules ESM
import { readFile } from 'fs/promises';
import { createHash } from 'crypto';

// Nouvelles API async/await
async function processFile(filename) {
  const content = await readFile(filename, 'utf8');
  const hash = createHash('sha256').update(content).digest('hex');
  return { filename, hash };
}

// Amélioration des performances V8
// - Compilation JIT optimisée
// - Garbage collection améliorée
// - Support WebAssembly natif
```

#### **PostgreSQL 17.4 - Nouvelles Fonctionnalités**

```sql
-- Requêtes parallèles optimisées
EXPLAIN (ANALYZE, BUFFERS)
SELECT COUNT(*) FROM consultation c
JOIN patient p ON c.patient_id = p.id
WHERE c.date_start >= '2024-01-01';

-- Nouveaux types de données
CREATE TABLE medical_records (
    id UUID PRIMARY KEY,
    patient_data JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    -- Support amélioré des types JSON
    metadata JSONB GENERATED ALWAYS AS (patient_data->'metadata') STORED
);

-- Améliorations de sécurité
-- - Chiffrement au niveau colonne
-- - Audit logging amélioré
-- - Contrôle d'accès granulaire
```

#### **Vite 6 - Build et Dev Server Optimisés**

```typescript
// vite.config.ts - Configuration optimisée
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      // Support React 19 Server Components
      babel: {
        plugins: ['@babel/plugin-syntax-jsx'],
      },
    }),
  ],
  build: {
    // Optimisations de build
    target: 'esnext',
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          apollo: ['@apollo/client', 'graphql'],
        },
      },
    },
  },
  server: {
    // HMR amélioré
    hmr: {
      overlay: true,
    },
  },
});
```

#### **TailwindCSS 4 - CSS-in-JS Natif**

```typescript
// Configuration TailwindCSS 4
// tailwind.config.js
export default {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Nouvelles fonctionnalités
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          900: '#1e3a8a',
        },
      },
      // Support CSS Grid amélioré
      gridTemplateColumns: {
        'auto-fit': 'repeat(auto-fit, minmax(250px, 1fr))',
      },
    },
  },
  plugins: [
    // Nouveaux plugins
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
};

// Utilisation avec CSS-in-JS
const Button = styled.button`
  @apply bg-primary-500 text-white px-4 py-2 rounded-lg;
  @apply hover:bg-primary-600 transition-colors;
`;
```

### 🔧 Script de Mise à Jour Automatisé

```bash
#!/bin/bash
# update_dependencies.sh

echo "🔄 Mise à jour des dépendances vers les versions recommandées 2024..."

# Frontend - Mise à jour React et écosystème
cd frontend
echo "📦 Mise à jour du frontend..."
npm update react@^19.0.0 react-dom@^19.0.0
npm update typescript@^5.8.0
npm update vite@^6.0.0
npm update @vitejs/plugin-react@^5.0.0
npm update tailwindcss@^4.0.0
npm update @apollo/client@^4.0.0
npm update @headlessui/react@^2.0.0
npm update framer-motion@^11.0.0
npm update lucide-react@^0.400.0

# Backend - Mise à jour des microservices
echo "🔧 Mise à jour des microservices..."
cd ../backend/auth-service
npm update typescript@^5.8.0
npm update express@^5.0.0
npm update argon2@^0.40.0
npm update jsonwebtoken@^9.0.0

cd ../appointment-service
npm update typescript@^5.8.0
npm update @apollo/server@^4.0.0
npm update type-graphql@^1.2.0
npm update typeorm@^0.3.0
npm update pg@^8.12.0
npm update redis@^4.7.0

cd ../email-service
npm update typescript@^5.8.0
npm update express@^5.0.0
npm update nodemailer@^6.0.0
npm update handlebars@^4.7.0
npm update winston@^3.14.0

cd ../upload-service
npm update typescript@^5.8.0
npm update express@^5.0.0
npm update multer@^1.4.5

# Root - Outils de développement
cd ../..
echo "🛠️ Mise à jour des outils de développement..."
npm update eslint@^9.0.0
npm update prettier@^3.3.0
npm update husky@^9.0.0
npm update lint-staged@^15.0.0
npm update jest@^30.0.0
npm update @playwright/test@^1.45.0

echo "✅ Mise à jour terminée!"
echo "🔍 Vérifiez les breaking changes dans les notes de version"
echo "🧪 Exécutez les tests: npm run test"
```

### ⚠️ Breaking Changes et Migrations

#### **React 18 → 19**

```typescript
// AVANT (React 18)
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root')!);
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);

// APRÈS (React 19) - Support natif des Server Components
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root')!);
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

#### **TypeScript 5.0 → 5.8**

```typescript
// Nouveaux utilitaires de types
type NonNullable<T> = T extends null | undefined ? never : T;

// Support amélioré des modules
// tsconfig.json
{
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "noEmit": true
  }
}
```

#### **Node.js 18 → 22 LTS**

```javascript
// Support natif des modules ESM
// package.json
{
  "type": "module",
  "scripts": {
    "start": "node --experimental-loader ./loader.js src/index.js"
  }
}

// Nouvelle API de gestion des erreurs
process.on('uncaughtException', (error) => {
  console.error('Erreur non gérée:', error);
  process.exit(1);
});
```

### 🎯 Recommandations de Migration

#### **Ordre de Migration Recommandé**

1. **Node.js 22 LTS** - Base stable pour tous les services
2. **TypeScript 5.8** - Amélioration des types et performances
3. **PostgreSQL 17.4** - Base de données avec nouvelles fonctionnalités
4. **Docker 25** - Environnement de conteneurisation optimisé
5. **React 19** - Frontend avec Server Components
6. **Vite 6** - Build et développement optimisés
7. **TailwindCSS 4** - Styling avec CSS-in-JS natif

#### **Tests de Validation**

```bash
# Tests après migration
npm run test:unit        # Tests unitaires Jest
npm run test:integration # Tests d'intégration
npm run test:e2e         # Tests E2E Playwright
npm run lint             # Vérification ESLint
npm run type-check       # Vérification TypeScript
```

#### **Monitoring Post-Migration**

```typescript
// Monitoring des performances
const performanceMetrics = {
  buildTime: process.env.BUILD_TIME,
  bundleSize: process.env.BUNDLE_SIZE,
  runtimePerformance: process.env.RUNTIME_PERF,
  memoryUsage: process.memoryUsage(),
};

// Logging des métriques
console.log('📊 Métriques de performance:', performanceMetrics);
```

---

## Installation et Démarrage

### 1. Initialisation du Projet

```bash
# Créer le dossier du projet
mkdir care-plan-project
cd care-plan-project

# Initialiser Git
git init

# Créer la structure des dossiers
mkdir -p backend/{auth-service,appointment-service,email-service,upload-service}/src
mkdir -p frontend/src/{components,pages,context,lib,router,schemas,types,utils}
mkdir -p files
mkdir -p docs
```

### 2. Configuration des Services Backend

#### Auth Service

```bash
cd backend/auth-service

# Initialiser npm
npm init -y

# Installer les dépendances
npm install argon2 axios cookie-parser cors dotenv express joi jsonwebtoken pg ts-node typescript
npm install -D @types/argon2 @types/cookie-parser @types/cors @types/express @types/jsonwebtoken @types/node @types/pg ts-node-dev

# Créer les fichiers de configuration
touch Dockerfile tsconfig.json
mkdir -p src/{controllers,middleware,repository,router,schemas,services,types,utils}
```

#### Appointment Service

```bash
cd ../appointment-service

# Initialiser npm
npm init -y

# Installer les dépendances
npm install @apollo/server class-transformer class-validator dotenv graphql jsonwebtoken pg redis reflect-metadata type-graphql typeorm winston
npm install -D @types/graphql @types/jest @types/jsonwebtoken @types/node @types/winston graphql-tag jest ts-jest ts-node-dev typescript typescript-eslint

# Créer les fichiers de configuration
touch Dockerfile tsconfig.json jest.integration.config.ts jest.integration.setup.ts
mkdir -p src/{entities,resolvers,schemas,services,middlewares,types,utils,tests-integration}
```

#### Email Service

```bash
cd ../email-service

# Initialiser npm
npm init -y

# Installer les dépendances
npm install dotenv express handlebars joi jsonwebtoken nodemailer pg winston
npm install -D @types/express @types/handlebars @types/jest @types/node @types/nodemailer @types/joi @types/jsonwebtoken @types/winston jest ts-jest ts-node-dev typescript

# Créer les fichiers de configuration
touch Dockerfile tsconfig.json jest.integration.config.ts
mkdir -p src/{controllers,middlewares,router,schemas,services,tests-integration,types,utils,views}
```

#### Upload Service

```bash
cd ../upload-service

# Initialiser npm
npm init -y

# Installer les dépendances
npm install cookie-parser cors dotenv express jsonwebtoken multer
npm install -D @types/cookie-parser @types/cors @types/express @types/jsonwebtoken @types/multer @types/node ts-node-dev typescript

# Créer les fichiers de configuration
touch Dockerfile tsconfig.json
mkdir -p src/{controllers,middlewares,types}
```

### 3. Configuration Frontend

```bash
cd ../../frontend

# Initialiser npm
npm init -y

# Installer les dépendances
npm install @apollo/client @casl/ability @casl/react @headlessui/react @radix-ui/react-dialog @radix-ui/react-label @radix-ui/react-select @radix-ui/react-slot axios class-variance-authority clsx date-fns dayjs framer-motion graphql history joi lucide-react react react-big-calendar react-day-picker react-dom react-hook-form react-router react-toastify tailwindcss

# Installer les dev dependencies
npm install -D @graphql-codegen/cli @graphql-codegen/typescript @graphql-codegen/typescript-operations @graphql-codegen/typescript-react-apollo @playwright/test @tailwindcss/vite @types/jest @types/node @types/react @types/react-dom @vitejs/plugin-react jest tailwind-merge tailwindcss-animate ts-jest typescript vite

# Créer les fichiers de configuration
touch Dockerfile vite.config.ts tailwind.config.js codegen.ts playwright.config.ts jest.config.cjs
mkdir -p src/{components,pages,context,gql,lib,router,schemas,types,utils}
mkdir -p tests tests-joi public
```

### 4. Configuration Root

```bash
cd ..

# Installer les outils de qualité de code
npm install -D @types/node @typescript-eslint/eslint-plugin @typescript-eslint/parser eslint eslint-plugin-jsx-a11y eslint-plugin-node eslint-plugin-react eslint-plugin-react-hooks eslint-plugin-react-refresh husky prettier

# Créer les fichiers de configuration
touch Makefile lint-staged.config.js
mkdir -p files
```

### 5. Configuration Docker

```bash
# Créer les fichiers Docker Compose
touch docker-compose.yml docker-compose.dev.yml docker-compose.test.yml

# Créer le fichier nginx.conf
touch files/nginx.conf

# Créer le fichier .env
touch files/.env-dev-default
```

### 6. Configuration TypeScript

#### tsconfig.json Backend

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

#### tsconfig.json Frontend

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 7. Configuration des Scripts

#### Makefile

```makefile
project-name=care-plan-project
DOCKER_COMPOSE ?=docker compose
DOCKER_COMPOSE_FILE ?=./docker-compose.dev.yml
DOCKER_ENV ?=./files/.env-dev-default

docker-cmd=$(DOCKER_COMPOSE) --env-file $(DOCKER_ENV) -f $(DOCKER_COMPOSE_FILE)
docker-test=$(DOCKER_COMPOSE) --env-file $(DOCKER_ENV) -f ./docker-compose.test.yml

services=auth-service appointment-service email-service upload-service frontend
volumes=care-plan-db care-plan-files

VOLUMES=$(volumes:%=$(project-name)_%)
IMAGES=$(services:%=$(project-name)-%)

run: build
	$(docker-cmd) up

run-bg: build
	$(docker-cmd) up -d

build:
	$(docker-cmd) build

rm:
	$(docker-cmd) rm

down:
	$(docker-cmd) down
	sleep 1

delete-volumes:
	docker volume rm -f $(VOLUMES)

delete-images:
	docker rmi -f $(IMAGES)

clean: down rm delete-images

prune: clean delete-volumes

test-integration:
	$(docker-test) up appointment-service --abort-on-container-exit --exit-code-from appointment-service

test-email-integration:
	$(docker-test) up -d email-service
	sleep 1
	docker exec -it email-service-test sh -c "npm run test:integration"
	docker stop email-service-test

test: test-integration test-email-integration

deploy: clean run
```

---

## Commandes de Développement

### Commandes Docker

```bash
# Démarrer l'environnement de développement
make run

# Démarrer en arrière-plan
make run-bg

# Construire les images
make build

# Arrêter les services
make down

# Nettoyer complètement
make prune

# Tests d'intégration
make test-integration

# Tests email
make test-email-integration

# Tous les tests
make test
```

### Commandes NPM par Service

#### Auth Service

```bash
cd backend/auth-service
npm run dev      # Développement
npm run build    # Build production
npm start        # Démarrer en production
```

#### Appointment Service

```bash
cd backend/appointment-service
npm run dev              # Développement
npm run build           # Build production
npm run test:integration # Tests d'intégration
```

#### Email Service

```bash
cd backend/email-service
npm run dev              # Développement
npm run build           # Build production
npm run test:integration # Tests d'intégration
```

#### Upload Service

```bash
cd backend/upload-service
npm run dev    # Développement
npm run build  # Build production
npm start      # Démarrer en production
```

#### Frontend

```bash
cd frontend
npm run dev        # Développement
npm run build      # Build production
npm run preview    # Prévisualisation
npm run test       # Tests E2E Playwright
npm run test:ui    # Tests E2E avec UI
npm run test:unit  # Tests unitaires Jest
npm run codegen    # Génération des types GraphQL
```

### Commandes Root

```bash
npm run lint        # Linter le code
npm run lint:fix    # Corriger automatiquement
npm run format      # Vérifier le formatage
npm run format:fix  # Formater le code
npm run commit      # Commit avec validation
```

---

## Accès aux Services

Une fois l'environnement démarré avec `make run`, les services sont accessibles via :

- **Frontend** : http://localhost:7700
- **GraphQL Playground** : http://localhost:7700/graphql
- **Auth Service** : http://localhost:7700/auth
- **Upload Service** : http://localhost:7700/upload
- **Adminer (Base de données)** : http://localhost:8080

---

## Dépannage

### Problèmes Courants

1. **Port déjà utilisé** : Vérifier qu'aucun autre service n'utilise les ports 7700, 8080, 5432, 6379
2. **Base de données non accessible** : Vérifier que PostgreSQL est démarré et accessible
3. **Redis non accessible** : Vérifier que Redis est démarré
4. **Permissions Docker** : S'assurer que l'utilisateur a les permissions Docker

### Commandes de Diagnostic

```bash
# Vérifier les conteneurs
docker ps

# Voir les logs d'un service
docker logs <container-name>

# Accéder à un conteneur
docker exec -it <container-name> sh

# Vérifier les volumes
docker volume ls

# Nettoyer les images inutilisées
docker system prune
```

---

## Conclusion

Cette architecture microservices offre :

- **Scalabilité** : Chaque service peut être déployé indépendamment
- **Maintenabilité** : Code organisé et séparation des responsabilités
- **Sécurité** : Authentification JWT et contrôle d'accès par rôles
- **Performance** : Cache Redis et optimisations GraphQL
- **Qualité** : Tests automatisés et outils de qualité de code
- **Développement** : Hot reload et environnement Docker complet

Le projet suit les meilleures pratiques modernes avec TypeScript, GraphQL, React, et une architecture microservices robuste.

---

## Ressources Supplémentaires

- [Documentation Apollo Server](https://www.apollographql.com/docs/apollo-server/)
- [Documentation TypeORM](https://typeorm.io/)
- [Documentation React](https://react.dev/)
- [Documentation TailwindCSS](https://tailwindcss.com/)
- [Documentation Docker](https://docs.docker.com/)
- [Documentation Jest](https://jestjs.io/)
- [Documentation Playwright](https://playwright.dev/)

---

_Consultez la documentation officielle des technologies utilisées._
