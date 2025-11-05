# FoodieGo - Tech Stack & Tools

## 🎯 Technology Stack Overview

### **Frontend**

#### Web Application
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript 5.x
- **Styling:** TailwindCSS 3.x
- **UI Components:** 
  - Radix UI (primitives)
  - shadcn/ui (component library)
  - Headless UI
- **State Management:**
  - TanStack Query (React Query) for server state
  - Zustand for client state
  - React Context for theme/auth
- **Forms:** React Hook Form + Zod validation
- **Maps/Canvas:** 
  - React-Konva (restaurant floor plans)
  - Leaflet / Mapbox (geographic maps)
- **Charts:** Recharts / Chart.js
- **Animations:** Framer Motion
- **Date/Time:** date-fns
- **Icons:** Lucide React / Heroicons

#### Mobile Application
- **Framework:** React Native 0.73+
- **Navigation:** React Navigation 6
- **State Management:** Same as web (TanStack Query + Zustand)
- **UI Library:** React Native Paper / NativeBase
- **Maps:** react-native-maps
- **Camera:** react-native-vision-camera
- **Payments:** @stripe/stripe-react-native
- **Push Notifications:** @react-native-firebase/messaging
- **Deep Linking:** React Navigation deep linking
- **OTA Updates:** CodePush (Microsoft App Center)

### **Backend**

#### API Layer
- **Runtime:** Node.js 20 LTS
- **Framework:** NestJS (TypeScript)
- **API Style:** 
  - REST (primary)
  - GraphQL (Apollo Server) for complex queries
- **Authentication:** 
  - JWT (jsonwebtoken)
  - Passport.js strategies (Local, Google, Facebook, Apple)
- **Validation:** class-validator + class-transformer
- **Documentation:** Swagger/OpenAPI

#### Microservices
- **Architecture:** Domain-Driven Design (DDD)
- **Communication:** 
  - Synchronous: gRPC
  - Asynchronous: RabbitMQ / Apache Kafka
- **Service Discovery:** Consul / Kubernetes DNS

### **Database**

#### Primary Database
- **Type:** PostgreSQL 15+
- **ORM:** Prisma 5.x (TypeScript-first ORM)
- **Migrations:** Prisma Migrate
- **Extensions:**
  - uuid-ossp (UUID generation)
  - postgis (geospatial queries)
  - pg_trgm (fuzzy search)

#### Cache Layer
- **Primary Cache:** Redis 7.x
- **Client:** ioredis
- **Use Cases:**
  - Session storage
  - API response caching
  - Real-time data (table availability)
  - Rate limiting
  - Bull queue for job processing

#### Document Store
- **Database:** MongoDB 7.x
- **ODM:** Mongoose
- **Use Cases:**
  - Application logs
  - Event streaming
  - Analytics events
  - AI training data

#### Search Engine
- **Engine:** Elasticsearch 8.x
- **Client:** @elastic/elasticsearch
- **Use Cases:**
  - Full-text search (restaurants, menu items)
  - Aggregations & analytics
  - Log analysis

### **AI/ML**

#### LLM & AI Services
- **Primary:** OpenAI API
  - GPT-4 Turbo (chat, assistant)
  - GPT-4 Vision (image analysis, menu photos)
  - DALL-E 3 (image generation)
  - Whisper (voice transcription for phone assistant)
  - TTS (text-to-speech)
- **Alternative:** Anthropic Claude (fallback)

#### Computer Vision
- **Image Enhancement:** Cloudinary AI
- **Object Detection:** TensorFlow.js / YOLO
- **OCR:** Tesseract.js (receipt scanning)

#### ML Models (Custom)
- **Framework:** Python + FastAPI microservice
- **Libraries:**
  - scikit-learn (classical ML)
  - TensorFlow / PyTorch (deep learning)
  - Hugging Face Transformers (NLP)
- **Model Serving:** TensorFlow Serving / TorchServe
- **MLOps:** MLflow for tracking & versioning

#### Sentiment Analysis
- **Pre-trained Models:** 
  - BERT-based sentiment (Hugging Face)
  - Custom fine-tuned model on restaurant reviews
- **Real-time Processing:** Python FastAPI service

### **Payment Processing**

#### Payment Providers
- **International:** Stripe
  - Stripe Connect (marketplace payouts)
  - Stripe Checkout (hosted)
  - Stripe Payment Intents (custom flow)
  - Stripe Subscriptions (Dining Pass)
- **Romania:** mobilPay / Netopia Payments
- **Crypto (future):** Coinbase Commerce

#### POS Integrations
- **Platforms:** eBriza, Syrve, Cozo, RKeeper, SoftOK
- **Integration Method:** REST APIs + Webhooks

### **Communication**

#### Messaging
- **SMS:** Twilio
- **Email:** 
  - Transactional: SendGrid / Resend
  - Marketing: Mailchimp / Customer.io
- **Push Notifications:** 
  - Firebase Cloud Messaging (FCM)
  - Apple Push Notification Service (APNS)
  - OneSignal (unified platform)
- **In-App Chat:** Stream Chat / Socket.io

#### Voice
- **Phone System:** Twilio Voice
- **AI Voice Agent:** Twilio + OpenAI Whisper + TTS

### **Real-Time**

#### WebSocket
- **Library:** Socket.io
- **Use Cases:**
  - Live table updates
  - Order tracking
  - Kitchen display system
  - Chat/notifications

#### Video Streaming
- **Live Streaming:** 
  - AWS IVS (Interactive Video Service)
  - Agora.io
- **Video Calls:** 
  - WebRTC (simple-peer)
  - Twilio Video (managed)
  - Daily.co (embedded)

### **File Storage**

#### Object Storage
- **Primary:** AWS S3
- **CDN:** CloudFront
- **Image Processing:** 
  - Cloudinary (transformations, optimization)
  - Sharp (Node.js library for on-demand processing)

### **Infrastructure**

#### Cloud Provider
- **Primary:** AWS (Amazon Web Services)
- **Secondary:** Vercel (frontend hosting)

#### Container Orchestration
- **Platform:** Kubernetes (AWS EKS)
- **Container Runtime:** Docker
- **Registry:** Amazon ECR
- **Service Mesh:** Istio (optional, for advanced routing)

#### Serverless
- **Functions:** AWS Lambda
- **Use Cases:**
  - Image processing triggers
  - Scheduled jobs (cron)
  - Webhooks processing

#### CI/CD
- **Version Control:** GitHub
- **CI/CD:** GitHub Actions
- **Infrastructure as Code:** Terraform / AWS CDK
- **Config Management:** AWS Secrets Manager / AWS Parameter Store

### **Monitoring & Observability**

#### Application Performance Monitoring (APM)
- **APM:** Datadog / New Relic
- **Error Tracking:** Sentry
- **Logging:** 
  - ELK Stack (Elasticsearch, Logstash, Kibana)
  - Alternative: CloudWatch Logs + Insights

#### Metrics
- **Time-Series DB:** Prometheus
- **Visualization:** Grafana
- **Alerting:** PagerDuty / Opsgenie

#### Uptime Monitoring
- **Service:** UptimeRobot / Pingdom
- **Status Page:** Statuspage.io

### **Security**

#### Authentication & Authorization
- **JWT:** jsonwebtoken
- **Password Hashing:** bcrypt / argon2
- **OAuth 2.0:** Passport.js strategies
- **2FA:** speakeasy (TOTP)

#### API Security
- **Rate Limiting:** express-rate-limit + Redis
- **CORS:** cors middleware
- **Helmet:** Security headers
- **Input Validation:** Joi / Zod
- **SQL Injection Prevention:** Prisma (parameterized queries)

#### SSL/TLS
- **Certificates:** Let's Encrypt / AWS Certificate Manager
- **Termination:** AWS Application Load Balancer

#### Secrets Management
- **Storage:** AWS Secrets Manager
- **Rotation:** Automated with Lambda

### **Testing**

#### Frontend Testing
- **Unit Tests:** Jest + React Testing Library
- **E2E Tests:** Playwright / Cypress
- **Component Tests:** Storybook
- **Visual Regression:** Chromatic / Percy

#### Backend Testing
- **Unit Tests:** Jest
- **Integration Tests:** Supertest
- **E2E Tests:** Jest + Docker Compose
- **Load Testing:** k6 / Artillery
- **API Testing:** Postman / Insomnia

#### Mobile Testing
- **Unit Tests:** Jest
- **E2E Tests:** Detox
- **Device Testing:** BrowserStack / Sauce Labs

### **Analytics**

#### Product Analytics
- **Platform:** Mixpanel / Amplitude
- **Event Tracking:** Segment (CDP - Customer Data Platform)
- **Session Replay:** LogRocket / FullStory

#### Business Intelligence
- **Warehouse:** Snowflake / Google BigQuery
- **ETL:** Fivetran / Airbyte
- **Visualization:** Metabase / Looker

#### Marketing Analytics
- **Web:** Google Analytics 4
- **Attribution:** Branch.io (mobile deep linking + attribution)

### **Development Tools**

#### Code Quality
- **Linting:** ESLint
- **Formatting:** Prettier
- **Type Checking:** TypeScript strict mode
- **Pre-commit Hooks:** Husky + lint-staged
- **Code Review:** GitHub Pull Requests + CodeRabbit AI

#### API Development
- **Client:** Postman / Insomnia
- **Mock Server:** Prism / MSW (Mock Service Worker)
- **Documentation:** Swagger UI / Redoc

#### Database Tools
- **GUI:** TablePlus / pgAdmin
- **Migrations:** Prisma Migrate
- **Seeding:** Prisma Seed scripts

---

## 📦 Key npm Packages

### Backend (NestJS)
```json
{
  "@nestjs/core": "^10.0.0",
  "@nestjs/common": "^10.0.0",
  "@nestjs/config": "^3.0.0",
  "@nestjs/jwt": "^10.0.0",
  "@nestjs/passport": "^10.0.0",
  "@nestjs/swagger": "^7.0.0",
  "@nestjs/graphql": "^12.0.0",
  "@nestjs/apollo": "^12.0.0",
  "@nestjs/websockets": "^10.0.0",
  "@nestjs/microservices": "^10.0.0",
  "@prisma/client": "^5.0.0",
  "prisma": "^5.0.0",
  "passport": "^0.6.0",
  "passport-jwt": "^4.0.0",
  "passport-google-oauth20": "^2.0.0",
  "bcrypt": "^5.1.0",
  "ioredis": "^5.3.0",
  "bull": "^4.11.0",
  "stripe": "^14.0.0",
  "twilio": "^4.19.0",
  "socket.io": "^4.6.0",
  "openai": "^4.20.0",
  "@elastic/elasticsearch": "^8.10.0",
  "class-validator": "^0.14.0",
  "class-transformer": "^0.5.1",
  "zod": "^3.22.0"
}
```

### Frontend (Next.js)
```json
{
  "next": "^14.0.0",
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "typescript": "^5.2.0",
  "@tanstack/react-query": "^5.0.0",
  "zustand": "^4.4.0",
  "react-hook-form": "^7.48.0",
  "zod": "^3.22.0",
  "@radix-ui/react-*": "latest",
  "tailwindcss": "^3.3.0",
  "framer-motion": "^10.16.0",
  "react-konva": "^18.2.0",
  "konva": "^9.2.0",
  "leaflet": "^1.9.0",
  "react-leaflet": "^4.2.0",
  "date-fns": "^2.30.0",
  "lucide-react": "^0.292.0",
  "recharts": "^2.10.0",
  "@stripe/stripe-js": "^2.2.0",
  "socket.io-client": "^4.6.0"
}
```

### Mobile (React Native)
```json
{
  "react-native": "^0.73.0",
  "@react-navigation/native": "^6.1.0",
  "@react-navigation/stack": "^6.3.0",
  "@react-navigation/bottom-tabs": "^6.5.0",
  "@tanstack/react-query": "^5.0.0",
  "zustand": "^4.4.0",
  "react-native-maps": "^1.8.0",
  "react-native-vision-camera": "^3.6.0",
  "@stripe/stripe-react-native": "^0.35.0",
  "@react-native-firebase/app": "^18.6.0",
  "@react-native-firebase/messaging": "^18.6.0",
  "react-native-paper": "^5.11.0",
  "socket.io-client": "^4.6.0"
}
```

---

## 🏗️ Project Structure

```
FoodieGo/
├── apps/
│   ├── web/                    # Next.js web application
│   ├── mobile/                 # React Native mobile app
│   ├── admin/                  # Admin dashboard
│   └── restaurant-dashboard/  # Restaurant owner dashboard
├── packages/
│   ├── api-client/            # Shared API client
│   ├── ui/                    # Shared UI components
│   ├── types/                 # Shared TypeScript types
│   ├── utils/                 # Shared utilities
│   └── config/                # Shared configuration
├── services/
│   ├── api-gateway/           # Kong/Express gateway
│   ├── auth-service/          # Authentication microservice
│   ├── restaurant-service/    # Restaurant management
│   ├── booking-service/       # Reservations
│   ├── order-service/         # Orders
│   ├── payment-service/       # Payments
│   ├── menu-service/          # Menus
│   ├── user-service/          # Users
│   ├── ai-service/            # AI features
│   ├── inventory-service/     # Inventory management
│   ├── loyalty-service/       # Gamification
│   ├── social-service/        # Social features
│   ├── analytics-service/     # Analytics
│   ├── notification-service/  # Notifications
│   ├── video-service/         # Streaming & video calls
│   └── b2b-service/           # Corporate accounts
├── ml/
│   ├── sentiment-analysis/    # Python FastAPI service
│   ├── inventory-prediction/  # Demand forecasting
│   ├── table-optimization/    # Table assignment AI
│   └── image-enhancement/     # Menu photo processing
├── infrastructure/
│   ├── terraform/             # IaC
│   ├── kubernetes/            # K8s manifests
│   └── docker/                # Dockerfiles
├── docs/
│   ├── api/                   # API documentation
│   ├── architecture/          # Architecture docs
│   └── guides/                # Developer guides
└── scripts/
    ├── seed/                  # Database seeding
    ├── migration/             # Data migration
    └── deploy/                # Deployment scripts
```

---

## 🔑 Environment Variables

### Backend Services
```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/foodiego
REDIS_URL=redis://localhost:6379
MONGODB_URL=mongodb://localhost:27017/foodiego
ELASTICSEARCH_URL=http://localhost:9200

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRATION=7d

# OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=
APPLE_CLIENT_ID=
APPLE_TEAM_ID=

# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_ORG_ID=org-...

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Twilio
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

# SendGrid
SENDGRID_API_KEY=

# AWS
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=eu-central-1
AWS_S3_BUCKET=foodiego-assets

# Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Sentry
SENTRY_DSN=

# App Config
NODE_ENV=development
PORT=3000
API_VERSION=v1
CORS_ORIGIN=http://localhost:3000
```

---

## 🚀 Development Commands

### Setup
```bash
# Install dependencies (monorepo)
npm install

# Setup database
npm run db:setup
npm run db:migrate
npm run db:seed

# Start all services (development)
npm run dev

# Start specific service
npm run dev:api
npm run dev:web
npm run dev:mobile
```

### Build & Deploy
```bash
# Build all
npm run build

# Deploy to staging
npm run deploy:staging

# Deploy to production
npm run deploy:prod
```

### Testing
```bash
# Run all tests
npm run test

# Run specific tests
npm run test:unit
npm run test:integration
npm run test:e2e

# Test coverage
npm run test:coverage
```

### Database
```bash
# Create migration
npm run db:migrate:create

# Run migrations
npm run db:migrate

# Rollback
npm run db:migrate:rollback

# Seed database
npm run db:seed

# Reset database (danger!)
npm run db:reset
```

---

## 📊 Performance Budgets

### Web
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Lighthouse Score: > 90

### Mobile
- App Launch: < 2s
- Screen Transitions: 60fps
- Bundle Size: < 25MB

### API
- Response Time (p95): < 200ms
- Throughput: > 1000 req/s
- Error Rate: < 0.1%

---

## 🔐 Security Checklist

- [ ] HTTPS everywhere (TLS 1.3)
- [ ] CORS properly configured
- [ ] Rate limiting on all endpoints
- [ ] Input validation & sanitization
- [ ] SQL injection prevention (Prisma)
- [ ] XSS prevention
- [ ] CSRF tokens for state-changing operations
- [ ] Secure password hashing (bcrypt/argon2)
- [ ] JWT with short expiration
- [ ] Secrets in environment variables (never committed)
- [ ] Regular dependency updates
- [ ] Security headers (Helmet.js)
- [ ] API authentication for all sensitive endpoints
- [ ] PCI DSS compliance for payments
- [ ] GDPR compliance for EU users
- [ ] Regular security audits
- [ ] Penetration testing before launch

---

This tech stack is production-ready, scalable, and follows industry best practices! 🚀

