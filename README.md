# Apna Bazaar — Local Digital Marketplace (Pakistan)

**Apna Bazaar** is a clean, mobile-first local digital marketplace connecting **Customers**, **Local Shopkeepers**, **Used Item Sellers**, **Rental Providers**, and **Verified Delivery / Loading-Unloading Riders** across Pakistan.

- **Live Web App:** https://apna-bazaar-pk.web.app
- **Private Admin Panel:** https://apna-bazaar-pk.web.app/admin/ *(Google Sign-In locked to authorized Admin)*

## Key Features
- **Local Shops (31 Categories & 220+ Item Sub-Categories):** Full storefront with front photo, owner details, live inventory management, quick price controls, cart checkout, and one-tap WhatsApp order & ready notifications.
- **Used Items & Rent Items:** Dedicated seller/provider registration, listing management (with smart HD ≤ 185 KB WebP compression & Cloudinary CDN), and direct customer contact.
- **Verified Delivery & Loading/Unloading Riders:** Nearby available & Admin-verified riders with Bike/Loader/Pickup/Car options. Rider verification requires CNIC Front/Back + Live Selfie stored securely in an Admin-only Firestore vault (`rider_docs`).
- **Real-Time Cloud Backend:** Firebase Hosting + Cloud Firestore two-way sync + Cloudinary Free CDN (`f_auto,q_auto`).
- **Modern UX:** Soft White & Soft Light-Dark themes (Sage-Teal accent), mobile hardware Back navigation, Exit confirmation modal, and Android APK wrapper (`android-app/`).

## Tech Stack
- **Frontend:** Vanilla HTML5, CSS3 (Token-based Light/Dark themes), JavaScript (ES6+)
- **Backend & Hosting:** Firebase Hosting, Cloud Firestore, Firebase Auth
- **Image CDN:** Cloudinary Free Tier (client-side HD WebP/JPEG compression ≤ 185 KB before upload)
- **Android Wrapper:** Native Android WebView project (`android-app/`) supporting Camera/Gallery uploads, GPS location, WhatsApp/Call deep links, and hardware Back navigation.
