// ==========================================================================
// APNA BAZAAR — PRIVATE ADMIN APPROVAL PANEL (FIREBASE AUTH + FIRESTORE)
// Locked strictly to authorized Admin email (muhmdassad@gmail.com)
// ==========================================================================

let activeAdmTab = 'riders';
let activeAdmFilter = 'pending';
let liveRiders = [];
let liveRiderDocsMap = {};
let liveShops = [];
let liveOrders = [];
let unsubscribes = [];

document.addEventListener('DOMContentLoaded', () => {
    const AB = window.ApnaBazaar;
    const auth = window.ApnaBazaarAuth;
    const ADMIN_EMAIL = (window.APNA_BAZAAR_ADMIN_EMAIL || 'muhmdassad@gmail.com').toLowerCase();

    AB.initNavigation({ isHome: false });
    bindStaticAdminControls();

    if (!auth) {
        showAuthError('Firebase SDK load nahi ho saka. Internet connection check karein.');
        return;
    }

    // Handle Google redirect sign-in result on mobile browsers
    auth.getRedirectResult().catch(err => {
        if (err && err.message) showAuthError(err.message);
    });

    auth.onAuthStateChanged((user) => {
        clearSubscriptions();
        if (!user) {
            showGate();
            return;
        }
        const email = (user.email || '').toLowerCase();
        if (email !== ADMIN_EMAIL || !user.emailVerified) {
            auth.signOut();
            showGate();
            showAuthError(`Access Denied! (${user.email}) — Sirf ${ADMIN_EMAIL} hi Admin Panel khol sakta hai.`);
            return;
        }

        // Verified Admin Signed In!
        document.getElementById('admSignedEmail').innerText = user.email;
        if (user.photoURL) document.getElementById('admAvatarPic').src = user.photoURL;
        showAdminApp();
        subscribeAdminCloudStreams();
    });
});

function showGate() {
    document.getElementById('adminLoginGate')?.classList.remove('is-hidden');
    document.getElementById('adminAppMain')?.classList.add('is-hidden');
    document.getElementById('btnAdminLogout')?.classList.add('is-hidden');
}

function showAdminApp() {
    document.getElementById('adminAuthError')?.classList.add('is-hidden');
    document.getElementById('adminLoginGate')?.classList.add('is-hidden');
    document.getElementById('adminAppMain')?.classList.remove('is-hidden');
    document.getElementById('btnAdminLogout')?.classList.remove('is-hidden');
}

function showAuthError(msg) {
    const el = document.getElementById('adminAuthError');
    if (el) { el.innerText = msg; el.classList.remove('is-hidden'); }
}

function clearSubscriptions() {
    unsubscribes.forEach(u => { try { u(); } catch (e) {} });
    unsubscribes = [];
}

function bindStaticAdminControls() {
    const AB = window.ApnaBazaar;

    document.getElementById('btnAdminGoogleLogin')?.addEventListener('click', async () => {
        const auth = window.ApnaBazaarAuth;
        const provider = new window.firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        document.getElementById('adminAuthError')?.classList.add('is-hidden');
        try {
            await auth.signInWithPopup(provider);
        } catch (err) {
            if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/cancelled-popup-request')) {
                await auth.signInWithRedirect(provider);
            } else {
                showAuthError(err?.message || 'Google Sign-In failed. Firebase Console mein Google Sign-In enable karein.');
            }
        }
    });

    document.getElementById('btnAdminLogout')?.addEventListener('click', () => {
        window.ApnaBazaarAuth?.signOut();
    });

    document.getElementById('admTabRiders')?.addEventListener('click', () => switchAdmTab('riders'));
    document.getElementById('admTabShops')?.addEventListener('click', () => switchAdmTab('shops'));
    document.getElementById('admTabSettings')?.addEventListener('click', () => switchAdmTab('settings'));

    document.querySelectorAll('[data-adm-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-adm-filter]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeAdmFilter = btn.getAttribute('data-adm-filter') || 'pending';
            renderAdminRiders();
        });
    });

    document.getElementById('btnCloseAdmDocModal')?.addEventListener('click', () => {
        document.getElementById('admDocModal')?.classList.remove('is-active');
    });

    document.getElementById('admWhatsAppInput')?.addEventListener('input', (e) => {
        e.target.value = AB.formatPhone(e.target.value);
    });

    document.getElementById('adminSettingsForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const db = window.ApnaBazaarDB;
        const adminWhatsApp = document.getElementById('admWhatsAppInput').value.trim();
        const cloudinaryCloudName = (document.getElementById('admCloudNameInput')?.value || '').trim();
        const cloudinaryUploadPreset = (document.getElementById('admUploadPresetInput')?.value || '').trim();
        const forceUpdateEnabled = Boolean(document.getElementById('admForceUpdateEnabled')?.checked);
        const minAppVersionCode = Math.max(1, parseInt(document.getElementById('admMinVersionCodeInput')?.value, 10) || 1);
        const latestAppVersionName = (document.getElementById('admLatestVersionNameInput')?.value || '1.0.0').trim();
        const updateUrl = (document.getElementById('admUpdateUrlInput')?.value || 'https://play.google.com/store/apps/details?id=com.apnabazaar.pk').trim();
        const updateMessage = (document.getElementById('admUpdateMsgInput')?.value || 'Apna Bazaar ka naya version aa gaya hai! Behtareen features ke liye app update karein.').trim();
        if (!/^03\d{9}$/.test(adminWhatsApp)) {
            AB.showToast('Valid 11-digit WhatsApp number darj karein.', 'error');
            return;
        }
        try {
            await db.collection('admin_settings').doc('public').set({
                adminWhatsApp,
                cloudinaryCloudName,
                cloudinaryUploadPreset,
                forceUpdateEnabled,
                minAppVersionCode,
                latestAppVersionName,
                updateUrl,
                updateMessage,
                updatedAt: new Date().toISOString()
            }, { merge: true });
            AB.saveAdminSettings({
                ...AB.getAdminSettings(),
                adminWhatsApp,
                cloudinaryCloudName,
                cloudinaryUploadPreset,
                forceUpdateEnabled,
                minAppVersionCode,
                latestAppVersionName,
                updateUrl,
                updateMessage
            });
            updateCloudinaryStatusBadge(cloudinaryCloudName, cloudinaryUploadPreset);
            updateForceUpdateBadge(forceUpdateEnabled, minAppVersionCode);
            AB.showToast('Settings Cloud par save ho gayi!', 'success');
        } catch (err) {
            AB.showToast('Save error: ' + err.message, 'error');
        }
    });

    document.getElementById('btnTestCloudinary')?.addEventListener('click', async () => {
        const cloudName = (document.getElementById('admCloudNameInput')?.value || '').trim();
        const uploadPreset = (document.getElementById('admUploadPresetInput')?.value || '').trim();
        if (!cloudName || !uploadPreset) {
            AB.showToast('Cloud Name aur Unsigned Upload Preset dono darj karein.', 'warning');
            return;
        }
        const btn = document.getElementById('btnTestCloudinary');
        btn.disabled = true;
        btn.innerHTML = `<i class="ri-loader-4-line"></i> Testing...`;
        try {
            // Upload a tiny 1x1 PNG pixel to test Unsigned Preset live
            const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
            const blob = await (await fetch(tinyPng)).blob();
            const fd = new FormData();
            fd.append('file', blob, 'test.png');
            fd.append('upload_preset', uploadPreset);
            fd.append('folder', 'apna-bazaar/test');
            const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
                method: 'POST',
                body: fd
            });
            const json = await res.json();
            if (res.ok && json.secure_url) {
                updateCloudinaryStatusBadge(cloudName, uploadPreset);
                AB.showToast('Cloudinary Connected ✓ Ab Save Settings dabayein!', 'success');
            } else {
                AB.showToast('Error: ' + (json?.error?.message || 'Cloud Name ya Unsigned Preset check karein'), 'error', 4000);
            }
        } catch (err) {
            AB.showToast('Connection failed: ' + err.message, 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = `<i class="ri-plug-line"></i> Test Cloudinary`;
        }
    });

    document.getElementById('btnPushDemoToCloud')?.addEventListener('click', async () => {
        if (!confirm('Kya aap starter demo shops, items aur riders Cloud Firestore par upload karna chahte hain?')) return;
        try {
            await AB.pushLocalDemoDataToCloud();
            AB.showToast('Demo data Cloud Firestore par upload ho gaya!', 'success');
        } catch (err) {
            AB.showToast('Upload error: ' + err.message, 'error');
        }
    });
}

function switchAdmTab(tab) {
    activeAdmTab = tab;
    const map = {
        riders: ['admTabRiders', 'admPanelRiders'],
        shops: ['admTabShops', 'admPanelShops'],
        settings: ['admTabSettings', 'admPanelSettings']
    };
    Object.keys(map).forEach(k => {
        document.getElementById(map[k][0])?.classList.toggle('active', k === tab);
        document.getElementById(map[k][1])?.classList.toggle('is-hidden', k !== tab);
    });
}

function subscribeAdminCloudStreams() {
    const db = window.ApnaBazaarDB;
    if (!db) return;

    // 1. Live Public Riders
    unsubscribes.push(
        db.collection('riders').onSnapshot(snap => {
            liveRiders = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            updateKpisAndRender();
        }, err => console.error('Riders listener error:', err))
    );

    // 2. Live Private Rider CNIC & Verification Docs (ADMIN ONLY!)
    unsubscribes.push(
        db.collection('rider_docs').onSnapshot(snap => {
            const map = {};
            snap.docs.forEach(d => { map[d.id] = d.data(); });
            liveRiderDocsMap = map;
            renderAdminRiders();
        }, err => console.error('Rider docs listener error:', err))
    );

    // 3. Live Shops
    unsubscribes.push(
        db.collection('shops').onSnapshot(snap => {
            liveShops = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            updateKpisAndRender();
        })
    );

    // 4. Live Orders
    unsubscribes.push(
        db.collection('orders').onSnapshot(snap => {
            liveOrders = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            updateKpisAndRender();
        })
    );

    // 5. Admin WhatsApp, Cloudinary & Force Update Settings
    db.collection('admin_settings').doc('public').get().then(doc => {
        const d = doc.exists ? doc.data() : {};
        const defCloud = window.APNA_BAZAAR_CLOUDINARY_CONFIG || {};
        document.getElementById('admWhatsAppInput').value = d.adminWhatsApp || window.ApnaBazaar.getAdminSettings().adminWhatsApp || '03001234567';
        const cName = d.cloudinaryCloudName || defCloud.cloudName || '';
        const cPreset = d.cloudinaryUploadPreset || defCloud.uploadPreset || '';
        if (document.getElementById('admCloudNameInput')) document.getElementById('admCloudNameInput').value = cName;
        if (document.getElementById('admUploadPresetInput')) document.getElementById('admUploadPresetInput').value = cPreset;
        updateCloudinaryStatusBadge(cName, cPreset);

        const forceOn = Boolean(d.forceUpdateEnabled);
        const minVer = Number(d.minAppVersionCode) || 1;
        if (document.getElementById('admForceUpdateEnabled')) document.getElementById('admForceUpdateEnabled').checked = forceOn;
        if (document.getElementById('admMinVersionCodeInput')) document.getElementById('admMinVersionCodeInput').value = minVer;
        if (document.getElementById('admLatestVersionNameInput')) document.getElementById('admLatestVersionNameInput').value = d.latestAppVersionName || '1.0.0';
        if (document.getElementById('admUpdateUrlInput')) document.getElementById('admUpdateUrlInput').value = d.updateUrl || 'https://play.google.com/store/apps/details?id=com.apnabazaar.pk';
        if (document.getElementById('admUpdateMsgInput')) document.getElementById('admUpdateMsgInput').value = d.updateMessage || 'Apna Bazaar ka naya version aa gaya hai! Behtareen features ke liye app update karein.';
        updateForceUpdateBadge(forceOn, minVer);
    }).catch(() => {});
}

function updateForceUpdateBadge(enabled, minVer) {
    const badge = document.getElementById('admForceUpdateBadge');
    if (!badge) return;
    if (enabled) {
        badge.className = 'ab-status-chip chip-red';
        badge.innerText = `Active (Min v${minVer})`;
    } else {
        badge.className = 'ab-status-chip chip-green';
        badge.innerText = 'Off (Normal)';
    }
}

function updateCloudinaryStatusBadge(cloudName, uploadPreset) {
    const badge = document.getElementById('admCloudinaryBadge');
    if (!badge) return;
    if (cloudName && uploadPreset) {
        badge.className = 'ab-status-chip chip-green';
        badge.innerText = 'Connected ✓';
    } else {
        badge.className = 'ab-status-chip chip-amber';
        badge.innerText = 'Not Connected';
    }
}

function updateKpisAndRender() {
    const pendingCount = liveRiders.filter(r => (r.verificationStatus || 'pending') === 'pending').length;
    const approvedCount = liveRiders.filter(r => r.verificationStatus === 'approved').length;

    document.getElementById('admKpiPending').innerText = pendingCount;
    document.getElementById('admKpiApproved').innerText = approvedCount;
    document.getElementById('admKpiShops').innerText = liveShops.length;
    document.getElementById('admKpiOrders').innerText = liveOrders.length;

    const badge = document.getElementById('admPendingBadge');
    if (badge) {
        badge.innerText = pendingCount;
        badge.classList.toggle('is-hidden', pendingCount === 0);
    }

    renderAdminRiders();
    renderAdminShops();
}

function fixRelImg(src) {
    if (!src) return '';
    if (src.startsWith('data:') || src.startsWith('http') || src.startsWith('../')) return src;
    return '../' + src;
}

function openDocPreview(title, src) {
    document.getElementById('admDocModalTitle').innerText = title;
    document.getElementById('admDocModalImg').src = fixRelImg(src);
    document.getElementById('admDocModal').classList.add('is-active');
}

async function updateCloudRiderStatus(riderId, status, reason = '') {
    const AB = window.ApnaBazaar;
    const db = window.ApnaBazaarDB;
    try {
        await db.collection('riders').doc(riderId).set({
            verificationStatus: status,
            rejectionReason: reason,
            verifiedAt: new Date().toISOString()
        }, { merge: true });
        AB.showToast(status === 'approved' ? 'Rider Approved & Verified ✓' : 'Rider Rejected', status === 'approved' ? 'success' : 'warning');
    } catch (err) {
        AB.showToast('Update failed: ' + err.message, 'error');
    }
}

function renderAdminRiders() {
    const AB = window.ApnaBazaar;
    const box = document.getElementById('admRidersList');
    if (!box) return;

    let riders = [...liveRiders];
    if (activeAdmFilter !== 'all') {
        riders = riders.filter(r => (r.verificationStatus || 'pending') === activeAdmFilter);
    }

    if (riders.length === 0) {
        box.innerHTML = `<div class="ab-empty">Is tab mein koi rider nahi hai.</div>`;
        return;
    }

    box.innerHTML = '';
    riders.forEach(rider => {
        const priv = liveRiderDocsMap[rider.id] || liveRiderDocsMap[rider.riderId] || {};
        const status = rider.verificationStatus || 'pending';
        const chipClass = status === 'approved' ? 'chip-green' : (status === 'rejected' ? 'chip-red' : 'chip-amber');
        const chipText = status === 'approved' ? 'Verified ✓' : (status === 'rejected' ? 'Rejected' : 'Pending');

        const cnicVal = priv.cnic || rider.cnic || 'Not Provided';
        const gName = priv.guarantorName || rider.guarantorName || '';
        const gPhone = priv.guarantorPhone || rider.guarantorPhone || '';

        const docs = [
            { label: 'Live Selfie', src: priv.profileImage || rider.profileImage },
            { label: 'CNIC Front', src: priv.cnicFrontImage || rider.cnicFrontImage },
            { label: 'CNIC Back', src: priv.cnicBackImage || rider.cnicBackImage },
            { label: 'Vehicle', src: rider.vehicleImage }
        ].filter(d => Boolean(d.src));

        const card = document.createElement('div');
        card.className = 'ab-order-card';
        card.innerHTML = `
            <div class="ab-order-top">
                <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                    <img src="${fixRelImg(rider.profileImage || 'images/hamid.png')}" class="ab-avatar" style="width:44px;height:44px;" alt="${AB.escapeHtml(rider.name)}">
                    <div style="min-width:0;">
                        <strong style="font-size:14.5px; display:block;">${AB.escapeHtml(rider.name)}</strong>
                        <span class="ab-card-sub">${AB.escapeHtml(rider.vehicle || 'Bike')} (${AB.escapeHtml(rider.regNo || '---')}) · ${AB.escapeHtml(rider.city)}</span>
                    </div>
                </div>
                <span class="ab-status-chip ${chipClass}">${chipText}</span>
            </div>

            <div class="ab-meta-box">
                <span><i class="ri-phone-line"></i> <strong>Phone:</strong> ${AB.escapeHtml(rider.phone)}</span>
                <span><i class="ri-id-card-line"></i> <strong>CNIC:</strong> ${AB.escapeHtml(cnicVal)}</span>
                <span><i class="ri-briefcase-line"></i> <strong>Service:</strong> ${AB.escapeHtml(rider.serviceType || 'Delivery')} (Rs.${rider.baseRate || 100}+)</span>
                ${gName ? `<span><i class="ri-user-star-line"></i> <strong>Reference:</strong> ${AB.escapeHtml(gName)} ${gPhone ? `(${AB.escapeHtml(gPhone)})` : ''}</span>` : ''}
                ${rider.rejectionReason ? `<span style="color:var(--red-text);"><strong>Reason:</strong> ${AB.escapeHtml(rider.rejectionReason)}</span>` : ''}
            </div>

            <div class="ab-doc-grid">
                ${docs.map((d, i) => `
                    <div class="ab-doc-card" data-doc-idx="${i}">
                        <img src="${fixRelImg(d.src)}" alt="${d.label}">
                        <span>${d.label}</span>
                    </div>
                `).join('')}
            </div>

            <div class="ab-btn-row">
                ${status !== 'approved' ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-whatsapp btn-adm-approve"><i class="ri-verified-badge-line"></i> Approve</button>` : ''}
                ${status !== 'rejected' ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-danger btn-adm-reject"><i class="ri-close-circle-line"></i> Reject</button>` : ''}
                <a href="tel:${AB.cleanDigits(rider.phone)}" class="ab-btn ab-btn-sm ab-btn-primary"><i class="ri-phone-line"></i> Call</a>
                <a href="${AB.buildWhatsAppUrl(rider.phone, status === 'approved' ? `Mubarak ho ${rider.name}! Aap ka Apna Bazaar Rider account VERIFIED & APPROVED ho gaya hai ✅.` : `Assalam-o-Alaikum ${rider.name}, Apna Bazaar Admin verification ke mutaliq rabta kiya hai.`)}" target="_blank" class="ab-btn ab-btn-sm ab-btn-outline"><i class="ri-whatsapp-line"></i> WhatsApp</a>
                ${gPhone ? `<a href="tel:${AB.cleanDigits(gPhone)}" class="ab-btn ab-btn-sm ab-btn-soft"><i class="ri-user-star-line"></i> Ref</a>` : ''}
            </div>
        `;

        card.querySelectorAll('.ab-doc-card').forEach(el => {
            el.addEventListener('click', () => {
                const idx = parseInt(el.getAttribute('data-doc-idx'), 10);
                if (docs[idx]) openDocPreview(`${rider.name} — ${docs[idx].label}`, docs[idx].src);
            });
        });

        card.querySelector('.btn-adm-approve')?.addEventListener('click', () => updateCloudRiderStatus(rider.id, 'approved', ''));
        card.querySelector('.btn-adm-reject')?.addEventListener('click', () => {
            const reason = prompt('Reject karne ki waja likhein:', 'CNIC ya selfie clear nahi hai.');
            if (reason === null) return;
            updateCloudRiderStatus(rider.id, 'rejected', reason.trim());
        });

        box.appendChild(card);
    });
}

function renderAdminShops() {
    const AB = window.ApnaBazaar;
    const box = document.getElementById('admShopsList');
    if (!box) return;
    if (!liveShops.length) { box.innerHTML = `<div class="ab-empty">Cloud par abhi koi shop nahi hai.</div>`; return; }

    box.innerHTML = '';
    liveShops.forEach(shop => {
        const card = document.createElement('div');
        card.className = 'ab-order-card';
        card.innerHTML = `
            <div class="ab-order-top">
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${fixRelImg(shop.frontPhoto || 'images/products/shopfront.jpeg')}" class="ab-avatar" style="width:44px;height:44px;border-radius:10px;" alt="${AB.escapeHtml(shop.name)}">
                    <div>
                        <strong style="font-size:14px; display:block;">${AB.escapeHtml(shop.name)}</strong>
                        <span class="ab-card-sub">${AB.escapeHtml(shop.ownerName || 'Owner')} · ${AB.escapeHtml(shop.city || '')} · ${AB.escapeHtml(shop.phone)}</span>
                    </div>
                </div>
                <span class="ab-status-chip chip-blue">@${AB.escapeHtml(shop.username || 'shop')}</span>
            </div>
        `;
        box.appendChild(card);
    });
}
