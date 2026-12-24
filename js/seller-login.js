document.addEventListener('DOMContentLoaded', () => {
    const AB = window.ApnaBazaar;
    AB.initNavigation({ isHome: false });

    const loginForm = document.getElementById('sellerLoginForm');
    const closeRoleBtn = document.getElementById('btnCloseRoleModal');

    if (loginForm) loginForm.addEventListener('submit', handleUniversalLogin);
    if (closeRoleBtn) {
        closeRoleBtn.addEventListener('click', () => {
            document.getElementById('dashChoiceModal')?.classList.remove('is-active');
        });
    }

    document.querySelectorAll('.demo-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('loginIdentifier').value = btn.getAttribute('data-demo-user') || '';
            document.getElementById('loginPassword').value = btn.getAttribute('data-demo-pass') || '';
            handleUniversalLogin(new Event('submit'));
        });
    });
});

function showLoginError(msg) {
    const el = document.getElementById('loginErrorMsg');
    if (el) { el.innerText = msg; el.classList.remove('is-hidden'); }
}

function hideLoginError() {
    document.getElementById('loginErrorMsg')?.classList.add('is-hidden');
}

function handleUniversalLogin(e) {
    if (e && e.preventDefault) e.preventDefault();
    const AB = window.ApnaBazaar;
    const rawUser = (document.getElementById('loginIdentifier')?.value || '').trim();
    const password = (document.getElementById('loginPassword')?.value || '').trim();
    hideLoginError();

    if (!rawUser || !password) {
        showLoginError('Username aur Password dono darj karein.');
        return;
    }

    const userLower = rawUser.toLowerCase();
    let wrongPassFound = false;

    const matchAccount = (rec) => {
        if (!rec || !rec.username) return false;
        if (rec.username.toLowerCase() !== userLower) return false;

        if (rec.password && String(rec.password) !== password) {
            wrongPassFound = true;
            return false;
        }
        return true;
    };

    const matched = [];

    AB.readJSON(AB.KEYS.SHOPS, []).filter(matchAccount).forEach(shop => {
        matched.push({
            name: shop.name,
            icon: 'ri-store-2-line',
            url: 'shop-dashboard.html',
            action: () => {
                localStorage.setItem('active_seller', JSON.stringify(shop));
                localStorage.setItem('apna_bazaar_current_active_shop', shop.name);
            }
        });
    });

    const used = AB.readJSON(AB.KEYS.USED_SELLERS, []).find(matchAccount);
    if (used) {
        matched.push({
            name: `Used · ${used.name}`,
            icon: 'ri-exchange-box-line',
            url: 'used-dashboard.html',
            action: () => localStorage.setItem('apna_bazaar_active_used_seller', JSON.stringify(used))
        });
    }

    const rent = AB.readJSON(AB.KEYS.RENT_SELLERS, []).find(matchAccount);
    if (rent) {
        matched.push({
            name: `Rent · ${rent.name}`,
            icon: 'ri-calendar-check-line',
            url: 'rent-dashboard.html',
            action: () => localStorage.setItem('apna_bazaar_active_rent_seller', JSON.stringify(rent))
        });
    }

    const rider = AB.readJSON(AB.KEYS.RIDERS, []).find(matchAccount);
    if (rider) {
        matched.push({
            name: `Rider · ${rider.name || rider.riderName}`,
            icon: 'ri-motorbike-line',
            url: 'delivery-dashboard.html',
            action: () => localStorage.setItem('active_rider', JSON.stringify(AB.normalizeRiderRecord(rider)))
        });
    }

    if (matched.length === 0) {
        showLoginError(wrongPassFound ? 'Password ghalat hai. Dobara check karein.' : 'Account nahi mila. Username ya Password check karein.');
        return;
    }

    if (matched.length === 1) {
        matched[0].action();
        AB.showToast('Login successful!', 'success');
        setTimeout(() => { window.location.href = matched[0].url; }, 250);
        return;
    }

    const modal = document.getElementById('dashChoiceModal');
    const list = document.getElementById('roleChoiceList');
    if (!modal || !list) return;
    list.innerHTML = '';
    matched.forEach(d => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ab-btn ab-btn-primary ab-btn-full';
        btn.style.justifyContent = 'space-between';
        btn.innerHTML = `<span><i class="${d.icon}"></i> ${AB.escapeHtml(d.name)}</span><i class="ri-arrow-right-line"></i>`;
        btn.addEventListener('click', () => {
            d.action();
            window.location.href = d.url;
        });
        list.appendChild(btn);
    });
    modal.classList.add('is-active');
}
