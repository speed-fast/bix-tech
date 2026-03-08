# BIX TECH — Secure Digital Vault

> Military-grade DRM · Dynamic Watermarks · One-Tap MoMo · 250 XAF Micro-payments

---

## Repository Structure

```
bixtech/
├── frontend/                        ← Static site (deployed to GitHub Pages)
│   ├── index.html                   ← Main storefront
│   ├── admin.html                   ← Admin panel
│   ├── dashboard.html               ← User vault dashboard
│   ├── manifest.json                ← PWA manifest
│   └── assets/
│       ├── css/styles.css           ← Obsidian × Cyber Gold design system
│       └── js/
│           ├── app.js               ← Shared: anti-piracy, payments, auth, modals
│           └── admin.js             ← Admin: file CRUD, users, fraud, charts
├── .github/workflows/deploy.yml     ← CI/CD → GitHub Pages
├── .gitignore
└── README.md
```

---

## Deploy to GitHub Pages (5 Minutes)

```bash
# 1. Create repo and push
git init
git add .
git commit -m "BIX TECH v1.0"
git remote add origin https://github.com/YOUR_USERNAME/bixtech.git
git push -u origin main

# 2. Enable Pages
# → GitHub repo → Settings → Pages → Source: GitHub Actions
# → Workflow runs automatically on push

# 3. Live URL
# https://YOUR_USERNAME.github.io/bixtech/
```

---

## Credentials

| Role  | Email | Password |
|-------|-------|----------|
| Admin | `admin@bixtech.cm` | `bixadmin2025` |
| User  | Any email | Any password (≥4 chars) |

---

## Feature Matrix

| Feature | Layer | Status |
|---------|-------|--------|
| Hardware DRM (Widevine/FairPlay) | Video | Placeholder — needs license server |
| Canvas PDF rendering | PDF/Image | ✅ Active |
| Forensic watermark | All files | ✅ Buyer ID + timestamp |
| Blur on focus-loss | All content | ✅ `visibilitychange` |
| PrintScreen detection | All content | ✅ Keyup listener |
| Auto-freeze (3 attempts) | Account | ✅ Active |
| Right-click disabled | Protected areas | ✅ Active |
| MoMo payment flow | Checkout | Simulated — replace with MTN API |
| Min. price | Catalog | 250 XAF |
| MoMo merchant | Settlement | 682613312 |
| PWA install | Android | ✅ manifest.json |
| Admin panel | Dashboard | ✅ 7 panels |
| User dashboard | Dashboard | ✅ 6 panels |

---

## Production Checklist

- [ ] Replace video DRM placeholder with Widevine EME license server (AWS MediaConvert or Pallycon)
- [ ] Replace `setTimeout` MoMo simulation with real MTN/Orange MoMo API webhook
- [ ] Move `sessionStorage` auth to JWT/backend session
- [ ] Host content files on signed CDN URLs (Cloudflare R2 / AWS S3)
- [ ] Add HTTPS (GitHub Pages provides this automatically)
- [ ] Set real merchant number in `app.js` → `processPay()`

---

## MoMo Integration Note

All transactions settle at merchant **682613312**.  
Replace the `setTimeout` block in `app.js → processPay()` with a POST to your backend  
which calls the MTN MoMo Collection API and returns a webhook confirmation.

---

*© 2026 BIX TECH. Secure Digital Marketplace.*
