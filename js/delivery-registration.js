let selfieBase64 = '';
let cnicFrontBase64 = '';
let cnicBackBase64 = '';

document.addEventListener('DOMContentLoaded', () => {
    const AB = window.ApnaBazaar;
    AB.initNavigation({ isHome: false });

    const citySelect = document.getElementById('riderCity');
    AB.PAKISTAN_CITIES.forEach(city => {
        const opt = document.createElement('option');
        opt.value = city; opt.innerText = city;
        if (city === 'Mianwali') opt.selected = true;
        citySelect.appendChild(opt);
    });

    document.getElementById('riderCNIC')?.addEventListener('input', (e) => { e.target.value = AB.formatCnic(e.target.value); });
    document.getElementById('riderPhone')?.addEventListener('input', (e) => { e.target.value = AB.formatPhone(e.target.value); });
    document.getElementById('guarantorPhone')?.addEventListener('input', (e) => { e.target.value = AB.formatPhone(e.target.value); });
    document.getElementById('riderName')?.addEventListener('input', (e) => { e.target.value = e.target.value.replace(/[^A-Za-z\s]/g, ''); });

    document.getElementById('riderProfilePic')?.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        const lbl = document.getElementById('profilePicStatus');
        const box = document.getElementById('selfiePreviewBox');
        if (!file) { selfieBase64 = ''; lbl.textContent = 'Required'; lbl.className = 'ab-upload-wait'; box.innerHTML = ''; return; }
        selfieBase64 = await AB.compressImageFile(file, { maxWidth: 720, maxHeight: 720, maxKB: 165, folder: 'riders' });
        lbl.textContent = 'Selfie uploaded ✓';
        lbl.className = 'ab-upload-ok';
        box.innerHTML = `<div class="ab-preview-item"><img src="${selfieBase64}" alt="Selfie"></div>`;
    });

    document.getElementById('riderCnicFront')?.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        const lbl = document.getElementById('cnicFrontStatus');
        const box = document.getElementById('cnicFrontPreview');
        if (!file) { cnicFrontBase64 = ''; lbl.textContent = 'Required'; lbl.className = 'ab-upload-wait'; box.innerHTML = ''; return; }
        cnicFrontBase64 = await AB.compressImageFile(file, { maxWidth: 1200, maxHeight: 900, maxKB: 185, keepPrivate: true });
        lbl.textContent = 'Uploaded ✓';
        lbl.className = 'ab-upload-ok';
        box.innerHTML = `<div class="ab-preview-item"><img src="${cnicFrontBase64}" alt="CNIC Front"></div>`;
    });

    document.getElementById('riderCnicBack')?.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        const lbl = document.getElementById('cnicBackStatus');
        const box = document.getElementById('cnicBackPreview');
        if (!file) { cnicBackBase64 = ''; lbl.textContent = 'Required'; lbl.className = 'ab-upload-wait'; box.innerHTML = ''; return; }
        cnicBackBase64 = await AB.compressImageFile(file, { maxWidth: 1200, maxHeight: 900, maxKB: 185, keepPrivate: true });
        lbl.textContent = 'Uploaded ✓';
        lbl.className = 'ab-upload-ok';
        box.innerHTML = `<div class="ab-preview-item"><img src="${cnicBackBase64}" alt="CNIC Back"></div>`;
    });

    document.getElementById('riderRegisterForm')?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const name = document.getElementById('riderName').value.trim();
        const phone = document.getElementById('riderPhone').value.trim();
        const cnic = document.getElementById('riderCNIC').value.trim();
        const city = document.getElementById('riderCity').value;
        const vehicle = document.getElementById('riderVehicleType').value;
        const serviceType = document.getElementById('riderServiceType').value;
        const regNo = document.getElementById('riderRegNo').value.trim();
        const baseRate = parseFloat(document.getElementById('riderBaseRate').value) || 100;
        const guarantorName = document.getElementById('guarantorName').value.trim();
        const guarantorPhone = document.getElementById('guarantorPhone').value.trim();
        const username = document.getElementById('riderUsername').value.trim().toLowerCase();
        const password = document.getElementById('riderPassword').value.trim();

        if (!/^03\d{9}$/.test(phone)) { AB.showToast('Valid 11-digit Phone darj karein.', 'error'); return; }
        if (cnic.length !== 15) { AB.showToast('Mukammal 13-digit CNIC number darj karein.', 'error'); return; }
        if (username.length < 3 || password.length < 4) { AB.showToast('Username (3+) aur Password (4+) darj karein.', 'error'); return; }
        if (!document.getElementById('halafNama').checked) { AB.showToast('Declaration checkbox tick karein.', 'warning'); return; }

        if (!selfieBase64) selfieBase64 = await AB.compressImageFile(document.getElementById('riderProfilePic').files[0], { maxWidth: 720, maxHeight: 720, maxKB: 165, folder: 'riders' });
        if (!cnicFrontBase64) cnicFrontBase64 = await AB.compressImageFile(document.getElementById('riderCnicFront').files[0], { maxWidth: 1200, maxHeight: 900, maxKB: 185, keepPrivate: true });
        if (!cnicBackBase64) cnicBackBase64 = await AB.compressImageFile(document.getElementById('riderCnicBack').files[0], { maxWidth: 1200, maxHeight: 900, maxKB: 185, keepPrivate: true });

        if (!selfieBase64 || !cnicFrontBase64 || !cnicBackBase64) {
            AB.showToast('Selfie aur CNIC Front/Back photos lazmi upload karein.', 'warning');
            return;
        }

        const riders = AB.readJSON(AB.KEYS.RIDERS, []);
        if (riders.some(r =>
            AB.cleanDigits(r.phone) === AB.cleanDigits(phone) ||
            AB.cleanDigits(r.cnic) === AB.cleanDigits(cnic) ||
            (r.username && r.username.toLowerCase() === username)
        )) {
            AB.showToast('Username, Phone ya CNIC pehle se registered hai.', 'warning');
            return;
        }

        const riderId = 'rider_' + Date.now();
        const newRider = {
            id: riderId,
            riderId,
            name,
            riderName: name,
            username,
            password,
            phone,
            cnic,
            city,
            vehicle,
            serviceType,
            regNo,
            baseRate,
            guarantorName,
            guarantorPhone,
            isAvailable: true,
            verificationStatus: 'pending',
            rejectionReason: '',
            profileImage: selfieBase64,
            cnicFrontImage: cnicFrontBase64,
            cnicBackImage: cnicBackBase64,
            vehicleImage: ['Loader', 'Pickup'].includes(vehicle) ? 'images/products/hardwarebanner.png' : 'images/products/bike.jpg',
            createdAt: new Date().toISOString()
        };

        riders.push(newRider);
        if (!AB.writeJSON(AB.KEYS.RIDERS, riders)) return;
        await AB.submitRiderVerificationDocs(newRider);
        localStorage.setItem('active_rider', JSON.stringify(newRider));
        AB.showToast('Submitted! Admin approval ke baad account live hoga.', 'success', 3200);
        setTimeout(() => { window.location.href = 'delivery-dashboard.html'; }, 450);
    });
});
