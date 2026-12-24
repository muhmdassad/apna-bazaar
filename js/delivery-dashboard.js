let activeRider = null;
let activeRiderTab = 'jobs';

document.addEventListener('DOMContentLoaded', () => {
    const AB = window.ApnaBazaar;
    AB.initNavigation({
        isHome: false,
        onBack: () => {
            if (activeRiderTab !== 'jobs') { switchRiderTab('jobs'); return true; }
            return false;
        }
    });

    const storedActive = AB.readJSON('active_rider', null);
    if (!storedActive?.phone) { window.location.href = 'seller-login.html'; return; }

    // Sync latest verificationStatus from master riders list
    const latestFromStore = AB.readJSON(AB.KEYS.RIDERS, []).find(r =>
        AB.cleanDigits(r.phone) === AB.cleanDigits(storedActive.phone)
    );
    activeRider = AB.normalizeRiderRecord(latestFromStore || storedActive);
    localStorage.setItem('active_rider', JSON.stringify(activeRider));

    syncBannerUI();
    bindEvents();
    loadRiderVehicles();
    renderRiderJobs();

    // Real-time live update when Admin approves/rejects rider or new order arrives!
    window.addEventListener('apnabazaar:sync', (e) => {
        const col = e.detail?.collection;
        if (col === 'riders' || col === 'admin_settings') {
            const latest = AB.readJSON(AB.KEYS.RIDERS, []).find(r => AB.cleanDigits(r.phone) === AB.cleanDigits(activeRider.phone));
            if (latest) {
                activeRider = AB.normalizeRiderRecord(latest);
                localStorage.setItem('active_rider', JSON.stringify(activeRider));
            }
            syncBannerUI();
            loadRiderVehicles();
            renderRiderJobs();
        }
        if (col === 'orders') renderRiderJobs();
    });
});

function syncBannerUI() {
    const AB = window.ApnaBazaar;
    document.getElementById('bannerRiderName').innerText = activeRider.name || 'Rider';
    document.getElementById('bannerRiderPhone').innerText = activeRider.phone || '---';
    document.getElementById('bannerRiderArea').innerText = activeRider.city || 'Mianwali';
    document.getElementById('bannerRiderPic').src = activeRider.profileImage || 'images/hamid.png';

    const status = activeRider.verificationStatus || 'approved';
    const isApproved = status === 'approved';
    const on = activeRider.isAvailable !== false;

    const btn = document.getElementById('btnToggleAvailability');
    const badge = document.getElementById('bannerAvailabilityBadge');
    const verifyBadge = document.getElementById('bannerVerifyBadge');
    const verifyBanner = document.getElementById('riderVerifyBanner');
    const dutyBar = document.getElementById('riderDutyBar');

    if (btn) {
        btn.className = `ab-btn ab-btn-sm ${on ? 'ab-btn-whatsapp' : 'ab-btn-outline'}`;
        btn.innerHTML = on ? `<i class="ri-radio-button-line"></i> Online` : `<i class="ri-pause-circle-line"></i> Offline`;
    }
    if (badge) {
        badge.className = `ab-status-chip ${on ? 'chip-green' : 'chip-red'}`;
        badge.innerText = on ? 'Available' : 'Offline';
        badge.classList.toggle('is-hidden', !isApproved);
    }
    if (dutyBar) {
        dutyBar.classList.toggle('is-hidden', !isApproved);
    }

    const adminCfg = AB.getAdminSettings();
    const adminWaUrl = AB.buildWhatsAppUrl(adminCfg.adminWhatsApp, AB.buildAdminVerificationWhatsApp(activeRider));

    if (verifyBadge) {
        if (status === 'approved') {
            verifyBadge.className = 'ab-verified-pill';
            verifyBadge.innerHTML = `<i class="ri-verified-badge-fill"></i> Verified`;
        } else if (status === 'rejected') {
            verifyBadge.className = 'ab-status-chip chip-red';
            verifyBadge.innerHTML = `<i class="ri-close-circle-line"></i> Rejected`;
        } else {
            verifyBadge.className = 'ab-status-chip chip-amber';
            verifyBadge.innerHTML = `<i class="ri-time-line"></i> Pending`;
        }
    }

    if (verifyBanner) {
        if (status === 'pending') {
            verifyBanner.className = 'ab-verify-banner is-pending';
            verifyBanner.innerHTML = `
                <div class="ab-verify-head"><i class="ri-shield-keyhole-line"></i> Pending Admin Approval</div>
                <div class="ab-verify-desc">Aap ka account review mein hai. Admin verification ke baad aap customers ko live nazar aayenge.</div>
                <div class="ab-btn-row">
                    <a href="${adminWaUrl}" target="_blank" class="ab-btn ab-btn-sm ab-btn-whatsapp">
                        <i class="ri-whatsapp-line"></i> Verify via Admin WhatsApp
                    </a>
                </div>
            `;
        } else if (status === 'rejected') {
            verifyBanner.className = 'ab-verify-banner is-rejected';
            verifyBanner.innerHTML = `
                <div class="ab-verify-head"><i class="ri-error-warning-line"></i> Verification Rejected</div>
                <div class="ab-verify-desc">${AB.escapeHtml(activeRider.rejectionReason || 'Documents clear nahi thay. Admin se WhatsApp par rabta karein.')}</div>
                <div class="ab-btn-row">
                    <a href="${adminWaUrl}" target="_blank" class="ab-btn ab-btn-sm ab-btn-whatsapp">
                        <i class="ri-whatsapp-line"></i> Contact Admin WhatsApp
                    </a>
                </div>
            `;
        } else {
            verifyBanner.className = 'ab-verify-banner is-hidden';
            verifyBanner.innerHTML = '';
        }
    }
}

function bindEvents() {
    const AB = window.ApnaBazaar;
    document.getElementById('riderTabJobs')?.addEventListener('click', () => switchRiderTab('jobs'));
    document.getElementById('riderTabVehicles')?.addEventListener('click', () => switchRiderTab('vehicles'));
    document.getElementById('btnToggleAvailability')?.addEventListener('click', toggleAvailability);
    document.getElementById('btnOpenVehicleModal')?.addEventListener('click', () => openVehicleModal());
    document.getElementById('btnCloseVehicleModal')?.addEventListener('click', closeVehicleModal);
    document.getElementById('btnCancelVehicleModal')?.addEventListener('click', closeVehicleModal);
    document.getElementById('vehicleForm')?.addEventListener('submit', saveVehicleData);

    document.getElementById('riderFullName')?.addEventListener('input', (e) => { e.target.value = e.target.value.replace(/[^A-Za-z\s]/g, ''); });
    document.getElementById('riderPhoneNum')?.addEventListener('input', (e) => { e.target.value = AB.formatPhone(e.target.value); });
}

function switchRiderTab(tab) {
    activeRiderTab = tab;
    document.getElementById('riderTabJobs')?.classList.toggle('active', tab === 'jobs');
    document.getElementById('riderTabVehicles')?.classList.toggle('active', tab === 'vehicles');
    document.getElementById('riderPanelJobs')?.classList.toggle('is-hidden', tab !== 'jobs');
    document.getElementById('riderPanelVehicles')?.classList.toggle('is-hidden', tab !== 'vehicles');
    if (tab === 'jobs') renderRiderJobs();
    if (tab === 'vehicles') loadRiderVehicles();
}

function toggleAvailability() {
    const AB = window.ApnaBazaar;
    const next = activeRider.isAvailable === false;
    activeRider.isAvailable = next;
    const myPhone = AB.cleanDigits(activeRider.phone);
    const all = AB.readJSON(AB.KEYS.RIDERS, []).map(r =>
        (AB.cleanDigits(r.phone) === myPhone || (activeRider.id && r.riderId === activeRider.id))
            ? { ...r, isAvailable: next } : r
    );
    AB.writeJSON(AB.KEYS.RIDERS, all);
    localStorage.setItem('active_rider', JSON.stringify(activeRider));
    syncBannerUI();
    AB.showToast(next ? 'Online' : 'Offline', next ? 'success' : 'info');
}

function renderRiderJobs() {
    const AB = window.ApnaBazaar;
    const box = document.getElementById('riderJobsList');

    if (activeRider.verificationStatus !== 'approved') {
        document.getElementById('riderKpiAssigned').innerText = '0';
        document.getElementById('riderKpiNearby').innerText = '0';
        document.getElementById('riderKpiCompleted').innerText = '0';
        document.getElementById('riderJobsBadge')?.classList.add('is-hidden');
        if (box) box.innerHTML = `<div class="ab-empty">Admin approval ke baad delivery jobs yahan show hongi.</div>`;
        return;
    }

    const myPhone = AB.cleanDigits(activeRider.phone);
    const myCity = (activeRider.city || 'Mianwali').toLowerCase();

    const orders = AB.getOrders();
    const assigned = orders.filter(o => o.rider && AB.cleanDigits(o.rider.phone) === myPhone);
    const nearby = orders.filter(o =>
        !o.rider && o.deliveryMode !== 'pickup' && !['delivered', 'cancelled'].includes(o.status) &&
        `${o.customerCity || ''} ${o.shopCity || ''} ${o.customerAddress || ''}`.toLowerCase().includes(myCity)
    );

    const activeAssigned = assigned.filter(o => !['delivered', 'cancelled'].includes(o.status));
    document.getElementById('riderKpiAssigned').innerText = activeAssigned.length;
    document.getElementById('riderKpiNearby').innerText = nearby.length;
    document.getElementById('riderKpiCompleted').innerText = assigned.filter(o => o.status === 'delivered').length;

    const badge = document.getElementById('riderJobsBadge');
    const totalPending = activeAssigned.length + nearby.length;
    if (badge) { badge.innerText = totalPending; badge.classList.toggle('is-hidden', totalPending === 0); }

    const jobs = [...assigned, ...nearby];
    if (!jobs.length) { box.innerHTML = `<div class="ab-empty">Koi delivery job nahi hai.</div>`; return; }

    box.innerHTML = '';
    jobs.forEach(order => {
        const mine = order.rider && AB.cleanDigits(order.rider.phone) === myPhone;
        const meta = AB.getStatusMeta(order.status);
        const card = document.createElement('div');
        card.className = 'ab-order-card';
        card.innerHTML = `
            <div class="ab-order-top">
                <strong>#${AB.escapeHtml(order.id)} · ${mine ? 'My Job' : 'Nearby'}</strong>
                <span class="ab-status-chip ${meta.chip}">${meta.label}</span>
            </div>
            <div class="ab-meta-box">
                <span><strong>Pickup:</strong> ${AB.escapeHtml(order.shopName)} (${AB.escapeHtml(order.shopAddress || order.shopCity)})</span>
                <span><strong>Drop:</strong> ${AB.escapeHtml(order.customerName)} (${AB.escapeHtml(order.customerAddress || order.customerCity)})</span>
                <span><strong>Bill:</strong> ${AB.formatCurrency(order.totalBill)}</span>
            </div>
            <div class="ab-btn-row">
                ${!mine ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-primary btn-claim">Accept</button>` : ''}
                ${mine && !['dispatched', 'delivered'].includes(order.status) ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-purple btn-pick">Picked Up</button>` : ''}
                ${mine && order.status === 'dispatched' ? `<button type="button" class="ab-btn ab-btn-sm ab-btn-whatsapp btn-deliv">Delivered</button>` : ''}
                <a href="tel:${AB.cleanDigits(order.shopPhone)}" class="ab-btn ab-btn-sm ab-btn-outline">Shop</a>
                <a href="tel:${AB.cleanDigits(order.customerPhone)}" class="ab-btn ab-btn-sm ab-btn-outline">Customer</a>
                <a href="${AB.buildWhatsAppUrl(order.customerPhone, `Assalam-o-Alaikum, Order #${order.id} delivery.`)}" target="_blank" class="ab-btn ab-btn-sm ab-btn-whatsapp"><i class="ri-whatsapp-line"></i></a>
            </div>
        `;
        card.querySelector('.btn-claim')?.addEventListener('click', () => { AB.assignRiderToOrder(order.id, activeRider); renderRiderJobs(); AB.showToast('Accepted!', 'success'); });
        card.querySelector('.btn-pick')?.addEventListener('click', () => { AB.updateOrderStatus(order.id, 'dispatched'); renderRiderJobs(); });
        card.querySelector('.btn-deliv')?.addEventListener('click', () => { AB.updateOrderStatus(order.id, 'delivered'); renderRiderJobs(); AB.showToast('Delivered!', 'success'); });
        box.appendChild(card);
    });
}

function getMyVehicles() {
    const AB = window.ApnaBazaar;
    const myPhone = AB.cleanDigits(activeRider.phone);
    const out = [];
    AB.readJSON(AB.KEYS.RIDERS, []).forEach((r, globalIdx) => {
        if ((AB.cleanDigits(r.phone) === myPhone || (activeRider.id && r.riderId === activeRider.id)) && r.vehicle) {
            out.push({ record: AB.normalizeRiderRecord(r), globalIdx });
        }
    });
    return out;
}

function loadRiderVehicles() {
    const AB = window.ApnaBazaar;
    const grid = document.getElementById('riderVehiclesGrid');
    const list = getMyVehicles();
    document.getElementById('riderKpiVehicles').innerText = list.length;

    grid.innerHTML = '';
    if (!list.length) { grid.innerHTML = `<div class="ab-empty">Koi vehicle add nahi hai.</div>`; return; }

    list.forEach(({ record }, idx) => {
        const card = document.createElement('div');
        card.className = 'ab-item-card';
        card.innerHTML = `
            <div class="ab-thumb"><img src="${record.vehicleImage || 'images/products/bike.jpg'}" alt="${AB.escapeHtml(record.vehicle)}"></div>
            <div class="ab-card-body">
                <div class="ab-card-title">${AB.escapeHtml(record.vehicle)} · ${AB.escapeHtml(record.regNo || '---')}</div>
                <div class="ab-card-price">Rs. ${record.baseRate}+</div>
                <div class="ab-card-sub">${AB.escapeHtml(record.serviceType)} · ${AB.escapeHtml(record.city)}</div>
            </div>
            <div class="ab-card-foot">
                <div class="ab-btn-row-equal">
                    <button type="button" class="ab-btn ab-btn-xs ab-btn-soft btn-edit">Edit</button>
                    <button type="button" class="ab-btn ab-btn-xs ab-btn-danger btn-del">Del</button>
                </div>
            </div>
        `;
        card.querySelector('.btn-edit').onclick = () => openVehicleModal(idx);
        card.querySelector('.btn-del').onclick = () => {
            if (!confirm('Delete vehicle?')) return;
            const all = AB.readJSON(AB.KEYS.RIDERS, []);
            const target = list[idx];
            if (target?.record?.id) AB.deleteCloudDoc('riders', target.record.id);
            all.splice(target.globalIdx, 1);
            AB.writeJSON(AB.KEYS.RIDERS, all);
            loadRiderVehicles();
        };
        grid.appendChild(card);
    });
}

function openVehicleModal(editIdx = null) {
    document.getElementById('vehicleForm').reset();
    document.getElementById('editVehicleIndex').value = '';
    document.getElementById('riderFullName').value = activeRider.name || '';
    document.getElementById('riderPhoneNum').value = activeRider.phone || '';
    document.getElementById('riderWorkArea').value = activeRider.city || 'Mianwali';

    if (editIdx !== null) {
        const target = getMyVehicles()[editIdx]?.record;
        document.getElementById('modalTitle').innerText = 'Edit Vehicle';
        document.getElementById('editVehicleIndex').value = editIdx;
        if (target) {
            document.getElementById('vehicleType').value = target.vehicle || '';
            document.getElementById('vehicleServiceType').value = target.serviceType || 'Fast Delivery';
            document.getElementById('vehicleBaseRate').value = target.baseRate || 100;
            document.getElementById('vehicleRegNo').value = target.regNo || '';
            document.getElementById('riderWorkArea').value = target.city || 'Mianwali';
        }
    } else {
        document.getElementById('modalTitle').innerText = 'Add Vehicle';
    }
    window.ApnaBazaar.pushNavState({ modal: 'vehicle' });
    document.getElementById('vehicleModal').classList.add('is-active');
}

function closeVehicleModal() {
    document.getElementById('vehicleModal').classList.remove('is-active');
}

async function saveVehicleData(e) {
    e.preventDefault();
    const AB = window.ApnaBazaar;
    const editIdx = document.getElementById('editVehicleIndex').value;
    const vehicle = document.getElementById('vehicleType').value;
    const serviceType = document.getElementById('vehicleServiceType').value;
    const baseRate = parseFloat(document.getElementById('vehicleBaseRate').value) || 100;
    const name = document.getElementById('riderFullName').value.trim();
    const phone = document.getElementById('riderPhoneNum').value.trim();
    const regNo = document.getElementById('vehicleRegNo').value.trim();
    const city = document.getElementById('riderWorkArea').value.trim();

    const img = await AB.compressImageFile(document.getElementById('vehicleImgFile').files[0], { maxWidth: 1080, maxHeight: 1080, maxKB: 185, folder: 'vehicles' });
    const all = AB.readJSON(AB.KEYS.RIDERS, []);
    const myVehicles = getMyVehicles();
    const fallbackImg = ['Loader', 'Pickup'].includes(vehicle) ? 'images/products/hardwarebanner.png' : 'images/products/bike.jpg';

    if (editIdx !== '') {
        const entry = myVehicles[parseInt(editIdx, 10)];
        if (entry) {
            all[entry.globalIdx] = {
                ...all[entry.globalIdx],
                name, riderName: name, phone, city, vehicle, serviceType, baseRate, regNo,
                isAvailable: activeRider.isAvailable !== false,
                vehicleImage: img || entry.record.vehicleImage || fallbackImg
            };
        }
    } else {
        const myPhone = AB.cleanDigits(activeRider.phone);
        const bareIdx = all.findIndex(r => AB.cleanDigits(r.phone) === myPhone && !r.vehicle);
        const uniqueVehId = bareIdx !== -1 ? (activeRider.id || ('rider_' + Date.now())) : ('rider_veh_' + Date.now());
        const obj = {
            id: uniqueVehId,
            riderId: activeRider.riderId || activeRider.id || activeRider.phone,
            username: activeRider.username || '',
            password: activeRider.password || '',
            name, riderName: name, phone, city, vehicle, serviceType, baseRate, regNo,
            isAvailable: activeRider.isAvailable !== false,
            verificationStatus: activeRider.verificationStatus || 'pending',
            rejectionReason: activeRider.rejectionReason || '',
            profileImage: activeRider.profileImage || 'images/hamid.png',
            vehicleImage: img || fallbackImg,
            createdAt: new Date().toISOString()
        };
        if (bareIdx !== -1) all[bareIdx] = obj; else all.push(obj);
    }

    activeRider = { ...activeRider, name, phone, city, vehicle, serviceType, baseRate, regNo };
    localStorage.setItem('active_rider', JSON.stringify(activeRider));
    AB.writeJSON(AB.KEYS.RIDERS, all);
    closeVehicleModal();
    syncBannerUI();
    loadRiderVehicles();
    AB.showToast('Saved!', 'success');
}
