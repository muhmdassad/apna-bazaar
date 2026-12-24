let rentSellerProfileImage = '';

document.addEventListener('DOMContentLoaded', () => {
    const AB = window.ApnaBazaar;
    AB.initNavigation({ isHome: false });

    const citySelect = document.getElementById('rentSellerCity');
    AB.PAKISTAN_CITIES.forEach(city => {
        const opt = document.createElement('option');
        opt.value = city; opt.innerText = city;
        if (city === 'Mianwali') opt.selected = true;
        citySelect.appendChild(opt);
    });

    document.getElementById('rentSellerPhone')?.addEventListener('input', (e) => { e.target.value = AB.formatPhone(e.target.value); });

    const zone = document.getElementById('rentPhotoDropzone');
    const fileInput = document.getElementById('rentSellerPhoto');
    if (zone && fileInput) {
        zone.onclick = () => fileInput.click();
        fileInput.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            rentSellerProfileImage = await AB.compressImageFile(file, { maxWidth: 720, maxHeight: 720, maxKB: 165, folder: 'rent' });
            document.getElementById('rentImagePreviewContainer').innerHTML = `
                <img src="${rentSellerProfileImage}" class="ab-avatar" style="margin:0 auto 6px;" alt="Photo">
                <span class="ab-upload-ok">Uploaded ✓</span>
            `;
        };
    }

    document.getElementById('rentRegistrationForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('rentSellerName').value.trim();
        const phone = document.getElementById('rentSellerPhone').value.trim();
        const city = document.getElementById('rentSellerCity').value;
        const address = document.getElementById('rentSellerAddress').value.trim();
        const username = document.getElementById('rentUsername').value.trim().toLowerCase();
        const password = document.getElementById('rentPassword').value.trim();

        if (!/^03\d{9}$/.test(phone)) { AB.showToast('Valid Phone darj karein.', 'error'); return; }
        if (username.length < 3 || password.length < 4) { AB.showToast('Username (3+) aur Password (4+) darj karein.', 'error'); return; }
        if (!rentSellerProfileImage) { AB.showToast('Photo upload karein.', 'warning'); return; }

        const list = AB.readJSON(AB.KEYS.RENT_SELLERS, []);
        if (list.some(s => AB.cleanDigits(s.phone) === AB.cleanDigits(phone) || (s.username && s.username.toLowerCase() === username))) {
            AB.showToast('Account pehle se registered hai.', 'warning'); return;
        }

        const data = { id: 'rent_seller_' + Date.now(), name, username, password, phone, city, address, profileImage: rentSellerProfileImage, registeredAt: new Date().toISOString() };
        list.push(data);
        AB.writeJSON(AB.KEYS.RENT_SELLERS, list);
        localStorage.setItem('apna_bazaar_active_rent_seller', JSON.stringify(data));
        AB.showToast('Registered!', 'success');
        setTimeout(() => { window.location.href = 'rent-dashboard.html'; }, 300);
    });
});
