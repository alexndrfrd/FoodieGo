# 🐳 FoodieGo - Docker Setup (MULT MAI UȘOR!)

## 🎯 **De ce Docker?**

✅ **Nu mai trebuie să instalezi:**
- PostgreSQL
- Redis
- Node modules (se instalează automat)

✅ **Totul funcționează cu 1 comandă!**

---

## 🚀 **Quick Start (2 Comenzi)**

### **Pasul 1: Pornește tot**

```bash
cd /Users/alexandru.besleaga/FoodieGo
docker-compose up --build
```

**Asta va:**
- ✅ Crea PostgreSQL database
- ✅ Crea Redis server
- ✅ Instala dependencies
- ✅ Rula migrations
- ✅ Porni API-ul pe `http://localhost:3000`

### **Pasul 2: Run Migrations (într-o fereastră nouă)**

```bash
docker-compose exec api npx prisma migrate dev --name init
```

---

## ✅ **Testează API-ul:**

```bash
# API funcționează?
curl http://localhost:3000/api

# Swagger UI
open http://localhost:3000/api
```

---

## 🛠️ **Comenzi Utile**

### **Pornește serviciile**
```bash
docker-compose up
```

### **Pornește în background**
```bash
docker-compose up -d
```

### **Oprește serviciile**
```bash
docker-compose down
```

### **Oprește ȘI șterge datele (fresh start)**
```bash
docker-compose down -v
```

### **Vezi logs**
```bash
# Toate serviciile
docker-compose logs -f

# Doar API
docker-compose logs -f api

# Doar PostgreSQL
docker-compose logs -f postgres
```

### **Intră în container**
```bash
# API container
docker-compose exec api sh

# PostgreSQL
docker-compose exec postgres psql -U postgres -d foodiego
```

### **Run Prisma commands**
```bash
# Generate Prisma Client
docker-compose exec api npx prisma generate

# Run migrations
docker-compose exec api npx prisma migrate dev --name your_migration_name

# Prisma Studio (database browser)
docker-compose exec api npx prisma studio
```

### **Rebuild după schimbări**
```bash
docker-compose up --build
```

---

## 📊 **Servicii care rulează:**

| Service | Port | URL |
|---------|------|-----|
| **API** | 3000 | http://localhost:3000 |
| **Swagger** | 3000 | http://localhost:3000/api |
| **PostgreSQL** | 5432 | localhost:5432 |
| **Redis** | 6379 | localhost:6379 |

---

## 🐛 **Troubleshooting**

### **Portul 3000/5432/6379 e deja folosit?**

Oprește serviciile locale:
```bash
# Oprește PostgreSQL local
brew services stop postgresql@15

# Oprește Redis local
brew services stop redis

# Găsește proces pe port 3000
lsof -ti:3000 | xargs kill -9
```

### **Docker nu e instalat?**

```bash
# Instalează Docker Desktop
brew install --cask docker

# Sau descarcă de aici:
# https://www.docker.com/products/docker-desktop
```

### **Eroare "database does not exist"?**

```bash
# Recreează tot
docker-compose down -v
docker-compose up --build

# Apoi rulează migrations
docker-compose exec api npx prisma migrate dev --name init
```

### **Hot reload nu merge?**

Docker volumes sunt configurate corect, dar dacă ai probleme:
```bash
docker-compose down
docker-compose up --build
```

---

## 🎯 **Workflow Development**

### **Zi de zi:**

```bash
# Dimineața
cd /Users/alexandru.besleaga/FoodieGo
docker-compose up -d

# Lucrezi pe cod...
# Hot reload funcționează automat!

# Seara
docker-compose down
```

### **După schimbări în Prisma schema:**

```bash
# 1. Modifici schema.prisma
# 2. Rulezi migration
docker-compose exec api npx prisma migrate dev --name add_new_table

# 3. Generate Prisma Client
docker-compose exec api npx prisma generate
```

### **Vezi database:**

```bash
# Prisma Studio
docker-compose exec api npx prisma studio

# Sau psql direct
docker-compose exec postgres psql -U postgres -d foodiego
```

---

## 📝 **Environment Variables**

Docker Compose folosește variabilele din `docker-compose.yml`.

Pentru production, creează `.env` file:

```bash
cp .env.example .env
# Editează .env cu valorile tale
```

---

## 🚀 **Production Deployment**

Pentru production, folosește:

```bash
docker-compose -f docker-compose.prod.yml up -d
```

(Vom crea `docker-compose.prod.yml` mai târziu)

---

## 💪 **Avantaje Docker:**

✅ **Consistent environment** - Funcționează la fel pe orice mașină  
✅ **Izolat** - Nu poluează sistemul tău  
✅ **Ușor de șters** - `docker-compose down -v`  
✅ **Perfect pentru echipă** - Toți au același setup  
✅ **Production-ready** - Același container pe server  

---

## 🔥 **Ready to Go!**

```bash
# Start everything
docker-compose up --build

# În alt terminal, run migrations
docker-compose exec api npx prisma migrate dev --name init

# Test API
open http://localhost:3000/api

# 🎉 DONE!
```

**Mult mai simplu decât să instalezi totul manual! 🚀**

