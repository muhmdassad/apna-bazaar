// ==========================================================================
// APNA BAZAAR — FIREBASE CLOUD CONFIGURATION (apna-bazaar-pk)
// ==========================================================================

(function (global) {
    'use strict';

    const FIREBASE_CONFIG = {
        apiKey: "AIzaSyDm9mJs2SSLVLn2evi1fLiTdOcsi1HGDaU",
        authDomain: "apna-bazaar-pk.firebaseapp.com",
        projectId: "apna-bazaar-pk",
        storageBucket: "apna-bazaar-pk.firebasestorage.app",
        messagingSenderId: "277663922363",
        appId: "1:277663922363:web:2922d11c34beeb1974519e"
    };

    const ADMIN_EMAIL = "muhmdassad@gmail.com";

    // Cloudinary Free CDN Configuration (can also be updated live from Admin Panel -> Settings)
    const CLOUDINARY_CONFIG = {
        cloudName: "gtpydaax",
        uploadPreset: "apna_bazaar_unsigned",
        folder: "apna-bazaar"
    };

    global.APNA_BAZAAR_FIREBASE_CONFIG = FIREBASE_CONFIG;
    global.APNA_BAZAAR_ADMIN_EMAIL = ADMIN_EMAIL;
    global.APNA_BAZAAR_CLOUDINARY_CONFIG = CLOUDINARY_CONFIG;

    if (typeof global.firebase !== 'undefined') {
        if (!global.firebase.apps.length) {
            global.firebase.initializeApp(FIREBASE_CONFIG);
        }
        global.ApnaBazaarAuth = global.firebase.auth();
        global.ApnaBazaarDB = global.firebase.firestore();
        try {
            global.ApnaBazaarDB.enablePersistence({ synchronizeTabs: true }).catch(() => {});
        } catch (e) {}
    }
})(window);
