# 🚀 FoodieGo - Quick Start with Docker

## ⚡ **Start în 3 Comenzi:**

### 1️⃣ **Pornește Docker Compose:**
```bash
cd /Users/alexandru.besleaga/FoodieGo
docker-compose up --build
```

Așteaptă să vezi:
```
✅ foodiego-postgres | database system is ready to accept connections
✅ foodiego-redis | Ready to accept connections
✅ foodiego-api | Nest application successfully started
```

### 2️⃣ **În alt terminal, rulează migrations:**
```bash
cd /Users/alexandru.besleaga/FoodieGo
docker-compose exec api npx prisma migrate dev --name init
```

### 3️⃣ **Testează API-ul:**
```bash
# Verifică că merge
curl http://localhost:3000/api

# Deschide Swagger UI în browser
open http://localhost:3000/api
```

---

## 🎯 **Test Flow:**

### **1. Înregistrare User:**
În Swagger (http://localhost:3000/api):
1. Găsește **POST `/auth/register`**
2. Click "Try it out"
3. Adaugă:
```json
{
  "email": "alex@foodiego.ro",
  "password": "Test123!",
  "firstName": "Alexandru",
  "lastName": "Besleaga",
  "role": "restaurant_owner"
}
```
4. Click "Execute"
5. **Copiază `accessToken` din răspuns!**

### **2. Autentificare:**
1. Click butonul **"Authorize"** (sus la dreapta)
2. Introdu: `Bearer YOUR_ACCESS_TOKEN`
3. Click "Authorize"

### **3. Creează Restaurant:**
1. **POST `/restaurants`**
2. Try it out:
```json
{
  "name": "La Mama",
  "description": "Bucătărie tradițională românească",
  "cuisineTypes": ["Romanian", "European"],
  "priceRange": 2,
  "phone": "+40 21 123 4567",
  "email": "contact@lamama.ro",
  "operatingHours": {
    "monday": {"open": "10:00", "close": "22:00"},
    "friday": {"open": "10:00", "close": "23:00"},
    "saturday": {"open": "11:00", "close": "23:00"}
  },
  "locations": [{
    "address": "Strada Victoriei 10",
    "city": "București",
    "country": "Romania",
    "latitude": 44.4268,
    "longitude": 26.1025,
    "isPrimary": true
  }]
}
```

### **4. Creează Menu:**
1. Copiază `id` restaurantului din răspuns
2. **POST `/menus/restaurant/{restaurantId}`**
3. Body:
```json
{
  "name": "Meniul Principal",
  "description": "Specialități românești",
  "isActive": true
}
```

### **5. Testează tot workflow-ul:**
- ✅ Creează categorii (Aperitive, Feluri principale, Deserturi)
- ✅ Adaugă produse în meniu
- ✅ Creează floor plan
- ✅ Adaugă mese
- ✅ Fă rezervări
- ✅ Creează comenzi

---

## 🛠️ **Comenzi Utile:**

```bash
# Vezi logs
docker-compose logs -f api

# Oprește tot
docker-compose down

# Fresh start (șterge database)
docker-compose down -v
docker-compose up --build

# Prisma Studio (database browser)
docker-compose exec api npx prisma studio
```

---

## 📊 **Ce rulează:**

| Service | Port | URL |
|---------|------|-----|
| **API + Swagger** | 3000 | http://localhost:3000/api |
| **PostgreSQL** | 5432 | localhost:5432 |
| **Redis** | 6379 | localhost:6379 |

---

## 🎉 **Done!**

Ai acum:
- ✅ API complet funcțional
- ✅ Database cu Prisma
- ✅ Swagger documentation
- ✅ Docker setup
- ✅ Code pe GitHub

**Next:** Construiește frontend cu Next.js! 🚀
