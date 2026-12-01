# DESIGN.md — Sri Lanka Travel Agency & Vehicle Rental Platform

## 1. Project Overview & Goal
A modern, experience-driven travel platform for a Sri Lankan travel agency serving both **local Sri Lankan travelers** (primary) and **foreign tourists** (secondary).
The platform runs two distinct business lines that must be clearly separated in the UI:
1. **Custom & Curated Trip Packages** (Cars, KDH Vans, Buses + customizable hotels & utilities)
2. **Self-Drive Vehicle Rentals** (Scooters & Tuk-Tuks with live date availability)

**Design Mode:** Clean, structured mid-fidelity wireframe / modern minimalist UI. Focus on clear visual hierarchy, generous whitespace, and scannable layouts suitable for client sign-off.

---

## 2. Design System & Tokens

### Color Palette (Clean Wireframe / Minimalist Travel Aesthetic)
- **Background Primary:** `#FFFFFF` (Pure White)
- **Background Surface / Cards:** `#F8FAFC` (Slate 50)
- **Border / Divider:** `#E2E8F0` (Slate 200)
- **Text Primary:** `#0F172A` (Slate 900)
- **Text Secondary / Muted:** `#64748B` (Slate 500)
- **Primary Accent (CTA):** `#0F766E` (Deep Tropical Teal — trustworthy, modern)
- **Secondary Accent (WhatsApp / Success):** `#16A34A` (Green 600)
- **Status — Available:** `#DCFCE7` bg / `#166534` text
- **Status — Booked / Unavailable:** `#FEE2E2` bg / `#991B1B` text

### Typography
- **Font Family:** `Plus Jakarta Sans` (Headings) and `Inter` (Body & UI controls)
- **H1 (Hero):** 48px / Bold / Tight tracking
- **H2 (Section Titles):** 32px / SemiBold
- **H3 (Card Titles):** 20px / SemiBold
- **Body:** 16px / Regular / 1.5 line-height
- **Micro / Labels / Prices:** 13px–14px / Medium (tabular-nums for all prices)

### Layout & Spacing
- **Max Container Width:** 1280px centered
- **Grid System:** 12-column desktop grid, 4-column mobile grid
- **Border Radius:** `12px` for cards/containers, `8px` for buttons/inputs, `9999px` for pills/badges
- **Shadows:** Subtle elevation only on sticky quote cards and floating CTAs (`0 4px 20px rgba(0,0,0,0.06)`)

---

## 3. Global Persistent Components

### Top Navigation Bar (Sticky, 72px height)
- **Left:** Brand Logo placeholder
- **Center:** 4 clean links: `Packages` | `Build a Trip` | `Rent a Ride` | `Our Fleet`
- **Right:**
  - Language Toggle Pill: `EN | සිං`
  - Currency Switcher Dropdown: `LKR` (default) / `USD` / `EUR`
  - Primary CTA Button: `Plan My Trip`

### Floating Action Button (Bottom Right)
- Compact circular **WhatsApp** quick-chat button (`#16A34A`) visible on all screens.

---

## 4. Screen Blueprints

### Screen 1: Home Page (`/`)
**Objective:** Immediately communicate the "experience" and clearly split Packages vs. Self-Drive Rentals.

1. **Hero Section (2-Column Split — 50% / 50%)**
   - *Left Column:* Bold headline ("Explore Sri Lanka, Your Way"), short subtitle highlighting customizable trips & transparent pricing, and a **Dual CTA group**:
     - Primary Button: `Build Custom Trip`
     - Secondary Outlined Button: `Rent a Scooter / Tuk-Tuk`
   - *Right Column:* Large rounded container representing an **Interactive 3D Map of Sri Lanka** with clickable destination pins (`Ella`, `Sigiriya`, `Mirissa`, `Kandy`) and a floating mini preview card showing a sample route.
2. **Vibe Selector Strip (4-Column Horizontal Cards)**
   - Title: "Start with a Vibe"
   - 4 clickable cards with icon/image placeholder + short label: `Beach Chill`, `Hill Country`, `Wildlife & Safari`, `Family & Group`.
3. **Featured Curated Packages (3-Column Grid)**
   - Each card includes: 16:9 image placeholder, Duration badge (`3 Days / 2 Nights`), Package Title, key icons (Vehicle, Stay, Guide), Starting Price in selected currency, and a `Customize This` button.
4. **Rent a Ride Banner (Full-Width Split Card)**
   - Dedicated horizontal banner promoting **Self-Drive Scooters & Tuk-Tuks** with a `Check Live Availability` button.
5. **Trust & How It Works Bar (3-Column Icon Row)**
   - `1. Customize & See Instant Price` → `2. Send via WhatsApp` → `3. We Confirm & You Ride`.

---

### Screen 2: Custom Package Builder (`/build-your-trip`)
**Objective:** Core interactive product. Must feel effortless, modular, and update the estimated price live.

- **Layout:** 2-Column Asymmetric Split on Desktop (`65% Left Form` / `35% Right Sticky Quote Card`). On Mobile: single column with a **Sticky Bottom Price Bar**.

#### Left Column — 5-Step Modular Configurator
1. **Step 1: Route & Stops**
   - Segmented toggle: `Fixed Popular Route` vs. `Custom Stops`
   - Interactive destination tag selector + mini map preview showing total estimated km.
2. **Step 2: Dates & Travelers**
   - Start Date & End Date picker + Adult / Child stepper counters (`- 2 +`).
3. **Step 3: Choose Vehicle (With Driver)**
   - 3 selectable radio cards: `Sedan Car (1–3 pax)`, `KDH Van (4–9 pax)`, `Rosa Bus (10–25 pax)`.
   - Each card shows passenger capacity, luggage count, and per-day/km rate indicator.
4. **Step 4: Accommodation (BYO Hotel Support)**
   - 3 selectable radio cards:
     - `Agency Curated Stay` (with sub-pills: `Budget` | `Mid-Range` | `Luxury`)
     - `Select Partner Hotel` (dropdown)
     - `I'll arrange my own stay` (Badge: `Deducts stay cost`)
5. **Step 5: Utilities & Add-ons**
   - Clean toggle switches in a 2-column grid: `Tour Guide`, `Meals Included`, `Safari / Activity Tickets`, `Airport Pickup`, `Photographer`.

#### Right Column — Sticky Live Quote Summary Card
- Header: `Your Custom Trip Estimate` + Currency toggle (`LKR | USD | EUR`)
- Itemized breakdown list (Route/Vehicle, Stay, Add-ons) with individual subtotals.
- Divider + Large **Estimated Total** (e.g., `LKR 145,000`).
- Small muted disclaimer: *"Estimated price — final quote confirmed upon hotel & vehicle availability."*
- Primary Full-Width Button (`#16A34A`): `Send Quote to WhatsApp`
- Secondary Full-Width Outlined Button: `Request Quote via Email`

---

### Screen 3: Rent a Ride — Scooters & Tuk-Tuks (`/rentals`)
**Objective:** Fast, frictionless self-drive booking with live date availability.

1. **Top Availability Filter Bar (Card Strip)**
   - Inputs: `Pickup Date`, `Return Date`, `Pickup Location`, Vehicle Type toggle (`All` | `Scooters` | `Tuk-Tuks`), and `Check Availability` button.
2. **Vehicle Grid (3-Column)**
   - Each card displays: Clean photo placeholder, Vehicle Name (e.g., `Honda Dio 110cc`, `Bajaj RE Tuk-Tuk`), Status Badge (`Available` green or `Booked for these dates` red), key specs (`Self-Drive`, `2 Helmets Included`, `Insurance`), Daily Rate, and `Reserve Now` button.
3. **Quick Reserve Slide-Over Drawer (Modal/Drawer State)**
   - Shows selected vehicle, calculated total (`Days × Daily Rate`), pickup details, and a 1-click `Reserve via WhatsApp` button.

---

### Screen 4: Interactive 3D Fleet Showcase (`/fleet`)
**Objective:** Deliver a memorable, interactive experience showcasing the agency's vehicles.

1. **Vehicle Category Tabs (Centered Pill Bar)**
   - `Scooter` | `Tuk-Tuk` | `Car` | `KDH Van` | `Bus`
2. **Interactive 3D Stage (Full-Width Rounded Canvas)**
   - Large center stage with a 3D vehicle model placeholder, subtle `360° Drag to Rotate` indicator, and 3 clickable hotspot pins (`Seating Capacity`, `Luggage Space`, `AC & Comfort`).
3. **Specs & Action Bar (Below Canvas)**
   - Clean 4-column spec strip (Seats, Bags, Fuel/Driver mode, Best For) + Primary CTA button: `Use This Vehicle in a Custom Trip`.

---

## 5. UX & Mobile Constraints
- **Mobile-First for Locals:** All grids collapse cleanly to 1 column on mobile (`< 768px`).
- **3D Fallbacks:** Every 3D canvas container must include a clean 2D fallback layout so mobile users on 4G never see a broken or blank box.
- **Zero Payment Friction:** Do not include credit card forms or checkout steps; every conversion path ends in **WhatsApp** or **Email Quote Request**.