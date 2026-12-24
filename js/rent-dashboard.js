let activeRentSeller = null;
let currentRentSellerItems = [];
let selectedRentImagesBase64 = [];
let editingRentIndex = null;
let activeRentTab = 'items';

document.addEventListener('DOMContentLoaded', () => {
    window.ApnaBazaar.initNavigation({
        isHome: false,
        onBack: () => {
            if (activeRentTab !== 'items') { switchRentTab('items'); return true; }
            return false;
        }
    });

    loadRentSellerDetails();
    if (!activeRentSeller) return;
    populateRentCategoriesDropdown();
    loadSellerRentItems();
    calculateRentTotal();
    bindRentDashboardEvents();
    renderRentOrders();

    window.addEventListener('apnabazaar:sync', (e) => {
        if (e.detail?.collection === 'orders') renderRentOrders();
    });
});

function populateRentCategoriesDropdown() {
    const sel = document.getElementById('rentItemCategory');
    if (!sel) return;
    sel.innerHTML = `<option value="" disabled selected>Select Category</option>`;
    window.ApnaBazaar.RENT_CATEGORIES.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.key; opt.innerText = c.label;
        sel.appendChild(opt);
    });
}

function bindRentDashboardEvents() {
    document.getElementById('rentTabItems')?.addEventListener('click', () => switchRentTab('items'));
    document.getElementById('rentTabOrders')?.addEventListener('click', () => switchRentTab('orders'));

    ['calcDays', 'calcRate', 'calcSecurity'].forEach(id => document.getElementById(id)?.addEventListener('input', calculateRentTotal));

    const dropzone = document.getElementById('rentItemDropzone');
    const input = document.getElementById('rentItemImagesInput');
    if (dropzone && input) {
        dropzone.onclick = () => input.click();
        input.onchange = async (e) => {
            const AB = window.ApnaBazaar;
            const maxImgs = AB.MAX_ITEM_IMAGES || 3;
            for (const f of Array.from(e.target.files || [])) {
                if (selectedRentImagesBase64.length >= maxImgs) {
                    AB.showToast(`Ek item ke liye maximum ${maxImgs} photos allowed hain.`, 'warning');
                    break;
                }
                const img = await AB.compressImageFile(f, { maxWidth: 1080, maxHeight: 1080, maxKB: 185, folder: 'rent' });
                if (img) selectedRentImagesBase64.push(img);
            }
            renderRentImagePreviews();
            e.target.value = '';
        };
    }

    document.getElementById('rentItemForm')?.addEventListener('submit', handleRentItemFormSubmit);
    document.getElementById('btnCancelRentEdit')?.addEventListener('click', resetRentForm);
}

function switchRentTab(tab) {
    activeRentTab = tab;
    document.getElementById('rentTabItems')?.classList.toggle('active', tab === 'items');
    document.getElementById('rentTabOrders')?.classList.toggle('active', tab === 'orders');
    document.getElementById('rentPanelItems')?.classList.toggle('is-hidden', tab !== 'items');
    document.getElementById('rentPanelOrders')?.classList.toggle('is-hidden', tab !== 'orders');
    if (tab === 'orders') renderRentOrders();
}

function loadRentSellerDetails() {
    const AB = window.ApnaBazaar;
    activeRentSeller = AB.readJSON('apna_bazaar_active_rent_seller', null);
    if (!activeRentSeller?.phone) { window.location.href = 'seller-login.html'; return; }

    document.getElementById('bannerRentName').innerText = activeRentSeller.name || 'Provider';
    document.getElementById('bannerRentPhone').innerText = activeRentSeller.phone || '---';
    document.getElementById('bannerRentLoc').innerText = activeRentSeller.city || 'Mianwali';
    document.getElementById('bannerRentAddress').innerText = activeRentSeller.address || '---';
    if (activeRentSeller.profileImage) document.getElementById('bannerRentPic').src = activeRentSeller.profileImage;
}

function calculateRentTotal() {
    const days = parseFloat(document.getElementById('calcDays')?.value) || 0;
    const rate = parseFloat(document.getElementById('calcRate')?.value) || 0;
    const sec = parseFloat(document.getElementById('calcSecurity')?.value) || 0;
    document.getElementById('calcTotalOutput').innerText = `Rs. ${((days * rate) + sec).toLocaleString()}`;
}

function renderRentImagePreviews() {
    const box = document.getElementById('rentImagePreviews');
    box.innerHTML = '';
    selectedRentImagesBase64.forEach((src, i) => {
        const el = document.createElement('div');
        el.className = 'ab-preview-item';
        el.innerHTML = `<img src="${src}" alt="Img"><button type="button" class="ab-preview-remove">&times;</button>`;
        el.querySelector('button').onclick = () => { selectedRentImagesBase64.splice(i, 1); renderRentImagePreviews(); };
        box.appendChild(el);
    });
}

function loadSellerRentItems() {
    const AB = window.ApnaBazaar;
    const myPhone = AB.cleanDigits(activeRentSeller.phone);
    currentRentSellerItems = AB.readJSON(AB.KEYS.RENT_ITEMS, []).filter(i => AB.cleanDigits(i.sellerPhone) === myPhone);
    renderRentItemsGrid();
    updateRentKpis();
}

function saveRentItemsToStorage() {
    const AB = window.ApnaBazaar;
    const myPhone = AB.cleanDigits(activeRentSeller.phone);
    const tagged = currentRentSellerItems.map(i => {
        const clean = { ...i };
        delete clean.sellerProfileImage;
        return {
            ...clean,
            sellerName: activeRentSeller.name, sellerPhone: activeRentSeller.phone,
            sellerCity: activeRentSeller.city, sellerAddress: activeRentSeller.address
        };
    });
    const others = AB.readJSON(AB.KEYS.RENT_ITEMS, []).filter(i => AB.cleanDigits(i.sellerPhone) !== myPhone);
    AB.writeJSON(AB.KEYS.RENT_ITEMS, [...others, ...tagged]);
    updateRentKpis();
}

function getMyRentOrders() {
    const AB = window.ApnaBazaar;
    const myPhone = AB.cleanDigits(activeRentSeller.phone);
    return AB.getOrders().filter(o => o.type === 'rent' && AB.cleanDigits(o.shopPhone) === myPhone);
}

function updateRentKpis() {
    const orders = getMyRentOrders();
    const activeOrders = orders.filter(o => !['delivered', 'cancelled'].includes(o.status)).length;
    const rented = currentRentSellerItems.filter(i => i.status === 'Rented Out').length;
    document.getElementById('rentKpiTotal').innerText = currentRentSellerItems.length;
    document.getElementById('rentKpiAvailable').innerText = currentRentSellerItems.length - rented;
    document.getElementById('rentKpiRented').innerText = rented;
    document.getElementById('rentKpiOrders').innerText = orders.length;
    const badge = document.getElementById('rentOrdersBadge');
    if (badge) { badge.innerText = activeOrders; badge.classList.toggle('is-hidden', activeOrders === 0); }
}

function renderRentItemsGrid() {
    const AB = window.ApnaBazaar;
    const grid = document.getElementById('rentItemsGrid');
    grid.innerHTML = '';
    if (!currentRentSellerItems.length) { grid.innerHTML = `<div class="ab-empty">Koi item list nahi hai.</div>`; return; }

    currentRentSellerItems.forEach((item, idx) => {
        const isRented = item.status === 'Rented Out';
        const card = document.createElement('div');
        card.className = 'ab-item-card';
        card.innerHTML = `
            <div class="ab-thumb"><img src="${(item.images && item.images[0]) || 'images/products/hardwarq.png'}" alt="${AB.escapeHtml(item.name)}"></div>
            <div class="ab-card-body">
                <div class="ab-card-title">${AB.escapeHtml(item.name)}</div>
                <div class="ab-card-price">Rs. ${Number(item.price).toLocaleString()}/d</div>
                <button type="button" class="ab-status-chip ${isRented ? 'chip-amber' : 'chip-green'} btn-rented">${isRented ? 'Rented' : 'Available'}</button>
            </div>
            <div class="ab-card-foot">
                <div class="ab-btn-row-equal">
                    <button type="button" class="ab-btn ab-btn-xs ab-btn-soft btn-edit">Edit</button>
                    <button type="button" class="ab-btn ab-btn-xs ab-btn-danger btn-del">Del</button>
                </div>
            </div>
        `;
        card.querySelector('.btn-rented').onclick = () => { item.status = isRented ? 'Available' : 'Rented Out'; saveRentItemsToStorage(); renderRentItemsGrid(); };
        card.querySelector('.btn-edit').onclick = () => editRentItem(idx);
        card.querySelector('.btn-del').onclick = () => {
            if (confirm('Delete item?')) {
                const removed = currentRentSellerItems.splice(idx, 1)[0];
                if (removed?.id) AB.deleteCloudDoc('rent_items', removed.id);
                saveRentItemsToStorage();
                renderRentItemsGrid();
                resetRentForm();
            }
        };
        grid.appendChild(card);
    });
}

function handleRentItemFormSubmit(e) {
    e.preventDefault();
    const AB = window.ApnaBazaar;
    const name = document.getElementById('rentItemName').value.trim();
    const category = document.getElementById('rentItemCategory').value;
    const price = document.getElementById('rentPricePerDay').value.trim();
    const security = document.getElementById('rentSecurityDeposit').value.trim() || '0';
    const details = document.getElementById('rentItemDesc').value.trim();

    let imgs = [...selectedRentImagesBase64];
    if (!imgs.length && editingRentIndex !== null) imgs = currentRentSellerItems[editingRentIndex].images;
    if (!imgs.length) imgs = ['images/products/hardwarq.png'];

    const obj = {
        id: editingRentIndex !== null ? currentRentSellerItems[editingRentIndex].id : ('rent_item_' + Date.now()),
        name, category, price, security, details,
        status: editingRentIndex !== null ? (currentRentSellerItems[editingRentIndex].status || 'Available') : 'Available',
        images: imgs, createdAt: new Date().toISOString()
    };

    if (editingRentIndex !== null) currentRentSellerItems[editingRentIndex] = obj;
    else currentRentSellerItems.unshift(obj);

    saveRentItemsToStorage();
    renderRentItemsGrid();
    resetRentForm();
    AB.showToast('Saved!', 'success');
}

function editRentItem(idx) {
    const item = currentRentSellerItems[idx];
    if (!item) return;
    editingRentIndex = idx;
    document.getElementById('rentItemName').value = item.name;
    document.getElementById('rentItemCategory').value = item.category;
    document.getElementById('rentPricePerDay').value = item.price;
    document.getElementById('rentSecurityDeposit').value = item.security || '';
    document.getElementById('rentItemDesc').value = item.details || '';
    selectedRentImagesBase64 = [...item.images];
    renderRentImagePreviews();
    document.getElementById('rentFormTitleText').innerText = 'Edit Item';
    document.getElementById('btnSubmitRent').innerHTML = `<i class="ri-save-line"></i> Update`;
    document.getElementById('btnCancelRentEdit').classList.remove('is-hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetRentForm() {
    document.getElementById('rentItemForm').reset();
    editingRentIndex = null;
    selectedRentImagesBase64 = [];
    document.getElementById('rentImagePreviews').innerHTML = '';
    document.getElementById('rentFormTitleText').innerText = 'Add Rent Item';
    document.getElementById('btnSubmitRent').innerHTML = `<i class="ri-save-line"></i> Save`;
    document.getElementById('btnCancelRentEdit').classList.add('is-hidden');
}

function renderRentOrders() {
    const AB = window.ApnaBazaar;
    const box = document.getElementById('rentOrdersList');
    const orders = getMyRentOrders();
    updateRentKpis();
    if (!orders.length) { box.innerHTML = `<div class="ab-empty">Koi booking nahi hai.</div>`; return; }

    box.innerHTML = '';
    orders.forEach(order => {
        const meta = AB.getStatusMeta(order.status);
        const card = document.createElement('div');
        card.className = 'ab-order-card';
        card.innerHTML = `
            <div class="ab-order-top">
                <strong>#${AB.escapeHtml(order.id)} · ${AB.escapeHtml(order.customerName)}</strong>
                <span class="ab-status-chip ${meta.chip}">${meta.label}</span>
            </div>
            <div class="ab-meta-box">
                <span><i class="ri-phone-line"></i> ${AB.escapeHtml(order.customerPhone)}</span>
                <span><i class="ri-map-pin-line"></i> ${AB.escapeHtml(order.customerAddress)}</span>
                <span>${order.items.map(i => `${AB.escapeHtml(i.name)} (${i.qty}d)`).join(', ')} · <strong>${AB.formatCurrency(order.totalBill)}</strong></span>
            </div>
            <div class="ab-btn-row">
                ${order.status === 'pending' ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-amber btn-rdy">Ready</button>` : ''}
                <a href="${AB.buildWhatsAppUrl(order.customerPhone, AB.buildOrderReadyWhatsAppToCustomer(order))}" target="_blank" class="ab-btn ab-btn-sm ab-btn-whatsapp"><i class="ri-whatsapp-line"></i> WhatsApp</a>
                ${order.status !== 'delivered' ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-primary btn-done">Done</button>` : ''}
            </div>
        `;
        card.querySelector('.btn-rdy')?.addEventListener('click', () => {
            const upd = AB.updateOrderStatus(order.id, 'ready');
            renderRentOrders();
            if (upd?.customerPhone) window.open(AB.buildWhatsAppUrl(upd.customerPhone, AB.buildOrderReadyWhatsAppToCustomer(upd)), '_blank');
        });
        card.querySelector('.btn-done')?.addEventListener('click', () => { AB.updateOrderStatus(order.id, 'delivered'); renderRentOrders(); });
        box.appendChild(card);
    });
}
