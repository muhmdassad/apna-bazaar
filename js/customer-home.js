// ==========================================================================
// APNA BAZAAR — CUSTOMER HUB ENGINE
// Non-Scrolling Chooser, List-Style Category Buttons (Zero Counts),
// Shop Front Photo Storefront Hero, Smart Search, Orders & Nearby Riders
// ==========================================================================

let currentCustomerCity = localStorage.getItem('apna_bazaar_customer_city') || 'Mianwali';
let customerCart = JSON.parse(localStorage.getItem('apna_bazaar_cart') || '[]');
let currentCartShopId = localStorage.getItem('apna_bazaar_cart_shop_id') || '';
let currentCartShopPhone = localStorage.getItem('apna_bazaar_cart_shop_phone') || '';
let currentCartShopName = localStorage.getItem('apna_bazaar_cart_shop_name') || '';
let currentCartShopAddress = localStorage.getItem('apna_bazaar_cart_shop_address') || '';
let currentCartShopCity = localStorage.getItem('apna_bazaar_cart_shop_city') || '';

let currentSection = 'hub'; // 'hub' | 'shops' | 'used' | 'rent' | 'riders' | 'orders'
let openedShopFromSearch = false;
let expandedCategories = {};
let activeModalImages = [];
let activeModalImgIndex = 0;
let activeModalPayload = null;

let activeRidersTabFilter = 'all';
let activeCustOrderFilter = 'all';
let activeSuccessOrder = null;
let activeModalRiderFilter = 'all';

const shopCategories = window.ApnaBazaar.SHOP_CATEGORIES;
const usedCategories = window.ApnaBazaar.USED_CATEGORIES;
const rentCategories = window.ApnaBazaar.RENT_CATEGORIES;

document.addEventListener('DOMContentLoaded', () => {
    const AB = window.ApnaBazaar;
    AB.initNavigation({
        isHome: false,
        onBack: handleCustomerHubBack
    });

    initCitySelector();
    prefillCheckoutCustomerProfile();
    bindStaticEventListeners();
    updateCartBadge();
    updateOrdersCountBadges();

    const params = new URLSearchParams(window.location.search);
    const initialTab = params.get('tab');
    if (['shops', 'used', 'rent', 'riders', 'orders'].includes(initialTab)) {
        openSection(initialTab, false);
    } else {
        openSection('hub', false);
    }

    // Real-time cloud sync UI refresh
    window.addEventListener('apnabazaar:sync', (e) => {
        const col = e.detail?.collection;
        updateOrdersCountBadges();
        if (col === 'orders' && currentSection === 'orders') renderCustomerOrders();
        if (col === 'riders' && currentSection === 'riders') renderCustomerRiders();
        if (col === 'riders' && activeSuccessOrder) renderPostOrderNearbyRiders();
        if (col === 'shop_products' && currentSection === 'shops' && !document.getElementById('singleShopProductsView').classList.contains('is-hidden')) {
            loadShopProductsList();
        }
    });
});

// Smart Mobile & Topbar Back Handler
function handleCustomerHubBack() {
    const searchBox = document.getElementById('searchResultsContainer');
    if (searchBox && !searchBox.classList.contains('is-hidden')) {
        clearShopSearch();
        return true;
    }

    if (currentSection === 'shops') {
        const singleView = document.getElementById('singleShopProductsView');
        const listView = document.getElementById('shopListingView');
        if (singleView && !singleView.classList.contains('is-hidden')) {
            if (openedShopFromSearch) {
                openedShopFromSearch = false;
                openSection('hub', false);
            } else {
                backToShopListingFromProducts();
            }
            return true;
        }
        if (listView && !listView.classList.contains('is-hidden')) {
            backToShopCategories();
            return true;
        }
    }

    if (currentSection === 'used') {
        if (!document.getElementById('usedListingView').classList.contains('is-hidden')) {
            backToUsedCategories();
            return true;
        }
    }

    if (currentSection === 'rent') {
        if (!document.getElementById('rentListingView').classList.contains('is-hidden')) {
            backToRentCategories();
            return true;
        }
    }

    if (currentSection !== 'hub') {
        openSection('hub', false);
        return true;
    }

    return false; // Back to welcome.html
}

// --------------------------------------------------------------------------
// 1. EVENT LISTENERS
// --------------------------------------------------------------------------
function bindStaticEventListeners() {
    const AB = window.ApnaBazaar;

    document.getElementById('userCitySelect')?.addEventListener('change', (e) => handleManualCityChange(e.target.value));
    document.getElementById('btnDetectGpsLocation')?.addEventListener('click', detectCustomerLiveLocation);
    document.getElementById('btnHeaderMyOrders')?.addEventListener('click', () => openSection('orders', true));

    // Hub Chooser Buttons
    document.getElementById('btnOpenShops')?.addEventListener('click', () => openSection('shops', true));
    document.getElementById('btnOpenUsed')?.addEventListener('click', () => openSection('used', true));
    document.getElementById('btnOpenRent')?.addEventListener('click', () => openSection('rent', true));
    document.getElementById('btnOpenRiders')?.addEventListener('click', () => openSection('riders', true));
    document.getElementById('btnOpenOrders')?.addEventListener('click', () => openSection('orders', true));

    // Popular Category Quick Chips on Hub
    document.querySelectorAll('[data-quick-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
            const catKey = btn.getAttribute('data-quick-cat');
            const catLabel = btn.getAttribute('data-quick-label') || catKey;
            openSection('shops', true);
            filterShopsByCategory(catKey, catLabel);
        });
    });

    document.querySelectorAll('.btn-back-hub').forEach(btn => {
        btn.addEventListener('click', () => openSection('hub', false));
    });

    // Search
    document.getElementById('globalSearchInput')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); performSmartSearch(); }
    });
    document.getElementById('btnTriggerSearch')?.addEventListener('click', performSmartSearch);
    document.getElementById('btnClearSearch')?.addEventListener('click', clearShopSearch);

    // Subview Backs
    document.getElementById('btnBackToShopCategories')?.addEventListener('click', backToShopCategories);
    document.getElementById('btnBackToUsedCategories')?.addEventListener('click', backToUsedCategories);
    document.getElementById('btnBackToRentCategories')?.addEventListener('click', backToRentCategories);

    // Category Quick Filters
    document.getElementById('shopCatFilterInput')?.addEventListener('input', renderShopCategories);
    document.getElementById('usedCatFilterInput')?.addEventListener('input', renderUsedCategories);
    document.getElementById('rentCatFilterInput')?.addEventListener('input', renderRentCategories);

    document.getElementById('singleShopSearchInput')?.addEventListener('input', loadShopProductsList);

    // Filter Pills
    document.querySelectorAll('[data-rider-tab-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-rider-tab-filter]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeRidersTabFilter = btn.getAttribute('data-rider-tab-filter') || 'all';
            renderCustomerRiders();
        });
    });

    document.querySelectorAll('[data-cust-order-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-cust-order-filter]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCustOrderFilter = btn.getAttribute('data-cust-order-filter') || 'all';
            renderCustomerOrders();
        });
    });

    // Cart Drawer
    document.getElementById('btnOpenCartModal')?.addEventListener('click', openCartModal);
    document.getElementById('btnCloseCartModal')?.addEventListener('click', closeCartModal);
    document.getElementById('btnSendWhatsAppOrder')?.addEventListener('click', placeOrderAndOpenRiders);
    document.getElementById('checkoutCustPhone')?.addEventListener('input', (e) => { e.target.value = AB.formatPhone(e.target.value); });

    // Order Success & Riders Modal
    document.getElementById('btnCloseOrderSuccessModal')?.addEventListener('click', () => {
        document.getElementById('orderSuccessRidersModal')?.classList.remove('is-active');
    });
    document.getElementById('btnGoTrackOrder')?.addEventListener('click', () => {
        document.getElementById('orderSuccessRidersModal')?.classList.remove('is-active');
        openSection('orders', true);
    });
    document.querySelectorAll('[data-modal-rider-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-modal-rider-filter]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeModalRiderFilter = btn.getAttribute('data-modal-rider-filter') || 'all';
            renderPostOrderNearbyRiders();
        });
    });

    // Detail Modal
    document.getElementById('btnUnivModalPrev')?.addEventListener('click', () => slideUniversalModal(-1));
    document.getElementById('btnUnivModalNext')?.addEventListener('click', () => slideUniversalModal(1));
    document.getElementById('btnCloseUnivModal')?.addEventListener('click', closeUniversalModal);
    document.getElementById('modalRentDays')?.addEventListener('input', updateModalRentEstimate);
    document.getElementById('univModalOrderBtn')?.addEventListener('click', handleModalOrderOrBooking);
}

// --------------------------------------------------------------------------
// 2. SECTION SWITCHER & LOCATION
// --------------------------------------------------------------------------
function setShopFocusMode(isFocused, shopName = '') {
    const searchCard = document.getElementById('hubGlobalSearchCard');
    if (searchCard) searchCard.classList.toggle('is-hidden', isFocused);

    const titleEl = document.getElementById('hubTopbarTitle');
    if (titleEl && isFocused && shopName) {
        titleEl.innerHTML = `<i class="ri-store-2-line"></i> ${window.ApnaBazaar.escapeHtml(shopName)}`;
    }
}

function openSection(section, pushHistory = false) {
    currentSection = section;
    document.body.classList.toggle('ab-hub-noscroll', section === 'hub');
    if (pushHistory) window.ApnaBazaar.pushNavState({ section });

    setShopFocusMode(false);

    const titles = {
        hub: 'Apna Bazaar',
        shops: 'Shops',
        used: 'Used Items',
        rent: 'Rent Items',
        riders: 'Delivery Riders',
        orders: 'My Orders'
    };
    const titleEl = document.getElementById('hubTopbarTitle');
    if (titleEl) titleEl.innerHTML = `<i class="ri-store-2-line"></i> ${titles[section] || 'Apna Bazaar'}`;

    document.getElementById('hubChooserView')?.classList.toggle('is-hidden', section !== 'hub');
    ['shops', 'used', 'rent', 'riders', 'orders'].forEach(sec => {
        const cap = sec.charAt(0).toUpperCase() + sec.slice(1);
        document.getElementById(`section${cap}`)?.classList.toggle('is-hidden', sec !== section);
    });

    if (section === 'shops') {
        backToShopCategories();
    } else if (section === 'used') {
        backToUsedCategories();
    } else if (section === 'rent') {
        backToRentCategories();
    } else if (section === 'riders') {
        renderCustomerRiders();
    } else if (section === 'orders') {
        renderCustomerOrders();
    }
}

function initCitySelector() {
    const select = document.getElementById('userCitySelect');
    if (!select) return;
    select.innerHTML = '';
    window.ApnaBazaar.PAKISTAN_CITIES.forEach(city => {
        const opt = document.createElement('option');
        opt.value = city.toLowerCase();
        opt.innerText = city;
        if (city.toLowerCase() === currentCustomerCity.toLowerCase()) opt.selected = true;
        select.appendChild(opt);
    });
}

let currentShopCatKey = '', currentShopCatName = '';
let currentUsedCatKey = '', currentUsedCatName = '';
let currentRentCatKey = '', currentRentCatName = '';

function formatCityDisplay(city) {
    const c = String(city || 'Mianwali').trim();
    return c ? c.charAt(0).toUpperCase() + c.slice(1) : 'Mianwali';
}

function handleManualCityChange(selectedCity) {
    currentCustomerCity = formatCityDisplay(selectedCity);
    localStorage.setItem('apna_bazaar_customer_city', currentCustomerCity);

    // Immediately re-filter whichever section or search is currently open!
    const searchBox = document.getElementById('searchResultsContainer');
    if (searchBox && !searchBox.classList.contains('is-hidden')) {
        performSmartSearch();
    }
    if (currentSection === 'riders') {
        renderCustomerRiders();
    } else if (currentSection === 'shops' && !document.getElementById('shopListingView').classList.contains('is-hidden') && currentShopCatKey) {
        filterShopsByCategory(currentShopCatKey, currentShopCatName, true);
    } else if (currentSection === 'used' && !document.getElementById('usedListingView').classList.contains('is-hidden') && currentUsedCatKey) {
        filterUsedByCategory(currentUsedCatKey, currentUsedCatName, true);
    } else if (currentSection === 'rent' && !document.getElementById('rentListingView').classList.contains('is-hidden') && currentRentCatKey) {
        filterRentByCategory(currentRentCatKey, currentRentCatName, true);
    }
}

function detectCustomerLiveLocation() {
    const AB = window.ApnaBazaar;
    if (!navigator.geolocation) { AB.showToast('GPS available nahi hai.', 'error'); return; }
    const select = document.getElementById('userCitySelect');
    if (select) select.disabled = true;

    navigator.geolocation.getCurrentPosition(async (pos) => {
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
            const data = await res.json();
            const detected = data.address?.city || data.address?.town || data.address?.county || 'Mianwali';
            const match = AB.PAKISTAN_CITIES.find(c => detected.toLowerCase().includes(c.toLowerCase())) || detected;
            currentCustomerCity = match;
            localStorage.setItem('apna_bazaar_customer_city', match);
            let found = false;
            for (let i = 0; i < select.options.length; i++) {
                if (select.options[i].value.toLowerCase() === match.toLowerCase()) {
                    select.selectedIndex = i; found = true; break;
                }
            }
            if (!found) select.add(new Option(match, match.toLowerCase(), true, true), 0);
            AB.showToast(`City: ${match}`, 'success');
            handleManualCityChange(match);
        } catch (e) {
            AB.showToast('City manual select karein.', 'warning');
        } finally {
            if (select) select.disabled = false;
        }
    }, () => {
        AB.showToast('GPS denied.', 'warning');
        if (select) select.disabled = false;
    });
}

function filterByCustomerCity(items) {
    const city = String(currentCustomerCity || '').toLowerCase().trim();
    if (!city) return [...(items || [])];
    return (items || []).filter(item => {
        if (!item) return false;
        const itemCity = String(item.city || item.sellerCity || '').toLowerCase().trim();
        if (itemCity) {
            return itemCity === city || itemCity.includes(city) || city.includes(itemCity);
        }
        const addr = String(item.address || item.sellerAddress || '').toLowerCase();
        return addr.includes(city);
    });
}

// --------------------------------------------------------------------------
// 3. SMART SEARCH (STRICTLY WITHIN CUSTOMER'S SELECTED CITY)
// --------------------------------------------------------------------------
function performSmartSearch() {
    const AB = window.ApnaBazaar;
    const raw = (document.getElementById('globalSearchInput')?.value || '').trim();
    if (!raw) return;

    const q = raw.toLowerCase();
    const cleanQ = AB.cleanDigits(raw);

    const cityShops = filterByCustomerCity(AB.readJSON(AB.KEYS.SHOPS, []));
    const matchedShops = cityShops.filter(s =>
        (cleanQ.length >= 5 && AB.cleanDigits(s.phone).includes(cleanQ)) ||
        (s.name || '').toLowerCase().includes(q) || (s.address || '').toLowerCase().includes(q)
    );

    const matchedProducts = [];
    cityShops.forEach(shop => {
        AB.getShopProducts(shop).forEach(p => {
            if ((p.name || '').toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q)) {
                matchedProducts.push({ product: p, shop });
            }
        });
    });

    const matchedUsed = filterByCustomerCity(AB.readJSON(AB.KEYS.USED_ITEMS, [])).filter(u => (u.name || '').toLowerCase().includes(q));
    const matchedRent = filterByCustomerCity(AB.readJSON(AB.KEYS.RENT_ITEMS, [])).filter(r => (r.name || '').toLowerCase().includes(q));

    const container = document.getElementById('searchResultsContainer');
    const resultBox = document.getElementById('searchResultCard');

    if (matchedShops.length + matchedProducts.length + matchedUsed.length + matchedRent.length === 0) {
        AB.showToast(`${formatCityDisplay(currentCustomerCity)} mein koi result nahi mila.`, 'info');
        container.classList.add('is-hidden');
        return;
    }

    AB.pushNavState({ search: true });
    resultBox.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'ab-item-grid';

    matchedShops.forEach(shop => {
        const card = document.createElement('div');
        card.className = 'ab-item-card';
        card.innerHTML = `
            <div class="ab-thumb"><img src="${shop.frontPhoto || 'images/products/shopfront.jpeg'}" alt="${AB.escapeHtml(shop.name)}"></div>
            <div class="ab-card-body">
                <span class="ab-status-chip chip-blue">Shop</span>
                <div class="ab-card-title">${AB.escapeHtml(shop.name)}</div>
                <div class="ab-card-sub">${AB.escapeHtml(shop.city || shop.address || '')}</div>
            </div>
            <div class="ab-card-foot">
                <button type="button" class="ab-btn ab-btn-xs ab-btn-primary ab-btn-full">Open</button>
            </div>
        `;
        const openFn = () => {
            clearShopSearch();
            openedShopFromSearch = true;
            openSection('shops', false);
            openCustomerShopProducts(shop);
        };
        card.querySelector('.ab-thumb').onclick = openFn;
        card.querySelector('.ab-card-body').onclick = openFn;
        card.querySelector('button').onclick = openFn;
        grid.appendChild(card);
    });

    matchedProducts.slice(0, 8).forEach(({ product, shop }) => {
        const img = (product.images && product.images[0]) || product.image || 'images/products/shopfront.jpeg';
        const card = document.createElement('div');
        card.className = 'ab-item-card';
        card.innerHTML = `
            <div class="ab-thumb"><img src="${img}" alt="${AB.escapeHtml(product.name)}"></div>
            <div class="ab-card-body">
                <div class="ab-card-title">${AB.escapeHtml(product.name)}</div>
                <div class="ab-card-price">Rs. ${Number(product.price).toLocaleString()}</div>
                <div class="ab-card-sub">${AB.escapeHtml(shop.name)}</div>
            </div>
            <div class="ab-card-foot">
                <button type="button" class="ab-btn ab-btn-xs ab-btn-primary ab-btn-full">+ Cart</button>
            </div>
        `;
        card.querySelector('button').onclick = () => addItemToCart(product.name, product.price, product.unit || 'Piece', shop);
        grid.appendChild(card);
    });

    matchedUsed.forEach(item => {
        const card = document.createElement('div');
        card.className = 'ab-item-card';
        card.innerHTML = `
            <div class="ab-thumb"><img src="${(item.images && item.images[0]) || 'images/products/bike.jpg'}" alt="${AB.escapeHtml(item.name)}"></div>
            <div class="ab-card-body">
                <span class="ab-status-chip chip-amber">Used</span>
                <div class="ab-card-title">${AB.escapeHtml(item.name)}</div>
                <div class="ab-card-price">Rs. ${Number(item.price).toLocaleString()}</div>
            </div>
        `;
        card.onclick = () => openUsedItemDetail(item);
        grid.appendChild(card);
    });

    matchedRent.forEach(item => {
        const card = document.createElement('div');
        card.className = 'ab-item-card';
        card.innerHTML = `
            <div class="ab-thumb"><img src="${(item.images && item.images[0]) || 'images/products/hardwarq.png'}" alt="${AB.escapeHtml(item.name)}"></div>
            <div class="ab-card-body">
                <span class="ab-status-chip chip-purple">Rent</span>
                <div class="ab-card-title">${AB.escapeHtml(item.name)}</div>
                <div class="ab-card-price">Rs. ${Number(item.price).toLocaleString()}/d</div>
            </div>
        `;
        card.onclick = () => openRentItemDetail(item);
        grid.appendChild(card);
    });

    resultBox.appendChild(grid);
    container.classList.remove('is-hidden');
    document.body.classList.remove('ab-hub-noscroll');
    document.getElementById('btnClearSearch').classList.remove('is-hidden');
}

function clearShopSearch() {
    document.getElementById('globalSearchInput').value = '';
    document.getElementById('searchResultsContainer').classList.add('is-hidden');
    document.getElementById('btnClearSearch').classList.add('is-hidden');
    if (currentSection === 'hub') document.body.classList.add('ab-hub-noscroll');
}

// --------------------------------------------------------------------------
// 4. SHOPS — LIST-STYLE CATEGORY BUTTONS (ZERO COUNTS) + STOREFRONT HERO
// --------------------------------------------------------------------------
function renderCategoryListButtons(containerId, list, onSelect, filterInputId) {
    const grid = document.getElementById(containerId);
    if (!grid) return;
    grid.innerHTML = '';

    const q = (document.getElementById(filterInputId)?.value || '').trim().toLowerCase();
    const filtered = q ? list.filter(c => c.label.toLowerCase().includes(q) || c.key.toLowerCase().includes(q)) : list;

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="ab-empty">Koi category nahi mili.</div>`;
        return;
    }

    filtered.forEach(cat => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ab-cat-btn';
        btn.innerHTML = `
            <span class="ab-cat-btn-left">
                <span class="ab-cat-btn-ico"><i class="${cat.icon}"></i></span>
                <span class="ab-cat-btn-label">${cat.label}</span>
            </span>
            <i class="ri-arrow-right-s-line ab-cat-btn-chevron"></i>
        `;
        btn.addEventListener('click', () => onSelect(cat.key, cat.label));
        grid.appendChild(btn);
    });
}

function renderShopCategories() {
    renderCategoryListButtons('shopCategoriesGrid', shopCategories, filterShopsByCategory, 'shopCatFilterInput');
}

function filterShopsByCategory(catKey, catName, skipPush = false) {
    const AB = window.ApnaBazaar;
    openedShopFromSearch = false;
    currentShopCatKey = catKey;
    currentShopCatName = catName;
    if (!skipPush) AB.pushNavState({ view: 'shopList', catKey });

    document.getElementById('shopCategoryView').classList.add('is-hidden');
    document.getElementById('shopListingView').classList.remove('is-hidden');
    document.getElementById('singleShopProductsView').classList.add('is-hidden');
    document.getElementById('selectedShopCatTitle').innerText = `${catName} · ${formatCityDisplay(currentCustomerCity)}`;

    const container = document.getElementById('shopsListContainer');
    container.innerHTML = '';

    const cityShops = filterByCustomerCity(AB.readJSON(AB.KEYS.SHOPS, []).filter(s => s.category === catKey));
    if (cityShops.length === 0) {
        container.innerHTML = `<div class="ab-empty">${AB.escapeHtml(formatCityDisplay(currentCustomerCity))} mein is category ki abhi koi shop nahi hai.</div>`;
        return;
    }

    cityShops.forEach(shop => {
        const card = document.createElement('div');
        card.className = 'ab-item-card';
        card.innerHTML = `
            <div class="ab-thumb"><img src="${shop.frontPhoto || 'images/products/shopfront.jpeg'}" alt="${AB.escapeHtml(shop.name)}"></div>
            <div class="ab-card-body">
                <div class="ab-card-title">${AB.escapeHtml(shop.name)}</div>
                <div class="ab-card-sub">${AB.escapeHtml(shop.address || shop.city || '')}</div>
            </div>
            <div class="ab-card-foot">
                <button type="button" class="ab-btn ab-btn-xs ab-btn-primary ab-btn-full">Open Shop</button>
            </div>
        `;
        const openFn = () => openCustomerShopProducts(shop);
        card.querySelector('.ab-thumb').onclick = openFn;
        card.querySelector('.ab-card-body').onclick = openFn;
        card.querySelector('button').onclick = openFn;
        container.appendChild(card);
    });
}

function openCustomerShopProducts(shopObj) {
    const AB = window.ApnaBazaar;
    window.currentActiveShopObj = shopObj;
    AB.pushNavState({ view: 'shopProducts', shopId: shopObj.id });

    // Hide top global city/search bar while inside a shop until user goes Back
    setShopFocusMode(true, shopObj.name);

    document.getElementById('shopCategoryView').classList.add('is-hidden');
    document.getElementById('shopListingView').classList.add('is-hidden');
    document.getElementById('singleShopProductsView').classList.remove('is-hidden');
    document.getElementById('singleShopSearchInput').value = '';

    const frontImg = shopObj.frontPhoto || shopObj.shopImage || 'images/products/shopfront.jpeg';
    const ownerImg = shopObj.ownerPhoto || 'images/hamid.png';
    const waUrl = AB.buildWhatsAppUrl(shopObj.phone, `Assalam-o-Alaikum, ${shopObj.name}`);

    const hero = document.getElementById('singleShopHeaderInfo');
    hero.innerHTML = `
        <div class="ab-storefront-cover">
            <img src="${frontImg}" alt="${AB.escapeHtml(shopObj.name)}">
            <div class="ab-storefront-overlay">
                <h1>${AB.escapeHtml(shopObj.name)}</h1>
                <p><i class="ri-map-pin-line"></i> ${AB.escapeHtml(shopObj.address || shopObj.city || 'Pakistan')}</p>
            </div>
        </div>
        <div class="ab-storefront-owner">
            <div class="ab-storefront-owner-top">
                <div class="ab-storefront-owner-left">
                    <img src="${ownerImg}" class="ab-avatar" alt="${AB.escapeHtml(shopObj.ownerName || 'Owner')}">
                    <div class="ab-storefront-owner-meta">
                        <strong>${AB.escapeHtml(shopObj.ownerName || 'Shop Owner')}</strong>
                        <span><i class="ri-phone-line"></i> ${AB.escapeHtml(shopObj.phone || '---')}</span>
                    </div>
                </div>
                <button type="button" id="btnShareCurrentShop" class="ab-btn ab-btn-xs ab-btn-outline" style="flex-shrink:0;">
                    <i class="ri-share-forward-line"></i> Share
                </button>
            </div>
            <div class="ab-storefront-owner-actions ab-btn-row-equal">
                <a href="tel:${AB.cleanDigits(shopObj.phone)}" class="ab-btn ab-btn-sm ab-btn-primary">
                    <i class="ri-phone-line"></i> Call
                </a>
                <a href="${waUrl}" target="_blank" class="ab-btn ab-btn-sm ab-btn-whatsapp">
                    <i class="ri-whatsapp-line"></i> WhatsApp
                </a>
            </div>
        </div>
    `;

    hero.querySelector('#btnShareCurrentShop')?.addEventListener('click', () => {
        AB.shareContent({
            title: `${shopObj.name} — Apna Bazaar`,
            text: `🏪 *${shopObj.name}* (${shopObj.city || 'Pakistan'})\n📍 ${shopObj.address || ''}\n📞 ${shopObj.phone || ''}\n\nApna Bazaar par items dekhein aur order karein:`,
            url: 'https://apna-bazaar-pk.web.app/customer-home.html'
        });
    });

    loadShopProductsList();
    window.scrollTo({ top: 0, behavior: 'instant' });
}

function backToShopCategories() {
    setShopFocusMode(false);
    const titleEl = document.getElementById('hubTopbarTitle');
    if (titleEl) titleEl.innerHTML = `<i class="ri-store-2-line"></i> Shops`;
    document.getElementById('singleShopProductsView').classList.add('is-hidden');
    document.getElementById('shopListingView').classList.add('is-hidden');
    document.getElementById('shopCategoryView').classList.remove('is-hidden');
    renderShopCategories();
}

function backToShopListingFromProducts() {
    setShopFocusMode(false);
    const titleEl = document.getElementById('hubTopbarTitle');
    if (titleEl) titleEl.innerHTML = `<i class="ri-store-2-line"></i> Shops`;
    document.getElementById('singleShopProductsView').classList.add('is-hidden');
    document.getElementById('shopListingView').classList.remove('is-hidden');
}

function loadShopProductsList() {
    const AB = window.ApnaBazaar;
    const grid = document.getElementById('singleShopProductsGrid');
    const shopObj = window.currentActiveShopObj || {};
    let products = AB.getShopProducts(shopObj);
    const q = (document.getElementById('singleShopSearchInput')?.value || '').trim().toLowerCase();

    if (q) products = products.filter(p => (p.name || '').toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q));

    grid.innerHTML = '';
    if (products.length === 0) {
        grid.innerHTML = `<div class="ab-empty">Koi item nahi mili.</div>`;
        return;
    }

    const groups = {};
    products.forEach(p => {
        const cat = p.category || 'Items';
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push(p);
    });

    Object.keys(groups).forEach(cat => {
        const list = groups[cat];
        const expanded = expandedCategories[cat] || q.length > 0;
        const shown = (list.length > 4 && !expanded) ? list.slice(0, 4) : list;

        const sec = document.createElement('div');
        sec.className = 'ab-cat-group';
        sec.innerHTML = `<div class="ab-cat-group-head"><h4>${AB.escapeHtml(cat)}</h4></div>`;

        if (list.length > 4 && !q) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ab-btn ab-btn-xs ab-btn-outline';
            btn.innerText = expanded ? 'Less' : 'More';
            btn.onclick = () => { expandedCategories[cat] = !expanded; loadShopProductsList(); };
            sec.querySelector('.ab-cat-group-head').appendChild(btn);
        }

        const subgrid = document.createElement('div');
        subgrid.className = 'ab-item-grid';

        shown.forEach(prod => {
            const imgs = prod.images?.length ? prod.images : [prod.image || 'images/products/shopfront.jpeg'];
            const isOut = prod.stock === 'Out of Stock';
            const payload = {
                title: prod.name,
                price: `Rs. ${Number(prod.price).toLocaleString()} / ${prod.unit || 'Pc'}`,
                numericPrice: parseFloat(prod.price) || 0,
                unit: prod.unit || 'Piece',
                category: prod.category || 'General',
                status: prod.stock || 'Available',
                description: prod.description || '',
                images: imgs,
                sellerName: shopObj.ownerName || shopObj.name,
                phone: shopObj.phone,
                location: shopObj.address || shopObj.city || '',
                type: 'shop',
                shopObj
            };

            const inCartItem = (AB.cleanDigits(currentCartShopPhone) === AB.cleanDigits(shopObj.phone))
                ? customerCart.find(c => c.name === prod.name)
                : null;
            const cartBtnLabel = isOut ? 'Out' : (inCartItem ? `In Cart (${inCartItem.qty}) +` : '+ Cart');

            const card = document.createElement('div');
            card.className = 'ab-item-card';
            card.innerHTML = `
                <div class="ab-thumb"><img src="${imgs[0]}" alt="${AB.escapeHtml(prod.name)}"></div>
                <div class="ab-card-body">
                    <div class="ab-card-title">${AB.escapeHtml(prod.name)}</div>
                    <div class="ab-card-price">Rs. ${Number(prod.price).toLocaleString()}</div>
                    <div class="ab-card-sub">${AB.escapeHtml(prod.unit || '')}</div>
                </div>
                <div class="ab-card-foot">
                    <button type="button" class="ab-btn ab-btn-xs ${isOut ? 'ab-btn-outline' : (inCartItem ? 'ab-btn-whatsapp' : 'ab-btn-primary')} ab-btn-full" ${isOut ? 'disabled' : ''}>
                        ${cartBtnLabel}
                    </button>
                </div>
            `;
            card.querySelector('.ab-thumb').onclick = () => openUniversalDetailModal(payload);
            card.querySelector('.ab-card-body').onclick = () => openUniversalDetailModal(payload);
            if (!isOut) {
                card.querySelector('button').onclick = () => {
                    addItemToCart(prod.name, prod.price, prod.unit || 'Piece', shopObj);
                    loadShopProductsList();
                };
            }
            subgrid.appendChild(card);
        });

        sec.appendChild(subgrid);
        grid.appendChild(sec);
    });
}

// --------------------------------------------------------------------------
// 5. USED & RENT — LIST-STYLE CATEGORY BUTTONS (ZERO COUNTS)
// --------------------------------------------------------------------------
function renderUsedCategories() {
    renderCategoryListButtons('usedCategoriesGrid', usedCategories, filterUsedByCategory, 'usedCatFilterInput');
}

function openUsedItemDetail(product) {
    openUniversalDetailModal({
        title: product.name,
        price: `Rs. ${Number(product.price).toLocaleString()}`,
        numericPrice: parseFloat(product.price) || 0,
        category: product.category,
        condition: product.condition || 'Used',
        status: product.status || 'Available',
        description: product.description || '',
        images: product.images?.length ? product.images : ['images/products/bike.jpg'],
        sellerName: product.sellerName || 'Seller',
        phone: product.sellerPhone || '---',
        location: product.sellerCity || 'Pakistan',
        city: product.sellerCity || currentCustomerCity,
        type: 'used'
    });
}

function filterUsedByCategory(catKey, catName, skipPush = false) {
    const AB = window.ApnaBazaar;
    currentUsedCatKey = catKey;
    currentUsedCatName = catName;
    if (!skipPush) AB.pushNavState({ view: 'usedList', catKey });
    document.getElementById('usedCategoryView').classList.add('is-hidden');
    document.getElementById('usedListingView').classList.remove('is-hidden');
    document.getElementById('selectedUsedCatTitle').innerText = `${catName} · ${formatCityDisplay(currentCustomerCity)}`;

    const container = document.getElementById('usedItemsListContainer');
    container.innerHTML = '';
    const cityItems = filterByCustomerCity(AB.readJSON(AB.KEYS.USED_ITEMS, []).filter(i => i.category === catKey));
    if (cityItems.length === 0) {
        container.innerHTML = `<div class="ab-empty">${AB.escapeHtml(formatCityDisplay(currentCustomerCity))} mein is category ka abhi koi used item nahi hai.</div>`;
        return;
    }

    cityItems.forEach(p => {
        const card = document.createElement('div');
        card.className = 'ab-item-card';
        card.innerHTML = `
            <div class="ab-thumb"><img src="${(p.images && p.images[0]) || 'images/products/bike.jpg'}" alt="${AB.escapeHtml(p.name)}"></div>
            <div class="ab-card-body">
                <div class="ab-card-title">${AB.escapeHtml(p.name)}</div>
                <div class="ab-card-price">Rs. ${Number(p.price).toLocaleString()}</div>
                <div class="ab-card-sub">${AB.escapeHtml(p.sellerCity || '')}</div>
            </div>
            <div class="ab-card-foot">
                <div class="ab-btn-row-equal">
                    <button type="button" class="ab-btn ab-btn-xs ab-btn-primary">View</button>
                    <a href="${AB.buildWhatsAppUrl(p.sellerPhone, `Assalam-o-Alaikum, ${p.name}`)}" target="_blank" class="ab-btn ab-btn-xs ab-btn-whatsapp"><i class="ri-whatsapp-line"></i></a>
                </div>
            </div>
        `;
        card.querySelector('.ab-thumb').onclick = () => openUsedItemDetail(p);
        card.querySelector('.ab-card-body').onclick = () => openUsedItemDetail(p);
        card.querySelector('button').onclick = () => openUsedItemDetail(p);
        container.appendChild(card);
    });
}

function backToUsedCategories() {
    document.getElementById('usedListingView').classList.add('is-hidden');
    document.getElementById('usedCategoryView').classList.remove('is-hidden');
    renderUsedCategories();
}

function renderRentCategories() {
    renderCategoryListButtons('rentCategoriesGrid', rentCategories, filterRentByCategory, 'rentCatFilterInput');
}

function openRentItemDetail(product) {
    const pPrice = parseFloat(product.price) || 0;
    const pSec = parseFloat(product.security) || 0;
    openUniversalDetailModal({
        title: product.name,
        price: `Rs. ${pPrice.toLocaleString()} / Day`,
        numericPrice: pPrice,
        securityNum: pSec,
        security: `Rs. ${pSec.toLocaleString()}`,
        status: product.status || 'Available',
        category: product.category,
        description: product.details || product.description || '',
        images: product.images?.length ? product.images : ['images/products/hardwarq.png'],
        sellerName: product.sellerName || 'Provider',
        phone: product.sellerPhone || '---',
        location: product.sellerCity || 'Pakistan',
        city: product.sellerCity || currentCustomerCity,
        type: 'rent'
    });
}

function filterRentByCategory(catKey, catName, skipPush = false) {
    const AB = window.ApnaBazaar;
    currentRentCatKey = catKey;
    currentRentCatName = catName;
    if (!skipPush) AB.pushNavState({ view: 'rentList', catKey });
    document.getElementById('rentCategoryView').classList.add('is-hidden');
    document.getElementById('rentListingView').classList.remove('is-hidden');
    document.getElementById('selectedRentCatTitle').innerText = `${catName} · ${formatCityDisplay(currentCustomerCity)}`;

    const container = document.getElementById('rentItemsListContainer');
    container.innerHTML = '';
    const cityItems = filterByCustomerCity(AB.readJSON(AB.KEYS.RENT_ITEMS, []).filter(i => i.category === catKey));
    if (cityItems.length === 0) {
        container.innerHTML = `<div class="ab-empty">${AB.escapeHtml(formatCityDisplay(currentCustomerCity))} mein is category ka abhi koi rent item nahi hai.</div>`;
        return;
    }

    cityItems.forEach(p => {
        const card = document.createElement('div');
        card.className = 'ab-item-card';
        card.innerHTML = `
            <div class="ab-thumb"><img src="${(p.images && p.images[0]) || 'images/products/hardwarq.png'}" alt="${AB.escapeHtml(p.name)}"></div>
            <div class="ab-card-body">
                <div class="ab-card-title">${AB.escapeHtml(p.name)}</div>
                <div class="ab-card-price">Rs. ${Number(p.price).toLocaleString()}/d</div>
                <div class="ab-card-sub">${AB.escapeHtml(p.sellerCity || '')}</div>
            </div>
            <div class="ab-card-foot">
                <div class="ab-btn-row-equal">
                    <button type="button" class="ab-btn ab-btn-xs ab-btn-primary">Rent</button>
                    <a href="${AB.buildWhatsAppUrl(p.sellerPhone, `Assalam-o-Alaikum, ${p.name}`)}" target="_blank" class="ab-btn ab-btn-xs ab-btn-whatsapp"><i class="ri-whatsapp-line"></i></a>
                </div>
            </div>
        `;
        card.querySelector('.ab-thumb').onclick = () => openRentItemDetail(p);
        card.querySelector('.ab-card-body').onclick = () => openRentItemDetail(p);
        card.querySelector('button').onclick = () => openRentItemDetail(p);
        container.appendChild(card);
    });
}

function backToRentCategories() {
    document.getElementById('rentListingView').classList.add('is-hidden');
    document.getElementById('rentCategoryView').classList.remove('is-hidden');
    renderRentCategories();
}

// --------------------------------------------------------------------------
// 6. RIDERS
// --------------------------------------------------------------------------
function renderCustomerRiders() {
    const AB = window.ApnaBazaar;
    const grid = document.getElementById('customerRidersGrid');
    const riders = AB.getAvailableNearbyRiders(currentCustomerCity, activeRidersTabFilter);
    if (riders.length === 0) { grid.innerHTML = `<div class="ab-empty">Koi available rider nahi mila.</div>`; return; }

    grid.innerHTML = '';
    riders.forEach(rider => {
        const isNear = (rider.city || '').toLowerCase().includes(currentCustomerCity.toLowerCase());
        const waUrl = AB.buildWhatsAppUrl(rider.phone, AB.buildRiderRequestWhatsApp(rider, { customerCity: currentCustomerCity }));
        const card = document.createElement('div');
        card.className = `ab-rider-card ${isNear ? 'is-nearest' : ''}`;
        card.innerHTML = `
            <div class="ab-rider-head">
                <img src="${rider.profileImage || 'images/hamid.png'}" class="ab-avatar" style="width:46px;height:46px;" alt="${AB.escapeHtml(rider.name)}">
                <div style="min-width:0; flex:1;">
                    <div class="ab-card-title">${AB.escapeHtml(rider.name)} <span class="ab-verified-pill"><i class="ri-verified-badge-fill"></i> Verified</span></div>
                    <div class="ab-card-sub">${AB.escapeHtml(rider.vehicle || 'Bike')} · ${AB.escapeHtml(rider.serviceType)}</div>
                    <div class="ab-card-sub">${AB.escapeHtml(rider.city)} · Rs. ${rider.baseRate}+</div>
                </div>
                ${isNear ? '<span class="ab-status-chip chip-blue">Near</span>' : ''}
            </div>
            <div class="ab-btn-row-equal">
                <a href="tel:${AB.cleanDigits(rider.phone)}" class="ab-btn ab-btn-sm ab-btn-primary"><i class="ri-phone-line"></i> Call</a>
                <a href="${waUrl}" target="_blank" class="ab-btn ab-btn-sm ab-btn-whatsapp"><i class="ri-whatsapp-line"></i> WhatsApp</a>
            </div>
        `;
        grid.appendChild(card);
    });
}

// --------------------------------------------------------------------------
// 7. CART, CHECKOUT & NEARBY RIDERS
// --------------------------------------------------------------------------
function prefillCheckoutCustomerProfile() {
    const p = window.ApnaBazaar.getCustomerProfile();
    if (p.name) document.getElementById('checkoutCustName').value = p.name;
    if (p.phone) document.getElementById('checkoutCustPhone').value = p.phone;
    if (p.address) document.getElementById('checkoutCustAddress').value = p.address;
}

function addItemToCart(name, price, unit, shopObj) {
    const AB = window.ApnaBazaar;
    const shopPhone = shopObj?.phone || '';
    const shopName = shopObj?.name || '';

    if (customerCart.length > 0 && currentCartShopPhone && AB.cleanDigits(currentCartShopPhone) !== AB.cleanDigits(shopPhone)) {
        if (!confirm(`Clear cart from '${currentCartShopName}'?`)) return;
        customerCart = [];
    }

    currentCartShopId = shopObj?.id || '';
    currentCartShopPhone = shopPhone;
    currentCartShopName = shopName;
    currentCartShopAddress = shopObj?.address || '';
    currentCartShopCity = shopObj?.city || currentCustomerCity;

    localStorage.setItem('apna_bazaar_cart_shop_id', currentCartShopId);
    localStorage.setItem(AB.KEYS.CART_SHOP_PHONE, shopPhone);
    localStorage.setItem(AB.KEYS.CART_SHOP_NAME, shopName);
    localStorage.setItem(AB.KEYS.CART_SHOP_ADDRESS, currentCartShopAddress);
    localStorage.setItem(AB.KEYS.CART_SHOP_CITY, currentCartShopCity);

    const existing = customerCart.find(i => i.name === name);
    if (existing) existing.qty += 1;
    else customerCart.push({ name, price: parseFloat(price) || 0, unit: unit || 'Pc', qty: 1 });

    saveCart();
    AB.showToast(`${name} added`, 'success', 1800);
}

function saveCart() {
    localStorage.setItem(window.ApnaBazaar.KEYS.CART, JSON.stringify(customerCart));
    updateCartBadge();
    renderCartList();
}

function updateCartBadge() {
    const badge = document.getElementById('cartCountBadge');
    if (badge) badge.innerText = customerCart.reduce((s, i) => s + i.qty, 0);
}

function openCartModal() {
    prefillCheckoutCustomerProfile();
    renderCartList();
    window.ApnaBazaar.pushNavState({ modal: 'cart' });
    document.getElementById('cartModal').classList.add('is-active');
}

function closeCartModal() {
    document.getElementById('cartModal').classList.remove('is-active');
}

function renderCartList() {
    const AB = window.ApnaBazaar;
    const listEl = document.getElementById('cartItemsList');
    document.getElementById('cartShopNameDisplay').innerText = currentCartShopName || '---';

    if (customerCart.length === 0) {
        listEl.innerHTML = `<div class="ab-empty">Cart khali hai.</div>`;
        document.getElementById('cartTotalPrice').innerText = 'Rs. 0';
        return;
    }

    let total = 0;
    listEl.innerHTML = '';
    customerCart.forEach((item, idx) => {
        const sub = item.price * item.qty;
        total += sub;
        const row = document.createElement('div');
        row.className = 'ab-cart-row';
        row.innerHTML = `
            <div style="min-width:0;">
                <div class="ab-card-title">${AB.escapeHtml(item.name)}</div>
                <div class="ab-card-sub">Rs. ${item.price} × ${item.qty} = Rs. ${sub.toLocaleString()}</div>
            </div>
            <div class="ab-qty-bar">
                <button type="button" class="ab-qty-btn btn-minus">-</button>
                <strong style="font-size:13px; min-width:16px; text-align:center;">${item.qty}</strong>
                <button type="button" class="ab-qty-btn btn-plus">+</button>
                <button type="button" class="ab-qty-btn btn-del" style="color:var(--red);"><i class="ri-delete-bin-line"></i></button>
            </div>
        `;
        row.querySelector('.btn-minus').onclick = () => { customerCart[idx].qty--; if (customerCart[idx].qty <= 0) customerCart.splice(idx, 1); saveCart(); };
        row.querySelector('.btn-plus').onclick = () => { customerCart[idx].qty++; saveCart(); };
        row.querySelector('.btn-del').onclick = () => { customerCart.splice(idx, 1); if (!customerCart.length) clearCartStorage(); saveCart(); };
        listEl.appendChild(row);
    });
    document.getElementById('cartTotalPrice').innerText = AB.formatCurrency(total);
}

function clearCartStorage() {
    const AB = window.ApnaBazaar;
    customerCart = [];
    currentCartShopId = '';
    currentCartShopPhone = ''; currentCartShopName = ''; currentCartShopAddress = ''; currentCartShopCity = '';
    localStorage.setItem(AB.KEYS.CART, '[]');
    localStorage.removeItem('apna_bazaar_cart_shop_id');
    localStorage.removeItem(AB.KEYS.CART_SHOP_PHONE);
    localStorage.removeItem(AB.KEYS.CART_SHOP_NAME);
    localStorage.removeItem(AB.KEYS.CART_SHOP_ADDRESS);
    localStorage.removeItem(AB.KEYS.CART_SHOP_CITY);
    updateCartBadge();
}

function placeOrderAndOpenRiders() {
    const AB = window.ApnaBazaar;
    if (customerCart.length === 0) { AB.showToast('Cart khali hai.', 'warning'); return; }

    const name = document.getElementById('checkoutCustName').value.trim();
    const phone = document.getElementById('checkoutCustPhone').value.trim();
    const address = document.getElementById('checkoutCustAddress').value.trim();
    const deliveryMode = document.getElementById('checkoutDeliveryMode').value;
    const notes = document.getElementById('checkoutOrderNote').value.trim();

    if (!name || !/^03\d{9}$/.test(phone) || !address) {
        AB.showToast('Naam, 11-digit Phone aur Address likhein.', 'error');
        return;
    }

    AB.saveCustomerProfile({ name, phone, address, city: currentCustomerCity });

    const newOrder = AB.createOrder({
        type: 'shop',
        shopId: currentCartShopId,
        shopName: currentCartShopName,
        shopPhone: currentCartShopPhone,
        shopAddress: currentCartShopAddress || currentCustomerCity,
        shopCity: currentCartShopCity || currentCustomerCity,
        customerName: name,
        customerPhone: phone,
        customerAddress: address,
        customerCity: currentCustomerCity,
        deliveryMode,
        notes,
        items: customerCart
    });

    clearCartStorage();
    closeCartModal();
    updateOrdersCountBadges();
    AB.showToast(`Order #${newOrder.id} placed!`, 'success');
    openPostOrderRidersModal(newOrder);
}

function openPostOrderRidersModal(order) {
    const AB = window.ApnaBazaar;
    activeSuccessOrder = order;
    activeModalRiderFilter = 'all';
    document.querySelectorAll('[data-modal-rider-filter]').forEach(b => b.classList.toggle('active', b.getAttribute('data-modal-rider-filter') === 'all'));

    document.getElementById('orderSuccessSummary').innerHTML = `
        <span>#${AB.escapeHtml(order.id)} · ${AB.escapeHtml(order.shopName)}</span>
        <span>${AB.formatCurrency(order.totalBill)}</span>
    `;
    document.getElementById('btnPostOrderWaShop').href = AB.buildWhatsAppUrl(order.shopPhone, AB.buildOrderWhatsAppToShop(order));

    renderPostOrderNearbyRiders();
    AB.pushNavState({ modal: 'orderSuccess' });
    document.getElementById('orderSuccessRidersModal').classList.add('is-active');
}

function renderPostOrderNearbyRiders() {
    const AB = window.ApnaBazaar;
    const list = document.getElementById('modalNearbyRidersList');
    const city = activeSuccessOrder?.customerCity || currentCustomerCity;
    const riders = AB.getAvailableNearbyRiders(city, activeModalRiderFilter);

    if (riders.length === 0) { list.innerHTML = `<div class="ab-empty">Koi rider online nahi hai.</div>`; return; }

    list.innerHTML = '';
    riders.forEach(rider => {
        const isSelected = activeSuccessOrder.rider && AB.cleanDigits(activeSuccessOrder.rider.phone) === AB.cleanDigits(rider.phone);
        const waUrl = AB.buildWhatsAppUrl(rider.phone, AB.buildRiderRequestWhatsApp(rider, activeSuccessOrder));
        const card = document.createElement('div');
        card.className = 'ab-rider-card';
        card.innerHTML = `
            <div class="ab-rider-head">
                <img src="${rider.profileImage || 'images/hamid.png'}" class="ab-avatar" style="width:42px;height:42px;" alt="${AB.escapeHtml(rider.name)}">
                <div style="min-width:0;flex:1;">
                    <div class="ab-card-title">${AB.escapeHtml(rider.name)} <span class="ab-verified-pill"><i class="ri-verified-badge-fill"></i> Verified</span></div>
                    <div class="ab-card-sub">${AB.escapeHtml(rider.vehicle || 'Bike')} · ${AB.escapeHtml(rider.city)} · Rs.${rider.baseRate}+</div>
                </div>
                ${isSelected ? '<span class="ab-status-chip chip-green">Selected</span>' : ''}
            </div>
            <div class="ab-btn-row-3">
                <a href="tel:${AB.cleanDigits(rider.phone)}" class="ab-btn ab-btn-xs ab-btn-primary"><i class="ri-phone-line"></i> Call</a>
                <a href="${waUrl}" target="_blank" class="ab-btn ab-btn-xs ab-btn-whatsapp"><i class="ri-whatsapp-line"></i> WA</a>
                <button type="button" class="ab-btn ab-btn-xs ab-btn-purple btn-select-r">${isSelected ? 'Done' : 'Select'}</button>
            </div>
        `;
        card.querySelector('.btn-select-r').onclick = () => {
            activeSuccessOrder = AB.assignRiderToOrder(activeSuccessOrder.id, rider) || activeSuccessOrder;
            AB.showToast(`Rider: ${rider.name}`, 'success');
            renderPostOrderNearbyRiders();
            renderCustomerOrders();
        };
        list.appendChild(card);
    });
}

// --------------------------------------------------------------------------
// 8. MY ORDERS & TRACKING
// --------------------------------------------------------------------------
function updateOrdersCountBadges() {
    const activeCount = window.ApnaBazaar.getCustomerOwnOrders().filter(o => !['delivered', 'cancelled'].includes(o.status)).length;
    const el = document.getElementById('headerOrdersBadge');
    if (el) { el.innerText = activeCount; el.classList.toggle('is-hidden', activeCount === 0); }
}

function renderCustomerOrders() {
    const AB = window.ApnaBazaar;
    updateOrdersCountBadges();

    const all = AB.getCustomerOwnOrders();
    const container = document.getElementById('customerOrdersList');
    let list = all;
    if (activeCustOrderFilter === 'active') list = all.filter(o => !['delivered', 'cancelled'].includes(o.status));
    if (activeCustOrderFilter === 'delivered') list = all.filter(o => o.status === 'delivered');

    if (list.length === 0) { container.innerHTML = `<div class="ab-empty">Koi order nahi mila.</div>`; return; }

    const steps = [
        { label: 'Placed', step: 1, icon: 'ri-file-list-line' },
        { label: 'Accepted', step: 2, icon: 'ri-thumb-up-line' },
        { label: 'Ready', step: 3, icon: 'ri-gift-2-line' },
        { label: 'On Way', step: 4, icon: 'ri-motorbike-line' },
        { label: 'Done', step: 5, icon: 'ri-check-double-line' }
    ];

    container.innerHTML = '';
    list.forEach(order => {
        const meta = AB.getStatusMeta(order.status);
        const curStep = meta.step || 1;

        const card = document.createElement('div');
        card.className = 'ab-order-card';
        card.innerHTML = `
            <div class="ab-order-top">
                <div>
                    <strong style="font-size:14px;">#${AB.escapeHtml(order.id)} · ${AB.escapeHtml(order.shopName)}</strong>
                    <div class="ab-card-sub">${AB.formatDateTime(order.createdAt)}</div>
                </div>
                <span class="ab-status-chip ${meta.chip}"><i class="${meta.icon}"></i> ${meta.label}</span>
            </div>

            <div class="ab-stepper">
                ${steps.map(st => `
                    <div class="ab-step ${st.step < curStep ? 'done' : (st.step === curStep ? 'now' : '')}">
                        <span class="ab-step-dot"><i class="${st.icon}"></i></span>
                        <span>${st.label}</span>
                    </div>
                `).join('')}
            </div>

            <div class="ab-table-wrap">
                <table class="ab-table">
                    <thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Total</th></tr></thead>
                    <tbody>
                        ${order.items.map(it => `
                            <tr>
                                <td>${AB.escapeHtml(it.name)}</td>
                                <td>${it.qty}</td>
                                <td>Rs.${Number(it.price).toLocaleString()}</td>
                                <td><strong>Rs.${((Number(it.price) || 0) * (Number(it.qty) || 1)).toLocaleString()}</strong></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            ${order.shopNote ? `<div class="ab-meta-box"><span><i class="ri-chat-3-line"></i> ${AB.escapeHtml(order.shopNote)}</span></div>` : ''}

            <div class="ab-total-bar">
                <span>Total Bill</span>
                <span>${AB.formatCurrency(order.totalBill)}</span>
            </div>

            ${order.rider ? `
                <div class="ab-rider-strip">
                    <span><i class="ri-motorbike-line"></i> <strong>${AB.escapeHtml(order.rider.name)}</strong> (${AB.escapeHtml(order.rider.vehicle)}) · ${AB.escapeHtml(order.rider.phone)}</span>
                    <div class="ab-btn-row">
                        <a href="tel:${AB.cleanDigits(order.rider.phone)}" class="ab-btn ab-btn-xs ab-btn-primary"><i class="ri-phone-line"></i></a>
                        <a href="${AB.buildWhatsAppUrl(order.rider.phone, AB.buildRiderRequestWhatsApp(order.rider, order))}" target="_blank" class="ab-btn ab-btn-xs ab-btn-whatsapp"><i class="ri-whatsapp-line"></i></a>
                    </div>
                </div>
            ` : ''}

            <div class="ab-btn-row">
                ${order.status !== 'delivered' && order.status !== 'cancelled' ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-purple btn-o-rider"><i class="ri-motorbike-line"></i> Rider</button>` : ''}
                <a href="${AB.buildWhatsAppUrl(order.shopPhone, AB.buildOrderWhatsAppToShop(order))}" target="_blank" class="ab-btn ab-btn-sm ab-btn-whatsapp"><i class="ri-whatsapp-line"></i> Seller</a>
                ${['ready', 'dispatched'].includes(order.status) ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-primary btn-o-done"><i class="ri-check-double-line"></i> Received</button>` : ''}
            </div>
        `;

        card.querySelector('.btn-o-rider')?.addEventListener('click', () => openPostOrderRidersModal(order));
        card.querySelector('.btn-o-done')?.addEventListener('click', () => {
            AB.updateOrderStatus(order.id, 'delivered');
            AB.showToast('Order Delivered!', 'success');
            renderCustomerOrders();
        });
        container.appendChild(card);
    });
}

// --------------------------------------------------------------------------
// 9. DETAIL MODAL
// --------------------------------------------------------------------------
function openUniversalDetailModal(data) {
    const AB = window.ApnaBazaar;
    activeModalPayload = data;
    activeModalImages = data.images?.length ? data.images : ['images/products/shopfront.jpeg'];
    activeModalImgIndex = 0;

    document.getElementById('univModalMainImg').src = activeModalImages[0];
    document.getElementById('univModalTitle').innerText = data.title || '';
    document.getElementById('univModalPrice').innerText = data.price || '';
    document.getElementById('univModalCategory').innerText = data.category || '';
    document.getElementById('univModalDesc').innerText = data.description || '';

    const specs = document.getElementById('univModalExtraSpecs');
    specs.innerHTML = [
        data.condition ? `Condition: <strong>${AB.escapeHtml(data.condition)}</strong>` : '',
        data.security ? `Security: <strong>${AB.escapeHtml(data.security)}</strong>` : ''
    ].filter(Boolean).join(' · ');

    const rentCalc = document.getElementById('univModalRentCalc');
    if (data.type === 'rent') {
        rentCalc.classList.remove('is-hidden');
        document.getElementById('modalRentDays').value = 1;
        updateModalRentEstimate();
    } else {
        rentCalc.classList.add('is-hidden');
    }

    const orderBtn = document.getElementById('univModalOrderBtn');
    if (data.type === 'shop' && data.status !== 'Out of Stock') {
        orderBtn.classList.remove('is-hidden');
        orderBtn.innerHTML = `<i class="ri-shopping-cart-2-line"></i> Add to Cart`;
    } else if (data.type === 'used' && data.status !== 'Sold') {
        orderBtn.classList.remove('is-hidden');
        orderBtn.innerHTML = `<i class="ri-shopping-bag-3-line"></i> Buy & Find Rider`;
    } else if (data.type === 'rent' && data.status !== 'Rented Out') {
        orderBtn.classList.remove('is-hidden');
        orderBtn.innerHTML = `<i class="ri-calendar-check-line"></i> Book Rent & Rider`;
    } else {
        orderBtn.classList.add('is-hidden');
    }

    document.getElementById('univModalOwnerName').innerText = data.sellerName || '';
    document.getElementById('univModalLocation').innerText = data.location || '';
    document.getElementById('univModalPhone').innerText = data.phone || '';
    document.getElementById('univModalCallBtn').href = `tel:${AB.cleanDigits(data.phone)}`;
    document.getElementById('univModalWaBtn').href = AB.buildWhatsAppUrl(data.phone, `Assalam-o-Alaikum, ${data.title}`);

    const thumbs = document.getElementById('univModalThumbnails');
    thumbs.innerHTML = '';
    if (activeModalImages.length > 1) {
        activeModalImages.forEach((src, i) => {
            const img = document.createElement('img');
            img.src = src;
            img.className = `ab-thumb-mini ${i === 0 ? 'active' : ''}`;
            img.onclick = () => selectModalImage(i);
            thumbs.appendChild(img);
        });
        thumbs.classList.remove('is-hidden');
    } else {
        thumbs.classList.add('is-hidden');
    }

    AB.pushNavState({ modal: 'detail' });
    document.getElementById('universalDetailModal').classList.add('is-active');
}

function updateModalRentEstimate() {
    if (!activeModalPayload || activeModalPayload.type !== 'rent') return;
    const days = Math.max(1, parseInt(document.getElementById('modalRentDays')?.value, 10) || 1);
    const total = (days * (activeModalPayload.numericPrice || 0)) + (activeModalPayload.securityNum || 0);
    document.getElementById('modalRentTotalOut').innerText = `Rs. ${total.toLocaleString()}`;
}

function handleModalOrderOrBooking() {
    const AB = window.ApnaBazaar;
    if (!activeModalPayload) return;

    if (activeModalPayload.type === 'shop') {
        addItemToCart(activeModalPayload.title, activeModalPayload.numericPrice, activeModalPayload.unit, activeModalPayload.shopObj);
        closeUniversalModal();
        return;
    }

    const p = AB.getCustomerProfile();
    const name = p.name || prompt('Naam:', 'Customer');
    if (!name) return;
    const phone = p.phone || prompt('Phone (03XXXXXXXXX):', '03001234567');
    if (!phone) return;
    const address = p.address || prompt('Address:', currentCustomerCity);
    if (!address) return;

    AB.saveCustomerProfile({ name, phone: AB.formatPhone(phone), address, city: currentCustomerCity });

    const isRent = activeModalPayload.type === 'rent';
    const days = isRent ? Math.max(1, parseInt(document.getElementById('modalRentDays')?.value, 10) || 1) : 1;
    const order = AB.createOrder({
        type: activeModalPayload.type,
        shopName: activeModalPayload.sellerName,
        shopPhone: activeModalPayload.phone,
        shopAddress: activeModalPayload.location,
        shopCity: activeModalPayload.city || currentCustomerCity,
        customerName: name,
        customerPhone: AB.formatPhone(phone),
        customerAddress: address,
        customerCity: currentCustomerCity,
        deliveryMode: 'rider',
        extraFee: isRent ? (activeModalPayload.securityNum || 0) : 0,
        items: [{ name: activeModalPayload.title, price: activeModalPayload.numericPrice || 0, unit: isRent ? 'Day' : 'Used', qty: days }]
    });

    closeUniversalModal();
    updateOrdersCountBadges();
    AB.showToast(`Order #${order.id} placed!`, 'success');
    openPostOrderRidersModal(order);
}

function selectModalImage(i) {
    activeModalImgIndex = i;
    document.getElementById('univModalMainImg').src = activeModalImages[i];
    Array.from(document.getElementById('univModalThumbnails').children).forEach((el, idx) => el.classList.toggle('active', idx === i));
}

function slideUniversalModal(dir) {
    if (activeModalImages.length <= 1) return;
    selectModalImage((activeModalImgIndex + dir + activeModalImages.length) % activeModalImages.length);
}

function closeUniversalModal() {
    document.getElementById('universalDetailModal').classList.remove('is-active');
}
