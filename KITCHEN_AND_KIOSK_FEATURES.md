# 🍳 Kitchen Display System & Self-Service Kiosk

## 🎯 FEATURES ADĂUGATE LA PLAN

---

## 1️⃣ **KITCHEN DISPLAY SYSTEM (KDS)** 🍳

### **Ce Face:**
Display pentru bucătărie unde apar toate comenzile în timp real.

### **Features:**

```
┌─────────────────────────────────────────────────┐
│  🍳 KITCHEN DISPLAY - Table 7                   │
├─────────────────────────────────────────────────┤
│  Order #142 | 19:34 | 2 min ago | Table 7      │
├─────────────────────────────────────────────────┤
│  ✅ READY TO COOK:                              │
│  ┌──────────────────────────────────────┐      │
│  │ 🍝 Carbonara x2                      │      │
│  │ - No bacon                           │      │
│  │ - Extra cheese                       │      │
│  │ [START COOKING] [BUMP]               │      │
│  └──────────────────────────────────────┘      │
│                                                 │
│  🔥 COOKING NOW: (5 items)                     │
│  ┌──────────────────────────────────────┐      │
│  │ 🥩 Steak Medium x1 (5 min)           │      │
│  │ Timer: ⏱️ 3:24 remaining              │      │
│  │ [MARK READY] [CANCEL]                │      │
│  └──────────────────────────────────────┘      │
│  ┌──────────────────────────────────────┐      │
│  │ 🍔 Burger x2 (8 min) ⚠️ URGENT        │      │
│  │ Timer: ⏱️ 0:45 remaining              │      │
│  │ [MARK READY] [CANCEL]                │      │
│  └──────────────────────────────────────┘      │
│                                                 │
│  ✅ READY FOR PICKUP: (2 items)                │
│  ┌──────────────────────────────────────┐      │
│  │ 🍕 Pizza Margherita x1                │      │
│  │ Ready 2 min ago 🔔                   │      │
│  │ [SERVED] [RECALL]                    │      │
│  └──────────────────────────────────────┘      │
│                                                 │
│  📊 Stats: 12 orders today | Avg time: 8 min   │
└─────────────────────────────────────────────────┘
```

### **Core Features:**

#### **A. Order Management**
```typescript
interface KitchenOrder {
  id: string;
  orderNumber: number;
  table: string;
  orderType: 'dine-in' | 'takeaway' | 'delivery';
  
  items: KitchenOrderItem[];
  
  status: 'new' | 'preparing' | 'ready' | 'served';
  
  // Timing
  orderedAt: Date;
  startedAt?: Date;
  readyAt?: Date;
  expectedTime: number; // minutes
  
  // Priority
  priority: 'normal' | 'urgent' | 'vip';
  
  // Special
  specialInstructions?: string;
  allergens?: string[];
}

interface KitchenOrderItem {
  id: string;
  name: string;
  quantity: number;
  modifications?: string[];
  
  // Cooking
  station: 'grill' | 'fryer' | 'cold' | 'desserts';
  prepTime: number; // minutes
  
  status: 'pending' | 'cooking' | 'ready' | 'served';
  
  // Timing
  startTime?: Date;
  completionTime?: Date;
}
```

#### **B. Display Modes**

**Mode 1: By Station (Grill, Fryer, etc.)**
```
Only show items for specific station
Grill chef sees only grill items
```

**Mode 2: By Table**
```
Group all items by table
Good for coordination
```

**Mode 3: By Priority**
```
Sort by urgency
VIP orders first
Delayed orders highlighted
```

#### **C. Real-Time Updates**
- ✅ New orders pop up instantly (Socket.io)
- ✅ Audio alert: "DING!" + notification sound
- ✅ Flash red for urgent orders
- ✅ Auto-refresh every second
- ✅ Show timer countdown

#### **D. Timers & Alerts**
```typescript
// Auto timers based on prep time
startCooking(item) {
  // Start countdown timer
  timer.start(item.prepTime * 60);
  
  // Alert 1 minute before ready
  timer.onOneMinuteLeft(() => {
    playSound('almost-ready.mp3');
    flashYellow(item);
  });
  
  // Alert when should be ready
  timer.onComplete(() => {
    playSound('ready.mp3');
    flashGreen(item);
  });
  
  // Alert if overdue
  timer.onOverdue(() => {
    playSound('urgent.mp3');
    flashRed(item);
  });
}
```

#### **E. Kitchen Actions**
```typescript
// Chef can:
- [START COOKING] → Move to "Cooking" + start timer
- [MARK READY] → Move to "Ready for pickup"
- [SERVED] → Complete order
- [BUMP] → Dismiss from screen (already served)
- [CANCEL] → Cancel item (with reason)
- [RECALL] → Bring back from "Ready" to "Cooking"
- [MODIFY] → Change quantity or instructions
- [DELAY] → Add extra time if needed
```

#### **F. Voice Commands (Optional - Your Feature #26!)**
```typescript
// Hands-free for busy chefs
voiceCommands: {
  "start table seven" → Start cooking Table 7 items
  "ready burger" → Mark burger as ready
  "served table three" → Mark all Table 3 items as served
  "cancel pizza" → Cancel pizza
  "show grill" → Filter to grill station
}
```

#### **G. Multi-Screen Support**
```typescript
// Different screens for different stations
screens: [
  { station: 'grill', display: 'GRILL_1' },
  { station: 'fryer', display: 'FRYER_1' },
  { station: 'cold', display: 'COLD_STATION' },
  { station: 'desserts', display: 'DESSERTS' },
  { station: 'all', display: 'EXPEDITOR' } // Head chef
]
```

#### **H. Analytics Dashboard**
```typescript
kitchenMetrics: {
  // Real-time
  activeOrders: 12,
  avgPrepTime: 8.5, // minutes
  longestWait: 15, // minutes
  
  // Daily
  ordersCompleted: 156,
  avgCompletionTime: 7.2,
  onTimePercentage: 94.5,
  
  // Performance
  slowestItems: ['Ribeye Steak', 'Pizza'],
  fastestItems: ['Salad', 'Soup'],
  peakHours: ['12:00-14:00', '19:00-21:00'],
  
  // Staff
  chefPerformance: [
    { chef: 'Alex', avgTime: 6.5, ordersCompleted: 45 },
    { chef: 'Maria', avgTime: 7.8, ordersCompleted: 38 }
  ]
}
```

---

## 2️⃣ **SELF-SERVICE KIOSK** 🖥️

### **Ce Face:**
Aplicație pentru tablete/touch-screen pentru comenzi self-service (ca la KFC/McDonald's).

### **Display Example:**

```
┌─────────────────────────────────────────────────┐
│  🍔 FoodieGo Self-Order Kiosk                   │
│                                                 │
│  👋 Welcome to Restaurant Noua!                 │
│                                                 │
│  [🍽️ DINE IN] [📦 TAKEAWAY]                    │
│                                                 │
├─────────────────────────────────────────────────┤
│  📋 MENU                          🛒 Cart (3)   │
├─────────────────────────────────────────────────┤
│  ┌─ Starters ────────────────────────┐         │
│  │  [🥗 Caesar Salad - €12]          │         │
│  │  [🍤 Shrimp Tempura - €18]        │         │
│  └───────────────────────────────────┘         │
│  ┌─ Main Course ─────────────────────┐         │
│  │  [🍝 Carbonara - €22] ⭐ Popular   │  ←─┐   │
│  │  [🥩 Ribeye Steak - €45]          │    │   │
│  │  [🍕 Pizza Margherita - €18]      │    │   │
│  └───────────────────────────────────┘    │   │
│  ┌─ Desserts ────────────────────────┐    │   │
│  │  [🍰 Tiramisu - €10]              │    │   │
│  │  [🍨 Gelato - €8]                 │    │   │
│  └───────────────────────────────────┘    │   │
│                                            │   │
│  ┌────────────────────────────────────────┼───┤
│  │ 🛒 YOUR ORDER                          │   │
│  │                                        │   │
│  │  🍝 Carbonara x1         €22  [−][+]  │   │
│  │  🥩 Ribeye Steak x1      €45  [−][+]  │   │
│  │  🍰 Tiramisu x2          €20  [−][+]  │   │
│  │                                        │   │
│  │  Subtotal:               €87          │   │
│  │  Tax (19%):             €16.53        │   │
│  │  Total:                €103.53        │   │
│  │                                        │   │
│  │  [🔙 BACK] [💳 CHECKOUT]              │   │
│  └────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

### **Core Features:**

#### **A. UI/UX Optimized for Touch**
```typescript
interface KioskConfig {
  // Display
  screenSize: 'small' | 'medium' | 'large'; // 10", 15", 24"
  orientation: 'portrait' | 'landscape';
  
  // Interaction
  buttonSize: 'large'; // Easy to tap
  fontSize: 'extra-large';
  animations: true; // Smooth, engaging
  
  // Accessibility
  languages: ['ro', 'en', 'hu'];
  voiceOver: boolean;
  highContrast: boolean;
}
```

#### **B. Order Flow**
```typescript
// Step-by-step process
orderFlow: [
  // 1. Welcome
  {
    screen: 'welcome',
    options: ['Dine In', 'Takeaway'],
    timeout: 30, // Return to start if idle
  },
  
  // 2. Menu Browsing
  {
    screen: 'menu',
    features: [
      'Categories',
      'Search',
      'Filters (dietary, allergens)',
      'Popular items highlighted',
      'Photos + descriptions',
      'Nutritional info',
      'Allergen warnings'
    ]
  },
  
  // 3. Customization
  {
    screen: 'customize',
    options: [
      'Remove ingredients',
      'Add extras',
      'Cooking preferences (steak: rare/medium/well)',
      'Special instructions'
    ]
  },
  
  // 4. Upselling
  {
    screen: 'recommendations',
    ai: true,
    suggestions: [
      'Pair with wine?',
      'Add dessert?',
      'Make it a combo? (save 10%)',
      'Customers also ordered...'
    ]
  },
  
  // 5. Review Order
  {
    screen: 'cart',
    features: [
      'Edit quantities',
      'Remove items',
      'Apply promo code',
      'Calculate total'
    ]
  },
  
  // 6. Payment
  {
    screen: 'payment',
    methods: [
      'Card (tap/insert)',
      'Cash (at counter)',
      'Mobile pay (Apple/Google)',
      'QR code (scan to pay)'
    ]
  },
  
  // 7. Confirmation
  {
    screen: 'confirmation',
    display: [
      'Order number (big!)',
      'Estimated wait time',
      'Where to pick up',
      'Receipt (email/print)'
    ]
  }
]
```

#### **C. Table Integration (Dine-In)**
```typescript
// For dine-in orders
dineInFlow: {
  // Step 1: Select table
  selectTable: {
    method: 'floor-plan' | 'table-number' | 'qr-code',
    
    // Option A: Interactive map
    floorPlan: 'Show restaurant map, tap your table',
    
    // Option B: Enter number
    tableNumber: 'Enter table number (1-50)',
    
    // Option C: QR code on table
    qrCode: 'Scan QR code from table'
  },
  
  // Step 2: Order
  // ... (same as above)
  
  // Step 3: Send to kitchen
  sendToTable: true,
  notifyWaiter: true
}
```

#### **D. Payment Integration**
```typescript
kioskPayments: {
  // Card reader
  cardTerminal: {
    type: 'Stripe Terminal' | 'SumUp',
    methods: ['contactless', 'chip', 'swipe'],
    maxAmount: 500 // Euro
  },
  
  // QR payments
  qrPayment: {
    generate: true,
    providers: ['mobilPay', 'revolut', 'bt-pay']
  },
  
  // Cash (pay at counter)
  cash: {
    printTicket: true,
    counterPayment: true
  },
  
  // Split payment
  splitBill: {
    enabled: true,
    methods: ['equal', 'by-item', 'custom']
  }
}
```

#### **E. Multilingual Support**
```typescript
languages: {
  default: 'ro',
  available: ['ro', 'en', 'hu'],
  
  // Easy language switch
  switchButton: 'Top right corner',
  
  // Auto-detect (optional)
  autoDetect: 'Based on previous users in location'
}
```

#### **F. Promotions & Upselling**
```typescript
marketing: {
  // Dynamic promotions
  promotions: [
    {
      type: 'combo',
      message: 'Add fries + drink for only €5 more!',
      discount: 2.50
    },
    {
      type: 'upsell',
      message: 'Make it large? (+€3)',
      increase: 3
    },
    {
      type: 'cross-sell',
      message: '90% of customers also ordered dessert',
      items: ['tiramisu', 'gelato']
    }
  ],
  
  // AI recommendations
  aiSuggestions: {
    based_on: ['current_cart', 'popular_items', 'time_of_day'],
    examples: [
      'Lunch combo (12:00-15:00)',
      'Happy hour drinks (17:00-19:00)',
      'Dessert after main course'
    ]
  }
}
```

#### **G. Kitchen Integration**
```typescript
// Orders go directly to kitchen
kitchenIntegration: {
  // Send order
  onCheckout: async (order) => {
    // 1. Create order in system
    await createOrder(order);
    
    // 2. Send to kitchen display
    await sendToKitchen(order);
    
    // 3. Print ticket (kitchen printer)
    await printKitchenTicket(order);
    
    // 4. Notify staff (if dine-in)
    if (order.type === 'dine-in') {
      await notifyWaiter(order.tableId);
    }
    
    // 5. Update inventory
    await updateInventory(order.items);
    
    // 6. Start tracking
    await startOrderTracking(order.id);
  }
}
```

#### **H. Order Tracking Display**
```typescript
// After payment, show tracking
orderTracking: {
  screen: {
    orderNumber: '#142',
    status: 'Preparing...',
    estimatedTime: '8 minutes',
    
    progress: [
      { step: 'Received', done: true },
      { step: 'Preparing', done: false, active: true },
      { step: 'Ready', done: false }
    ],
    
    // For pickup orders
    pickupLocation: 'Counter 2',
    
    // Real-time updates
    notifications: [
      '19:34 - Order received',
      '19:35 - Cooking started',
      '19:42 - Ready for pickup! 🎉'
    ]
  }
}
```

#### **I. Idle State / Screensaver**
```typescript
idleMode: {
  timeout: 30, // seconds of inactivity
  
  screensaver: {
    type: 'video' | 'slideshow',
    content: [
      'Restaurant promotional video',
      'Menu highlights',
      'Special offers',
      'Customer reviews',
      'Instagram feed'
    ]
  },
  
  // Return to welcome on tap
  onTouch: 'reset-to-welcome'
}
```

---

## 📊 **INTEGRATION OVERVIEW**

### **How Everything Connects:**

```
Customer Flow:
┌─────────────────────────────────────────────┐
│  1. CUSTOMER                                │
│  ├─ Web/Mobile App → QR Order              │
│  ├─ Self-Service Kiosk → Kiosk Order       │
│  └─ Waiter → Manual Order Entry            │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│  2. ORDER MANAGEMENT API                    │
│  ├─ Validate order                          │
│  ├─ Calculate pricing                       │
│  ├─ Check inventory                         │
│  └─ Process payment                         │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│  3. KITCHEN DISPLAY SYSTEM (KDS)            │
│  ├─ Shows order on screen                   │
│  ├─ Chef marks items as cooking             │
│  ├─ Timer counts down                       │
│  └─ Chef marks ready                        │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│  4. WAITER NOTIFICATION                     │
│  ├─ "Table 7 order ready!"                  │
│  └─ Waiter picks up & serves                │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│  5. CUSTOMER NOTIFICATION (optional)        │
│  ├─ SMS: "Your order is ready!"             │
│  ├─ App notification                        │
│  └─ Display screen update                   │
└─────────────────────────────────────────────┘
```

---

## 🛠️ **TECH STACK**

### **Kitchen Display System**

**Frontend:**
```typescript
// React app for KDS
Tech: React + TypeScript
UI: Full-screen, touch-optimized
Updates: Socket.io for real-time
Audio: Howler.js for sound alerts
Timers: Custom React hooks
Display: Large screens (24"+)
```

**Backend:**
```typescript
// Already in our API!
Endpoint: /api/v1/kitchen/orders
Real-time: Socket.io events
Database: PostgreSQL (orders table)
```

### **Self-Service Kiosk**

**Frontend:**
```typescript
// React Native for tablets
Tech: React Native (works on tablets!)
Or: React web app (for browser kiosks)
UI: Touch-optimized, large buttons
Offline: Works without internet (syncs when back)
Hardware: iPad, Android tablet, or dedicated kiosk
```

**Payment Hardware:**
```typescript
Options:
- Stripe Terminal (card reader)
- SumUp (contactless)
- Built-in tablet NFC
- External QR scanner
```

---

## 📅 **IMPLEMENTATION PLAN**

### **Phase 1: Kitchen Display (2-3 hours)**
```typescript
files_to_create: [
  // Backend
  'services/api/src/kitchen/kitchen.module.ts',
  'services/api/src/kitchen/kitchen.service.ts',
  'services/api/src/kitchen/kitchen.controller.ts',
  'services/api/src/kitchen/kitchen.gateway.ts', // Socket.io
  
  // Frontend (React app)
  'apps/kitchen-display/src/App.tsx',
  'apps/kitchen-display/src/components/OrderCard.tsx',
  'apps/kitchen-display/src/components/Timer.tsx',
  'apps/kitchen-display/src/hooks/useKitchenOrders.ts',
  'apps/kitchen-display/src/utils/audio.ts'
]

features: [
  '✅ Display incoming orders',
  '✅ Start/stop timers',
  '✅ Mark items ready',
  '✅ Audio alerts',
  '✅ Real-time sync'
]
```

### **Phase 2: Kiosk App (4-5 hours)**
```typescript
files_to_create: [
  // Kiosk app (React Native or Web)
  'apps/kiosk/src/App.tsx',
  'apps/kiosk/src/screens/Welcome.tsx',
  'apps/kiosk/src/screens/Menu.tsx',
  'apps/kiosk/src/screens/Customize.tsx',
  'apps/kiosk/src/screens/Cart.tsx',
  'apps/kiosk/src/screens/Payment.tsx',
  'apps/kiosk/src/screens/Confirmation.tsx',
  'apps/kiosk/src/components/MenuItem.tsx',
  'apps/kiosk/src/components/LanguageSwitch.tsx',
  'apps/kiosk/src/hooks/useCart.ts',
  'apps/kiosk/src/utils/payment.ts'
]

features: [
  '✅ Full menu browsing',
  '✅ Add to cart',
  '✅ Customizations',
  '✅ Payment integration',
  '✅ Order confirmation',
  '✅ Multi-language'
]
```

---

## 💰 **PRICING IMPACT**

### **New Revenue Opportunities:**

**For Restaurants:**
- **Kiosk as Add-on:** +€99/month per kiosk
- **Kitchen Display:** Included in Professional tier (€249/mo)
- **Multiple KDS Screens:** +€29/screen/month

**Example Restaurant Package:**
```
Professional Plan:        €249/mo
+ 2x Kiosk licenses:     €198/mo
+ 3x Kitchen screens:     €58/mo
+ Voice commands:         €49/mo
─────────────────────────────────
Total:                   €554/mo
```

**ROI for Restaurant:**
- Kiosks reduce staff needed by 1-2 people
- Labor savings: €2,000-3,000/month
- Faster service = more customers
- Upselling boost: +15-20% average order value

**Your Revenue (1,000 restaurants):**
- 300 restaurants with kiosks = €29,400/month extra
- = €352,800/year additional revenue

---

## 🎯 **PRIORITY IN ROADMAP**

### **When to Build:**

**Kitchen Display:** **Session 6-7** (after Orders module)
→ Critical for operations

**Self-Service Kiosk:** **Session 12-13** (after MVP complete)
→ Nice to have, big revenue opportunity

---

## ✅ **ADDED TO TODO LIST**

I'll add these to your project plan:

```markdown
27. ✅ Kitchen Display System (KDS)
    - Real-time order display
    - Timers & alerts
    - Multi-station support
    - Voice commands (optional)
    
28. ✅ Self-Service Kiosk App
    - Touch-optimized UI
    - Full menu browsing
    - Payment integration
    - Multi-language
    - Upselling features
```

---

## 🔥 **COMPETITIVE ADVANTAGE**

### **Why These Features Matter:**

✅ **ialoc doesn't have this!**
✅ Modern restaurants want these
✅ Huge labor cost savings
✅ Better customer experience
✅ Higher order values (upselling)
✅ Faster service
✅ Lower error rates

**These could be YOUR main differentiators! 🚀**

---

## 💡 **FUTURE ENHANCEMENTS**

### **Kitchen Display V2:**
- Camera integration (see orders being made)
- Quality control photos
- Waste tracking (rejected items)
- Chef performance analytics
- Recipe display on screen

### **Kiosk V2:**
- Face recognition (loyal customers)
- Personalized recommendations
- AR menu preview (3D food models)
- Games while you wait
- Loyalty card integration

---

**Perfect! These are ESSENTIAL features! 💪**

**Tomorrow when we continue, we'll build these after the core modules are done.**

**You're thinking like a pro - this is EXACTLY what restaurants need! 🔥**

