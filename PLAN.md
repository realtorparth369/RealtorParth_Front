# Optimization Implementation Plan
**Objective:** Reach "Excellent" scores in LCP, SEO, and AEO by optimizing loading priority, resource delivery, and structural data.
**Constraints:** NO visual changes. NO CSS modifications.

## Phase 1: Planning & Assessment
- **LCP Element Identified:** The Hero Background Image in `src/pages/Home.tsx`.
  - URL: `https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=2000`
- **Architecture:** Vite + React (SPA). "Node/Express compression" requirement will be met via **Build-Time Compression** (`vite-plugin-compression`) since this is a static build.
- **Schema State:** `Home.tsx` contains a rich JSON-LD object. `index.html` contains duplicate static JSON-LD.
  - **Action:** Centralize schema in `src/utils/schema.ts` to ensure consistency and easier AEO updates.

## Phase 2: Speed & Performance Fixes
### 1. Optimize LCP (Largest Contentful Paint)
- **File:** `src/pages/Home.tsx`
  - **Action:** Add `fetchpriority="high"`, `loading="eager"`, `decoding="async"` to the Hero `<img>`.
- **File:** `index.html`
  - **Action:** Add `<link rel="preload" as="image" href="...">` to the `<head>` for the Hero image to trigger fetch before React hydrates.

### 2. Enable Compression
- **File:** `vite.config.ts`
  - **Action:** Install and configure `vite-plugin-compression` to gzip assets during `npm run build`.
  - **Dependencies:** Add `vite-plugin-compression` to devDependencies.

### 3. Lazy Loading (Below the Fold)
- **File:** `src/components/TestimonialsSection.tsx` (and others)
  - **Action:** Verify and enforce `loading="lazy"` on testimonial avatars and secondary images.

## Phase 3: Schema & AEO (The AI Upgrade)
### 1. Centralize Schema Logic
- **File:** `src/utils/schema.ts` (New File)
  - **Action:** Define reusable Schema Generators (`generateLocalBusiness`, `generateFAQ`, `generatePerson`). This allows dynamic generation and keeps components clean.

### 2. Inject Knowledge Graph
- **File:** `src/pages/Home.tsx`
  - **Action:** Replace hardcoded `businessSchema` with a call to `src/utils/schema.ts`.
- **File:** `index.html`
  - **Action:** Clean up duplicate/static JSON-LD to avoid conflicts, or streamline it to just the Organization card.

### 3. Blog & Content Schema
- **File:** `src/pages/Blog.tsx`
  - **Action:** Ensure `Article` schema is generated dynamically using `src/utils/schema.ts`.

## Phase 4: Verification
- **Audit:** Use internal browser to verify `fetchpriority` is present.
- **Validation:** Ensure `application/ld+json` parses correctly.
