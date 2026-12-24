let ownerPhotoBase64 = '';
let shopPhotoBase64 = '';

document.addEventListener('DOMContentLoaded', () => {
    const AB = window.ApnaBazaar;
    AB.initNavigation({ isHome: false });

    const citySelect = document.getElementById('shopCity');
    if (citySelect) {
        AB.PAKISTAN_CITIES.forEach(city => {
            const opt = document.createElement('option');
            opt.value = city;
            opt.innerText = city;
            if (city === 'Mianwali') opt.selected = true;
            citySelect.appendChild(opt);
        });
    }

    // Populate all 31 Shop Categories from core catalog
    const catSelect = document.getElementById('shopCategory');
    if (catSelect) {
        catSelect.innerHTML = `<option value="" disabled selected>Select Category</option>`;
        AB.SHOP_CATEGORIES.forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat.key;
            opt.innerText = cat.label;
            catSelect.appendChild(opt);
        });
    }

    document.getElementById('shopForm')?.addEventListener('submit', handleShopRegistration);
    document.getElementById('shopCategory')?.addEventListener('change', updateSubCategories);
    document.getElementById('btnGetLiveLocation')?.addEventListener('click', getLocation);
    document.getElementById('shopPhone')?.addEventListener('input', (e) => { e.target.value = AB.formatPhone(e.target.value); });

    document.getElementById('ownerPhoto')?.addEventListener('change', async (e) => {
        ownerPhotoBase64 = await AB.compressImageFile(e.target.files[0], { maxWidth: 720, maxHeight: 720, maxKB: 165, folder: 'shops' });
        const box = document.getElementById('ownerPhotoPreview');
        if (box && ownerPhotoBase64) box.innerHTML = `<div class="ab-preview-item"><img src="${ownerPhotoBase64}" alt="Owner"></div>`;
    });

    document.getElementById('shopPhoto')?.addEventListener('change', async (e) => {
        shopPhotoBase64 = await AB.compressImageFile(e.target.files[0], { maxWidth: 1200, maxHeight: 900, maxKB: 185, folder: 'shops' });
        const box = document.getElementById('shopPhotoPreview');
        if (box && shopPhotoBase64) box.innerHTML = `<div class="ab-preview-item"><img src="${shopPhotoBase64}" alt="Shop"></div>`;
    });
});

async function handleShopRegistration(event) {
    event.preventDefault();
    const AB = window.ApnaBazaar;

    const sellerName = document.getElementById('sellerName').value.trim();
    const shopName = document.getElementById('shopName').value.trim();
    const shopCity = document.getElementById('shopCity').value || 'Mianwali';
    const shopAddress = document.getElementById('shopAddress').value.trim();
    const shopPhone = document.getElementById('shopPhone').value.trim();
    const shopCategory = document.getElementById('shopCategory').value;
    const username = document.getElementById('shopUsername').value.trim().toLowerCase();
    const password = document.getElementById('shopPassword').value.trim();

    if (!/^03\d{9}$/.test(shopPhone)) { AB.showToast('Valid 11-digit Phone darj karein.', 'error'); return; }
    if (username.length < 3 || password.length < 4) { AB.showToast('Username (3+) aur Password (4+) darj karein.', 'error'); return; }

    const shops = AB.readJSON(AB.KEYS.SHOPS, []);
    if (shops.some(s =>
        AB.cleanDigits(s.phone) === AB.cleanDigits(shopPhone) ||
        (s.username && s.username.toLowerCase() === username)
    )) {
        AB.showToast('Username ya Phone pehle se registered hai.', 'warning');
        return;
    }

    const ownerFile = document.getElementById('ownerPhoto').files[0];
    const shopFile = document.getElementById('shopPhoto').files[0];
    if (!ownerPhotoBase64 && ownerFile) ownerPhotoBase64 = await AB.compressImageFile(ownerFile, { maxWidth: 720, maxHeight: 720, maxKB: 165, folder: 'shops' });
    if (!shopPhotoBase64 && shopFile) shopPhotoBase64 = await AB.compressImageFile(shopFile, { maxWidth: 1200, maxHeight: 900, maxKB: 185, folder: 'shops' });
    if (!ownerPhotoBase64 || !shopPhotoBase64) { AB.showToast('Dono photos upload karein.', 'warning'); return; }

    const selectedSubs = Array.from(document.querySelectorAll('input[name="subCategories"]:checked')).map(cb => cb.value);
    const fullAddress = shopAddress.toLowerCase().includes(shopCity.toLowerCase()) ? shopAddress : `${shopAddress}, ${shopCity}`;

    const newShop = {
        id: 'shop_' + Date.now(),
        name: shopName,
        ownerName: sellerName,
        username,
        password,
        phone: shopPhone,
        category: shopCategory,
        subCategories: selectedSubs,
        city: shopCity,
        address: fullAddress,
        ownerPhoto: ownerPhotoBase64,
        frontPhoto: shopPhotoBase64,
        createdAt: new Date().toISOString()
    };

    shops.push(newShop);
    if (!AB.writeJSON(AB.KEYS.SHOPS, shops)) return;

    localStorage.setItem('active_seller', JSON.stringify(newShop));
    localStorage.setItem('apna_bazaar_current_active_shop', shopName);
    AB.showToast('Shop registered!', 'success');
    setTimeout(() => { window.location.href = 'shop-dashboard.html'; }, 350);
}

function updateSubCategories() {
    const AB = window.ApnaBazaar;
    const container = document.getElementById('subCategoryContainer');
    const list = document.getElementById('subCategoryList');
    const selected = document.getElementById('shopCategory').value;
    list.innerHTML = '';
    const subs = AB.SHOP_SUBCATEGORIES[selected];
    if (subs && subs.length) {
        container.classList.remove('is-hidden');
        subs.forEach(sub => {
            const label = document.createElement('label');
            label.className = 'ab-subcat-item';
            label.innerHTML = `<input type="checkbox" name="subCategories" value="${sub}" checked> <span>${sub}</span>`;
            list.appendChild(label);
        });
    } else {
        container.classList.add('is-hidden');
    }
}

function getLocation() {
    const AB = window.ApnaBazaar;
    const addressInput = document.getElementById('shopAddress');
    const citySelect = document.getElementById('shopCity');
    if (!navigator.geolocation) { AB.showToast('GPS available nahi hai.', 'error'); return; }

    navigator.geolocation.getCurrentPosition(async (pos) => {
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
            const data = await res.json();
            const detectedCity = data.address?.city || data.address?.town || data.address?.county || '';
            const match = AB.PAKISTAN_CITIES.find(c => detectedCity.toLowerCase().includes(c.toLowerCase()));
            if (match && citySelect) citySelect.value = match;
            addressInput.value = data.display_name || detectedCity || 'Mianwali';
            AB.showToast('GPS set!', 'success');
        } catch (e) {
            addressInput.value = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        }
    }, () => AB.showToast('GPS denied.', 'warning'));
}
