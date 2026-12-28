# PRIMEAPPCONNECT — IT Services E-Commerce Marketplace

A full-stack **React + Vite + Tailwind CSS + Firebase + Razorpay** IT Services Marketplace built from the **Google Stitch** `PrimeAppConnect Ecommerce Expansion` design screens and re-themed to the official **PRIMEAPPCONNECT logo palette**.

## Brand Palette (Sampled from Logo)
- **Primary (Deep Forest Green):** `#20402C` (dark `#162C1E`)
- **Accent / CTAs (Vibrant Flame Orange):** `#FA5E1D` (hover `#D94A10`, soft `#FFF0E8`)
- **Canvas & Surfaces (Warm Cream Ivory):** `#FEF6E4` / `#FCF8EE` with crisp `#FFFFFF` cards
- **Hairlines & Muted Accents (Warm Sage Beige):** `#D0CCB7`
- **Typography:** `Manrope` (Headings), `Geist` (UI/Body), `Geist Mono` (Prices/IDs, `tabular-nums`)

## Features Implemented
- **All 5 Categories · 36 Fixed-Price Services:**
  1. Website Development (6): E-commerce ₹4,999 · Gym ₹5,000 · Car Rental ₹7,999 · Restaurant ₹9,999 · Real Estate ₹12,999 · 3D Premium ₹24,999
  2. Mobile Application Development (6): Shopping App ₹30,000 · Food Delivery ₹39,999 · Taxi Booking ₹49,999 · Education ₹69,999 · Healthcare ₹89,999 · Dating App ₹1,00,000 (**featured flagship**) — with Android / iOS / Android + iOS selector
  3. Digital Marketing (6, monthly): Management fee & included ad budget displayed **separately**, campaign limits shown, extra spend requires customer approval
  4. Video Editing & Logo Design (12): Section A (6 Video Editing services ₹199–₹599) + Section B (6 Logo Design tiers ₹9–₹39) with clear format/revision/limited-deliverable notes
  5. Business Registrations (6): Professional/CA fee vs Statutory Government fee displayed **separately** with optional govt fee selector where applicable and no guaranteed-approval claims
- **Full E-Commerce Flow:** Slide-over Cart Drawer + Cart Page with per-service requirement inputs, quantities, coupons (`PRIME10`, `WELCOME500`), live totals hydrated from Firestore catalog
- **Secure Razorpay Checkout (Zero Fake Payments):** Firebase Cloud Functions (`createRazorpayOrder`, `verifyRazorpayPayment`, `razorpayWebhook`) verify HMAC-SHA256 signatures server-side before marking any order `paid`
- **Customer Portal:** Firebase Auth (Email/Password + Google + Password Reset), My Account profile editor, My Orders 6-step milestone tracker, additional requirement updates, printable invoices
- **Full Admin Dashboard (`/admin`):** Revenue overview, Orders status control & invoices, Add/Edit/Delete products & Firebase Storage image uploads, live price/ad-budget/statutory-fee editing, Coupons CRUD, Customers list, Enquiries inbox, Banners/Udyam trust/Testimonials/Razorpay public key settings, and one-click catalog seeder
- **All 18+ Routes:** Home, All Services, 5 Category Pages, About Us, Contact Us, Shopping Cart, Checkout, Login & Registration, My Account, My Orders, Order Success, Privacy Policy, Terms & Conditions, Refund & Cancellation Policy, Admin Dashboard

## Quick Start (Local Development)

1. Install frontend dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Firebase project keys and Razorpay **public** Key ID (`VITE_RAZORPAY_KEY_ID`):
   ```bash
   copy .env.example .env.local
   ```
   *(The storefront UI and full 36-product catalog render immediately even before `.env.local` is filled in; Auth, Firestore writes, Storage uploads, and live Razorpay verification activate once Firebase keys are provided.)*
3. Start dev server:
   ```bash
   npm run dev
   ```
4. Production build:
   ```bash
   npm run build
   ```

## Firebase Backend & Razorpay Setup

1. Create a new Firebase project (e.g., `primeappconnect-prod`), enable **Authentication** (Email/Password + Google), **Firestore**, **Storage**, and **Functions** (Blaze plan required for outbound Razorpay & SMTP calls).
2. Deploy rules, indexes, and hosting config:
   ```bash
   firebase use --add
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
3. Install Cloud Functions dependencies & set secrets (never put `RAZORPAY_KEY_SECRET` in frontend `.env`!):
   ```bash
   cd functions
   npm install
   firebase functions:secrets:set RAZORPAY_KEY_ID
   firebase functions:secrets:set RAZORPAY_KEY_SECRET
   firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
   firebase functions:secrets:set SMTP_URL
   firebase functions:secrets:set MAIL_FROM
   cd ..
   firebase deploy --only functions
   ```
4. Configure Razorpay webhook pointing to the deployed `razorpayWebhook` HTTPS URL for the `payment.captured` event.
5. Make your user an Admin:
   - In Firestore, create/edit `users/<your-uid>` with `role: "admin"`, OR set custom claim `{ admin: true }` via Firebase Admin SDK.
   - Sign in at `/auth` and visit `/admin`.
   - Click **Seed 36 Services** in the Admin header to populate Firestore with all 5 categories, 36 products, default coupons (`PRIME10`, `WELCOME500`), and site settings!
   - *(Alternatively, run `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node scripts/seedFirestore.mjs` against emulators after installing `firebase-admin` in root or using `functions/node_modules`.)*
6. Verify Udyam MSME Registration:
   - In Admin → **Banners, Trust & Razorpay**, enter your actual Udyam number, upload your official certificate PDF/image, and check **Display verified Udyam number & certificate publicly**.
