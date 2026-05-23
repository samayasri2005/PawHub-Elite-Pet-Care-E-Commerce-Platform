# 🐾 PawHub Elite: Omnichannel E-Commerce & Pet Care CRM Ecosystem

Welcome to **PawHub Elite**  — a cloud-native, serverless, real-time omnichannel e-commerce ecosystem and customer relationship management (CRM) platform designed specifically for premium pet retail, live animal adoptions, and subscription-based pet care services.

PawHub Elite is built using a modern **Serverless BaaS (Backend-as-a-Service)** architecture, pairing a high-fidelity **React 18 + Vite + TypeScript** Single Page Application (SPA) directly with **Google Cloud Firebase (Firestore, Authentication, Hosting, and Storage)**. It features real-time data syncs, automated multi-tier discount calculation, simulated transactional payment workflows, dynamic shipping zone rule matrices, custom database-level analytics, and an integrated CRM workspace for pet adoption enquiry tracking.

---

## 🌟 Key Functional Pillars

### 1. Consumer Storefront Experience
* **Responsive Catalog**: Intuitive layout with category filters (Dog, Cat, Fish, Bird, Small Pets) and type categorization (Food, Toys, Accessories, Medicines, Wellness).
* **Smart Shopping Cart**: React-state synchronized cart with persistent Firestore backup for authenticated users and local fallback for guests.
* **Subscription Membership Program**: An integrated subscription checkout allowing users to buy monthly, quarterly, or yearly VIP plans which unlock automated, sitewide checkout discounts.
* **Real-time Order Tracking**: Live shipping status tracking timeline hooking directly into database updates.
* **Detailed Pet Adoption Portal**: High-fidelity showcases of live animals featuring detailed breed traits, vaccination details, and health verification logs.

### 2. Management Console (Admin Command Center)
PawHub Elite includes a fully featured administrative workspace (comprising 16 distinct pages) to manage store operations:
* **Business Analytics & Reporting**: Real-time sales metrics, product demand distributions, and conversion funnel statistics.
* **Catalog CRUD System**: Complete control over inventory, images, prices, variants, and storefront visibility configurations (e.g., featuring items on the homepage or flagging them as new arrivals).
* **Adoption CRM Workspace**: Track and manage live animal purchase and adoption enquiries, complete with direct click-to-call and WhatsApp communication integrations.
* **Logistics & Delivery Engine**: Configure regional shipping availability, minimum order amounts, and delivery charges on a per-city basis.
* **System Rules Control**: Manage membership plan price points, benefit lists, active coupons, and payment gateway states.

---

## 📐 System Architecture & Data Flow

PawHub Elite utilizes a reactive frontend coupled with Cloud Firestore. It replaces heavy polling operations with real-time WebSocket streams, creating an instant feedback loop for order fulfillment and stock levels.

```
+----------------------------------------------------------------------------+
|                          PawHub Elite Client SPA                           |
|       (React 18 + Vite + TypeScript + Tailwind CSS + Framer Motion)        |
+----------------------+------------------------------+----------------------+
                       |                              |
                       | WebSockets                   | WebSockets
                       v                              v
+----------------------+------+               +-------+----------------------+
|     Firebase Auth &          |               |     Cloud Firestore (BaaS)   |
|   Google Authentication      |               |  - users        - orders     |
+------------------------------+               |  - products     - livePets   |
                                               |  - analytics    - payments   |
                                               +------------------------------+
```

### Core Architecture Highlights

1. **Reactive Cart & Rule Engine**: The cart context automatically evaluates coupons, local shipping taxes, and active membership discount levels (5%, 10%, 15% offsets) to prevent checkout calculation conflicts.
2. **SHA-256 Administrative Guard**: Implements a client-side SHA-256 cryptographic credential validation mechanism (`crypto.subtle.digest`) that checks inputs against Firestore's secure configuration and stores a rotating local storage authorization token.
3. **Database-Level Traffic Aggregator**: A custom, lightweight analytics observer (`useTracking.ts`) that records daily visitor counts, page views, and device splits directly into daily Firestore tables, removing the need for heavy third-party tracking scripts.
4. **Mock PCI Gateway Simulators**: A transactional card payment simulation containing asynchronous network delays and transactional state rollback logging.

---

## 🛠️ Technology Stack

* **Frontend Engine**: React 18.3.1 (SWC compiler), TypeScript 5.8.3, Vite 5.4.19
* **Data Layer**: TanStack React Query 5.83.0, React Context API, Cloud Firestore Client SDK 12.10.0
* **Styling & UI**: Tailwind CSS 3.4.17, Radix UI Primitives, Lucide Icons, Framer Motion 12.35.1
* **Analytics Rendering**: Recharts 2.15.4
* **Validation & Forms**: React Hook Form 7.61.1, Zod 3.25.76
* **Database & BaaS**: Google Cloud Firebase (Auth, Firestore, Storage, Hosting)
* **Testing Suite**: Vitest 3.2.4, JSDom 20.0.3, Testing Library 16.0.0

---

## 📂 Codebase Directory Structure

```
/
├── .agent/              # Developer agent settings, guidelines, and workflows
├── public/              # Static public assets (images, icons)
└── src/
    ├── assets/          # Global image assets and logos
    ├── components/      # Reusable UI component modules
    │   ├── admin/       # Layout wrapper and navigation for the admin panel
    │   ├── layout/      # Customer-facing layout (Navbar, Footer, Search)
    │   ├── shared/      # Common components (badges, status bars)
    │   └── ui/          # Core shadcn/ui components (cards, inputs, dialogues)
    ├── context/         # React global contexts (Auth, Cart)
    ├── data/            # Data models, mock datasets, and types
    ├── hooks/           # Custom utility hooks (useTracking, etc.)
    ├── lib/             # Third-party configurations (Firebase initialization)
    ├── pages/           # Storefront view entry points (Index, Products, Cart...)
    │   └── admin/       # Management console views (Analytics, Catalog, Orders...)
    └── scripts/         # Database seeding and migration tools
```

---

## ⚙️ Installation & Local Setup

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **Package Manager**: npm, yarn, pnpm, or bun

### Local Execution Guide

1. **Clone the Repository**:
   ```bash
   git clone <repository-url>
   cd pet-hub-premium
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   # or
   bun install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_firebase_app_id
   ```

4. **Initialize & Seed the Database**:
   PawHub Elite includes a database seeding script to populate Firestore with sample products, live pets, shipping cities, membership plans, and administrative login credentials.
   
   To seed:
   * Run the development server (`npm run dev`).
   * Navigate to the **Management Console** at [http://localhost:5173/admin/login](http://localhost:5173/admin/login).
   * Click the **Initialize System** button to automatically run the database migration.
   
   *Default Admin Username:* `petshopadmin`  
   *Default Admin Password:* `thepetadmin#123`

5. **Start Development Server**:
   ```bash
   npm run dev
   # or
   bun dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

6. **Execute Unit and Integration Tests**:
   ```bash
   npm run test
   ```

---

## 📦 Deployment Instructions

The project compiles into static web pages that can be hosted on edge CDNs (Firebase Hosting, Vercel, Netlify, or Cloudflare Pages).

### Deploy to Firebase Hosting
Ensure you have the Firebase CLI installed and are authenticated to your Firebase project:
```bash
# 1. Compile project assets
npm run build

# 2. Deploy to Firebase Hosting
npx firebase-tools deploy
```

---

## 🤝 Contribution Guidelines

This repository contains proprietary source code. All modifications must be verified through the Vitest testing suite prior to submission. When modifying pages inside the `src/pages/admin` directory, check dependencies in `src/data/adminData.ts` to prevent data model discrepancies.
