let activeUsedSeller = null;
let currentSellerItems = [];
let selectedItemImagesBase64 = [];
let editingUsedIndex = null;
let activeUsedTab = 'items';

document.addEventListener('DOMContentLoaded', () => {
    window.ApnaBazaar.initNavigation({
        isHome: false,
        onBack: () => {
            if (activeUsedTab !== 'items') { switchUsedTab('items'); return true; }
            return false;
        }
    });

    loadUsedSellerDetails();
    if (!activeUsedSeller) return;
    populateUsedCategoriesDropdown();
    loadSellerUsedItems();
    bindUsedDashboardEvents();
    renderUsedOrders();

    window.addEventListener('apnabazaar:sync', (e) => {
        if (e.detail?.collection === 'orders') renderUsedOrders();
    });
});

function populateUsedCategoriesDropdown() {
    const sel = document.getElementById('usedItemCategory');
    if (!sel) return;
    sel.innerHTML = `<option value="" disabled selected>Select Category</option>`;
    window.ApnaBazaar.USED_CATEGORIES.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.key; opt.innerText = c.label;
        sel.appendChild(opt);
    });
}

function bindUsedDashboardEvents() {
    document.getElementById('usedTabItems')?.addEventListener('click', () => switchUsedTab('items'));
    document.getElementById('usedTabOrders')?.addEventListener('click', () => switchUsedTab('orders'));

    const dropzone = document.getElementById('usedItemDropzone');
    const input = document.getElementById('usedItemImagesInput');
    if (dropzone && input) {
        dropzone.onclick = () => input.click();
        input.onchange = async (e) => {
            const AB = window.ApnaBazaar;
            const maxImgs = AB.MAX_ITEM_IMAGES || 3;
            for (const f of Array.from(e.target.files || [])) {
                if (selectedItemImagesBase64.length >= maxImgs) {
                    AB.showToast(`Ek item ke liye maximum ${maxImgs} photos allowed hain.`, 'warning');
                    break;
                }
                const img = await AB.compressImageFile(f, { maxWidth: 1080, maxHeight: 1080, maxKB: 185, folder: 'used' });
                if (img) selectedItemImagesBase64.push(img);
            }
            renderUsedImagePreviews();
            e.target.value = '';
        };
    }

    document.getElementById('usedItemForm')?.addEventListener('submit', handleUsedItemFormSubmit);
    document.getElementById('btnCancelUsedEdit')?.addEventListener('click', resetUsedForm);
}

function switchUsedTab(tab) {
    activeUsedTab = tab;
    document.getElementById('usedTabItems')?.classList.toggle('active', tab === 'items');
    document.getElementById('usedTabOrders')?.classList.toggle('active', tab === 'orders');
    document.getElementById('usedPanelItems')?.classList.toggle('is-hidden', tab !== 'items');
    document.getElementById('usedPanelOrders')?.classList.toggle('is-hidden', tab !== 'orders');
    if (tab === 'orders') renderUsedOrders();
}

function loadUsedSellerDetails() {
    const AB = window.ApnaBazaar;
    activeUsedSeller = AB.readJSON('apna_bazaar_active_used_seller', null);
    if (!activeUsedSeller?.phone) { window.location.href = 'seller-login.html'; return; }

    document.getElementById('bannerUsedName').innerText = activeUsedSeller.name || 'Seller';
    document.getElementById('bannerUsedPhone').innerText = activeUsedSeller.phone || '---';
    document.getElementById('bannerUsedLoc').innerText = activeUsedSeller.city || 'Mianwali';
    document.getElementById('bannerUsedAddress').innerText = activeUsedSeller.address || '---';
    if (activeUsedSeller.profileImage) document.getElementById('bannerUsedPic').src = activeUsedSeller.profileImage;
}

function renderUsedImagePreviews() {
    const box = document.getElementById('usedImagePreviews');
    box.innerHTML = '';
    selectedItemImagesBase64.forEach((src, i) => {
        const el = document.createElement('div');
        el.className = 'ab-preview-item';
        el.innerHTML = `<img src="${src}" alt="Img"><button type="button" class="ab-preview-remove">&times;</button>`;
        el.querySelector('button').onclick = () => { selectedItemImagesBase64.splice(i, 1); renderUsedImagePreviews(); };
        box.appendChild(el);
    });
}

function loadSellerUsedItems() {
    const AB = window.ApnaBazaar;
    const myPhone = AB.cleanDigits(activeUsedSeller.phone);
    currentSellerItems = AB.readJSON(AB.KEYS.USED_ITEMS, []).filter(i => AB.cleanDigits(i.sellerPhone) === myPhone);
    renderUsedItemsGrid();
    updateUsedKpis();
}

function saveUsedItemsToStorage() {
    const AB = window.ApnaBazaar;
    const myPhone = AB.cleanDigits(activeUsedSeller.phone);
    const tagged = currentSellerItems.map(i => {
        const clean = { ...i };
        delete clean.sellerProfileImage;
        return {
            ...clean,
            sellerName: activeUsedSeller.name, sellerPhone: activeUsedSeller.phone,
            sellerCity: activeUsedSeller.city, sellerAddress: activeUsedSeller.address
        };
    });
    const others = AB.readJSON(AB.KEYS.USED_ITEMS, []).filter(i => AB.cleanDigits(i.sellerPhone) !== myPhone);
    const merged = [...others, ...tagged];
    AB.writeJSON(AB.KEYS.USED_ITEMS, merged);
    updateUsedKpis();
}

function getMyUsedOrders() {
    const AB = window.ApnaBazaar;
    const myPhone = AB.cleanDigits(activeUsedSeller.phone);
    return AB.getOrders().filter(o => o.type === 'used' && AB.cleanDigits(o.shopPhone) === myPhone);
}

function updateUsedKpis() {
    const orders = getMyUsedOrders();
    const activeOrders = orders.filter(o => !['delivered', 'cancelled'].includes(o.status)).length;
    const sold = currentSellerItems.filter(i => i.status === 'Sold').length;
    document.getElementById('usedKpiTotal').innerText = currentSellerItems.length;
    document.getElementById('usedKpiAvailable').innerText = currentSellerItems.length - sold;
    document.getElementById('usedKpiSold').innerText = sold;
    document.getElementById('usedKpiOrders').innerText = orders.length;
    const badge = document.getElementById('usedOrdersBadge');
    if (badge) { badge.innerText = activeOrders; badge.classList.toggle('is-hidden', activeOrders === 0); }
}

function renderUsedItemsGrid() {
    const AB = window.ApnaBazaar;
    const grid = document.getElementById('usedItemsGrid');
    grid.innerHTML = '';
    if (!currentSellerItems.length) { grid.innerHTML = `<div class="ab-empty">Koi item list nahi hai.</div>`; return; }

    currentSellerItems.forEach((item, idx) => {
        const isSold = item.status === 'Sold';
        const card = document.createElement('div');
        card.className = 'ab-item-card';
        card.innerHTML = `
            <div class="ab-thumb"><img src="${(item.images && item.images[0]) || 'images/products/bike.jpg'}" alt="${AB.escapeHtml(item.name)}"></div>
            <div class="ab-card-body">
                <div class="ab-card-title">${AB.escapeHtml(item.name)}</div>
                <div class="ab-card-price">Rs. ${Number(item.price).toLocaleString()}</div>
                <button type="button" class="ab-status-chip ${isSold ? 'chip-red' : 'chip-green'} btn-sold">${isSold ? 'Sold' : 'Available'}</button>
            </div>
            <div class="ab-card-foot">
                <div class="ab-btn-row-equal">
                    <button type="button" class="ab-btn ab-btn-xs ab-btn-soft btn-edit">Edit</button>
                    <button type="button" class="ab-btn ab-btn-xs ab-btn-danger btn-del">Del</button>
                </div>
            </div>
        `;
        card.querySelector('.btn-sold').onclick = () => { item.status = isSold ? 'Available' : 'Sold'; saveUsedItemsToStorage(); renderUsedItemsGrid(); };
        card.querySelector('.btn-edit').onclick = () => editUsedItem(idx);
        card.querySelector('.btn-del').onclick = () => {
            if (confirm('Delete item?')) {
                const removed = currentSellerItems.splice(idx, 1)[0];
                if (removed?.id) AB.deleteCloudDoc('used_items', removed.id);
                saveUsedItemsToStorage();
                renderUsedItemsGrid();
                resetUsedForm();
            }
        };
        grid.appendChild(card);
    });
}

function handleUsedItemFormSubmit(e) {
    e.preventDefault();
    const AB = window.ApnaBazaar;
    const name = document.getElementById('usedItemName').value.trim();
    const category = document.getElementById('usedItemCategory').value;
    const condition = document.getElementById('usedItemCondition').value;
    const price = document.getElementById('usedItemPrice').value.trim();
    const description = document.getElementById('usedItemDesc').value.trim();

    let imgs = [...selectedItemImagesBase64];
    if (!imgs.length && editingUsedIndex !== null) imgs = currentSellerItems[editingUsedIndex].images;
    if (!imgs.length) imgs = ['images/products/bike.jpg'];

    const obj = {
        id: editingUsedIndex !== null ? currentSellerItems[editingUsedIndex].id : ('used_item_' + Date.now()),
        name, category, condition, price, description,
        status: editingUsedIndex !== null ? (currentSellerItems[editingUsedIndex].status || 'Available') : 'Available',
        images: imgs, createdAt: new Date().toISOString()
    };

    if (editingUsedIndex !== null) currentSellerItems[editingUsedIndex] = obj;
    else currentSellerItems.unshift(obj);

    saveUsedItemsToStorage();
    renderUsedItemsGrid();
    resetUsedForm();
    AB.showToast('Saved!', 'success');
}

function editUsedItem(idx) {
    const item = currentSellerItems[idx];
    if (!item) return;
    editingUsedIndex = idx;
    document.getElementById('usedItemName').value = item.name;
    document.getElementById('usedItemCategory').value = item.category;
    document.getElementById('usedItemCondition').value = item.condition;
    document.getElementById('usedItemPrice').value = item.price;
    document.getElementById('usedItemDesc').value = item.description;
    selectedItemImagesBase64 = [...item.images];
    renderUsedImagePreviews();
    document.getElementById('formTitleText').innerText = 'Edit Item';
    document.getElementById('btnSubmitUsed').innerHTML = `<i class="ri-save-line"></i> Update`;
    document.getElementById('btnCancelUsedEdit').classList.remove('is-hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetUsedForm() {
    document.getElementById('usedItemForm').reset();
    editingUsedIndex = null;
    selectedItemImagesBase64 = [];
    document.getElementById('usedImagePreviews').innerHTML = '';
    document.getElementById('formTitleText').innerText = 'Add Used Item';
    document.getElementById('btnSubmitUsed').innerHTML = `<i class="ri-save-line"></i> Save`;
    document.getElementById('btnCancelUsedEdit').classList.add('is-hidden');
}

function renderUsedOrders() {
    const AB = window.ApnaBazaar;
    const box = document.getElementById('usedOrdersList');
    const orders = getMyUsedOrders();
    updateUsedKpis();
    if (!orders.length) { box.innerHTML = `<div class="ab-empty">Koi request nahi hai.</div>`; return; }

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
                <span>${order.items.map(i => `${AB.escapeHtml(i.name)} · Rs.${Number(i.price).toLocaleString()}`).join(', ')}</span>
            </div>
            <div class="ab-btn-row">
                ${order.status === 'pending' ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-amber btn-rdy">Ready</button>` : ''}
                <a href="${AB.buildWhatsAppUrl(order.customerPhone, AB.buildOrderReadyWhatsAppToCustomer(order))}" target="_blank" class="ab-btn ab-btn-sm ab-btn-whatsapp"><i class="ri-whatsapp-line"></i> WhatsApp</a>
                ${order.status !== 'delivered' ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-primary btn-done">Done</button>` : ''}
            </div>
        `;
        card.querySelector('.btn-rdy')?.addEventListener('click', () => {
            const upd = AB.updateOrderStatus(order.id, 'ready');
            renderUsedOrders();
            if (upd?.customerPhone) window.open(AB.buildWhatsAppUrl(upd.customerPhone, AB.buildOrderReadyWhatsAppToCustomer(upd)), '_blank');
        });
        card.querySelector('.btn-done')?.addEventListener('click', () => { AB.updateOrderStatus(order.id, 'delivered'); renderUsedOrders(); });
        box.appendChild(card);
    });
}
