-- FoodieGo Database Schema
-- PostgreSQL 15+

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis"; -- For geo-location features

-- =====================================================
-- ENUMS
-- =====================================================

CREATE TYPE user_role AS ENUM ('customer', 'restaurant_owner', 'restaurant_staff', 'admin', 'corporate_admin');
CREATE TYPE staff_role AS ENUM ('manager', 'chef', 'server', 'host', 'bartender');
CREATE TYPE reservation_status AS ENUM ('pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show');
CREATE TYPE table_status AS ENUM ('available', 'reserved', 'occupied', 'cleaning', 'maintenance');
CREATE TYPE table_shape AS ENUM ('rectangle', 'circle', 'booth', 'bar');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'preparing', 'ready', 'served', 'cancelled');
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'refunded');
CREATE TYPE payment_method AS ENUM ('card', 'cash', 'qr', 'tab', 'dining_credits', 'subscription');
CREATE TYPE transaction_type AS ENUM ('charge', 'refund', 'payout', 'credit_purchase', 'subscription');
CREATE TYPE achievement_type AS ENUM ('visits', 'spending', 'referrals', 'reviews', 'challenges', 'special');
CREATE TYPE challenge_type AS ENUM ('visit_count', 'try_cuisines', 'bring_friends', 'early_bird', 'late_night', 'high_spender');
CREATE TYPE event_type AS ENUM ('group_dining', 'food_tour', 'cooking_class', 'wine_tasting', 'chef_table', 'blind_date');
CREATE TYPE subscription_tier AS ENUM ('starter', 'professional', 'enterprise');
CREATE TYPE dining_pass_tier AS ENUM ('basic', 'premium', 'vip');
CREATE TYPE inventory_unit AS ENUM ('kg', 'g', 'l', 'ml', 'pieces', 'boxes');

-- =====================================================
-- USERS & AUTHENTICATION
-- =====================================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255), -- NULL for OAuth users
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    avatar_url TEXT,
    role user_role DEFAULT 'customer',
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    
    -- Preferences
    dietary_restrictions TEXT[], -- ['vegetarian', 'gluten-free', etc.]
    favorite_cuisines TEXT[],
    preferred_language VARCHAR(5) DEFAULT 'ro',
    
    -- Gamification
    total_points INTEGER DEFAULT 0,
    current_tier VARCHAR(50) DEFAULT 'newbie',
    
    -- Settings
    notification_preferences JSONB DEFAULT '{"email": true, "sms": false, "push": true}',
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP,
    deleted_at TIMESTAMP -- Soft delete
);

CREATE TABLE oauth_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL, -- 'google', 'facebook', 'apple'
    provider_user_id VARCHAR(255) NOT NULL,
    access_token TEXT,
    refresh_token TEXT,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(provider, provider_user_id)
);

CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) NOT NULL UNIQUE,
    device_info JSONB, -- {device: 'iPhone 14', os: 'iOS 16', app_version: '1.2.0'}
    ip_address INET,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- RESTAURANTS
-- =====================================================

CREATE TABLE restaurants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID REFERENCES users(id),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    short_description VARCHAR(500),
    
    -- Contact
    email VARCHAR(255),
    phone VARCHAR(20),
    website VARCHAR(255),
    
    -- Branding
    logo_url TEXT,
    cover_image_url TEXT,
    brand_color VARCHAR(7), -- Hex color
    
    -- Cuisine & Features
    cuisine_types TEXT[], -- ['italian', 'seafood', etc.]
    price_range INTEGER CHECK (price_range BETWEEN 1 AND 4), -- 1=€, 4=€€€€
    features TEXT[], -- ['outdoor_seating', 'wifi', 'parking', 'live_music']
    
    -- Settings
    accepts_reservations BOOLEAN DEFAULT TRUE,
    accepts_walk_ins BOOLEAN DEFAULT TRUE,
    reservation_buffer_minutes INTEGER DEFAULT 15, -- Time between reservations
    max_party_size INTEGER DEFAULT 12,
    min_party_size INTEGER DEFAULT 1,
    
    -- Subscription
    subscription_tier subscription_tier DEFAULT 'starter',
    subscription_status VARCHAR(50) DEFAULT 'active', -- active, cancelled, suspended
    subscription_expires_at TIMESTAMP,
    
    -- Feature Flags (per restaurant configuration)
    features_enabled JSONB DEFAULT '{
        "table_map": false,
        "qr_ordering": false,
        "qr_payments": false,
        "tab_system": false,
        "live_kitchen_cam": false,
        "chef_video_calls": false,
        "dynamic_pricing": false,
        "ghost_tables": false,
        "ai_assistant": true,
        "sentiment_analysis": false,
        "voice_kitchen": false,
        "blind_dates": false
    }',
    
    -- Analytics
    total_reservations INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    
    -- Metadata
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE TABLE restaurant_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    name VARCHAR(255), -- "Main Location", "Pipera Branch"
    
    -- Address
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    county VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(2) DEFAULT 'RO',
    
    -- Geo
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    location GEOGRAPHY(POINT, 4326), -- PostGIS
    
    -- Operating Hours (JSON: {monday: {open: "10:00", close: "22:00"}, ...})
    operating_hours JSONB,
    special_hours JSONB, -- For holidays, events
    
    -- Capacity
    total_tables INTEGER DEFAULT 0,
    total_capacity INTEGER DEFAULT 0,
    
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE restaurant_staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    location_id UUID REFERENCES restaurant_locations(id),
    
    role staff_role NOT NULL,
    permissions JSONB DEFAULT '{}', -- Custom permissions
    
    -- Employment
    hire_date DATE,
    hourly_rate DECIMAL(10,2),
    
    -- Performance (auto-calculated)
    total_tables_served INTEGER DEFAULT 0,
    average_order_value DECIMAL(10,2) DEFAULT 0,
    average_tips DECIMAL(10,2) DEFAULT 0,
    customer_rating DECIMAL(3,2) DEFAULT 0,
    
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- FLOOR PLANS & TABLES
-- =====================================================

CREATE TABLE floor_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    location_id UUID REFERENCES restaurant_locations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL, -- "Main Floor", "Terrace", "Private Room"
    
    -- Canvas dimensions
    width INTEGER DEFAULT 1000,
    height INTEGER DEFAULT 800,
    background_image_url TEXT,
    
    -- Floor objects (walls, bar, kitchen, etc.)
    objects JSONB DEFAULT '[]', -- [{id, type, x, y, width, height, rotation, color}]
    
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    floor_plan_id UUID REFERENCES floor_plans(id) ON DELETE CASCADE,
    
    -- Identification
    table_number VARCHAR(20) NOT NULL,
    table_name VARCHAR(100), -- Optional friendly name
    
    -- Physical properties
    shape table_shape DEFAULT 'rectangle',
    capacity INTEGER NOT NULL,
    min_capacity INTEGER DEFAULT 1,
    
    -- Position on floor plan
    x INTEGER NOT NULL,
    y INTEGER NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    rotation INTEGER DEFAULT 0,
    
    -- Features & Attributes
    features TEXT[], -- ['window', 'outdoor', 'quiet', 'bar', 'booth', 'accessible', 'romantic']
    
    -- Pricing (for premium tables)
    is_premium BOOLEAN DEFAULT FALSE,
    premium_price DECIMAL(10,2) DEFAULT 0,
    
    -- Ghost tables (VIP/unlockable)
    is_ghost_table BOOLEAN DEFAULT FALSE,
    unlock_requirements JSONB, -- {min_visits: 5, min_tier: 'gold'}
    
    -- Status
    status table_status DEFAULT 'available',
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tables_floor_plan ON tables(floor_plan_id);
CREATE INDEX idx_tables_status ON tables(status);

-- =====================================================
-- MENUS & ITEMS
-- =====================================================

CREATE TABLE menus (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL, -- "Lunch Menu", "Dinner Menu", "Drinks"
    description TEXT,
    
    -- Availability
    available_days INTEGER[], -- [1,2,3,4,5] for Mon-Fri
    available_from TIME,
    available_to TIME,
    
    -- Seasonal
    season VARCHAR(50), -- 'summer', 'winter', 'christmas'
    valid_from DATE,
    valid_to DATE,
    
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE menu_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    menu_id UUID REFERENCES menus(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL, -- "Appetizers", "Main Course", "Desserts"
    description TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES menu_categories(id) ON DELETE CASCADE,
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    
    -- Basic Info
    name VARCHAR(255) NOT NULL,
    description TEXT,
    short_description VARCHAR(500),
    
    -- AI-generated description
    ai_description TEXT,
    ai_generated BOOLEAN DEFAULT FALSE,
    
    -- Pricing
    price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2), -- For discounts
    
    -- Dynamic pricing (surge pricing)
    dynamic_pricing_enabled BOOLEAN DEFAULT FALSE,
    surge_multiplier DECIMAL(3,2) DEFAULT 1.0,
    
    -- Media
    image_url TEXT,
    image_ai_enhanced BOOLEAN DEFAULT FALSE,
    video_url TEXT,
    
    -- Details
    ingredients TEXT[],
    allergens TEXT[], -- ['gluten', 'dairy', 'nuts', 'shellfish']
    dietary_labels TEXT[], -- ['vegetarian', 'vegan', 'gluten-free', 'keto']
    preparation_time INTEGER, -- minutes
    calories INTEGER,
    spice_level INTEGER CHECK (spice_level BETWEEN 0 AND 5),
    
    -- Inventory tracking
    tracks_inventory BOOLEAN DEFAULT FALSE,
    inventory_item_id UUID, -- FK to inventory_items
    
    -- AI Food Pairing
    wine_pairings JSONB, -- [{wine_id, match_score, reason}]
    recommended_sides JSONB,
    
    -- Stats
    popularity_score INTEGER DEFAULT 0,
    total_orders INTEGER DEFAULT 0,
    
    -- Availability
    is_available BOOLEAN DEFAULT TRUE,
    available_quantity INTEGER, -- NULL = unlimited
    
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_menu_items_restaurant ON menu_items(restaurant_id);
CREATE INDEX idx_menu_items_category ON menu_items(category_id);

-- =====================================================
-- RESERVATIONS
-- =====================================================

CREATE TABLE reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Parties
    user_id UUID REFERENCES users(id),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    location_id UUID REFERENCES restaurant_locations(id),
    table_id UUID REFERENCES tables(id),
    
    -- Booking Details
    reservation_date DATE NOT NULL,
    reservation_time TIME NOT NULL,
    party_size INTEGER NOT NULL,
    duration_minutes INTEGER DEFAULT 120,
    
    -- Contact (for guest reservations without account)
    guest_name VARCHAR(255),
    guest_email VARCHAR(255),
    guest_phone VARCHAR(20),
    
    -- Special Requests
    special_requests TEXT,
    occasion VARCHAR(100), -- 'birthday', 'anniversary', 'business', 'date'
    
    -- Table Selection
    table_preference VARCHAR(100), -- 'window', 'outdoor', 'quiet'
    table_manually_selected BOOLEAN DEFAULT FALSE,
    
    -- Premium/Ghost Table
    is_premium_table BOOLEAN DEFAULT FALSE,
    premium_fee DECIMAL(10,2) DEFAULT 0,
    
    -- Blind Date Feature
    is_blind_date BOOLEAN DEFAULT FALSE,
    blind_date_match_id UUID, -- References another reservation
    
    -- Pre-ordering
    has_pre_order BOOLEAN DEFAULT FALSE,
    pre_order_items JSONB, -- Array of {item_id, quantity, notes}
    
    -- Status & Tracking
    status reservation_status DEFAULT 'pending',
    confirmed_at TIMESTAMP,
    seated_at TIMESTAMP,
    completed_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    
    -- No-show handling
    is_no_show BOOLEAN DEFAULT FALSE,
    no_show_fee DECIMAL(10,2) DEFAULT 0,
    
    -- AI Insights
    ai_suggested_table UUID, -- Table suggested by AI
    ai_confidence_score DECIMAL(3,2),
    
    -- Notifications
    reminder_sent BOOLEAN DEFAULT FALSE,
    confirmation_sent BOOLEAN DEFAULT FALSE,
    
    -- Metadata
    source VARCHAR(50) DEFAULT 'web', -- 'web', 'mobile', 'phone', 'walk-in'
    notes TEXT, -- Internal staff notes
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reservations_user ON reservations(user_id);
CREATE INDEX idx_reservations_restaurant ON reservations(restaurant_id);
CREATE INDEX idx_reservations_date ON reservations(reservation_date, reservation_time);
CREATE INDEX idx_reservations_table ON reservations(table_id);
CREATE INDEX idx_reservations_status ON reservations(status);

-- =====================================================
-- ORDERS
-- =====================================================

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- References
    user_id UUID REFERENCES users(id),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    location_id UUID REFERENCES restaurant_locations(id),
    reservation_id UUID REFERENCES reservations(id),
    table_id UUID REFERENCES tables(id),
    
    -- Order Type
    order_type VARCHAR(50) NOT NULL, -- 'dine-in', 'takeaway', 'delivery', 'pre-order'
    
    -- Tab System
    is_tab_open BOOLEAN DEFAULT FALSE,
    tab_opened_at TIMESTAMP,
    tab_closed_at TIMESTAMP,
    
    -- Amounts
    subtotal DECIMAL(10,2) DEFAULT 0,
    tax DECIMAL(10,2) DEFAULT 0,
    service_fee DECIMAL(10,2) DEFAULT 0,
    tip DECIMAL(10,2) DEFAULT 0,
    discount DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    
    -- Status
    status order_status DEFAULT 'pending',
    
    -- Kitchen Integration
    sent_to_kitchen_at TIMESTAMP,
    estimated_ready_time TIMESTAMP,
    ready_at TIMESTAMP,
    served_at TIMESTAMP,
    
    -- Special
    special_instructions TEXT,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID REFERENCES menu_items(id),
    
    -- Who ordered (for bill splitting)
    ordered_by_user_id UUID REFERENCES users(id),
    
    -- Item details (snapshot at order time)
    item_name VARCHAR(255) NOT NULL,
    item_price DECIMAL(10,2) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    
    -- Customization
    modifications TEXT, -- "No onions, extra cheese"
    
    -- Status (individual item status)
    status order_status DEFAULT 'pending',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_restaurant ON orders(restaurant_id);
CREATE INDEX idx_orders_status ON orders(status);

-- =====================================================
-- PAYMENTS & TRANSACTIONS
-- =====================================================

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- References
    user_id UUID REFERENCES users(id),
    order_id UUID REFERENCES orders(id),
    restaurant_id UUID REFERENCES restaurants(id),
    
    -- Amount
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'RON',
    
    -- Method
    payment_method payment_method NOT NULL,
    
    -- Status
    status payment_status DEFAULT 'pending',
    
    -- Provider Details (Stripe, mobilPay)
    provider VARCHAR(50), -- 'stripe', 'mobilpay'
    provider_transaction_id VARCHAR(255),
    provider_payment_intent_id VARCHAR(255),
    
    -- Bill Splitting
    is_split_payment BOOLEAN DEFAULT FALSE,
    split_group_id UUID, -- Groups related split payments
    split_amount DECIMAL(10,2),
    
    -- Metadata
    payment_metadata JSONB, -- Provider-specific data
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Parties
    user_id UUID REFERENCES users(id),
    restaurant_id UUID REFERENCES restaurants(id),
    
    -- Transaction Details
    type transaction_type NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'RON',
    
    -- References
    payment_id UUID REFERENCES payments(id),
    related_transaction_id UUID REFERENCES transactions(id), -- For refunds
    
    -- Description
    description TEXT,
    
    -- Platform Fee (our commission)
    platform_fee DECIMAL(10,2) DEFAULT 0,
    platform_fee_percentage DECIMAL(5,2),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Dining Credits (gift cards, promotional credits)
CREATE TABLE dining_credits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Amount
    balance DECIMAL(10,2) NOT NULL,
    initial_amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'RON',
    
    -- Type
    credit_type VARCHAR(50), -- 'gift_card', 'promotional', 'refund', 'reward'
    
    -- Restrictions
    applicable_restaurants UUID[], -- NULL = all restaurants
    min_order_amount DECIMAL(10,2),
    
    -- Validity
    expires_at TIMESTAMP,
    
    -- Gift Card
    is_gift BOOLEAN DEFAULT FALSE,
    gift_from_user_id UUID REFERENCES users(id),
    gift_message TEXT,
    
    -- Redemption
    redeemed BOOLEAN DEFAULT FALSE,
    redemption_code VARCHAR(50) UNIQUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    used_at TIMESTAMP
);

CREATE INDEX idx_dining_credits_user ON dining_credits(user_id);
CREATE INDEX idx_dining_credits_code ON dining_credits(redemption_code);

-- =====================================================
-- SUBSCRIPTIONS (Dining Pass)
-- =====================================================

CREATE TABLE dining_pass_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Subscription Details
    tier dining_pass_tier NOT NULL,
    status VARCHAR(50) DEFAULT 'active', -- active, cancelled, expired, paused
    
    -- Pricing
    price DECIMAL(10,2) NOT NULL,
    billing_cycle VARCHAR(20) DEFAULT 'monthly', -- monthly, annual
    
    -- Benefits
    discount_percentage DECIMAL(5,2), -- e.g., 10.00 for 10%
    perks JSONB, -- {free_appetizers: 1, priority_seating: true}
    
    -- Dates
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    current_period_start TIMESTAMP,
    current_period_end TIMESTAMP,
    cancelled_at TIMESTAMP,
    
    -- Payment
    stripe_subscription_id VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- INVENTORY & SUPPLIERS
-- =====================================================

CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    location_id UUID REFERENCES restaurant_locations(id),
    
    -- Item Info
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100),
    category VARCHAR(100), -- 'produce', 'meat', 'dairy', 'beverages', etc.
    
    -- Quantity
    current_quantity DECIMAL(10,3) NOT NULL,
    unit inventory_unit NOT NULL,
    min_quantity DECIMAL(10,3), -- Reorder threshold
    max_quantity DECIMAL(10,3),
    
    -- Pricing
    unit_cost DECIMAL(10,2),
    
    -- AI Predictions
    predicted_usage_daily DECIMAL(10,3),
    predicted_reorder_date DATE,
    
    -- Supplier
    preferred_supplier_id UUID, -- FK to suppliers table
    
    -- Tracking
    last_restocked_at TIMESTAMP,
    expiry_date DATE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Company Info
    company_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(20),
    
    -- Address
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(2) DEFAULT 'RO',
    
    -- Categories
    categories TEXT[], -- ['produce', 'meat', 'beverages']
    
    -- Rating (from restaurants)
    average_rating DECIMAL(3,2) DEFAULT 0,
    total_ratings INTEGER DEFAULT 0,
    
    -- Payment Terms
    payment_terms VARCHAR(100), -- "Net 30", "COD"
    min_order_amount DECIMAL(10,2),
    
    -- Status
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE supplier_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    supplier_id UUID REFERENCES suppliers(id),
    
    -- Order Details
    order_number VARCHAR(100) UNIQUE,
    status VARCHAR(50) DEFAULT 'draft', -- draft, sent, confirmed, delivered, cancelled
    
    -- Amounts
    subtotal DECIMAL(10,2) NOT NULL,
    tax DECIMAL(10,2) DEFAULT 0,
    shipping_fee DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    
    -- Items (JSONB for simplicity)
    items JSONB NOT NULL, -- [{inventory_item_id, name, quantity, unit_price}]
    
    -- Dates
    ordered_at TIMESTAMP,
    expected_delivery_date DATE,
    delivered_at TIMESTAMP,
    
    -- AI Generated
    ai_generated BOOLEAN DEFAULT FALSE,
    
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- LOYALTY & GAMIFICATION
-- =====================================================

CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Achievement Info
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon_url TEXT,
    badge_url TEXT,
    
    -- Type & Requirements
    achievement_type achievement_type NOT NULL,
    requirements JSONB NOT NULL, -- {visits: 10, spending: 500, etc.}
    
    -- Rewards
    points_reward INTEGER DEFAULT 0,
    credit_reward DECIMAL(10,2) DEFAULT 0,
    
    -- Rarity
    rarity VARCHAR(50) DEFAULT 'common', -- common, rare, epic, legendary
    
    -- Visibility
    is_secret BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    achievement_id UUID REFERENCES achievements(id),
    
    progress JSONB DEFAULT '{}', -- Current progress towards achievement
    completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id, achievement_id)
);

CREATE TABLE challenges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Challenge Info
    name VARCHAR(255) NOT NULL,
    description TEXT,
    challenge_type challenge_type NOT NULL,
    
    -- Requirements
    requirements JSONB NOT NULL, -- {restaurant_count: 3, cuisine_types: ['asian', 'italian']}
    
    -- Rewards
    points_reward INTEGER DEFAULT 0,
    credit_reward DECIMAL(10,2) DEFAULT 0,
    discount_percentage DECIMAL(5,2),
    
    -- Timeframe
    valid_from TIMESTAMP,
    valid_to TIMESTAMP,
    
    -- Restaurant-specific (NULL = platform-wide)
    restaurant_id UUID REFERENCES restaurants(id),
    
    -- Difficulty
    difficulty VARCHAR(50) DEFAULT 'easy', -- easy, medium, hard
    
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_challenges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    challenge_id UUID REFERENCES challenges(id),
    
    progress JSONB DEFAULT '{}',
    completed BOOLEAN DEFAULT FALSE,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    
    UNIQUE(user_id, challenge_id)
);

CREATE TABLE leaderboards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Leaderboard Type
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'visits', 'spending', 'referrals', 'reviews'
    
    -- Scope
    scope VARCHAR(50) DEFAULT 'global', -- global, city, restaurant
    restaurant_id UUID REFERENCES restaurants(id),
    city VARCHAR(100),
    
    -- Timeframe
    period VARCHAR(50) DEFAULT 'all_time', -- all_time, monthly, weekly
    
    -- Rankings (cached, updated periodically)
    rankings JSONB, -- [{user_id, rank, score, name, avatar}]
    
    last_updated_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SOCIAL & COMMUNITY
-- =====================================================

CREATE TABLE user_follows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    follower_id UUID REFERENCES users(id) ON DELETE CASCADE,
    following_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(follower_id, following_id),
    CHECK (follower_id != following_id)
);

CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    reservation_id UUID REFERENCES reservations(id),
    
    -- Rating
    overall_rating INTEGER CHECK (overall_rating BETWEEN 1 AND 5) NOT NULL,
    food_rating INTEGER CHECK (food_rating BETWEEN 1 AND 5),
    service_rating INTEGER CHECK (service_rating BETWEEN 1 AND 5),
    ambiance_rating INTEGER CHECK (ambiance_rating BETWEEN 1 AND 5),
    value_rating INTEGER CHECK (value_rating BETWEEN 1 AND 5),
    
    -- Content
    title VARCHAR(255),
    content TEXT,
    
    -- Media
    photos TEXT[], -- Array of URLs
    videos TEXT[],
    
    -- AI Sentiment Analysis
    ai_sentiment_score DECIMAL(3,2), -- -1 to 1
    ai_sentiment_label VARCHAR(50), -- 'positive', 'neutral', 'negative'
    ai_keywords TEXT[],
    
    -- Engagement
    helpful_count INTEGER DEFAULT 0,
    reported_count INTEGER DEFAULT 0,
    
    -- Status
    is_verified_visit BOOLEAN DEFAULT FALSE,
    is_featured BOOLEAN DEFAULT FALSE,
    is_hidden BOOLEAN DEFAULT FALSE,
    
    -- Response
    restaurant_response TEXT,
    restaurant_responded_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reviews_restaurant ON reviews(restaurant_id);
CREATE INDEX idx_reviews_user ON reviews(user_id);

CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    restaurant_id UUID REFERENCES restaurants(id),
    
    -- Content
    caption TEXT,
    media_urls TEXT[] NOT NULL, -- Photos/videos
    media_type VARCHAR(20) DEFAULT 'photo', -- photo, video
    
    -- Location tagging
    tagged_restaurant_id UUID REFERENCES restaurants(id),
    tagged_users UUID[], -- Array of user IDs
    
    -- Engagement
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    shares_count INTEGER DEFAULT 0,
    
    -- Visibility
    is_public BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE post_likes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(post_id, user_id)
);

CREATE TABLE post_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    parent_comment_id UUID REFERENCES post_comments(id), -- For replies
    
    content TEXT NOT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- EVENTS (Group Dining, Food Tours, Blind Dates)
-- =====================================================

CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Creator
    created_by_user_id UUID REFERENCES users(id),
    restaurant_id UUID REFERENCES restaurants(id),
    
    -- Event Details
    event_type event_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Date & Time
    event_date DATE NOT NULL,
    event_time TIME NOT NULL,
    duration_minutes INTEGER DEFAULT 120,
    
    -- Capacity
    max_participants INTEGER,
    current_participants INTEGER DEFAULT 0,
    
    -- Pricing
    price_per_person DECIMAL(10,2),
    
    -- Group Dining Specific
    restaurant_voting_enabled BOOLEAN DEFAULT FALSE,
    restaurant_options UUID[], -- Array of restaurant IDs for voting
    date_voting_enabled BOOLEAN DEFAULT FALSE,
    date_options JSONB, -- [{date, time, votes}]
    
    -- Pre-ordering
    pre_order_enabled BOOLEAN DEFAULT FALSE,
    pre_order_menu JSONB,
    
    -- Blind Date Specific
    is_blind_date BOOLEAN DEFAULT FALSE,
    blind_date_preferences JSONB, -- {age_range, interests, etc.}
    matched BOOLEAN DEFAULT FALSE,
    
    -- Status
    status VARCHAR(50) DEFAULT 'open', -- open, confirmed, cancelled, completed
    finalized_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE event_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Participation
    status VARCHAR(50) DEFAULT 'pending', -- pending, confirmed, declined
    rsvp_at TIMESTAMP,
    
    -- Votes (for group dining)
    restaurant_vote UUID, -- Restaurant ID they voted for
    date_vote JSONB, -- {date, time}
    
    -- Payment
    payment_status payment_status DEFAULT 'pending',
    payment_amount DECIMAL(10,2),
    
    -- Pre-order
    pre_order_items JSONB,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(event_id, user_id)
);

-- Food Tours
CREATE TABLE food_tours (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Tour Info
    title VARCHAR(255) NOT NULL,
    description TEXT,
    city VARCHAR(100) NOT NULL,
    
    -- Itinerary
    restaurants UUID[] NOT NULL, -- Ordered list of restaurant IDs
    duration_hours INTEGER DEFAULT 3,
    
    -- Pricing
    price_per_person DECIMAL(10,2) NOT NULL,
    
    -- Capacity
    max_participants INTEGER DEFAULT 12,
    
    -- Schedule (recurring or one-time)
    is_recurring BOOLEAN DEFAULT FALSE,
    schedule JSONB, -- {days: ['saturday'], time: '14:00'}
    
    -- Media
    cover_image_url TEXT,
    images TEXT[],
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE food_tour_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    food_tour_id UUID REFERENCES food_tours(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    
    -- Booking Details
    tour_date DATE NOT NULL,
    num_participants INTEGER NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    
    -- Status
    status VARCHAR(50) DEFAULT 'pending',
    payment_status payment_status DEFAULT 'pending',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- LEFTOVER RESCUE (Food Waste Reduction)
-- =====================================================

CREATE TABLE leftover_listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    location_id UUID REFERENCES restaurant_locations(id),
    
    -- Listing Details
    title VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Contents (what food items)
    items JSONB, -- [{name, estimated_quantity}]
    
    -- Pricing
    original_value DECIMAL(10,2),
    discounted_price DECIMAL(10,2) NOT NULL,
    discount_percentage INTEGER,
    
    -- Availability
    quantity_available INTEGER DEFAULT 1,
    pickup_time_start TIME NOT NULL,
    pickup_time_end TIME NOT NULL,
    available_date DATE NOT NULL,
    
    -- Images
    image_url TEXT,
    
    -- Status
    status VARCHAR(50) DEFAULT 'active', -- active, sold_out, expired
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP
);

CREATE TABLE leftover_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID REFERENCES leftover_listings(id),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Order Details
    quantity INTEGER NOT NULL DEFAULT 1,
    total_price DECIMAL(10,2) NOT NULL,
    
    -- Pickup
    pickup_time TIME,
    pickup_code VARCHAR(10) UNIQUE, -- Code to show at restaurant
    
    -- Status
    status VARCHAR(50) DEFAULT 'pending', -- pending, confirmed, picked_up, cancelled
    payment_status payment_status DEFAULT 'pending',
    
    picked_up_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- CORPORATE/B2B
-- =====================================================

CREATE TABLE corporate_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Company Info
    company_name VARCHAR(255) NOT NULL,
    company_email VARCHAR(255),
    company_phone VARCHAR(20),
    tax_id VARCHAR(50),
    
    -- Contact Person
    contact_person_id UUID REFERENCES users(id),
    
    -- Billing
    billing_address TEXT,
    billing_email VARCHAR(255),
    
    -- Subscription
    monthly_budget DECIMAL(10,2),
    current_month_spent DECIMAL(10,2) DEFAULT 0,
    
    -- Settings
    allowed_restaurants UUID[], -- NULL = all
    employee_daily_limit DECIMAL(10,2),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE corporate_employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    corporate_account_id UUID REFERENCES corporate_accounts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Budget
    monthly_allowance DECIMAL(10,2),
    current_month_spent DECIMAL(10,2) DEFAULT 0,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(corporate_account_id, user_id)
);

-- =====================================================
-- AI & ANALYTICS
-- =====================================================

CREATE TABLE sentiment_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    reservation_id UUID REFERENCES reservations(id),
    user_id UUID REFERENCES users(id),
    
    -- Sentiment Data
    sentiment_score DECIMAL(3,2) NOT NULL, -- -1 to 1
    sentiment_label VARCHAR(50) NOT NULL, -- positive, neutral, negative
    confidence DECIMAL(3,2),
    
    -- Context
    source VARCHAR(50), -- 'in_app_feedback', 'call_waiter', 'order_delay'
    feedback_text TEXT,
    
    -- Action Taken
    alert_sent BOOLEAN DEFAULT FALSE,
    staff_notified BOOLEAN DEFAULT FALSE,
    resolution_notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ai_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    
    -- Prediction Type
    prediction_type VARCHAR(100) NOT NULL, -- 'inventory_demand', 'table_turnover', 'revenue_forecast'
    
    -- Prediction Data
    prediction_data JSONB NOT NULL,
    confidence DECIMAL(3,2),
    
    -- Timeframe
    prediction_date DATE,
    prediction_period VARCHAR(50), -- 'day', 'week', 'month'
    
    -- Accuracy (post-validation)
    actual_value DECIMAL(10,2),
    predicted_value DECIMAL(10,2),
    accuracy_score DECIMAL(5,2),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Staff Schedules (AI-generated)
CREATE TABLE staff_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    location_id UUID REFERENCES restaurant_locations(id),
    staff_id UUID REFERENCES restaurant_staff(id) ON DELETE CASCADE,
    
    -- Schedule
    shift_date DATE NOT NULL,
    shift_start TIME NOT NULL,
    shift_end TIME NOT NULL,
    
    -- Role during shift
    role staff_role NOT NULL,
    
    -- Break time
    break_duration_minutes INTEGER DEFAULT 30,
    
    -- AI Generated
    ai_generated BOOLEAN DEFAULT FALSE,
    ai_confidence DECIMAL(3,2),
    
    -- Status
    status VARCHAR(50) DEFAULT 'scheduled', -- scheduled, confirmed, cancelled, completed
    
    -- Actual times (for performance tracking)
    actual_start_time TIMESTAMP,
    actual_end_time TIMESTAMP,
    
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- NOTIFICATIONS
-- =====================================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Notification Content
    type VARCHAR(100) NOT NULL, -- 'reservation_confirmed', 'order_ready', 'achievement_unlocked'
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    
    -- Data (for deep linking)
    data JSONB,
    
    -- Channels
    push_sent BOOLEAN DEFAULT FALSE,
    email_sent BOOLEAN DEFAULT FALSE,
    sms_sent BOOLEAN DEFAULT FALSE,
    
    -- Status
    read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);

-- =====================================================
-- PLATFORM ANALYTICS & METRICS
-- =====================================================

CREATE TABLE daily_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    
    -- Reservation Metrics
    total_reservations INTEGER DEFAULT 0,
    confirmed_reservations INTEGER DEFAULT 0,
    cancelled_reservations INTEGER DEFAULT 0,
    no_shows INTEGER DEFAULT 0,
    
    -- Revenue Metrics
    total_revenue DECIMAL(10,2) DEFAULT 0,
    average_order_value DECIMAL(10,2) DEFAULT 0,
    total_tips DECIMAL(10,2) DEFAULT 0,
    
    -- Customer Metrics
    new_customers INTEGER DEFAULT 0,
    returning_customers INTEGER DEFAULT 0,
    total_covers INTEGER DEFAULT 0, -- Number of diners
    
    -- Table Metrics
    table_turnover_rate DECIMAL(5,2), -- Average times table was used
    average_table_duration_minutes INTEGER,
    
    -- Sentiment
    average_sentiment_score DECIMAL(3,2),
    negative_sentiment_count INTEGER DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(date, restaurant_id)
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_role ON users(role);

-- Restaurants
CREATE INDEX idx_restaurants_slug ON restaurants(slug);
CREATE INDEX idx_restaurants_owner ON restaurants(owner_id);
CREATE INDEX idx_restaurants_cuisine ON restaurants USING GIN(cuisine_types);

-- Locations
CREATE INDEX idx_locations_restaurant ON restaurant_locations(restaurant_id);
CREATE INDEX idx_locations_city ON restaurant_locations(city);
CREATE INDEX idx_locations_geography ON restaurant_locations USING GIST(location);

-- Menu Items
CREATE INDEX idx_menu_items_search ON menu_items USING GIN(to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- Inventory
CREATE INDEX idx_inventory_restaurant ON inventory_items(restaurant_id);
CREATE INDEX idx_inventory_low_stock ON inventory_items(current_quantity) WHERE current_quantity <= min_quantity;

-- =====================================================
-- TRIGGERS & FUNCTIONS
-- =====================================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_restaurants_updated_at BEFORE UPDATE ON restaurants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reservations_updated_at BEFORE UPDATE ON reservations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- ... (apply to all relevant tables)

-- Calculate order total
CREATE OR REPLACE FUNCTION calculate_order_total()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE orders
    SET total = (
        SELECT COALESCE(SUM(item_price * quantity), 0)
        FROM order_items
        WHERE order_id = NEW.order_id
    ) + COALESCE(NEW.tax, 0) + COALESCE(NEW.service_fee, 0) + COALESCE(NEW.tip, 0) - COALESCE(NEW.discount, 0)
    WHERE id = NEW.order_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_order_total AFTER INSERT OR UPDATE ON order_items
FOR EACH ROW EXECUTE FUNCTION calculate_order_total();

-- =====================================================
-- SEED DATA (OPTIONAL - for development)
-- =====================================================

-- Create default achievements
INSERT INTO achievements (name, description, achievement_type, requirements, points_reward, rarity) VALUES
('First Reservation', 'Make your first reservation', 'visits', '{"visits": 1}', 10, 'common'),
('Regular Diner', 'Make 10 reservations', 'visits', '{"visits": 10}', 50, 'common'),
('Food Explorer', 'Visit 5 different restaurants', 'visits', '{"unique_restaurants": 5}', 100, 'rare'),
('Big Spender', 'Spend over €500', 'spending', '{"total_spent": 500}', 200, 'epic'),
('Social Butterfly', 'Refer 10 friends', 'referrals', '{"referrals": 10}', 300, 'epic'),
('Elite Foodie', 'Complete 20 challenges', 'challenges', '{"challenges_completed": 20}', 500, 'legendary');

-- Create default subscription tiers (for reference)
-- INSERT INTO subscription_tiers ...

-- Create default dining pass tiers
-- INSERT INTO dining_pass_tiers ...

