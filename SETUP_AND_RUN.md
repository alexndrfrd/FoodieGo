# 🚀 FoodieGo - Setup & Run Locally

## 📋 **Prerequisites**

Make sure you have installed:
- ✅ **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- ✅ **PostgreSQL** (v14 or higher) - [Download](https://www.postgresql.org/download/)
- ✅ **Redis** (optional, for queues) - [Download](https://redis.io/download/)
- ✅ **npm** or **yarn** (comes with Node.js)

---

## 🎯 **Quick Start (5 Steps)**

### **Step 1: Install Dependencies**

```bash
cd /Users/alexandru.besleaga/FoodieGo
npm install
```

### **Step 2: Setup Database**

**Option A: Using existing PostgreSQL**
```bash
# Create database
createdb foodiego

# Or using psql
psql -U postgres
CREATE DATABASE foodiego;
\q
```

**Option B: Using Docker (if you prefer)**
```bash
docker run --name foodiego-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=foodiego \
  -p 5432:5432 \
  -d postgres:15
```

### **Step 3: Configure Environment**

The `.env` file is already created! Check it:
```bash
cat .env
```

If your PostgreSQL password is different, update this line:
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/foodiego?schema=public"
```

### **Step 4: Run Database Migrations**

```bash
cd services/api
npx prisma generate
npx prisma migrate dev --name init
```

This will:
- ✅ Generate Prisma Client
- ✅ Create all database tables
- ✅ Apply the schema

### **Step 5: Start the API Server**

```bash
npm run start:dev
```

**Server will start on:** `http://localhost:3000`

---

## 🎉 **SUCCESS! Now Test It:**

### **1. Open Swagger API Documentation**

```
http://localhost:3000/api
```

You'll see all your API endpoints with:
- ✅ Interactive testing
- ✅ Request/response examples
- ✅ Schema definitions

### **2. Test Authentication**

**Register a new user:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alex@foodiego.ro",
    "password": "Test123!",
    "firstName": "Alexandru",
    "lastName": "Besleaga",
    "role": "restaurant_owner"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alex@foodiego.ro",
    "password": "Test123!"
  }'
```

You'll get back:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

**Copy the `accessToken` - you'll need it for authenticated requests!**

### **3. Create a Restaurant**

Use the token from login:
```bash
curl -X POST http://localhost:3000/api/restaurants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "La Mama",
    "description": "Authentic Romanian cuisine in the heart of Bucharest",
    "cuisineTypes": ["Romanian", "European"],
    "priceRange": 2,
    "phone": "+40 21 123 4567",
    "email": "contact@lamama.ro",
    "operatingHours": {
      "monday": {"open": "10:00", "close": "22:00"},
      "tuesday": {"open": "10:00", "close": "22:00"},
      "wednesday": {"open": "10:00", "close": "22:00"},
      "thursday": {"open": "10:00", "close": "22:00"},
      "friday": {"open": "10:00", "close": "23:00"},
      "saturday": {"open": "11:00", "close": "23:00"},
      "sunday": {"open": "11:00", "close": "22:00"}
    },
    "locations": [{
      "address": "Strada Victoriei 10",
      "city": "București",
      "country": "Romania",
      "latitude": 44.4268,
      "longitude": 26.1025,
      "isPrimary": true,
      "phone": "+40 21 123 4567"
    }]
  }'
```

### **4. Search Restaurants**

```bash
# Get all restaurants
curl http://localhost:3000/api/restaurants

# Search by city
curl "http://localhost:3000/api/restaurants/search?city=București"

# Search by cuisine
curl "http://localhost:3000/api/restaurants/search?cuisineTypes=Romanian"
```

---

## 🧪 **Using Swagger UI (Recommended!)**

**Much easier than curl! 😊**

1. Go to: `http://localhost:3000/api`
2. Click **"Authorize"** button (top right)
3. Enter: `Bearer YOUR_ACCESS_TOKEN`
4. Now you can test all endpoints with a nice UI!

**Try these in order:**
1. **POST `/auth/register`** - Create account
2. **POST `/auth/login`** - Get token
3. Click "Authorize" and paste token
4. **POST `/restaurants`** - Create restaurant
5. **POST `/menus/restaurant/{id}`** - Create menu
6. **POST `/menus/{menuId}/categories`** - Add category
7. **POST `/menus/categories/{categoryId}/items`** - Add menu items
8. **POST `/floor-plans/restaurant/{id}`** - Create floor plan
9. **POST `/floor-plans/{floorPlanId}/tables`** - Add tables
10. **POST `/reservations`** - Make a reservation

---

## 📊 **Database Inspection**

### **Using Prisma Studio (Visual DB Browser)**

```bash
cd services/api
npx prisma studio
```

Opens at: `http://localhost:5555`

You can:
- ✅ View all tables
- ✅ Browse data
- ✅ Edit records
- ✅ See relationships

---

## 🐛 **Troubleshooting**

### **Error: "Can't connect to database"**

```bash
# Check if PostgreSQL is running
pg_isready

# Or start PostgreSQL
brew services start postgresql
# OR on Linux:
sudo service postgresql start
```

### **Error: "Port 3000 already in use"**

```bash
# Find process using port 3000
lsof -ti:3000

# Kill it
kill -9 $(lsof -ti:3000)
```

### **Error: "Redis connection failed"**

Redis is optional for now. If you don't have it:

**Option 1: Install Redis**
```bash
# macOS
brew install redis
brew services start redis

# Linux
sudo apt-get install redis-server
sudo service redis-server start
```

**Option 2: Comment out Redis in `app.module.ts`** (temporary)

### **Reset Database**

```bash
cd services/api
npx prisma migrate reset
```

This will:
- Drop database
- Recreate it
- Run migrations
- (Optionally) seed data

---

## 🎯 **What You Can Test:**

### **✅ Authentication**
- Register users
- Login
- Get profile
- Refresh tokens

### **✅ Restaurants**
- Create restaurants
- Search restaurants
- Get trending
- Update features

### **✅ Menus**
- Create menus
- Add categories
- Add menu items
- Toggle availability
- Search items

### **✅ Floor Plans & Tables**
- Create floor plans
- Add tables
- Update positions (drag & drop)
- Check availability

### **✅ Reservations**
- Make reservations
- AI table assignment
- Check available slots
- Update status

### **✅ Orders**
- Create orders
- Add items
- Update status
- Get statistics

---

## 📱 **Next Steps:**

After testing the API:

1. **Create seed data** (restaurants, menus, tables)
2. **Build frontend** (Next.js web app)
3. **Add payments** (Stripe integration)
4. **Build Kitchen Display System**
5. **Deploy to cloud**

---

## 🔥 **Pro Tips:**

### **Watch mode (auto-restart on changes)**
```bash
npm run start:dev
```

### **Check logs**
All requests are logged in the console

### **API Documentation**
Always available at `/api` endpoint

### **Generate Postman Collection**
Swagger UI has "Export" option for Postman

---

## 🚀 **You're Ready!**

Run these commands now:

```bash
# 1. Install dependencies
cd /Users/alexandru.besleaga/FoodieGo
npm install

# 2. Generate Prisma Client & Migrate
cd services/api
npx prisma generate
npx prisma migrate dev --name init

# 3. Start server
npm run start:dev

# 4. Open Swagger
open http://localhost:3000/api
```

**Let's see your API in action! 🎉**

