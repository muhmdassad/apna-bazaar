let sellerProfileImage = '';

document.addEventListener('DOMContentLoaded', () => {
    const AB = window.ApnaBazaar;
    AB.initNavigation({ isHome: false });

    const citySelect = document.getElementById('sellerCity');
    AB.PAKISTAN_CITIES.forEach(city => {
        const opt = document.createElement('option');
        opt.value = city; opt.innerText = city;
        if (city === 'Mianwali') opt.selected = true;
        citySelect.appendChild(opt);
    });

    document.getElementById('sellerPhone')?.addEventListener('input', (e) => { e.target.value = AB.formatPhone(e.target.value); });

    const zone = document.getElementById('usedPhotoUploaderZone');
    const fileInput = document.getElementById('sellerPhoto');
    if (zone && fileInput) {
        zone.onclick = () => fileInput.click();
        fileInput.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            sellerProfileImage = await AB.compressImageFile(file, { maxWidth: 720, maxHeight: 720, maxKB: 165, folder: 'used' });
            document.getElementById('usedImagePreviewContainer').innerHTML = `
                <img src="${sellerProfileImage}" class="ab-avatar" style="margin:0 auto 6px;" alt="Photo">
                <span class="ab-upload-ok">Uploaded ✓</span>
            `;
        };
    }

    document.getElementById('usedRegistrationForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('sellerName').value.trim();
        const phone = document.getElementById('sellerPhone').value.trim();
        const city = document.getElementById('sellerCity').value;
        const address = document.getElementById('sellerAddress').value.trim();
        const username = document.getElementById('usedUsername').value.trim().toLowerCase();
        const password = document.getElementById('usedPassword').value.trim();

        if (!/^03\d{9}$/.test(phone)) { AB.showToast('Valid Phone darj karein.', 'error'); return; }
        if (username.length < 3 || password.length < 4) { AB.showToast('Username (3+) aur Password (4+) darj karein.', 'error'); return; }
        if (!sellerProfileImage) { AB.showToast('Photo upload karein.', 'warning'); return; }

        const list = AB.readJSON(AB.KEYS.USED_SELLERS, []);
        if (list.some(s => AB.cleanDigits(s.phone) === AB.cleanDigits(phone) || (s.username && s.username.toLowerCase() === username))) {
            AB.showToast('Account pehle se registered hai.', 'warning'); return;
        }

        const data = { id: 'used_seller_' + Date.now(), name, username, password, phone, city, address, profileImage: sellerProfileImage, registeredAt: new Date().toISOString() };
        list.push(data);
        AB.writeJSON(AB.KEYS.USED_SELLERS, list);
        localStorage.setItem('apna_bazaar_active_used_seller', JSON.stringify(data));
        AB.showToast('Registered!', 'success');
        setTimeout(() => { window.location.href = 'used-dashboard.html'; }, 300);
    });
});
