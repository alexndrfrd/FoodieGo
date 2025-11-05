# 🚀 FoodieGo - Quick Start Guide

## Prerequisites

- Node.js 20+ ([Download](https://nodejs.org/))
- PostgreSQL 15+ ([Download](https://www.postgresql.org/download/))
- Redis 7+ ([Download](https://redis.io/download))
- Docker & Docker Compose (optional, recommended)

## 🏃 Quick Start (5 minutes)

### Option 1: Using Docker (Recommended)

```bash
# 1. Clone/navigate to project
cd /Users/alexandru.besleaga/FoodieGo

# 2. Start databases with Docker
docker-compose up -d postgres redis

# 3. Install dependencies
npm install

# 4. Setup environment
cp services/api/.env.example services/api/.env
# Edit .env with your settings (or use defaults for local dev)

# 5. Run database migrations
cd services/api
npm run db:migrate

# 6. Seed database (optional)
npm run db:seed

# 7. Start development server
npm run dev

# ✅ API running at http://localhost:4000
# ✅ Swagger docs at http://localhost:4000/api/docs
```

---

### Option 2: Manual Setup (Without Docker)

#### 1. Install PostgreSQL

```bash
# macOS (Homebrew)
brew install postgresql@15
brew services start postgresql@15

# Ubuntu/Debian
sudo apt install postgresql-15
sudo systemctl start postgresql

# Windows
# Download from https://www.postgresql.org/download/windows/
```

#### 2. Install Redis

```bash
# macOS (Homebrew)
brew install redis
brew services start redis

# Ubuntu/Debian
sudo apt install redis-server
sudo systemctl start redis

# Windows
# Download from https://github.com/microsoftarchive/redis/releases
```

#### 3. Create Database

```bash
# Connect to PostgreSQL
psql postgres

# Create database and user
CREATE DATABASE foodiego;
CREATE USER foodiego_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE foodiego TO foodiego_user;
\q
```

#### 4. Setup Project

```bash
# Install dependencies
cd /Users/alexandru.besleaga/FoodieGo
npm install

# Setup environment
cd services/api
cp .env.example .env

# Edit .env file
# Update DATABASE_URL with your credentials:
# DATABASE_URL="postgresql://foodiego_user:your_password@localhost:5432/foodiego"

# Run migrations
npm run db:migrate

# Start dev server
npm run dev
```

---

## 🔧 Configuration

### Environment Variables

Edit `services/api/.env`:

```bash
# Minimum required for local development:
DATABASE_URL="postgresql://user:pass@localhost:5432/foodiego"
JWT_SECRET="change-this-to-a-random-string"
REDIS_HOST="localhost"
REDIS_PORT=6379
NODE_ENV="development"
PORT=4000
```

### Optional Services (for full features):

```bash
# OpenAI (for AI features)
OPENAI_API_KEY="sk-..."

# Stripe (for payments)
STRIPE_SECRET_KEY="sk_test_..."

# Google OAuth (for social login)
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
```

---

## 🧪 Test the API

### 1. Check Health

```bash
curl http://localhost:4000/api/v1/auth/me
# Should return 401 (expected - not authenticated)
```

### 2. Register a User

```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### 3. Login

```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'

# Copy the "accessToken" from response
```

### 4. Get Profile (with token)

```bash
curl -X GET http://localhost:4000/api/v1/users/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

### 5. Open Swagger Docs

Visit: http://localhost:4000/api/docs

---

## 📚 API Documentation

### Swagger/OpenAPI

Once running, open: **http://localhost:4000/api/docs**

Interactive documentation with "Try it out" for all endpoints.

### Postman Collection

Import from: `docs/postman/FoodieGo.postman_collection.json` (coming soon)

---

## 🗄️ Database Management

### View Database

```bash
# Open Prisma Studio
cd services/api
npm run db:studio

# Opens at http://localhost:5555
# Browse and edit data visually
```

### Create Migration

```bash
# After editing schema.prisma
npm run db:migrate
# Enter migration name when prompted
```

### Reset Database (⚠️ Deletes all data)

```bash
npm run db:reset
```

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 4000
# macOS/Linux:
lsof -ti:4000 | xargs kill -9

# Windows:
netstat -ano | findstr :4000
taskkill /PID <PID> /F
```

### Database Connection Error

```bash
# Check PostgreSQL is running
# macOS:
brew services list

# Linux:
sudo systemctl status postgresql

# Test connection
psql -h localhost -U foodiego_user -d foodiego
```

### Redis Connection Error

```bash
# Check Redis is running
# macOS:
brew services list

# Linux:
sudo systemctl status redis

# Test connection
redis-cli ping
# Should return: PONG
```

### Prisma Client Out of Sync

```bash
cd services/api
npm run db:generate
```

---

## 📁 Project Structure

```
FoodieGo/
├── services/
│   └── api/                 # Main API service
│       ├── src/
│       │   ├── auth/        # ✅ Complete
│       │   ├── users/       # ✅ Complete
│       │   ├── restaurants/ # 🚧 In progress
│       │   ├── reservations/# 🚧 In progress
│       │   ├── menus/       # ⏸️ Pending
│       │   ├── orders/      # ⏸️ Pending
│       │   ├── payments/    # ⏸️ Pending
│       │   └── ai/          # ⏸️ Pending
│       ├── prisma/
│       │   └── schema.prisma
│       └── package.json
├── apps/
│   ├── web/                 # ⏸️ Next.js app (coming soon)
│   └── mobile/              # ⏸️ React Native (coming soon)
└── docs/                    # ✅ Complete documentation
```

---

## 🚦 Development Workflow

### 1. Start Dev Server

```bash
# Terminal 1: API
cd services/api
npm run dev

# Terminal 2: Web (when ready)
cd apps/web
npm run dev

# Terminal 3: Watch logs
tail -f services/api/logs/app.log
```

### 2. Make Changes

- Edit files in `services/api/src/`
- Server auto-reloads on save

### 3. Test Changes

- Use Swagger UI: http://localhost:4000/api/docs
- Or use curl/Postman

### 4. Commit

```bash
git add .
git commit -m "feat: add feature X"
```

---

## 📖 Further Reading

- [ARCHITECTURE.md](./ARCHITECTURE.md) - System design
- [DATABASE_SCHEMA.sql](./DATABASE_SCHEMA.sql) - Database structure
- [BUSINESS_MODEL.md](./BUSINESS_MODEL.md) - Business plan
- [DEVELOPMENT_PROGRESS.md](./DEVELOPMENT_PROGRESS.md) - Current status

---

## 🆘 Need Help?

1. **Check logs**: `services/api/logs/`
2. **Check documentation**: All `.md` files in root
3. **Swagger UI**: http://localhost:4000/api/docs
4. **Prisma Studio**: `npm run db:studio`

---

## ✅ Checklist

- [ ] Node.js 20+ installed
- [ ] PostgreSQL running
- [ ] Redis running
- [ ] Dependencies installed (`npm install`)
- [ ] Environment configured (`.env`)
- [ ] Migrations run (`npm run db:migrate`)
- [ ] Dev server started (`npm run dev`)
- [ ] API accessible (http://localhost:4000)
- [ ] Swagger docs loaded (http://localhost:4000/api/docs)
- [ ] Registered test user
- [ ] Logged in successfully

---

**You're all set! Start building! 🚀**

