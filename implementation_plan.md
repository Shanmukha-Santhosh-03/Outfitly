# Outfitly: Portfolio-Grade Landing Page & Routing Execution

You have provided an excellent, highly-detailed product spec for taking Outfitly from an "app structure" to a "premium product hybrid." I fully understand the difference between the **Dashboard UI** (what we've built) and the **Premium App Landing Page** (what we need next). 

## User Review Required
> [!IMPORTANT]
> **Attribute Extraction "Not Working" Explanation:** 
> I investigated why attribute extraction was failing again. Your `server/.env` file **does not have a `GEMINI_API_KEY`**. When the backend tries to call Google's AI, it immediately fails because of the missing key, so I had to program it to spit out "fake" fallback values (e.g., automatically guessing "Tshirt"). **To truly fix it**, you must get a free Gemini API Key from Google AI Studio and paste it into your `server/.env`. I will add a placeholder for it now.
>
> **Framer Motion Installation:**
> Because your terminal's `npm` path has been throwing errors, I am going to manually add `"framer-motion": "^11.0.0"` to your `client/package.json`. **You must run `npm install` inside the `client` folder after I finish this plan** before starting the frontend, otherwise React will crash! 

## Proposed Changes

---

### Phase 1: The Landing Page Architecture

#### [NEW] [client/src/pages/Landing/Landing.jsx](file:///d:/Projects/Outfitly/Outfitly-Tharun-functions/client/src/pages/Landing/Landing.jsx)
I will build the ultimate hybrid landing page utilizing `framer-motion`. It will feature:
1. **Hero Section:** Smooth staggered fade-ins with large "Dominic-style" typography.
2. **Floating Apparel Cards:** Infinite up-down floating Y-axis animations mimicking an anti-gravity closet.
3. **Features Carousel:** A sleek fade-and-slide section highlighting "Quantum Styling", "Smart Purchases", and "Wardrobe Analytics".
4. **Interactive Hover Lift:** Cards will feature a scale-up glassmorphism lift effect.

#### [MODIFY] [client/package.json](file:///d:/Projects/Outfitly/Outfitly-Tharun-functions/client/package.json)
- Inject `"framer-motion": "^11.0.0"` into dependencies so the landing page can orchestrate complex spring and layout animations.

#### [MODIFY] [client/src/App.jsx](file:///d:/Projects/Outfitly/Outfitly-Tharun-functions/client/src/App.jsx)
- Complete Routing Overhaul:
  - `/` -> Now points to the breathtaking `Landing.jsx` page.
  - `/login` & `/register` -> Independent auth routes accessible from the Landing Page's "Get Started" button.
  - `/dashboard` -> remains protected layer 2.

---

### Phase 2: Refined App UI & The Gemini Key

#### [MODIFY] [client/src/index.css](file:///d:/Projects/Outfitly/Outfitly-Tharun-functions/client/src/index.css)
- Deepen the visual hierarchy: Ensure the dark background is truly `#0A0A0B` (even darker than `#0F0F10`), with a much richer, vibrant Gold/Orange accent replacing the faded gold to make the glassmorphism pop intensely.

#### [MODIFY] [server/.env](file:///d:/Projects/Outfitly/Outfitly-Tharun-functions/server/.env)
- I will insert `GEMINI_API_KEY=YOUR_API_KEY_HERE` into the `.env` file to serve as a blatant reminder to inject your key to restore true ML Vision.

## Verification Plan
1. Add `framer-motion` to dependencies.
2. Build `Landing.jsx` with Framer motion `motion.div` primitives.
3. Rewire React Router.
4. Pass back to you. You will run `npm install` and `npm run dev` to see the masterpiece.
