# 🎓 SKYZ — Gestion des Examens d'une École (Thème 10)

Application web full-stack conteneurisée dédiée à la planification des examens trimestriels, la saisie des notes, le calcul automatisé des moyennes pondérées et la génération de bulletins scolaires au format PDF.

> **Projet académique — Master 2 Génie Logiciel (Module DevOps)**  
> **Université Abderrahmane Mira de Béjaïa (2026/2027)**  
> **Équipe n°14 (SKYZ) :** Samy Laggoune · Khelaf Benabdesselam · Youba Aklil · Zakari Chibane

---

## 🏗️ Architecture & Stack Technique

Le projet repose sur une **architecture microservices découplée** orchestrée via Docker Compose :

- **Frontend (`skyz-frontend`) :** React, TypeScript, Vite, Tailwind CSS (servi en production par **Nginx**).
- **Backend (`skyz-backend`) :** NestJS, TypeScript, **Prisma ORM**, validation stricte (`ValidationPipe`) et sécurisation **Helmet**.
- **Base de données (`skyz-postgres`) :** PostgreSQL 16 (image légère Alpine avec volume persistant).
- **Qualité & Tests :** Analyse statique avec **Oxlint** et tests unitaires automatisés avec **Vitest**.
- **CI/CD & Registre :** Pipeline automatisé **GitHub Actions** et publication des images sur **Docker Hub**.

---

## 🚀 Démarrage Rapide (Installation Locale)

### 1. Prérequis

- [Docker](https://docker.com) et **Docker Compose** installés sur votre machine.
- [Git](https://git-scm.com)

### 2. Cloner le dépôt et configurer l'environnement

```bash
git clone https://github.com
cd SKYZ

# Créer le fichier de configuration à partir du modèle
cp .env.example .env
```

_(Modifiez les variables dans `.env` si nécessaire)._

### 3. Lancer l'ensemble de l'application

Le projet propose deux modes d'exécution distincts selon l'environnement :

#### 🛠️ Mode Développement (Compilation locale depuis le code source)
Utilise `docker-compose.yml` pour reconstruire et exécuter les conteneurs en local :

```bash
docker compose up --build -d
```

#### 🛠️ Mode Production / Démonstration (Images pré-compilées depuis Docker Hub)
Utilise `docker-compose.prod.yml` pour télécharger et déployer directement les images publiques publiées par la CI/CD sans recompiler le code :

```bash
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
```

Une fois les conteneurs démarrés, les services sont accessibles aux adresses suivantes :

- **Application Frontend :** `http://localhost:5173`
- **API Backend & Healthcheck :** `http://localhost:3000/`
- **Documentation Swagger :** `http://localhost:3000/api/docs`
- **Base de données PostgreSQL :** `localhost:5432`

Pour arrêter proprement les services :

```bash
# En développement
docker compose down

# En production / démonstration
docker compose -f docker-compose.prod.yml down
```

---

## 🔄 Chaîne CI/CD & Images Docker Hub

Chaque Pull Request et fusion sur la branche `main` déclenche automatiquement le workflow `.github/workflows/ci-cd.yml` :

1. **Intégration Continue (CI) :** Installation des dépendances, génération du client Prisma, linting (`oxlint`), exécution des tests unitaires (`vitest`) et build de vérification.
2. **Déploiement Continu (CD) :** Construction des images Docker multi-étapes avec cache et publication automatique sur **Docker Hub** :
   - **Backend :** [`samylgn/skyz-backend`](https://docker.com) (`:latest`, `:v1.0`)
   - **Frontend :** [`samylgn/skyz-frontend`](https://docker.com) (`:latest`, `:v1.0`)

---

## 📁 Structure du Projet

```text
SKYZ/
├── .github/workflows/   # Pipeline CI/CD GitHub Actions
├── backend/             # API REST NestJS, Prisma ORM & Tests Vitest
├── frontend/            # Interface utilisateur React + Vite + Nginx
├── .env.example         # Modèle des variables d'environnement
├── docker-compose.yml   # Orchestration des 3 conteneurs (Front, Back, DB)
├── docker-compose.prod.yml # Orchestration production via images Docker Hub
└── README.md            # Documentation principale du projet
```

---

## 🤝 Workflow de Contribution

Pour garantir la stabilité de la branche `main`, l'équipe applique le **GitHub Flow** :

1. Créer une branche dédiée depuis `main` (`feature/...`, `fix/...`, `docs/...`, `ci/...`).
2. Respecter la convention **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
3. Ouvrir une **Pull Request** liée à son ticket Kanban (`Closes #X`) et attendre la validation du pipeline CI avant fusion.
