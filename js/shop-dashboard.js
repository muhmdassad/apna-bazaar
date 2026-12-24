// ==========================================================================
// APNA BAZAAR — SHOP DASHBOARD ENGINE
// ==========================================================================

let currentShop = null;
let shopProducts = [];
let selectedImagesBase64 = [];
let editIndex = null;
let expandedCategories = {};
let activeShopModalImages = [];
let activeShopModalIndex = 0;
let activeOrderFilter = 'all';
let activeRiderOrderId = null;
let quickBillItems = [];
let activeShopTab = 'inventory';

document.addEventListener('DOMContentLoaded', () => {
    window.ApnaBazaar.initNavigation({
        isHome: false,
        onBack: () => {
            const form = document.getElementById('productForm');
            if (form && !form.classList.contains('is-hidden')) { toggleProductForm(); return true; }
            if (activeShopTab !== 'inventory') { switchShopTab('inventory'); return true; }
            return false;
        }
    });

    loadShopDetails();
    if (!currentShop) return;
    loadCategories();
    loadShopProducts();
    bindDashboardEventListeners();
    refreshAllMetricsAndOrders();
    populateQuickBillProducts();

    window.addEventListener('apnabazaar:sync', (e) => {
        const col = e.detail?.collection;
        if (col === 'orders') refreshAllMetricsAndOrders();
        if (col === 'shop_products') { loadShopProducts(); populateQuickBillProducts(); }
    });
});

function bindDashboardEventListeners() {
    const AB = window.ApnaBazaar;

    document.getElementById('shopTabInventory')?.addEventListener('click', () => switchShopTab('inventory'));
    document.getElementById('shopTabOrders')?.addEventListener('click', () => switchShopTab('orders'));
    document.getElementById('shopTabBillMaker')?.addEventListener('click', () => switchShopTab('bill'));

    document.getElementById('inventorySearchInput')?.addEventListener('input', renderShopProductsGrid);
    document.getElementById('inventoryStockFilter')?.addEventListener('change', renderShopProductsGrid);

    document.querySelectorAll('[data-order-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-order-filter]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeOrderFilter = btn.getAttribute('data-order-filter') || 'all';
            renderShopOrders();
        });
    });

    document.getElementById('btnToggleForm')?.addEventListener('click', toggleProductForm);
    document.getElementById('btnAddCategoryPrompt')?.addEventListener('click', promptNewCategory);

    const dropzone = document.getElementById('imageUploaderZone');
    const fileInput = document.getElementById('prodImageFile');
    if (dropzone && fileInput) {
        dropzone.onclick = (e) => {
            if (!e.target.closest('.ab-preview-remove')) fileInput.click();
        };
        fileInput.onchange = previewMultipleImages;
    }

    document.getElementById('productForm')?.addEventListener('submit', (e) => { e.preventDefault(); handleProductSubmit(); });
    document.getElementById('btnCancelEdit')?.addEventListener('click', () => { resetForm(); toggleProductForm(); });

    document.getElementById('btnShopModalPrev')?.addEventListener('click', () => slideShopModal(-1));
    document.getElementById('btnShopModalNext')?.addEventListener('click', () => slideShopModal(1));
    document.getElementById('btnCloseShopModal')?.addEventListener('click', closeShopModal);
    document.getElementById('btnBottomCloseShopModal')?.addEventListener('click', closeShopModal);
    document.getElementById('btnCloseShopRiderModal')?.addEventListener('click', () => document.getElementById('shopRiderModal')?.classList.remove('is-active'));

    document.getElementById('qbCustomerPhone')?.addEventListener('input', (e) => { e.target.value = AB.formatPhone(e.target.value); updateQuickBillPreview(); });
    ['qbCustomerName', 'qbCustomerAddress', 'qbShopNote'].forEach(id => document.getElementById(id)?.addEventListener('input', updateQuickBillPreview));
    document.getElementById('btnQbAddItem')?.addEventListener('click', addQuickBillItem);
    document.getElementById('btnQbSendWhatsApp')?.addEventListener('click', sendQuickWhatsAppBill);
    document.getElementById('btnQbClear')?.addEventListener('click', clearQuickBill);
}

function switchShopTab(tab) {
    activeShopTab = tab;
    const map = {
        inventory: ['shopTabInventory', 'shopPanelInventory'],
        orders: ['shopTabOrders', 'shopPanelOrders'],
        bill: ['shopTabBillMaker', 'shopPanelBillMaker']
    };
    Object.keys(map).forEach(k => {
        document.getElementById(map[k][0])?.classList.toggle('active', k === tab);
        document.getElementById(map[k][1])?.classList.toggle('is-hidden', k !== tab);
    });
    document.getElementById('stickyBottomActionContainer')?.classList.toggle('is-hidden', tab !== 'inventory');
    if (tab === 'orders') renderShopOrders();
    if (tab === 'bill') { populateQuickBillProducts(); updateQuickBillPreview(); }
}

function loadShopDetails() {
    const AB = window.ApnaBazaar;
    const shops = AB.readJSON(AB.KEYS.SHOPS, []);
    const activeSeller = AB.readJSON('active_seller', null);
    if (activeSeller && (activeSeller.id || activeSeller.phone)) {
        currentShop = shops.find(s =>
            (activeSeller.id && s.id === activeSeller.id) ||
            (activeSeller.phone && AB.cleanDigits(s.phone) === AB.cleanDigits(activeSeller.phone))
        ) || activeSeller;
    }
    // Strict Auth Guard: never auto-login into someone else's shop
    if (!currentShop) { window.location.href = 'seller-login.html'; return; }

    document.getElementById('bannerShopName').innerText = currentShop.name || 'Shop';
    document.getElementById('bannerOwnerName').innerText = currentShop.ownerName || 'Owner';
    document.getElementById('bannerAddress').innerText = currentShop.address || currentShop.city || '---';
    document.getElementById('bannerPhone').innerText = currentShop.phone || '---';
    const frontPic = document.getElementById('bannerShopFrontPic');
    if (frontPic) frontPic.src = currentShop.frontPhoto || currentShop.shopImage || 'images/products/shopfront.jpeg';
    const pic = document.getElementById('bannerOwnerPic');
    if (pic && (currentShop.ownerPhoto || currentShop.frontPhoto)) pic.src = currentShop.ownerPhoto || currentShop.frontPhoto;
    const userChip = document.getElementById('bannerUsernameChip');
    if (userChip) {
        if (currentShop.username) {
            userChip.innerText = `@${currentShop.username}`;
            userChip.classList.remove('is-hidden');
        } else {
            userChip.classList.add('is-hidden');
        }
    }
}

function getMyShopOrders() {
    const AB = window.ApnaBazaar;
    const myPhone = AB.cleanDigits(currentShop.phone);
    // Strict isolation by shopId or unique shopPhone (never shopName)
    return AB.getOrders().filter(o =>
        o.type === 'shop' && (
            (currentShop.id && o.shopId && o.shopId === currentShop.id) ||
            (myPhone && AB.cleanDigits(o.shopPhone) === myPhone)
        )
    );
}

function refreshAllMetricsAndOrders() {
    const AB = window.ApnaBazaar;
    const myOrders = getMyShopOrders();
    const inStock = shopProducts.filter(p => (p.stock || 'Available') !== 'Out of Stock').length;
    const activeOrders = myOrders.filter(o => !['delivered', 'cancelled'].includes(o.status)).length;
    const sales = myOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (Number(o.totalBill) || 0), 0);

    document.getElementById('kpiTotalItems').innerText = shopProducts.length;
    document.getElementById('kpiInStock').innerText = inStock;
    document.getElementById('kpiPendingOrders').innerText = activeOrders;
    document.getElementById('kpiTotalSales').innerText = AB.formatCurrency(sales);

    const badge = document.getElementById('ordersTabBadge');
    if (badge) { badge.innerText = activeOrders; badge.classList.toggle('is-hidden', activeOrders === 0); }
    renderShopOrders();
}

function getCustomCategoriesKey() {
    return `custom_categories_${window.ApnaBazaar.cleanDigits(currentShop?.phone) || 'default'}`;
}

function loadCategories() {
    const AB = window.ApnaBazaar;
    const select = document.getElementById('prodCategory');
    if (!select) return;

    const shopSpecific = AB.SHOP_SUBCATEGORIES[currentShop?.category] || [];
    const custom = AB.readJSON(getCustomCategoriesKey(), []);
    const primaryList = Array.from(new Set([...(currentShop?.subCategories || []), ...shopSpecific, ...custom]));

    // Also include all common & bazaar-wide categories so shopkeepers have plenty of ready choices
    const extraSet = new Set();
    AB.COMMON_ITEM_CATEGORIES.forEach(c => { if (!primaryList.includes(c)) extraSet.add(c); });
    Object.values(AB.SHOP_SUBCATEGORIES).forEach(arr => {
        arr.forEach(c => { if (!primaryList.includes(c)) extraSet.add(c); });
    });

    select.innerHTML = `<option value="" disabled selected>Category Select Karein</option>`;

    if (primaryList.length) {
        const g1 = document.createElement('optgroup');
        g1.label = 'Shop Categories';
        primaryList.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c; opt.innerText = c;
            g1.appendChild(opt);
        });
        select.appendChild(g1);
    }

    if (extraSet.size) {
        const g2 = document.createElement('optgroup');
        g2.label = 'More Available Categories';
        Array.from(extraSet).forEach(c => {
            const opt = document.createElement('option');
            opt.value = c; opt.innerText = c;
            g2.appendChild(opt);
        });
        select.appendChild(g2);
    }
}

function promptNewCategory() {
    const AB = window.ApnaBazaar;
    const name = (prompt('New Category:') || '').trim();
    if (!name) return;
    const key = getCustomCategoriesKey();
    const list = AB.readJSON(key, []);
    if (!list.includes(name)) { list.push(name); AB.writeJSON(key, list); loadCategories(); }
    document.getElementById('prodCategory').value = name;
    AB.showToast(`Category "${name}" added`, 'success');
}

async function previewMultipleImages(e) {
    const AB = window.ApnaBazaar;
    const maxImgs = AB.MAX_ITEM_IMAGES || 3;
    for (const file of Array.from(e.target.files || [])) {
        if (selectedImagesBase64.length >= maxImgs) {
            AB.showToast(`Ek item ke liye maximum ${maxImgs} photos allowed hain.`, 'warning');
            break;
        }
        const img = await AB.compressImageFile(file, { maxWidth: 1080, maxHeight: 1080, maxKB: 185, folder: 'products' });
        if (img) selectedImagesBase64.push(img);
    }
    renderImagePreviews();
    e.target.value = '';
}

function renderImagePreviews() {
    const box = document.getElementById('prodImagePreviewContainer');
    box.innerHTML = '';
    selectedImagesBase64.forEach((src, i) => {
        const el = document.createElement('div');
        el.className = 'ab-preview-item';
        el.innerHTML = `<img src="${src}" alt="Img"><button type="button" class="ab-preview-remove">&times;</button>`;
        el.querySelector('button').onclick = () => { selectedImagesBase64.splice(i, 1); renderImagePreviews(); };
        box.appendChild(el);
    });
}

function loadShopProducts() {
    shopProducts = window.ApnaBazaar.getShopProducts(currentShop);
    renderShopProductsGrid();
}

function saveShopProductsToStorage() {
    window.ApnaBazaar.saveShopProducts(currentShop, shopProducts);
    refreshAllMetricsAndOrders();
    populateQuickBillProducts();
}

function renderShopProductsGrid() {
    const AB = window.ApnaBazaar;
    const container = document.getElementById('itemsGrid');
    const q = (document.getElementById('inventorySearchInput')?.value || '').trim().toLowerCase();
    const filter = document.getElementById('inventoryStockFilter')?.value || 'all';
    container.innerHTML = '';

    const entries = shopProducts
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => {
            const matchQ = !q || (item.name || '').toLowerCase().includes(q) || (item.category || '').toLowerCase().includes(q);
            const matchS = filter === 'all' || (item.stock || 'Available') === filter;
            return matchQ && matchS;
        });

    if (entries.length === 0) { container.innerHTML = `<div class="ab-empty">Koi item nahi mili.</div>`; return; }

    const groups = {};
    entries.forEach(e => {
        const cat = e.item.category || 'General';
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push(e);
    });

    Object.keys(groups).forEach(cat => {
        const list = groups[cat];
        const expanded = expandedCategories[cat] || q.length > 0;
        const shown = (list.length > 8 && !expanded) ? list.slice(0, 8) : list;

        const sec = document.createElement('div');
        sec.className = 'ab-cat-group';
        sec.innerHTML = `<div class="ab-cat-group-head"><h4>${AB.escapeHtml(cat)} (${list.length})</h4></div>`;
        if (list.length > 8 && !q) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ab-btn ab-btn-xs ab-btn-outline';
            btn.innerText = expanded ? 'Less' : `+${list.length - 8} More`;
            btn.onclick = () => { expandedCategories[cat] = !expanded; renderShopProductsGrid(); };
            sec.querySelector('.ab-cat-group-head').appendChild(btn);
        }

        const grid = document.createElement('div');
        grid.className = 'ab-item-grid';

        shown.forEach(({ item, index }) => {
            const imgs = item.images?.length ? item.images : [item.image || 'images/products/shopfront.jpeg'];
            const isOut = item.stock === 'Out of Stock';
            const card = document.createElement('div');
            card.className = 'ab-item-card';
            card.innerHTML = `
                <div class="ab-thumb"><img src="${imgs[0]}" alt="${AB.escapeHtml(item.name)}"></div>
                <div class="ab-card-body">
                    <div class="ab-card-title">${AB.escapeHtml(item.name)}</div>
                    <div class="ab-card-price">Rs. ${Number(item.price).toLocaleString()}</div>
                    <button type="button" class="ab-status-chip ${isOut ? 'chip-red' : 'chip-green'} btn-stock">${isOut ? 'Out' : 'Available'}</button>
                </div>
                <div class="ab-card-foot">
                    <div class="ab-price-steps">
                        <button type="button" class="ab-step-btn" data-d="-10">-10</button>
                        <button type="button" class="ab-step-btn" data-d="+10">+10</button>
                        <button type="button" class="ab-step-btn" data-d="+50">+50</button>
                    </div>
                    <div class="ab-btn-row-equal">
                        <button type="button" class="ab-btn ab-btn-xs ab-btn-soft btn-edit">Edit</button>
                        <button type="button" class="ab-btn ab-btn-xs ab-btn-danger btn-del">Del</button>
                    </div>
                </div>
            `;

            const openDetail = () => openShopItemDetailModal({
                title: item.name, price: `Rs. ${item.price} / ${item.unit || 'Pc'}`,
                category: item.category || 'General', stock: item.stock || 'Available',
                description: item.description || '', images: imgs
            });
            card.querySelector('.ab-thumb').onclick = openDetail;
            card.querySelector('.btn-stock').onclick = (e) => {
                e.stopPropagation();
                item.stock = isOut ? 'Available' : 'Out of Stock';
                saveShopProductsToStorage();
                renderShopProductsGrid();
            };
            card.querySelectorAll('.ab-step-btn').forEach(b => {
                b.onclick = () => {
                    item.price = Math.max(0, (Number(item.price) || 0) + parseInt(b.getAttribute('data-d'), 10));
                    saveShopProductsToStorage();
                    renderShopProductsGrid();
                };
            });
            card.querySelector('.btn-edit').onclick = () => editProduct(index);
            card.querySelector('.btn-del').onclick = () => {
                if (confirm('Delete item?')) {
                    const removed = shopProducts.splice(index, 1)[0];
                    if (removed?.id) AB.deleteCloudDoc('products', removed.id);
                    saveShopProductsToStorage();
                    renderShopProductsGrid();
                }
            };
            grid.appendChild(card);
        });

        sec.appendChild(grid);
        container.appendChild(sec);
    });
}

function toggleProductForm() {
    const form = document.getElementById('productForm');
    const btn = document.getElementById('btnToggleForm');
    const hidden = form.classList.contains('is-hidden');
    form.classList.toggle('is-hidden', !hidden);
    if (hidden) {
        btn.className = 'ab-btn ab-btn-danger ab-btn-full';
        btn.innerHTML = `<i class="ri-close-line"></i> Close`;
    } else {
        btn.className = 'ab-btn ab-btn-primary ab-btn-full';
        btn.innerHTML = `<i class="ri-add-line"></i> Add Item`;
        resetForm();
    }
}

function handleProductSubmit() {
    const AB = window.ApnaBazaar;
    const name = document.getElementById('prodName').value.trim();
    const price = parseFloat(document.getElementById('prodPrice').value);
    const category = document.getElementById('prodCategory').value;
    const unit = document.getElementById('prodUnit').value;
    const description = document.getElementById('prodDesc').value.trim();
    const stock = document.getElementById('prodStock').value;

    if (!name || isNaN(price) || !category) { AB.showToast('Name, Price, Category required.', 'warning'); return; }

    let imgs = [...selectedImagesBase64];
    if (!imgs.length && editIndex !== null && shopProducts[editIndex]) imgs = shopProducts[editIndex].images || [shopProducts[editIndex].image];
    if (!imgs.length) imgs = [currentShop.frontPhoto || 'images/products/shopfront.jpeg'];

    const existingId = (editIndex !== null && shopProducts[editIndex]?.id) ? shopProducts[editIndex].id : ('prod_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
    const obj = { id: existingId, name, price, category, unit, description, stock, images: imgs };
    if (editIndex !== null) shopProducts[editIndex] = obj;
    else shopProducts.unshift(obj);

    saveShopProductsToStorage();
    renderShopProductsGrid();
    toggleProductForm();
    AB.showToast('Saved!', 'success');
}

function editProduct(idx) {
    const p = shopProducts[idx];
    if (!p) return;
    editIndex = idx;
    document.getElementById('prodName').value = p.name || '';
    document.getElementById('prodPrice').value = p.price || '';
    document.getElementById('prodCategory').value = p.category || '';
    document.getElementById('prodUnit').value = p.unit || 'Per Piece';
    document.getElementById('prodDesc').value = p.description || '';
    document.getElementById('prodStock').value = p.stock || 'Available';
    selectedImagesBase64 = p.images ? [...p.images] : (p.image ? [p.image] : []);
    renderImagePreviews();
    if (document.getElementById('productForm').classList.contains('is-hidden')) toggleProductForm();
    document.getElementById('btnCancelEdit').classList.remove('is-hidden');
    document.getElementById('btnFormSubmit').innerHTML = `<i class="ri-save-line"></i> Update`;
}

function resetForm() {
    document.getElementById('productForm').reset();
    editIndex = null;
    selectedImagesBase64 = [];
    document.getElementById('prodImagePreviewContainer').innerHTML = '';
    document.getElementById('btnCancelEdit').classList.add('is-hidden');
    document.getElementById('btnFormSubmit').innerHTML = `<i class="ri-save-line"></i> Save`;
}

// --------------------------------------------------------------------------
// ORDERS & NEARBY RIDER ASSIGNMENT
// --------------------------------------------------------------------------
function renderShopOrders() {
    const AB = window.ApnaBazaar;
    const container = document.getElementById('shopOrdersList');
    let orders = getMyShopOrders();
    if (activeOrderFilter === 'active') orders = orders.filter(o => ['pending', 'accepted', 'ready', 'dispatched'].includes(o.status));
    else if (activeOrderFilter !== 'all') orders = orders.filter(o => o.status === activeOrderFilter);

    if (orders.length === 0) { container.innerHTML = `<div class="ab-empty">Koi order nahi hai.</div>`; return; }

    container.innerHTML = '';
    orders.forEach(order => {
        const meta = AB.getStatusMeta(order.status);
        const card = document.createElement('div');
        card.className = 'ab-order-card';
        card.innerHTML = `
            <div class="ab-order-top">
                <div>
                    <strong style="font-size:14px;">#${AB.escapeHtml(order.id)} · ${AB.escapeHtml(order.customerName)}</strong>
                    <div class="ab-card-sub">${AB.formatDateTime(order.createdAt)} · ${AB.escapeHtml(order.customerPhone || '')}</div>
                </div>
                <span class="ab-status-chip ${meta.chip}"><i class="${meta.icon}"></i> ${meta.label}</span>
            </div>

            <div class="ab-meta-box">
                <span><i class="ri-map-pin-line"></i> ${AB.escapeHtml(order.customerAddress || order.customerCity)}</span>
                <span><i class="ri-truck-line"></i> ${order.deliveryMode === 'pickup' ? 'Pickup' : 'Delivery'}</span>
            </div>

            <div class="ab-table-wrap">
                <table class="ab-table">
                    <thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Total</th></tr></thead>
                    <tbody>
                        ${order.items.map((it, i) => `
                            <tr>
                                <td>${AB.escapeHtml(it.name)}</td>
                                <td><input type="number" min="1" step="0.5" class="ab-inline-num o-qty" data-i="${i}" value="${it.qty}" style="width:54px;"></td>
                                <td><input type="number" min="0" class="ab-inline-num o-price" data-i="${i}" value="${it.price}"></td>
                                <td class="o-sub" data-i="${i}"><strong>Rs.${((Number(it.price) || 0) * (Number(it.qty) || 1)).toLocaleString()}</strong></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="ab-input-box no-icon" style="height:38px;">
                <input type="text" class="o-note" placeholder="Customer message (e.g. Order ready hai)" value="${AB.escapeHtml(order.shopNote || '')}">
            </div>

            <div class="ab-total-bar">
                <span>Total</span>
                <span class="o-total">${AB.formatCurrency(order.totalBill)}</span>
            </div>

            ${order.rider ? `
                <div class="ab-rider-strip">
                    <span><i class="ri-motorbike-line"></i> ${AB.escapeHtml(order.rider.name)} (${AB.escapeHtml(order.rider.vehicle)}) · ${AB.escapeHtml(order.rider.phone)}</span>
                    <a href="tel:${AB.cleanDigits(order.rider.phone)}" class="ab-btn ab-btn-xs ab-btn-primary"><i class="ri-phone-line"></i></a>
                </div>
            ` : ''}

            <div class="ab-btn-row">
                <button type="button" class="ab-btn ab-btn-sm ab-btn-outline btn-save-o">Save</button>
                ${order.status === 'pending' ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-primary btn-acc-o">Accept</button>` : ''}
                ${['pending', 'accepted'].includes(order.status) ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-amber btn-rdy-o">Ready</button>` : ''}
                <button type="button" class="ab-btn ab-btn-sm ab-btn-whatsapp btn-wa-o"><i class="ri-whatsapp-line"></i> Bill</button>
                ${!['delivered', 'cancelled'].includes(order.status) ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-purple btn-rid-o"><i class="ri-motorbike-line"></i> Rider</button>` : ''}
                ${['ready', 'dispatched'].includes(order.status) ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-primary btn-don-o">Done</button>` : ''}
            </div>
        `;

        const readEdits = () => {
            const items = order.items.map((it, idx) => ({
                ...it,
                qty: parseFloat(card.querySelector(`.o-qty[data-i="${idx}"]`).value) || 1,
                price: parseFloat(card.querySelector(`.o-price[data-i="${idx}"]`).value) || 0
            }));
            const shopNote = card.querySelector('.o-note').value.trim();
            const totalBill = items.reduce((s, it) => s + (it.price * it.qty), 0) + (Number(order.extraFee) || 0);
            return { items, shopNote, totalBill };
        };

        card.querySelectorAll('.o-qty, .o-price').forEach(inp => {
            inp.addEventListener('input', () => {
                const { items, totalBill } = readEdits();
                items.forEach((it, idx) => { card.querySelector(`.o-sub[data-i="${idx}"]`).innerHTML = `<strong>Rs.${(it.price * it.qty).toLocaleString()}</strong>`; });
                card.querySelector('.o-total').innerText = AB.formatCurrency(totalBill);
            });
        });

        const persist = () => {
            const { items, shopNote, totalBill } = readEdits();
            return AB.updateOrder(order.id, o => ({ ...o, items, shopNote, totalBill }));
        };

        card.querySelector('.btn-save-o').onclick = () => { persist(); AB.showToast('Saved!', 'success'); refreshAllMetricsAndOrders(); };
        card.querySelector('.btn-acc-o')?.addEventListener('click', () => { persist(); AB.updateOrderStatus(order.id, 'accepted'); refreshAllMetricsAndOrders(); });
        card.querySelector('.btn-rdy-o')?.addEventListener('click', () => {
            persist();
            const upd = AB.updateOrderStatus(order.id, 'ready');
            refreshAllMetricsAndOrders();
            AB.showToast('Order Ready!', 'success');
            if (upd?.customerPhone) window.open(AB.buildWhatsAppUrl(upd.customerPhone, AB.buildOrderReadyWhatsAppToCustomer(upd)), '_blank');
        });
        card.querySelector('.btn-wa-o').onclick = () => {
            const saved = persist() || order;
            if (!saved.customerPhone) { AB.showToast('No phone.', 'warning'); return; }
            window.open(AB.buildWhatsAppUrl(saved.customerPhone, AB.buildOrderReadyWhatsAppToCustomer(saved)), '_blank');
        };
        card.querySelector('.btn-rid-o')?.addEventListener('click', () => { persist(); openShopRiderPicker(order.id); });
        card.querySelector('.btn-don-o')?.addEventListener('click', () => { AB.updateOrderStatus(order.id, 'delivered'); refreshAllMetricsAndOrders(); });

        container.appendChild(card);
    });
}

function openShopRiderPicker(orderId) {
    const AB = window.ApnaBazaar;
    activeRiderOrderId = orderId;
    const order = AB.getOrders().find(o => o.id === orderId);
    const list = document.getElementById('shopRiderPickerList');
    const riders = AB.getAvailableNearbyRiders(currentShop.city || order?.customerCity || 'Mianwali', 'all');

    list.innerHTML = riders.length ? '' : `<div class="ab-empty">Koi rider online nahi hai.</div>`;
    riders.forEach(rider => {
        const waUrl = AB.buildWhatsAppUrl(rider.phone, AB.buildRiderRequestWhatsApp(rider, order));
        const card = document.createElement('div');
        card.className = 'ab-rider-card';
        card.innerHTML = `
            <div class="ab-rider-head">
                <img src="${rider.profileImage || 'images/hamid.png'}" class="ab-avatar" style="width:42px;height:42px;" alt="${AB.escapeHtml(rider.name)}">
                <div style="min-width:0;flex:1;">
                    <div class="ab-card-title">${AB.escapeHtml(rider.name)}</div>
                    <div class="ab-card-sub">${AB.escapeHtml(rider.vehicle || 'Bike')} · ${AB.escapeHtml(rider.city)} · Rs.${rider.baseRate}+</div>
                </div>
            </div>
            <div class="ab-btn-row-3">
                <button type="button" class="ab-btn ab-btn-xs ab-btn-primary btn-pick">Assign</button>
                <a href="tel:${AB.cleanDigits(rider.phone)}" class="ab-btn ab-btn-xs ab-btn-outline">Call</a>
                <a href="${waUrl}" target="_blank" class="ab-btn ab-btn-xs ab-btn-whatsapp">WA</a>
            </div>
        `;
        card.querySelector('.btn-pick').onclick = () => {
            AB.assignRiderToOrder(activeRiderOrderId, rider);
            document.getElementById('shopRiderModal').classList.remove('is-active');
            AB.showToast(`Rider: ${rider.name}`, 'success');
            refreshAllMetricsAndOrders();
        };
        list.appendChild(card);
    });

    AB.pushNavState({ modal: 'riders' });
    document.getElementById('shopRiderModal').classList.add('is-active');
}

// --------------------------------------------------------------------------
// QUICK BILL MAKER
// --------------------------------------------------------------------------
function populateQuickBillProducts() {
    const sel = document.getElementById('qbProductSelect');
    if (!sel) return;
    sel.innerHTML = `<option value="">Select Item</option>`;
    shopProducts.forEach((p, idx) => {
        const opt = document.createElement('option');
        opt.value = idx; opt.innerText = `${p.name} (Rs.${p.price})`;
        sel.appendChild(opt);
    });
}

function addQuickBillItem() {
    const idx = parseInt(document.getElementById('qbProductSelect').value, 10);
    if (isNaN(idx) || !shopProducts[idx]) return;
    const p = shopProducts[idx];
    const qty = Math.max(1, parseFloat(document.getElementById('qbProductQty').value) || 1);
    const existing = quickBillItems.find(i => i.name === p.name);
    if (existing) existing.qty += qty;
    else quickBillItems.push({ name: p.name, price: Number(p.price) || 0, unit: p.unit || 'Pc', qty });
    document.getElementById('qbProductQty').value = 1;
    renderQuickBillItems();
    updateQuickBillPreview();
}

function renderQuickBillItems() {
    const AB = window.ApnaBazaar;
    const box = document.getElementById('qbItemsList');
    box.innerHTML = '';
    quickBillItems.forEach((it, idx) => {
        const row = document.createElement('div');
        row.className = 'ab-cart-row';
        row.innerHTML = `
            <div><div class="ab-card-title">${AB.escapeHtml(it.name)}</div><div class="ab-card-sub">Rs.${it.price} × ${it.qty}</div></div>
            <button type="button" class="ab-btn ab-btn-xs ab-btn-danger"><i class="ri-delete-bin-line"></i></button>
        `;
        row.querySelector('button').onclick = () => { quickBillItems.splice(idx, 1); renderQuickBillItems(); updateQuickBillPreview(); };
        box.appendChild(row);
    });
}

function updateQuickBillPreview() {
    const box = document.getElementById('qbMessagePreview');
    if (!quickBillItems.length) { box.innerText = 'Items select karein...'; return; }
    const total = quickBillItems.reduce((s, i) => s + (i.price * i.qty), 0);
    box.innerText = window.ApnaBazaar.buildOrderReadyWhatsAppToCustomer({
        id: 'NEW', status: 'ready', shopName: currentShop.name, shopAddress: currentShop.address, shopCity: currentShop.city,
        customerName: document.getElementById('qbCustomerName').value.trim() || 'Customer',
        shopNote: document.getElementById('qbShopNote').value.trim(),
        items: quickBillItems, extraFee: 0, totalBill: total
    });
}

function sendQuickWhatsAppBill() {
    const AB = window.ApnaBazaar;
    if (!quickBillItems.length) { AB.showToast('Item add karein.', 'warning'); return; }
    const phone = document.getElementById('qbCustomerPhone').value.trim();
    if (!/^03\d{9}$/.test(phone)) { AB.showToast('Valid Phone darj karein.', 'error'); return; }

    const order = AB.createOrder({
        type: 'shop', isCustomerOrder: false, shopId: currentShop.id, shopName: currentShop.name, shopPhone: currentShop.phone, shopAddress: currentShop.address, shopCity: currentShop.city,
        customerName: document.getElementById('qbCustomerName').value.trim() || 'Customer',
        customerPhone: phone,
        customerAddress: document.getElementById('qbCustomerAddress').value.trim() || currentShop.city,
        customerCity: currentShop.city, deliveryMode: 'rider', items: quickBillItems
    });
    const ready = AB.updateOrder(order.id, o => ({ ...o, status: 'ready', shopNote: document.getElementById('qbShopNote').value.trim() }));
    window.open(AB.buildWhatsAppUrl(phone, AB.buildOrderReadyWhatsAppToCustomer(ready)), '_blank');
    clearQuickBill();
    refreshAllMetricsAndOrders();
    AB.showToast('Bill sent!', 'success');
}

function clearQuickBill() {
    quickBillItems = [];
    ['qbCustomerName', 'qbCustomerPhone', 'qbCustomerAddress', 'qbShopNote'].forEach(id => { document.getElementById(id).value = ''; });
    renderQuickBillItems();
    updateQuickBillPreview();
}

function openShopItemDetailModal(data) {
    activeShopModalImages = data.images?.length ? data.images : ['images/products/shopfront.jpeg'];
    activeShopModalIndex = 0;
    document.getElementById('shopModalMainImg').src = activeShopModalImages[0];
    document.getElementById('shopModalTitle').innerText = data.title;
    document.getElementById('shopModalPrice').innerText = data.price;
    document.getElementById('shopModalCategory').innerText = data.category;
    document.getElementById('shopModalStock').innerText = data.stock;
    document.getElementById('shopModalDesc').innerText = data.description;

    const thumbs = document.getElementById('shopModalThumbnails');
    thumbs.innerHTML = '';
    if (activeShopModalImages.length > 1) {
        activeShopModalImages.forEach((src, i) => {
            const img = document.createElement('img');
            img.src = src;
            img.className = `ab-thumb-mini ${i === 0 ? 'active' : ''}`;
            img.onclick = () => selectShopModalImage(i);
            thumbs.appendChild(img);
        });
        thumbs.classList.remove('is-hidden');
    } else thumbs.classList.add('is-hidden');

    window.ApnaBazaar.pushNavState({ modal: 'shopDetail' });
    document.getElementById('shopItemDetailModal').classList.add('is-active');
}

function selectShopModalImage(i) {
    activeShopModalIndex = i;
    document.getElementById('shopModalMainImg').src = activeShopModalImages[i];
    Array.from(document.getElementById('shopModalThumbnails').children).forEach((el, idx) => el.classList.toggle('active', idx === i));
}

function slideShopModal(d) {
    if (activeShopModalImages.length <= 1) return;
    selectShopModalImage((activeShopModalIndex + d + activeShopModalImages.length) % activeShopModalImages.length);
}

function closeShopModal() {
    document.getElementById('shopItemDetailModal').classList.remove('is-active');
}
