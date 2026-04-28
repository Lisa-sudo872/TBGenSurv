# TBGenSurv Mobile — Setup & Run Guide

## STEP 1 — Install Expo CLI on your Linux machine
```bash
npm install -g expo-cli eas-cli
```

## STEP 2 — Install project dependencies
```bash
cd tbgensurv_mobile
npm install
```

## STEP 3 — Download fonts (Inter + JetBrains Mono)
```bash
mkdir -p assets/fonts

# Inter font family (free, Google Fonts)
# Download from: https://fonts.google.com/specimen/Inter
# Place these files in assets/fonts/:
#   Inter-Regular.ttf
#   Inter-Medium.ttf
#   Inter-SemiBold.ttf
#   Inter-Bold.ttf
#   Inter-ExtraBold.ttf

# JetBrains Mono (free, open source)
# Download from: https://www.jetbrains.com/lp/mono/
# Place these files in assets/fonts/:
#   JetBrainsMono-Regular.ttf
#   JetBrainsMono-Bold.ttf

# OR use this quick download script:
curl -L "https://github.com/google/fonts/raw/main/ofl/inter/Inter%5Bslnt%2Cwght%5D.ttf" -o assets/fonts/Inter-Regular.ttf
```

## STEP 4 — Start the development server
```bash
npx expo start
```

This opens the Expo Dev Tools in your browser. You can then:
- Press **a** to open on Android emulator
- Press **w** to open in web browser (instant, no emulator needed!)
- Scan QR code with **Expo Go** app on your phone

## STEP 5 — Run on web browser immediately (easiest)
```bash
npx expo start --web
```
Opens at http://localhost:19006 — full app in browser, no phone needed.

## STEP 6 — Connect to your Flask backend
Edit src/services/api.ts line 8:
```typescript
const BASE_URL = 'http://YOUR_LINUX_IP:5000/api';
// Find your IP: hostname -I
```

## STEP 7 — Test with seed data
Login credentials (from seed_data.py):
- Admin:  nmrl_admin / AdminPass123!
- Nurse:  nurse_har001 / NursePass123!

---

## PROJECT STRUCTURE
```
tbgensurv_mobile/
├── App.tsx                          ← Entry point
├── app.json                         ← Expo config
├── src/
│   ├── theme/index.ts               ← Colors, typography, spacing
│   ├── components/index.tsx         ← Reusable UI components
│   ├── services/api.ts              ← Flask API calls + JWT
│   ├── store/index.ts               ← Zustand global state
│   ├── navigation/index.tsx         ← React Navigation setup
│   └── screens/
│       ├── LoginScreen.tsx          ← Premium auth UI
│       ├── DashboardScreen.tsx      ← Stats + recent samples
│       └── RegisterSampleScreen.tsx ← Multi-step sample form
```

---

## SCREENS BUILT SO FAR (Module 1)
- ✅ Login — dark premium, role detection, animated
- ✅ Dashboard — stats, compliance ring, overdue alerts, quick actions
- ✅ Register Sample — 3-step form, GPS, QR code generation
- ⏳ QR Scanner — next
- ⏳ Sample Detail + Timeline — next
- ⏳ Sample List with filters — next
- ⏳ Alerts screen — next
- ⏳ Map view — next

---

## WHY REACT NATIVE OVER ANDROID STUDIO
- One codebase → Android + iOS + Web browser
- Run instantly in browser — no emulator needed during development
- Same language (TypeScript) for web dashboard (Module 6)
- All major surveillance systems use web-first approach
- Expo managed workflow = no native build tools needed initially
