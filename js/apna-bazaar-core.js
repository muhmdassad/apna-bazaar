// ==========================================================================
// APNA BAZAAR — UNIFIED CORE ENGINE
// Theme Switcher (Soft Light / Soft Dark), Mobile Back + Exit Yes/No Modal,
// Data Layer, Orders & Tracking, Nearby Riders, WhatsApp Builders & Demo Data
// ==========================================================================

(function (global) {
    'use strict';

    const PAKISTAN_CITIES = [
        "Mianwali", "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad",
        "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala", "Sargodha",
        "Bhakkar", "Khushab", "Chakwal", "Jhelum", "Dera Ismail Khan", "Bahawalpur",
        "Rahim Yar Khan", "Gujrat", "Sahiwal", "Kasur", "Okara", "Abbottabad",
        "Muzaffarabad", "Sukkur", "Hyderabad", "Larkana", "Other"
    ];

    // Comprehensive Marketplace Categories Catalog
    const SHOP_CATEGORIES = [
        { key: 'grocery', label: 'Kiryana & Grocery', icon: 'ri-shopping-basket-2-line' },
        { key: 'vegetables', label: 'Sabzi & Fruit', icon: 'ri-leaf-line' },
        { key: 'milk', label: 'Milk, Dahi & Dairy', icon: 'ri-cup-line' },
        { key: 'meat', label: 'Chicken, Mutton & Meat', icon: 'ri-restaurant-2-line' },
        { key: 'fish', label: 'Fish & Seafood', icon: 'ri-water-flash-line' },
        { key: 'bakery', label: 'Bakery, Cakes & Sweets', icon: 'ri-cake-3-line' },
        { key: 'chakki', label: 'Aata Chakki & Grains', icon: 'ri-seedling-line' },
        { key: 'spices', label: 'Dry Fruits & Masalay', icon: 'ri-fire-line' },
        { key: 'hotel', label: 'Hotel & Desi Food', icon: 'ri-restaurant-line' },
        { key: 'fast-food', label: 'Fast Food, Pizza & BBQ', icon: 'ri-goblet-line' },
        { key: 'beverages', label: 'Juices, Tea & Ice Cream', icon: 'ri-drinks-line' },
        { key: 'medical', label: 'Medical Store & Pharmacy', icon: 'ri-capsule-line' },
        { key: 'female-care', label: 'Cosmetics & Beauty Care', icon: 'ri-sparkling-line' },
        { key: 'toys', label: 'Baby Care & Toys', icon: 'ri-gamepad-line' },
        { key: 'fashion', label: 'Garments & Clothes', icon: 'ri-t-shirt-line' },
        { key: 'footwear', label: 'Shoes & Footwear', icon: 'ri-footprint-line' },
        { key: 'fabrics', label: 'Fabrics & Cloth House', icon: 'ri-scissors-cut-line' },
        { key: 'mobile', label: 'Mobile & Accessories', icon: 'ri-smartphone-line' },
        { key: 'computers', label: 'Computers & IT Store', icon: 'ri-macbook-line' },
        { key: 'electronics', label: 'Electronics & Appliances', icon: 'ri-tv-line' },
        { key: 'electrical', label: 'Electrical & Solar Store', icon: 'ri-flashlight-line' },
        { key: 'hardware', label: 'Hardware, Tools & Paint', icon: 'ri-tools-line' },
        { key: 'sanitary', label: 'Sanitary, Tiles & Plumbing', icon: 'ri-drop-line' },
        { key: 'furniture', label: 'Furniture & Home Decor', icon: 'ri-sofa-line' },
        { key: 'crockery', label: 'Crockery & Kitchenware', icon: 'ri-bowl-line' },
        { key: 'stationery', label: 'Stationery, Books & Sports', icon: 'ri-book-open-line' },
        { key: 'auto-parts', label: 'Auto Parts, Bike & Tyres', icon: 'ri-motorbike-line' },
        { key: 'agriculture', label: 'Agriculture, Seeds & Khaad', icon: 'ri-plant-line' },
        { key: 'gifts', label: 'Watches, Optical & Gifts', icon: 'ri-gift-line' },
        { key: 'pets', label: 'Pet & Poultry Feed', icon: 'ri-heart-pulse-line' },
        { key: 'buy-sell', label: 'General & Buy/Sell Store', icon: 'ri-exchange-box-line' }
    ];

    const SHOP_SUBCATEGORIES = {
        grocery: ['Oil & Ghee', 'Aata & Flour', 'Rice (Chawal)', 'Pulses (Daalein)', 'Spices & Masalay', 'Tea, Sugar & Salt', 'Cold Drinks & Juices', 'Biscuits, Chips & Snacks', 'Soaps & Shampoos', 'Detergents & Cleaning', 'Packaged Milk & Dairy', 'Sauces, Jams & Achar', 'Noodles & Pasta', 'Dry Fruits', 'General Kiryana'],
        vegetables: ['Fresh Vegetables (Sabzi)', 'Fresh Fruits (Phal)', 'Leafy Greens & Herbs', 'Onions, Potatoes & Garlic', 'Seasonal Fruits', 'Imported Fruits', 'Salad Items'],
        milk: ['Fresh Buffalo Milk', 'Cow Milk', 'Dahi (Yogurt)', 'Desi Ghee & Makhan', 'Lassi & Rabri', 'Khoya & Paneer', 'Packaged Milk & Cream'],
        meat: ['Fresh Chicken', 'Chicken Boneless & Pieces', 'Mutton (Bakra)', 'Beef (Bara Gosht)', 'Qeema (Mince)', 'Paya, Siri & Kaleji', 'Desi Murgi & Eggs'],
        fish: ['Rahu Fish', 'Finger Fish', 'Grilled / Fried Fish', 'Prawns & Seafood', 'Fish Masala'],
        bakery: ['Bread, Bun & Rusk', 'Cakes & Pastries', 'Mithai & Desi Sweets', 'Biscuits & Cookies', 'Samosa, Roll & Patties', 'Nimco & Snacks', 'Birthday Supplies'],
        chakki: ['Chakki Wheat Flour (Gandum)', 'Fine Aata & Maida', 'Sooji & Daliya', 'Besan (Gram Flour)', 'Makai & Bajra Flour', 'Sattu & Bran (Chokar)'],
        spices: ['Whole Spices (Sabut Garam Masala)', 'Ground Masalay', 'Almonds, Walnuts & Pistachios', 'Dates (Khajoor)', 'Honey & Herbs (Pansar)', 'Seeds & Dry Mix'],
        hotel: ['Nashta (Halwa Puri / Paratha)', 'Daal & Sabzi Plates', 'Chicken Karahi & Handi', 'Mutton & Beef Dishes', 'Biryani & Pulao', 'Tandoori Roti & Naan', 'Tea & Cold Drinks'],
        'fast-food': ['Burgers & Zinger', 'Pizza', 'Shawarma & Wraps', 'Broast & Fried Chicken', 'Fries & Nuggets', 'BBQ Tikka & Kabab', 'Deals & Combos'],
        beverages: ['Fresh Fruit Juices', 'Milkshakes & Smoothies', 'Ice Cream & Kulfi', 'Falooda & Desserts', 'Chai & Coffee', 'Soft Drinks & Water'],
        medical: ['Tablets & Capsules', 'Syrups & Drops', 'First Aid & Bandages', 'Baby Formula & Diapers', 'Vitamins & Supplements', 'BP / Sugar Monitors', 'Surgical & Masks', 'Skin & Eye Care'],
        'female-care': ['Makeup & Cosmetics', 'Skincare & Creams', 'Haircare & Oils', 'Perfumes & Fragrances', 'Jewelry & Bangles', 'Mehndi & Nail Care', 'Personal Hygiene & Pads', 'Ladies Bags'],
        toys: ['Soft & Plush Toys', 'Remote Control Cars', 'Educational & Board Games', 'Dolls & Kitchen Sets', 'Baby Walkers & Cycles', 'Diapers & Baby Gear', 'School Bags'],
        fashion: ['Gents Shalwar Kameez', 'Gents Shirts & Jeans', 'Ladies Pret & Kurtis', 'Ladies Fancy & Bridal', 'Kids Wear', 'Winter Jackets & Shawls', 'Undergarments & Socks', 'Caps, Belts & Accessories'],
        footwear: ['Gents Formal & Casual Shoes', 'Peshawari Chappal & Sandals', 'Ladies Heels & Khussa', 'Joggers & Sneakers', 'Kids Footwear', 'Slippers'],
        fabrics: ['Gents Wash & Wear', 'Gents Cotton & Boski', 'Ladies Lawn & Cotton', 'Ladies Chiffon & Silk', 'Winter Khaddar & Marina', 'Bed Sheets & Curtains'],
        mobile: ['Smartphones (New)', 'Keypad Phones', 'Chargers & Data Cables', 'Handsfree & Earbuds', 'Power Banks', 'Covers & Protectors', 'Memory Cards & USB', 'Mobile Repair Parts'],
        computers: ['Laptops', 'Desktop PCs & Monitors', 'Keyboards & Mouse', 'Printers & Toners', 'WiFi Routers & Networking', 'SSD, RAM & Drives', 'Cables & Adapters'],
        electronics: ['Air Conditioners & Coolers', 'Refrigerators & Deep Freezers', 'Washing Machines', 'LED TVs & Speakers', 'Microwave & Kitchen Appliances', 'Irons, Fans & Heaters', 'Water Dispensers'],
        electrical: ['Solar Panels & Inverters', 'Batteries & UPS', 'LED Bulbs & Tube Lights', 'Wires & Cables', 'Switches, Sockets & Breakers', 'Ceiling & Pedestal Fans'],
        hardware: ['Hand Tools & Spanners', 'Power Tools & Drills', 'Paints, Primer & Brushes', 'Locks, Hinges & Handles', 'Nails, Screws & Bolts', 'Cement, Adhesive & Tapes', 'Ladders & Safety Gear'],
        sanitary: ['Taps & Basin Mixers', 'PPRC & PVC Pipes', 'Water Tanks & Motors', 'Wash Basins & Commodes', 'Wall & Floor Tiles', 'Bathroom Accessories'],
        furniture: ['Beds & Mattresses', 'Sofa Sets & Chairs', 'Cupboards & Wardrobes', 'Dining & Study Tables', 'Office Furniture', 'Carpets, Rugs & Decor'],
        crockery: ['Dinner Sets', 'Non-Stick Cookware & Pots', 'Pressure Cookers & Karahi', 'Glasses, Mugs & Thermos', 'Plastic Storage & Lunch Boxes', 'Cutlery & Kitchen Tools'],
        stationery: ['School & College Books', 'Notebooks & Registers', 'Pens, Pencils & Geometry', 'Art & Craft Material', 'Office Files & Folders', 'Cricket, Football & Sports Gear', 'Photostat & Printing'],
        'auto-parts': ['Bike Spare Parts', 'Car Spare Parts', 'Engine Oils & Lubricants', 'Tyres & Tubes', 'Helmets & Bike Accessories', 'Car Batteries & Lights'],
        agriculture: ['Seeds (Beej)', 'Fertilizers (Khaad)', 'Pesticides & Sprays', 'Spray Machines & Tools', 'Drip & Irrigation Pipes', 'Animal Feed (Wanda)'],
        gifts: ['Wrist Watches', 'Sunglasses & Optical Frames', 'Perfumes & Gift Sets', 'Wall Clocks & Frames', 'Wallets & Keychains', 'Decoration & Wrapping'],
        pets: ['Cat & Dog Food', 'Bird & Parrot Seed', 'Poultry Feed & Medicine', 'Cages, Bowls & Leashes', 'Aquarium & Fish Food'],
        'buy-sell': ['Electronics & Mobiles', 'Home Essentials', 'Used & Surplus Items', 'Daily Deals', 'General Items']
    };

    const COMMON_ITEM_CATEGORIES = [
        'Daily Essentials', 'Grocery & Food', 'Fresh Items', 'Drinks & Snacks',
        'Personal Care', 'Home & Kitchen', 'Electronics & Accessories',
        'Clothes & Shoes', 'Tools & Hardware', 'Health & Baby Care',
        'Books & Stationery', 'Special Offers', 'General Items'
    ];

    const USED_CATEGORIES = [
        { key: 'Mobiles & Tablets', label: 'Mobiles & Tablets', icon: 'ri-smartphone-line' },
        { key: 'Computers & Laptops', label: 'Laptops & Computers', icon: 'ri-macbook-line' },
        { key: 'Bikes & Motorcycles', label: 'Bikes & Motorcycles', icon: 'ri-motorbike-line' },
        { key: 'Cars & Vehicles', label: 'Cars & Vehicles', icon: 'ri-car-line' },
        { key: 'Electronics & Home Appliances', label: 'Electronics & Appliances', icon: 'ri-tv-line' },
        { key: 'AC, Fridge & Coolers', label: 'AC, Fridge & Coolers', icon: 'ri-temp-cold-line' },
        { key: 'Solar, UPS & Batteries', label: 'Solar, UPS & Batteries', icon: 'ri-flashlight-line' },
        { key: 'Furniture & Home Decor', label: 'Furniture & Decor', icon: 'ri-sofa-line' },
        { key: 'Kitchen & Crockery', label: 'Kitchen & Crockery', icon: 'ri-bowl-line' },
        { key: 'Clothes & Fashion', label: 'Clothes & Fashion', icon: 'ri-t-shirt-line' },
        { key: 'Watches & Accessories', label: 'Watches & Accessories', icon: 'ri-time-line' },
        { key: 'Kids & Baby Items', label: 'Kids & Baby Items', icon: 'ri-gamepad-line' },
        { key: 'Books, Sports & Hobbies', label: 'Books, Sports & Gym', icon: 'ri-book-2-line' },
        { key: 'Tools & Machinery', label: 'Tools & Machinery', icon: 'ri-tools-line' },
        { key: 'Agriculture & Livestock', label: 'Agriculture & Farm', icon: 'ri-plant-line' },
        { key: 'Other Used Items', label: 'Other Used Items', icon: 'ri-box-3-line' }
    ];

    const RENT_CATEGORIES = [
        { key: 'Generators & Machinery', label: 'Generators & Machinery', icon: 'ri-flashlight-line' },
        { key: 'Construction & Tools', label: 'Construction & Drill Tools', icon: 'ri-hammer-line' },
        { key: 'Scaffolding & Ladders', label: 'Scaffolding & Ladders', icon: 'ri-building-2-line' },
        { key: 'Vehicles & Bikes', label: 'Cars, Bikes & Travel', icon: 'ri-car-line' },
        { key: 'Wedding & Party Outfits', label: 'Wedding & Bridal Outfits', icon: 'ri-vip-crown-line' },
        { key: 'Furniture & Event Items', label: 'Tents, Chairs & Catering', icon: 'ri-home-smile-line' },
        { key: 'Sound & Lighting', label: 'Sound System & Lights', icon: 'ri-speaker-line' },
        { key: 'Electronics & Cameras', label: 'Cameras, Drones & Projectors', icon: 'ri-camera-3-line' },
        { key: 'Houses, Rooms & Shops', label: 'Houses, Rooms & Shops', icon: 'ri-home-4-line' },
        { key: 'Medical Equipment', label: 'Medical (Oxygen / Wheelchair)', icon: 'ri-heart-pulse-line' },
        { key: 'Agriculture Machinery', label: 'Tractor & Farm Machinery', icon: 'ri-plant-line' },
        { key: 'Solar & Power Backup', label: 'UPS, Batteries & Power', icon: 'ri-battery-charge-line' },
        { key: 'Home Appliances', label: 'AC, Coolers & Appliances', icon: 'ri-tv-line' },
        { key: 'Other Rental Items', label: 'Other Rental Items', icon: 'ri-calendar-check-line' }
    ];

    const KEYS = {
        THEME: 'apna_bazaar_theme',
        SHOPS: 'apna_bazaar_shops',
        USED_SELLERS: 'apna_bazaar_all_used_sellers',
        USED_ITEMS: 'apna_bazaar_used_items',
        USED_ITEMS_LEGACY: 'apna_bazaar_used_products',
        RENT_SELLERS: 'apna_bazaar_all_rent_sellers',
        RENT_ITEMS: 'apna_bazaar_rent_products',
        RIDERS: 'apna_bazaar_riders',
        ORDERS: 'apna_bazaar_orders',
        MY_ORDER_IDS: 'apna_bazaar_my_order_ids',
        ADMIN_SETTINGS: 'apna_bazaar_admin_settings',
        ADMIN_SESSION: 'apna_bazaar_admin_session',
        CUSTOMER_PROFILE: 'apna_bazaar_customer_profile',
        CUSTOMER_CITY: 'apna_bazaar_customer_city',
        CART: 'apna_bazaar_cart',
        CART_SHOP_PHONE: 'apna_bazaar_cart_shop_phone',
        CART_SHOP_NAME: 'apna_bazaar_cart_shop_name',
        CART_SHOP_ADDRESS: 'apna_bazaar_cart_shop_address',
        CART_SHOP_CITY: 'apna_bazaar_cart_shop_city',
        SEEDED: 'apna_bazaar_demo_seeded_v2'
    };

    const ORDER_STATUSES = [
        { key: 'pending', label: 'Placed', icon: 'ri-time-line', step: 1, chip: 'chip-amber' },
        { key: 'accepted', label: 'Accepted', icon: 'ri-checkbox-circle-line', step: 2, chip: 'chip-blue' },
        { key: 'ready', label: 'Ready', icon: 'ri-gift-2-line', step: 3, chip: 'chip-green' },
        { key: 'dispatched', label: 'On Way', icon: 'ri-motorbike-line', step: 4, chip: 'chip-purple' },
        { key: 'delivered', label: 'Delivered', icon: 'ri-check-double-line', step: 5, chip: 'chip-green' },
        { key: 'cancelled', label: 'Cancelled', icon: 'ri-close-circle-line', step: 0, chip: 'chip-red' }
    ];

    // ----------------------------------------------------------------------
    // 1. SOFT LIGHT / SOFT DARK THEME CONTROLLER (INSTANT APPLY)
    // ----------------------------------------------------------------------
    function getTheme() {
        return localStorage.getItem(KEYS.THEME) || 'light';
    }

    function applyTheme(mode) {
        const next = mode === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem(KEYS.THEME, next);
        if (global.ApnaBazaarAndroid && typeof global.ApnaBazaarAndroid.setTheme === 'function') {
            try { global.ApnaBazaarAndroid.setTheme(next); } catch (e) {}
        }
        document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
            const icon = btn.querySelector('i');
            if (icon) {
                icon.className = next === 'dark' ? 'ri-sun-line' : 'ri-moon-line';
            }
            btn.title = next === 'dark' ? 'Light Theme' : 'Dark Theme';
        });
    }

    function toggleTheme() {
        applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
    }

    // Apply immediately before DOM paint
    applyTheme(getTheme());

    // ----------------------------------------------------------------------
    // 2. EXIT YES/NO MODAL & SMART MOBILE BACK CONTROLLER
    // ----------------------------------------------------------------------
    let navConfig = { isHome: false, onBack: null };

    function ensureExitModal() {
        let modal = document.getElementById('abExitModal');
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = 'abExitModal';
        modal.className = 'ab-overlay';
        modal.innerHTML = `
            <div class="ab-modal ab-exit-modal">
                <div class="ab-modal-body" style="padding:24px 20px;">
                    <div class="ab-exit-icon"><i class="ri-logout-circle-r-line"></i></div>
                    <h3 style="font-size:17px; font-weight:800; margin-bottom:6px;">Exit Apna Bazaar?</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-bottom:18px;">Kya aap app band karna chahte hain?</p>
                    <div class="ab-btn-row-equal">
                        <button type="button" id="abExitNoBtn" class="ab-btn ab-btn-outline">No</button>
                        <button type="button" id="abExitYesBtn" class="ab-btn ab-btn-danger">Yes, Exit</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.querySelector('#abExitNoBtn').addEventListener('click', () => {
            modal.classList.remove('is-active');
            if (navConfig.isHome) {
                try { history.pushState({ abGuard: true }, '', location.href); } catch (e) {}
            }
        });

        modal.querySelector('#abExitYesBtn').addEventListener('click', () => {
            modal.classList.remove('is-active');
            try { window.close(); } catch (e) {}
            // Graceful closed screen when browser blocks window.close()
            const screen = document.createElement('div');
            screen.className = 'ab-closed-screen';
            screen.innerHTML = `
                <div class="ab-card" style="max-width:320px; width:100%; padding:28px 20px;">
                    <div class="ab-hero-logo" style="margin-bottom:12px;"><i class="ri-store-2-line"></i></div>
                    <h2 style="font-size:18px; font-weight:800; margin-bottom:6px;">Allah Hafiz!</h2>
                    <p style="font-size:13px; color:var(--text-muted); margin-bottom:18px;">Apna Bazaar band ho gaya hai.</p>
                    <button type="button" id="abReopenBtn" class="ab-btn ab-btn-primary ab-btn-full">
                        <i class="ri-refresh-line"></i> Open Again
                    </button>
                </div>
            `;
            document.body.appendChild(screen);
            screen.querySelector('#abReopenBtn').addEventListener('click', () => {
                window.location.href = 'welcome.html';
            });
        });

        return modal;
    }

    const BRAND_INFO = {
        appName: 'Apna Bazaar',
        tagline: 'Smart Local Digital Marketplace',
        version: '1.0.2',
        versionLabel: '1.0.2 (Build 3)',
        company: 'Xoredge Apps',
        developer: 'Muhammad Asad',
        phone: '+92 300 9788033',
        whatsappRaw: '03009788033',
        email: 'xoredgeapps@gmail.com',
        webUrl: 'https://apna-bazaar-pk.web.app'
    };

    function openSupportWhatsApp() {
        const wa = getAdminSettings().adminWhatsApp || BRAND_INFO.whatsappRaw;
        const url = buildWhatsAppUrl(wa, 'Assalam-o-Alaikum, mujhe Apna Bazaar app ke baray mein madad chahiye.');
        window.open(url, '_blank', 'noopener');
    }

    function ensureAboutModal() {
        let modal = document.getElementById('abAboutModal');
        if (modal) return modal;

        const waNum = getAdminSettings().adminWhatsApp || BRAND_INFO.whatsappRaw;
        const waUrl = buildWhatsAppUrl(waNum, 'Assalam-o-Alaikum, mujhe Apna Bazaar app ke baray mein rabta karna hai.');

        modal = document.createElement('div');
        modal.id = 'abAboutModal';
        modal.className = 'ab-overlay';
        modal.innerHTML = `
            <div class="ab-modal ab-about-modal">
                <div class="ab-modal-head">
                    <h3><i class="ri-information-line"></i> About Apna Bazaar</h3>
                    <button type="button" class="ab-icon-btn" id="abCloseAboutBtn" aria-label="Close"><i class="ri-close-line"></i></button>
                </div>
                <div class="ab-modal-body ab-about-body">
                    <section class="ab-about-headcard">
                        <div class="ab-about-brandrow">
                            <div class="ab-about-mark" aria-hidden="true">AB</div>
                            <div>
                                <h2 class="ab-about-appname">${BRAND_INFO.appName}</h2>
                                <p class="ab-about-tagline">${BRAND_INFO.tagline}</p>
                            </div>
                        </div>
                        <div class="ab-about-meta-row">
                            <span class="ab-about-ver-pill">Version ${BRAND_INFO.versionLabel}</span>
                            <span class="ab-about-dot">•</span>
                            <span class="ab-about-meta-txt">Web &amp; Android</span>
                            <span class="ab-about-dot">•</span>
                            <span class="ab-about-meta-txt">${BRAND_INFO.company}</span>
                        </div>
                    </section>

                    <div class="ab-about-grid-2">
                        <section class="ab-about-panel">
                            <h4>About Apna Bazaar</h4>
                            <p class="ab-about-text">
                                Apna Bazaar connects local shopkeepers, used-item sellers, rental providers, verified delivery riders, and city customers on one fast, zero-commission platform. Browse shops in your own city, order directly on WhatsApp, track purchases, and arrange nearby delivery in seconds.
                            </p>
                            <p class="ab-about-text">
                                Built for Pakistani cities and towns, it helps local businesses go digital for free while keeping customer shopping simple, direct, and transparent.
                            </p>
                        </section>

                        <section class="ab-about-panel ab-about-ur-panel" dir="rtl" lang="ur">
                            <h4 class="ab-about-ur-h">اپنا بازار کے بارے میں</h4>
                            <p class="ab-about-ur-text">
                                اپنا بازار ایک سادہ، جدید اور مفت مقامی ڈیجیٹل مارکیٹ پلیس ہے جو آپ کے شہر کی دکانوں، استعمال شدہ اور کرائے کی اشیاء، تصدیق شدہ ڈلیوری رائیڈرز اور خریداروں کو ایک ہی جگہ پر جوڑتا ہے۔
                            </p>
                            <p class="ab-about-ur-text">
                                پاکستانی شہروں کی ضروریات کے مطابق تیار کردہ یہ ایپ دکانداروں کو اپنا کاروبار آن لائن لانے، صفر کمیشن کے ساتھ واٹس ایپ پر براہِ راست آرڈر لینے اور مقامی رائیڈرز کو باعزت روزگار کمانے میں مدد دیتی ہے۔
                            </p>
                        </section>
                    </div>

                    <div class="ab-about-features">
                        <div class="ab-feat-card">
                            <span class="ab-feat-ico"><i class="ri-store-3-line"></i></span>
                            <b>Local Shops</b>
                            <small>31+ categories, live rates &amp; WhatsApp bills.</small>
                        </div>
                        <div class="ab-feat-card">
                            <span class="ab-feat-ico"><i class="ri-exchange-funds-line"></i></span>
                            <b>Used &amp; Rent</b>
                            <small>Buy, sell pre-owned or earn daily rent.</small>
                        </div>
                        <div class="ab-feat-card">
                            <span class="ab-feat-ico"><i class="ri-motorbike-line"></i></span>
                            <b>Verified Riders</b>
                            <small>CNIC &amp; selfie approved city delivery.</small>
                        </div>
                        <div class="ab-feat-card">
                            <span class="ab-feat-ico"><i class="ri-shield-check-line"></i></span>
                            <b>City-Only &amp; Safe</b>
                            <small>Your city listings &amp; private rider vault.</small>
                        </div>
                    </div>

                    <section class="ab-about-panel ab-dev-card">
                        <h4>Developer &amp; Support</h4>
                        <div class="ab-dev-head">
                            <div class="ab-dev-avatar" aria-hidden="true">MA</div>
                            <div>
                                <div class="ab-dev-org">${BRAND_INFO.company}</div>
                                <div class="ab-dev-name">Lead Developer: ${BRAND_INFO.developer}</div>
                            </div>
                        </div>
                        <div class="ab-dev-btns">
                            <a class="ab-dev-btn is-wa" href="${waUrl}" target="_blank" rel="noopener"><i class="ri-whatsapp-line"></i> WhatsApp</a>
                            <a class="ab-dev-btn is-mail" href="mailto:${BRAND_INFO.email}"><i class="ri-mail-line"></i> Email</a>
                            <a class="ab-dev-btn is-call" href="tel:+923009788033"><i class="ri-phone-line"></i> Call</a>
                        </div>
                        <div class="ab-dev-meta">
                            <span>${BRAND_INFO.phone}</span>
                            <span>•</span>
                            <span>${BRAND_INFO.email}</span>
                        </div>
                    </section>

                    <div class="ab-about-footlinks">
                        <button type="button" class="ab-btn ab-btn-sm ab-btn-outline" id="abAboutOpenPrivacy"><i class="ri-lock-line"></i> Privacy &amp; Terms</button>
                        <button type="button" class="ab-btn ab-btn-sm ab-btn-soft" id="abAboutShareApp"><i class="ri-share-forward-line"></i> Share App</button>
                    </div>
                    <p class="ab-about-copy">© ${new Date().getFullYear()} ${BRAND_INFO.company} • Published by ${BRAND_INFO.company}</p>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        modal.querySelector('#abCloseAboutBtn').addEventListener('click', () => modal.classList.remove('is-active'));
        modal.querySelector('#abAboutOpenPrivacy').addEventListener('click', () => {
            modal.classList.remove('is-active');
            openPrivacyModal();
        });
        modal.querySelector('#abAboutShareApp').addEventListener('click', () => {
            shareContent({
                title: 'Apna Bazaar — by Xoredge Apps',
                text: '🏪 *Apna Bazaar* (by Xoredge Apps) — Apne shehar ki dukanein, Used & Rent items aur Verified Delivery Riders ek hi app mein! Free registration karein:',
                url: BRAND_INFO.webUrl
            });
        });
        return modal;
    }

    function openAboutModal() {
        const modal = ensureAboutModal();
        modal.classList.add('is-active');
    }

    function ensurePrivacyModal() {
        let modal = document.getElementById('abPrivacyModal');
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = 'abPrivacyModal';
        modal.className = 'ab-overlay';
        modal.innerHTML = `
            <div class="ab-modal" style="max-width:520px;">
                <div class="ab-modal-head">
                    <h3><i class="ri-shield-keyhole-line"></i> Privacy Policy &amp; Terms</h3>
                    <button type="button" class="ab-icon-btn" id="abClosePrivacyBtn" aria-label="Close"><i class="ri-close-line"></i></button>
                </div>
                <div class="ab-modal-body ab-about-body">
                    <div class="ab-about-panel">
                        <h4>Published by ${BRAND_INFO.company}</h4>
                        <p class="ab-about-text"><strong>1. Zero-Commission Marketplace:</strong> Apna Bazaar connects local buyers, shopkeepers, used/rent sellers, and delivery riders directly via phone and WhatsApp. All prices, payments, and deliveries are agreed directly between users.</p>
                        <p class="ab-about-text"><strong>2. Minimal Personal Data:</strong> Shop, Used, and Rent accounts do not require CNIC. Only Delivery / Loader Riders submit CNIC photos and a live selfie for manual Admin safety verification.</p>
                        <p class="ab-about-text"><strong>3. Private Verification Vault:</strong> Rider CNIC documents are stored in a restricted Admin-only cloud vault and are never shown publicly to customers or other sellers.</p>
                        <p class="ab-about-text"><strong>4. City-Only Discovery:</strong> Location/city selection is used solely to display shops, items, and riders available in your city.</p>
                        <p class="ab-about-text"><strong>5. Support &amp; Account Deletion:</strong> To update or delete your account/data, contact ${BRAND_INFO.company} at <strong>${BRAND_INFO.email}</strong> or WhatsApp <strong>${BRAND_INFO.phone}</strong>.</p>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.querySelector('#abClosePrivacyBtn').addEventListener('click', () => modal.classList.remove('is-active'));
        return modal;
    }

    function openPrivacyModal() {
        const modal = ensurePrivacyModal();
        modal.classList.add('is-active');
    }

    function showExitModal() {
        const modal = ensureExitModal();
        modal.classList.add('is-active');
    }

    function handleSmartBack() {
        // 1. If exit modal is open, close it
        const exitModal = document.getElementById('abExitModal');
        if (exitModal && exitModal.classList.contains('is-active')) {
            exitModal.classList.remove('is-active');
            return;
        }

        // 2. If any modal/drawer is open, close it first
        const openOverlay = document.querySelector('.ab-overlay.is-active');
        if (openOverlay) {
            openOverlay.classList.remove('is-active');
            return;
        }

        // 3. Let page-specific subview handler step back (e.g., Shop Products -> Shop List -> Categories)
        if (typeof navConfig.onBack === 'function') {
            const handled = navConfig.onBack();
            if (handled === true) return;
        }

        // 4. On Home screen -> confirm Exit (Yes/No)
        if (navConfig.isHome) {
            showExitModal();
            return;
        }

        // 5. On inner pages -> go back cleanly to welcome.html
        if (document.referrer && document.referrer.includes(location.host) && !document.referrer.endsWith(location.pathname)) {
            history.back();
        } else {
            window.location.href = 'welcome.html';
        }
    }

    function pushNavState(stateObj) {
        try {
            history.pushState({ abSubView: true, ...stateObj }, '', location.href);
        } catch (e) {}
    }

    function initNavigation(options = {}) {
        navConfig = {
            isHome: Boolean(options.isHome),
            onBack: options.onBack || null
        };

        // Re-sync theme button icons on DOM ready
        applyTheme(getTheme());

        document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
            btn.addEventListener('click', toggleTheme);
        });

        document.querySelectorAll('[data-exit-app]').forEach(btn => {
            btn.addEventListener('click', showExitModal);
        });

        document.querySelectorAll('[data-nav-back]').forEach(btn => {
            btn.addEventListener('click', handleSmartBack);
        });

        document.querySelectorAll('[data-open-about]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                openAboutModal();
            });
        });

        document.querySelectorAll('[data-open-privacy]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                openPrivacyModal();
            });
        });

        document.querySelectorAll('[data-open-support]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                openSupportWhatsApp();
            });
        });

        // Password eye toggles & Demo username migration for existing localStorage
        document.querySelectorAll('[data-toggle-pass]').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.getAttribute('data-toggle-pass');
                const inp = document.getElementById(targetId);
                if (!inp) return;
                const isPwd = inp.type === 'password';
                inp.type = isPwd ? 'text' : 'password';
                const ico = btn.querySelector('i');
                if (ico) ico.className = isPwd ? 'ri-eye-off-line' : 'ri-eye-line';
            });
        });

        // Automatic Modal Scroll-Lock + Backdrop Tap-to-Close + Escape Key
        const syncBodyScrollLock = () => {
            const anyOpen = Boolean(document.querySelector('.ab-overlay.is-active'));
            document.documentElement.classList.toggle('ab-modal-open', anyOpen);
            document.body.classList.toggle('ab-modal-open', anyOpen);
        };

        const observer = new MutationObserver(syncBodyScrollLock);
        observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
        syncBodyScrollLock();

        document.addEventListener('click', (e) => {
            if (e.target && e.target.classList && e.target.classList.contains('ab-overlay') && e.target.classList.contains('is-active')) {
                e.target.classList.remove('is-active');
                syncBodyScrollLock();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const openOverlay = document.querySelector('.ab-overlay.is-active');
                if (openOverlay) {
                    openOverlay.classList.remove('is-active');
                    syncBodyScrollLock();
                }
            }
        });

        // Mobile hardware Back button support
        if (navConfig.isHome) {
            try { history.pushState({ abGuard: true }, '', location.href); } catch (e) {}
        }

        window.addEventListener('popstate', () => {
            const openOverlay = document.querySelector('.ab-overlay.is-active');
            if (openOverlay) {
                openOverlay.classList.remove('is-active');
                syncBodyScrollLock();
                return;
            }
            if (typeof navConfig.onBack === 'function') {
                const handled = navConfig.onBack();
                if (handled === true) return;
            }
            if (navConfig.isHome) {
                showExitModal();
            }
        });
    }

    // ----------------------------------------------------------------------
    // 3. STORAGE & FORMATTERS
    // ----------------------------------------------------------------------
    const memoryStore = new Map();

    function tryLocalSet(key, str) {
        try {
            localStorage.setItem(key, str);
            return true;
        } catch (e) {
            // Best-effort eviction of redundant legacy keys if browser localStorage (~5 MB) is full
            try {
                localStorage.removeItem(KEYS.USED_ITEMS_LEGACY);
                localStorage.setItem(key, str);
                return true;
            } catch (e2) {
                return false;
            }
        }
    }

    function readJSON(key, fallback) {
        if (memoryStore.has(key)) {
            return memoryStore.get(key);
        }
        try {
            const raw = localStorage.getItem(key);
            if (raw !== null) {
                const parsed = JSON.parse(raw);
                memoryStore.set(key, parsed);
                return parsed;
            }
            return fallback;
        } catch (e) {
            return fallback;
        }
    }

    let isApplyingCloudSnap = false;

    function writeJSON(key, value) {
        memoryStore.set(key, value);
        const savedLocal = tryLocalSet(key, JSON.stringify(value));
        if (!isApplyingCloudSnap) {
            syncKeyToFirestore(key, value);
        }
        if (!savedLocal && !global.ApnaBazaarDB) {
            showToast('Local storage full! Kuch tasveerein kam karein.', 'warning');
            return false;
        }
        return true;
    }

    // ----------------------------------------------------------------------
    // CLOUD FIRESTORE TWO-WAY SYNC ENGINE (PRIVACY-SAFE)
    // ----------------------------------------------------------------------
    function stripPrivateRiderFields(r) {
        const clean = { ...r };
        delete clean.cnic;
        delete clean.cnicFrontImage;
        delete clean.cnicBackImage;
        delete clean.cnicImage;
        delete clean.guarantorName;
        delete clean.guarantorPhone;
        return clean;
    }

    function submitRiderVerificationDocs(rider) {
        const db = global.ApnaBazaarDB;
        if (!db || !rider) return Promise.resolve();
        const docId = String(rider.id || rider.riderId || cleanDigits(rider.phone));
        return db.collection('rider_docs').doc(docId).set({
            riderId: docId,
            name: rider.name || '',
            phone: rider.phone || '',
            cnic: rider.cnic || '',
            profileImage: rider.profileImage || '',
            cnicFrontImage: rider.cnicFrontImage || '',
            cnicBackImage: rider.cnicBackImage || '',
            guarantorName: rider.guarantorName || '',
            guarantorPhone: rider.guarantorPhone || '',
            submittedAt: new Date().toISOString()
        }, { merge: true }).catch(err => console.warn('rider_docs sync warn:', err?.message));
    }

    function deleteCloudDoc(colName, docId) {
        const db = global.ApnaBazaarDB;
        if (!db || !colName || !docId) return Promise.resolve();
        return db.collection(colName).doc(String(docId)).delete()
            .catch(err => console.warn(`Firestore delete ${colName}/${docId} warn:`, err?.message));
    }

    function syncCollectionArray(colName, arr, transformFn) {
        const db = global.ApnaBazaarDB;
        if (!db || !Array.isArray(arr)) return;
        arr.forEach(item => {
            if (!item) return;
            const docId = String(item.id || item.riderId || cleanDigits(item.phone) || '');
            // Never auto-push local starter demo records to live cloud unless Admin explicitly requests it
            if (!docId || docId.includes('_demo_')) return;
            const payload = transformFn ? transformFn(item) : { ...item };
            db.collection(colName).doc(docId).set(payload, { merge: true })
                .catch(err => console.warn(`Firestore ${colName} write warn:`, err?.message));
        });
    }

    function syncKeyToFirestore(key, value) {
        const db = global.ApnaBazaarDB;
        if (!db) return;

        if (key === KEYS.SHOPS) syncCollectionArray('shops', value);
        else if (key === KEYS.USED_SELLERS) syncCollectionArray('used_sellers', value);
        else if (key === KEYS.USED_ITEMS) syncCollectionArray('used_items', value);
        else if (key === KEYS.RENT_SELLERS) syncCollectionArray('rent_sellers', value);
        else if (key === KEYS.RENT_ITEMS) syncCollectionArray('rent_items', value);
        else if (key === KEYS.ORDERS) syncCollectionArray('orders', value);
        else if (key === KEYS.RIDERS) syncCollectionArray('riders', value, stripPrivateRiderFields);
        else if (key.startsWith('shop_items_') && Array.isArray(value)) {
            const shopKey = key.replace('shop_items_', '');
            if (shopKey) {
                // Save each product as its own document in `products/{id}` so shops never hit Firestore's 1 MB doc limit!
                value.forEach((item, idx) => {
                    if (!item) return;
                    if (!item.id) item.id = `prod_${shopKey}_${Date.now()}_${idx}`;
                    const docId = String(item.id);
                    if (docId.includes('_demo_')) return;
                    const payload = { ...item, id: docId, shopKey, updatedAt: new Date().toISOString() };
                    if (Array.isArray(payload.images) && payload.images.length) delete payload.image;
                    db.collection('products').doc(docId).set(payload, { merge: true })
                        .catch(err => console.warn('products write warn:', err?.message));
                });
            }
        }
    }

    function notifySync(collection) {
        try {
            global.dispatchEvent(new CustomEvent('apnabazaar:sync', { detail: { collection } }));
        } catch (e) {}
    }

    function startCloudSync() {
        const db = global.ApnaBazaarDB;
        if (!db) return;

        const bindCol = (colName, storageKey) => {
            db.collection(colName).onSnapshot((snap) => {
                if (snap.empty) return;
                const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                isApplyingCloudSnap = true;
                memoryStore.set(storageKey, docs);
                tryLocalSet(storageKey, JSON.stringify(docs));
                isApplyingCloudSnap = false;
                notifySync(colName);
            }, () => {});
        };

        bindCol('shops', KEYS.SHOPS);
        bindCol('used_sellers', KEYS.USED_SELLERS);
        bindCol('used_items', KEYS.USED_ITEMS);
        bindCol('rent_sellers', KEYS.RENT_SELLERS);
        bindCol('rent_items', KEYS.RENT_ITEMS);
        bindCol('riders', KEYS.RIDERS);
        bindCol('orders', KEYS.ORDERS);

        // New scalable per-product collection (no 1 MB per-shop limit)
        let legacyShopProductsCache = {};
        let perProductShopCache = {};

        const applyMergedShopProducts = () => {
            const allKeys = new Set([...Object.keys(legacyShopProductsCache), ...Object.keys(perProductShopCache)]);
            isApplyingCloudSnap = true;
            allKeys.forEach(shopKey => {
                const perList = perProductShopCache[shopKey] || [];
                const legList = legacyShopProductsCache[shopKey] || [];
                const seenIds = new Set(perList.map(p => String(p.id || '')));
                const seenNames = new Set(perList.map(p => (p.name || '').toLowerCase()));
                const merged = [...perList];
                legList.forEach(lp => {
                    const lid = String(lp.id || '');
                    const lname = (lp.name || '').toLowerCase();
                    if ((lid && seenIds.has(lid)) || (lname && seenNames.has(lname))) return;
                    merged.push(lp);
                });
                const storageKey = `shop_items_${shopKey}`;
                memoryStore.set(storageKey, merged);
                tryLocalSet(storageKey, JSON.stringify(merged));
            });
            isApplyingCloudSnap = false;
            notifySync('shop_products');
        };

        db.collection('products').onSnapshot((snap) => {
            const grouped = {};
            snap.docs.forEach(d => {
                const data = { id: d.id, ...d.data() };
                if (data.shopKey) {
                    if (!grouped[data.shopKey]) grouped[data.shopKey] = [];
                    grouped[data.shopKey].push(data);
                }
            });
            Object.keys(grouped).forEach(k => {
                grouped[k].sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
            });
            perProductShopCache = grouped;
            if (!snap.empty || Object.keys(legacyShopProductsCache).length) {
                applyMergedShopProducts();
            }
        }, () => {});

        // Backward-compatible listener for any existing legacy shop_products docs
        db.collection('shop_products').onSnapshot((snap) => {
            if (snap.empty) return;
            const leg = {};
            snap.docs.forEach(d => {
                const data = d.data();
                if (data && Array.isArray(data.items)) {
                    leg[d.id] = data.items;
                }
            });
            legacyShopProductsCache = leg;
            applyMergedShopProducts();
        }, () => {});

        db.collection('admin_settings').doc('public').onSnapshot((doc) => {
            if (!doc.exists) return;
            const d = doc.data();
            if (d) {
                const cur = getAdminSettings();
                const merged = {
                    ...cur,
                    adminWhatsApp: d.adminWhatsApp || cur.adminWhatsApp,
                    cloudinaryCloudName: d.cloudinaryCloudName !== undefined ? d.cloudinaryCloudName : (cur.cloudinaryCloudName || ''),
                    cloudinaryUploadPreset: d.cloudinaryUploadPreset !== undefined ? d.cloudinaryUploadPreset : (cur.cloudinaryUploadPreset || '')
                };
                isApplyingCloudSnap = true;
                memoryStore.set(KEYS.ADMIN_SETTINGS, merged);
                tryLocalSet(KEYS.ADMIN_SETTINGS, JSON.stringify(merged));
                isApplyingCloudSnap = false;
                notifySync('admin_settings');
            }
        }, () => {});
    }

    async function pushLocalDemoDataToCloud() {
        const db = global.ApnaBazaarDB;
        if (!db) throw new Error('Firestore not connected');
        const shops = readJSON(KEYS.SHOPS, []);
        for (const s of shops) {
            await db.collection('shops').doc(String(s.id)).set(s, { merge: true });
            const prods = getShopProducts(s);
            const cp = cleanDigits(s.phone);
            if (cp && prods.length) {
                await db.collection('shop_products').doc(cp).set({ shopKey: cp, items: prods, updatedAt: new Date().toISOString() }, { merge: true });
            }
        }
        for (const u of readJSON(KEYS.USED_SELLERS, [])) await db.collection('used_sellers').doc(String(u.id)).set(u, { merge: true });
        for (const ui of readJSON(KEYS.USED_ITEMS, [])) await db.collection('used_items').doc(String(ui.id)).set(ui, { merge: true });
        for (const r of readJSON(KEYS.RENT_SELLERS, [])) await db.collection('rent_sellers').doc(String(r.id)).set(r, { merge: true });
        for (const ri of readJSON(KEYS.RENT_ITEMS, [])) await db.collection('rent_items').doc(String(ri.id)).set(ri, { merge: true });
        for (const rd of readJSON(KEYS.RIDERS, [])) {
            const docId = String(rd.id || rd.riderId);
            await db.collection('riders').doc(docId).set(stripPrivateRiderFields(rd), { merge: true });
            await submitRiderVerificationDocs(rd);
        }
        for (const o of readJSON(KEYS.ORDERS, [])) await db.collection('orders').doc(String(o.id)).set(o, { merge: true });
    }

    function cleanDigits(val) {
        return String(val || '').replace(/\D/g, '');
    }

    function formatCnic(raw) {
        let v = cleanDigits(raw).slice(0, 13);
        let out = '';
        if (v.length > 0) {
            out += v.substring(0, 5);
            if (v.length > 5) out += '-' + v.substring(5, 12);
            if (v.length > 12) out += '-' + v.substring(12, 13);
        }
        return out;
    }

    function formatPhone(raw) {
        return cleanDigits(raw).slice(0, 11);
    }

    function toWhatsAppPhone(phone) {
        const d = cleanDigits(phone);
        if (!d) return '';
        if (d.startsWith('92')) return d;
        if (d.startsWith('0')) return '92' + d.substring(1);
        return '92' + d;
    }

    function buildWhatsAppUrl(phone, message) {
        const wa = toWhatsAppPhone(phone);
        return wa ? `https://wa.me/${wa}?text=${encodeURIComponent(message || '')}` : '#';
    }

    function formatCurrency(amount) {
        return `Rs. ${(Number(amount) || 0).toLocaleString('en-PK')}`;
    }

    function formatDateTime(iso) {
        if (!iso) return '---';
        try {
            return new Date(iso).toLocaleString('en-PK', {
                day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
            });
        } catch (e) {
            return iso;
        }
    }

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    // ----------------------------------------------------------------------
    // 4. TOAST & IMAGE COMPRESSION
    // ----------------------------------------------------------------------
    function shareContent({ title, text, url }) {
        const shareUrl = url || 'https://apna-bazaar-pk.web.app';
        const fullText = `${text || title || 'Apna Bazaar'}\n${shareUrl}`;
        if (navigator.share) {
            return navigator.share({ title: title || 'Apna Bazaar', text: text || '', url: shareUrl }).catch(() => {});
        }
        window.open(`https://wa.me/?text=${encodeURIComponent(fullText)}`, '_blank');
        return Promise.resolve();
    }

    function showToast(message, type = 'success', duration = 2600) {
        let container = document.getElementById('abToastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'abToastContainer';
            container.className = 'ab-toast-container';
            document.body.appendChild(container);
        }
        const icons = {
            success: 'ri-checkbox-circle-fill',
            error: 'ri-error-warning-fill',
            warning: 'ri-alert-fill',
            info: 'ri-information-fill'
        };
        const toast = document.createElement('div');
        toast.className = `ab-toast ab-toast-${type}`;
        toast.innerHTML = `<i class="${icons[type] || icons.info}"></i><span>${escapeHtml(message)}</span>`;
        container.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('is-visible'));
        setTimeout(() => {
            toast.classList.remove('is-visible');
            setTimeout(() => toast.remove(), 220);
        }, duration);
    }

    // Smart High-Quality Image Compressor (Target: <= 185 KB, Crisp HD Quality)
    const MAX_ITEM_IMAGES = 3;
    let _webpSupported = null;

    function supportsWebP() {
        if (_webpSupported !== null) return _webpSupported;
        try {
            const c = document.createElement('canvas');
            c.width = 2; c.height = 2;
            _webpSupported = c.toDataURL('image/webp', 0.8).startsWith('data:image/webp');
        } catch (e) {
            _webpSupported = false;
        }
        return _webpSupported;
    }

    function getImageSizeKB(dataUrl) {
        if (!dataUrl || typeof dataUrl !== 'string') return 0;
        const comma = dataUrl.indexOf(',');
        const b64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
        const padding = b64.endsWith('==') ? 2 : (b64.endsWith('=') ? 1 : 0);
        const bytes = Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
        return Math.round(bytes / 1024);
    }

    function getCloudinaryConfig() {
        const settings = getAdminSettings();
        const def = global.APNA_BAZAAR_CLOUDINARY_CONFIG || {};
        return {
            cloudName: String(settings.cloudinaryCloudName || def.cloudName || '').trim(),
            uploadPreset: String(settings.cloudinaryUploadPreset || def.uploadPreset || '').trim(),
            folder: String(def.folder || 'apna-bazaar').trim()
        };
    }

    function isCloudinaryReady() {
        const cfg = getCloudinaryConfig();
        return Boolean(cfg.cloudName && cfg.uploadPreset);
    }

    async function uploadDataUrlToCloudinary(dataUrl, subFolder = 'general') {
        const cfg = getCloudinaryConfig();
        if (!cfg.cloudName || !cfg.uploadPreset || !dataUrl || !dataUrl.startsWith('data:')) return null;
        try {
            const resp = await fetch(dataUrl);
            const blob = await resp.blob();
            const ext = (blob.type && blob.type.includes('webp')) ? 'webp' : 'jpg';
            const fd = new FormData();
            fd.append('file', blob, `ab_${Date.now()}.${ext}`);
            fd.append('upload_preset', cfg.uploadPreset);
            fd.append('folder', `${cfg.folder}/${subFolder}`);

            const upRes = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/upload`, {
                method: 'POST',
                body: fd
            });
            if (!upRes.ok) {
                console.warn('Cloudinary upload HTTP error:', upRes.status);
                return null;
            }
            const json = await upRes.json();
            if (json && json.secure_url) {
                // Inject automatic format & quality delivery for ultra-fast mobile loading
                return json.secure_url.includes('/upload/f_auto')
                    ? json.secure_url
                    : json.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
            }
            return null;
        } catch (err) {
            console.warn('Cloudinary upload fallback to local compressed image:', err?.message);
            return null;
        }
    }

    function compressImageFile(file, maxWidthOrOpts = 1080, maxHeight = 1080, quality = 0.88) {
        let maxW = 1080;
        let maxH = 1080;
        let maxKB = 185; // Strict <= 200 KB cap (sweet spot 150-185 KB with HD quality)
        let startQ = 0.90;
        let keepPrivate = false;
        let folder = 'general';

        if (maxWidthOrOpts && typeof maxWidthOrOpts === 'object') {
            maxW = maxWidthOrOpts.maxWidth || 1080;
            maxH = maxWidthOrOpts.maxHeight || maxW;
            maxKB = maxWidthOrOpts.maxKB || 185;
            startQ = maxWidthOrOpts.quality || 0.90;
            keepPrivate = Boolean(maxWidthOrOpts.keepPrivate);
            folder = maxWidthOrOpts.folder || 'general';
        } else {
            // Upgrade small legacy caller dimensions to crisp HD minimum while respecting larger ones
            maxW = Math.max(Number(maxWidthOrOpts) || 1080, 960);
            maxH = Math.max(Number(maxHeight) || maxW, 960);
            startQ = Math.max(Number(quality) || 0.88, 0.86);
        }

        const maxBytes = maxKB * 1024;
        const mime = supportsWebP() ? 'image/webp' : 'image/jpeg';

        const finalizeOutput = async (compressedDataUrl) => {
            if (!compressedDataUrl || keepPrivate || !isCloudinaryReady()) return compressedDataUrl;
            const cloudUrl = await uploadDataUrlToCloudinary(compressedDataUrl, folder);
            return cloudUrl || compressedDataUrl;
        };

        return new Promise((resolve) => {
            if (!file) { resolve(null); return; }
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.src = e.target.result;
                img.onload = () => {
                    const encodeAt = (w, h, q) => {
                        const canvas = document.createElement('canvas');
                        canvas.width = w;
                        canvas.height = h;
                        const ctx = canvas.getContext('2d');
                        if (mime === 'image/jpeg') {
                            ctx.fillStyle = '#ffffff';
                            ctx.fillRect(0, 0, w, h);
                        }
                        ctx.imageSmoothingEnabled = true;
                        ctx.imageSmoothingQuality = 'high';
                        ctx.drawImage(img, 0, 0, w, h);
                        return canvas.toDataURL(mime, q);
                    };

                    const byteLen = (url) => {
                        const comma = url.indexOf(',');
                        const b64 = comma >= 0 ? url.slice(comma + 1) : url;
                        const pad = b64.endsWith('==') ? 2 : (b64.endsWith('=') ? 1 : 0);
                        return Math.max(0, Math.floor((b64.length * 3) / 4) - pad);
                    };

                    // If original web image is already <= maxBytes & crisp, never bloat it!
                    const isWebImage = /^image\/(jpeg|jpg|png|webp)$/i.test(file.type || '');
                    const origUrl = e.target.result;
                    const origBytes = byteLen(origUrl);

                    // Scale proportionally to maxW x maxH without upscaling smaller images
                    let w = img.width;
                    let h = img.height;
                    const ratio = Math.min(1, maxW / w, maxH / h);
                    w = Math.max(1, Math.round(w * ratio));
                    h = Math.max(1, Math.round(h * ratio));

                    // Try high quality first — if already <= maxBytes, keep crisp HD quality!
                    let best = encodeAt(w, h, startQ);
                    const bestBytes = byteLen(best);
                    if (isWebImage && origBytes <= maxBytes && origBytes <= bestBytes) {
                        finalizeOutput(origUrl).then(resolve);
                        return;
                    }
                    if (bestBytes <= maxBytes) {
                        finalizeOutput(best).then(resolve);
                        return;
                    }

                    // Binary search quality (0.56 .. startQ) to maximize sharpness right under maxKB
                    let attempts = 0;
                    while (attempts < 4) {
                        let lo = 0.56, hi = startQ;
                        let candidate = null;
                        for (let i = 0; i < 6; i++) {
                            const mid = (lo + hi) / 2;
                            const out = encodeAt(w, h, mid);
                            if (byteLen(out) <= maxBytes) {
                                candidate = out;
                                lo = mid;
                            } else {
                                hi = mid;
                            }
                        }
                        if (candidate) {
                            finalizeOutput(candidate).then(resolve);
                            return;
                        }
                        // Only if even q=0.56 exceeded maxKB, gently reduce dimensions by 15%
                        w = Math.max(420, Math.round(w * 0.85));
                        h = Math.max(420, Math.round(h * 0.85));
                        best = encodeAt(w, h, 0.58);
                        if (byteLen(best) <= maxBytes) {
                            finalizeOutput(best).then(resolve);
                            return;
                        }
                        attempts++;
                    }

                    finalizeOutput(best).then(resolve);
                };
                img.onerror = () => finalizeOutput(e.target.result).then(resolve);
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
        });
    }

    // ----------------------------------------------------------------------
    // 5. SHOP PRODUCTS, RIDERS & ORDERS
    // ----------------------------------------------------------------------
    function getShopProducts(shopObj) {
        if (!shopObj) return [];
        const cp = cleanDigits(shopObj.phone);
        // Strictly isolated by shopId or unique shop phone — NEVER by shopName!
        const keys = [];
        if (shopObj.id) keys.push(`shop_items_${shopObj.id}`);
        if (cp) keys.push(`shop_items_${cp}`);
        for (const key of keys) {
            if (memoryStore.has(key)) {
                const mem = memoryStore.get(key);
                if (Array.isArray(mem)) return mem;
            }
            const raw = localStorage.getItem(key);
            if (raw !== null) {
                const data = readJSON(key, null);
                if (Array.isArray(data)) return data;
            }
        }
        return [];
    }

    function saveShopProducts(shopObj, products) {
        if (!shopObj) return false;
        const cp = cleanDigits(shopObj.phone);
        const key = shopObj.id && !String(shopObj.id).includes('_demo_')
            ? `shop_items_${shopObj.id}`
            : (cp ? `shop_items_${cp}` : `shop_items_${shopObj.id || 'default'}`);
        return writeJSON(key, products);
    }

    function normalizeRiderRecord(r) {
        const vehicle = r.vehicle || '';
        const defaultService = ['Loader', 'Car', 'Pickup'].includes(vehicle) ? 'Delivery & Loading' : 'Fast Delivery';
        return {
            ...r,
            name: r.name || r.riderName || 'Rider',
            phone: r.phone || '',
            city: r.city || 'Mianwali',
            vehicle,
            serviceType: r.serviceType || defaultService,
            baseRate: r.baseRate != null ? r.baseRate : (vehicle === 'Loader' ? 300 : 100),
            isAvailable: r.isAvailable !== false,
            verificationStatus: r.verificationStatus || 'approved',
            rejectionReason: r.rejectionReason || '',
            guarantorName: r.guarantorName || '',
            guarantorPhone: r.guarantorPhone || ''
        };
    }

    function getAllRidersNormalized() {
        const raw = readJSON(KEYS.RIDERS, []);
        const phonesWithVeh = new Set(raw.filter(r => r && r.vehicle).map(r => cleanDigits(r.phone)));
        return raw
            .filter(r => r && (r.vehicle || !phonesWithVeh.has(cleanDigits(r.phone))))
            .map(normalizeRiderRecord);
    }

    function matchesCity(record, city) {
        const target = String(city || '').toLowerCase().trim();
        if (!target) return true;
        const itemCity = String(record?.city || record?.sellerCity || '').toLowerCase().trim();
        if (itemCity) {
            return itemCity === target || itemCity.includes(target) || target.includes(itemCity);
        }
        const addr = String(record?.address || record?.sellerAddress || '').toLowerCase();
        return addr.includes(target);
    }

    function getAvailableNearbyRiders(city, serviceFilter = 'all') {
        const userCity = (city || '').toLowerCase().trim();
        // ONLY Approved, Online riders strictly from the customer's selected city
        let riders = getAllRidersNormalized().filter(r =>
            r.isAvailable !== false &&
            r.verificationStatus === 'approved' &&
            matchesCity(r, userCity)
        );
        if (serviceFilter === 'loading') {
            riders = riders.filter(r => ['Loader', 'Car', 'Pickup'].includes(r.vehicle) || (r.serviceType || '').toLowerCase().includes('loading'));
        } else if (serviceFilter === 'delivery') {
            riders = riders.filter(r => ['Bike', 'Cycle', 'Car', ''].includes(r.vehicle) || (r.serviceType || '').toLowerCase().includes('delivery'));
        }
        return riders;
    }

    function getAdminSettings() {
        return readJSON(KEYS.ADMIN_SETTINGS, {
            adminUsername: 'admin',
            adminPassword: 'admin123',
            adminWhatsApp: '03009788033'
        });
    }

    function saveAdminSettings(settings) {
        return writeJSON(KEYS.ADMIN_SETTINGS, settings);
    }

    function buildAdminVerificationWhatsApp(rider) {
        const lines = [
            `*Assalam-o-Alaikum Admin!*`,
            `*Apna Bazaar — Rider Account Verification*`,
            `Name: ${rider.name || '---'}`,
            `Phone: ${rider.phone || '---'}`,
            `City: ${rider.city || '---'}`,
            `CNIC: ${rider.cnic || '---'}`,
            `Vehicle: ${rider.vehicle || 'Bike'} (${rider.regNo || '---'})`,
            rider.guarantorName ? `Reference: ${rider.guarantorName} (${rider.guarantorPhone || '---'})` : '',
            ``,
            `Barah-e-karam mera Rider account verify aur approve kar dein. Shukriya!`
        ].filter(Boolean);
        return lines.join('\n');
    }

    function getOrders() { return readJSON(KEYS.ORDERS, []); }
    function saveOrders(orders) { return writeJSON(KEYS.ORDERS, orders); }
    function getMyOrderIds() { return readJSON(KEYS.MY_ORDER_IDS, []); }
    function trackMyOrderId(orderId) {
        const ids = getMyOrderIds();
        if (!ids.includes(orderId)) {
            ids.unshift(orderId);
            try { localStorage.setItem(KEYS.MY_ORDER_IDS, JSON.stringify(ids)); } catch (e) {}
        }
    }
    function getCustomerOwnOrders() {
        const myIds = new Set(getMyOrderIds());
        const profile = getCustomerProfile();
        const myPhone = cleanDigits(profile.phone);
        return getOrders().filter(o =>
            myIds.has(o.id) || (myPhone.length === 11 && cleanDigits(o.customerPhone) === myPhone)
        );
    }
    function getStatusMeta(key) { return ORDER_STATUSES.find(s => s.key === key) || ORDER_STATUSES[0]; }

    function createOrder(payload) {
        const orders = getOrders();
        const now = new Date().toISOString();
        const items = (payload.items || []).map(it => ({
            name: it.name,
            price: Number(it.price) || 0,
            unit: it.unit || 'Piece',
            qty: Number(it.qty) || 1
        }));
        const total = items.reduce((s, it) => s + (it.price * it.qty), 0) + (Number(payload.extraFee) || 0);

        const order = {
            id: payload.id || `AB-${Math.floor(1000 + Math.random() * 9000)}`,
            type: payload.type || 'shop',
            status: 'pending',
            createdAt: now,
            updatedAt: now,
            shopId: payload.shopId || '',
            shopName: payload.shopName || '',
            shopPhone: payload.shopPhone || '',
            shopAddress: payload.shopAddress || '',
            shopCity: payload.shopCity || '',
            customerName: payload.customerName || 'Customer',
            customerPhone: payload.customerPhone || '',
            customerAddress: payload.customerAddress || '',
            customerCity: payload.customerCity || 'Mianwali',
            deliveryMode: payload.deliveryMode || 'rider',
            notes: payload.notes || '',
            shopNote: '',
            items,
            extraFee: Number(payload.extraFee) || 0,
            totalBill: total,
            rider: payload.rider || null
        };
        orders.unshift(order);
        saveOrders(orders);
        if (payload.isCustomerOrder !== false) {
            trackMyOrderId(order.id);
        }
        return order;
    }

    function updateOrder(orderId, fn) {
        const orders = getOrders();
        const idx = orders.findIndex(o => o.id === orderId);
        if (idx === -1) return null;
        const updated = fn({ ...orders[idx] });
        updated.updatedAt = new Date().toISOString();
        orders[idx] = updated;
        saveOrders(orders);
        return updated;
    }

    function updateOrderStatus(orderId, newStatus) {
        return updateOrder(orderId, (o) => ({ ...o, status: newStatus }));
    }

    function assignRiderToOrder(orderId, riderObj) {
        return updateOrder(orderId, (o) => ({
            ...o,
            status: o.status === 'ready' ? 'dispatched' : o.status,
            rider: {
                name: riderObj.name,
                phone: riderObj.phone,
                vehicle: riderObj.vehicle || 'Bike',
                regNo: riderObj.regNo || '---',
                city: riderObj.city || '',
                serviceType: riderObj.serviceType || 'Delivery'
            }
        }));
    }

    function buildOrderWhatsAppToShop(order) {
        const lines = [
            `*Assalam-o-Alaikum!*`,
            `*Apna Bazaar Order #${order.id}*`,
            `Shop: ${order.shopName}`,
            `Customer: ${order.customerName} (${order.customerPhone || '---'})`,
            `Address: ${order.customerAddress || order.customerCity}`,
            `Mode: ${order.deliveryMode === 'pickup' ? 'Self Pickup' : 'Delivery Rider'}`,
            `-----------------------`
        ];
        order.items.forEach((it, i) => {
            lines.push(`${i + 1}. ${it.name} — ${it.qty} ${it.unit} × Rs.${it.price} = *Rs.${(it.price * it.qty).toLocaleString()}*`);
        });
        lines.push(`-----------------------`);
        if (order.extraFee > 0) lines.push(`Security/Extra: Rs.${order.extraFee.toLocaleString()}`);
        lines.push(`*Total: Rs.${Number(order.totalBill).toLocaleString()}*`);
        if (order.notes) lines.push(`Note: ${order.notes}`);
        return lines.join('\n');
    }

    function buildOrderReadyWhatsAppToCustomer(order) {
        const meta = getStatusMeta(order.status);
        const lines = [
            `*Assalam-o-Alaikum ${order.customerName || ''}!*`,
            `*Order #${order.id} — ${meta.label}* ✅`,
            `Shop: ${order.shopName}`,
            `Address: ${order.shopAddress || order.shopCity}`,
            `-----------------------`
        ];
        order.items.forEach((it, i) => {
            lines.push(`${i + 1}. ${it.name} — ${it.qty} ${it.unit} × Rs.${it.price} = *Rs.${(it.price * it.qty).toLocaleString()}*`);
        });
        lines.push(`-----------------------`);
        if (order.extraFee > 0) lines.push(`Security/Extra: Rs.${order.extraFee.toLocaleString()}`);
        lines.push(`*Total Bill: Rs.${Number(order.totalBill).toLocaleString()}*`);
        if (order.shopNote) lines.push(`Note: ${order.shopNote}`);
        if (order.rider) lines.push(`Rider: ${order.rider.name} (${order.rider.vehicle}) · ${order.rider.phone}`);
        return lines.join('\n');
    }

    function buildRiderRequestWhatsApp(rider, ctx = {}) {
        const itemsText = (ctx.items && ctx.items.length)
            ? ctx.items.map((it, i) => `${i + 1}. ${it.name} (${it.qty})`).join(', ')
            : (ctx.itemSummary || 'Delivery / Loading');
        const lines = [
            `*Assalam-o-Alaikum ${rider.name}!*`,
            `*Apna Bazaar Delivery Request*${ctx.id ? ` (#${ctx.id})` : ''}`,
            `Pickup: ${ctx.shopName || 'Shop'} — ${ctx.shopAddress || ctx.shopCity || ''}`,
            `Drop: ${ctx.customerAddress || ctx.customerCity || 'Home'}`,
            `Items: ${itemsText}`,
            ctx.totalBill ? `Bill: Rs.${Number(ctx.totalBill).toLocaleString()}` : '',
            `Please confirm fare & timing.`
        ].filter(Boolean);
        return lines.join('\n');
    }

    function getCustomerProfile() {
        return readJSON(KEYS.CUSTOMER_PROFILE, {
            name: '', phone: '', address: '',
            city: localStorage.getItem(KEYS.CUSTOMER_CITY) || 'Mianwali'
        });
    }

    function saveCustomerProfile(profile) {
        return writeJSON(KEYS.CUSTOMER_PROFILE, profile);
    }

    // ----------------------------------------------------------------------
    // 6. FIRST-RUN DEMO DATA SEEDER
    // ----------------------------------------------------------------------
    function seedDemoDataIfEmpty(force = false) {
        const existingShops = readJSON(KEYS.SHOPS, []);
        const existingRiders = readJSON(KEYS.RIDERS, []);
        const existingUsed = readJSON(KEYS.USED_ITEMS, []);
        const existingRent = readJSON(KEYS.RENT_ITEMS, []);

        if (!force && (localStorage.getItem(KEYS.SEEDED) || existingShops.length || existingRiders.length || existingUsed.length || existingRent.length)) {
            return;
        }

        const now = new Date().toISOString();
        const demoShops = [
            { id: 'shop_demo_kiryana', name: 'Al-Madina Kiryana Store', ownerName: 'Haji Hamid Ali', username: 'hamid_shop', password: '1234', phone: '03001112233', category: 'grocery', city: 'Mianwali', address: 'Main Bazaar, Mianwali', ownerPhoto: 'images/hamid.png', frontPhoto: 'images/products/shopfront.jpeg', shopImage: 'images/products/shopfront.jpeg', subCategories: ['Oil & Ghee', 'Aata & Flour', 'Pulses (Daalein)'], createdAt: now },
            { id: 'shop_demo_milk', name: 'Mianwali Milk & Dahi', ownerName: 'Chaudhry Imran', username: 'imran_milk', password: '1234', phone: '03012223344', category: 'milk', city: 'Mianwali', address: 'Ballokhel Road, Mianwali', ownerPhoto: 'images/hamid.png', frontPhoto: 'images/products/dahi.jpeg', shopImage: 'images/products/dahi.jpeg', subCategories: ['Fresh Buffalo Milk', 'Dahi (Yogurt)'], createdAt: now },
            { id: 'shop_demo_vegetables', name: 'Taza Sabzi Mart', ownerName: 'Malik Bilal', username: 'bilal_sabzi', password: '1234', phone: '03023334455', category: 'vegetables', city: 'Mianwali', address: 'Sabzi Mandi, Mianwali', ownerPhoto: 'images/hamid.png', frontPhoto: 'images/products/sabzi1.jpeg', shopImage: 'images/products/sabzi1.jpeg', subCategories: ['Fresh Vegetables (Sabzi)'], createdAt: now },
            { id: 'shop_demo_hardware', name: 'Danish Hardware', ownerName: 'Danish Khan', username: 'danish_hw', password: '1234', phone: '03034445566', category: 'hardware', city: 'Mianwali', address: 'Sargodha Road, Mianwali', ownerPhoto: 'images/hamid.png', frontPhoto: 'images/products/danishhardwar.png', shopImage: 'images/products/danishhardwar.png', subCategories: ['Hand Tools & Spanners', 'Power Tools & Drills'], createdAt: now },
            { id: 'shop_demo_electronics', name: 'Asad Electronics', ownerName: 'Muhammad Asad', username: 'asad_elec', password: '1234', phone: '03045556677', category: 'electronics', city: 'Mianwali', address: 'Committee Chowk, Mianwali', ownerPhoto: 'images/hamid.png', frontPhoto: 'images/products/electronicshopfront.jpeg', shopImage: 'images/products/electronicshopfront.jpeg', subCategories: ['LED TVs & Speakers'], createdAt: now },
            { id: 'shop_demo_hotel', name: 'Ghar Ka Zaiqa', ownerName: 'Ustad Tariq', username: 'tariq_food', password: '1234', phone: '03056667788', category: 'hotel', city: 'Mianwali', address: 'PAF Road, Mianwali', ownerPhoto: 'images/hamid.png', frontPhoto: 'images/products/gharkasalan.jpeg', shopImage: 'images/products/gharkasalan.jpeg', subCategories: ['Daal & Sabzi Plates'], createdAt: now }
        ];

        const demoProductsByPhone = {
            '03001112233': [
                { name: 'Kashmir Oil 1L', price: 540, category: 'Oil & Ghee', unit: 'Per Pack', description: 'Original 1L pouch.', stock: 'Available', images: ['images/products/kashmir-oil.jpeg', 'images/products/kashmiroilpacket.jpg'], image: 'images/products/kashmir-oil.jpeg' },
                { name: 'Kashmir Oil 5L', price: 2680, category: 'Oil & Ghee', unit: 'Per Pack', description: '5L bottle pack.', stock: 'Available', images: ['images/products/kashmiroil1.jpg'], image: 'images/products/kashmiroil1.jpg' },
                { name: 'Basmati Chawal', price: 360, category: 'Flour & Rice (Aata & Chawal)', unit: 'Per KG', description: 'Super Kernel Basmati.', stock: 'Available', images: ['images/products/shopfront.jpeg'], image: 'images/products/shopfront.jpeg' },
                { name: 'Daal Chana', price: 290, category: 'Daalein & Masalay', unit: 'Per KG', description: 'A-1 quality saaf daal.', stock: 'Available', images: ['images/products/shopfront.jpeg'], image: 'images/products/shopfront.jpeg' }
            ],
            '03012223344': [
                { name: 'Khalis Doodh', price: 220, category: 'Khula Doodh (Milk)', unit: 'Per Litre', description: 'Fresh pure milk.', stock: 'Available', images: ['images/products/dahi.jpeg'], image: 'images/products/dahi.jpeg' },
                { name: 'Taza Dahi', price: 240, category: 'Dahi (Yogurt)', unit: 'Per KG', description: 'Malai wala taza dahi.', stock: 'Available', images: ['images/products/dahi1.jpeg', 'images/products/dahi2.jpeg'], image: 'images/products/dahi1.jpeg' }
            ],
            '03023334455': [
                { name: 'Mix Sabzi', price: 180, category: 'Taza Sabzi (Fresh Vegetables)', unit: 'Per KG', description: 'Fresh daily stock.', stock: 'Available', images: ['images/products/sabzi1.jpeg', 'images/products/sabzi2.jpeg'], image: 'images/products/sabzi1.jpeg' },
                { name: 'Sabz Mirch', price: 160, category: 'Taza Sabzi (Fresh Vegetables)', unit: 'Half KG', description: 'Desi hari mirch.', stock: 'Available', images: ['images/products/sbzmirch.jpeg'], image: 'images/products/sbzmirch.jpeg' }
            ],
            '03034445566': [
                { name: 'Spanner Tool Kit', price: 1850, category: 'Tools & Nails (Keelein)', unit: 'Per Pack', description: 'Heavy duty spanner set.', stock: 'Available', images: ['images/products/hardwar.png', 'images/products/hardwar3.png'], image: 'images/products/hardwar.png' },
                { name: 'Sanitary Mixer', price: 3200, category: 'Sanitary Fittings', unit: 'Per Piece', description: 'Brass basin mixer.', stock: 'Available', images: ['images/products/hardwar5.png', 'images/products/hardwar6.png'], image: 'images/products/hardwar5.png' }
            ],
            '03045556677': [
                { name: 'Fast Charger & Cable', price: 950, category: 'Mobile & Accessories', unit: 'Per Piece', description: 'Type-C fast charger.', stock: 'Available', images: ['images/products/monileaccessories.jpeg'], image: 'images/products/monileaccessories.jpeg' }
            ],
            '03056667788': [
                { name: 'Desi Saag Gosht', price: 550, category: 'Dopahar/Raat Ka Khana', unit: 'Per Pack', description: 'Desi ghee special.', stock: 'Available', images: ['images/products/saggosht.jpg'], image: 'images/products/saggosht.jpg' },
                { name: 'Ghar Ka Salan', price: 380, category: 'Dopahar/Raat Ka Khana', unit: 'Per Pack', description: 'Fresh salan + 2 roti.', stock: 'Available', images: ['images/products/salan1.jpg'], image: 'images/products/salan1.jpg' }
            ]
        };

        isApplyingCloudSnap = true;
        writeJSON(KEYS.SHOPS, demoShops);
        Object.keys(demoProductsByPhone).forEach(p => writeJSON(`shop_items_${p}`, demoProductsByPhone[p]));
        writeJSON(KEYS.USED_SELLERS, [{ id: 'used_seller_demo_1', name: 'Kamran Niazi', username: 'kamran_used', password: '1234', phone: '03117778899', city: 'Mianwali', address: 'Muslim Colony, Mianwali', profileImage: 'images/hamid.png', registeredAt: now }]);
        const demoUsed = [
            { id: 'used_item_demo_1', name: 'Samsung Galaxy J5', category: 'Mobiles & Tablets', condition: 'Good / 8-10', price: '11500', status: 'Available', description: 'PTA approved, box included.', images: ['images/products/Samsung-Galaxy-J5-2016.jpeg'], sellerName: 'Kamran Niazi', sellerPhone: '03117778899', sellerCity: 'Mianwali', sellerAddress: 'Muslim Colony', createdAt: now },
            { id: 'used_item_demo_2', name: 'Honda CD 70 (2021)', category: 'Bikes & Motorcycles', condition: 'Excellent / 9-10', price: '108000', status: 'Available', description: 'First owner, sealed engine.', images: ['images/products/bike.jpg'], sellerName: 'Kamran Niazi', sellerPhone: '03117778899', sellerCity: 'Mianwali', sellerAddress: 'Muslim Colony', createdAt: now }
        ];
        writeJSON(KEYS.USED_ITEMS, demoUsed);
        writeJSON(KEYS.RENT_SELLERS, [{ id: 'rent_seller_demo_1', name: 'Zubair Rentals', username: 'zubair_rent', password: '1234', phone: '03128889900', city: 'Mianwali', address: 'Kachehri Road, Mianwali', profileImage: 'images/hamid.png', registeredAt: now }]);
        writeJSON(KEYS.RENT_ITEMS, [
            { id: 'rent_item_demo_1', name: 'Power Drill & Tools', category: 'Construction & Tools', price: '800', security: '3000', status: 'Available', details: 'Heavy hammer drill + tool kit.', images: ['images/products/hardwarq.png', 'images/products/hardwarq1.png'], sellerName: 'Zubair Rentals', sellerPhone: '03128889900', sellerCity: 'Mianwali', sellerAddress: 'Kachehri Road', createdAt: now },
            { id: 'rent_item_demo_2', name: 'Honda 125 Bike', category: 'Vehicles & Bikes', price: '1200', security: '5000', status: 'Available', details: 'Daily rent, refundable security.', images: ['images/products/bike.jpg'], sellerName: 'Zubair Rentals', sellerPhone: '03128889900', sellerCity: 'Mianwali', sellerAddress: 'Kachehri Road', createdAt: now }
        ]);
        writeJSON(KEYS.RIDERS, [
            { id: 'rider_demo_1', riderId: 'rider_demo_1', name: 'Sajid Express', riderName: 'Sajid Express', username: 'sajid_rider', password: '1234', phone: '03451234567', cnic: '38302-9999999-1', vehicle: 'Bike', regNo: 'MWI-22-4589', city: 'Mianwali', serviceType: 'Fast Delivery', baseRate: 100, isAvailable: true, verificationStatus: 'approved', guarantorName: 'Haji Hamid Ali', guarantorPhone: '03001112233', profileImage: 'images/hamid.png', cnicFrontImage: 'images/products/shopfront.jpeg', cnicBackImage: 'images/products/shopfront.jpeg', vehicleImage: 'images/products/bike.jpg', createdAt: now },
            { id: 'rider_demo_2', riderId: 'rider_demo_2', name: 'Rashid Loader', riderName: 'Rashid Loader', username: 'rashid_loader', password: '1234', phone: '03457654321', cnic: '38302-9999998-3', vehicle: 'Loader', regNo: 'MWI-19-8821', city: 'Mianwali', serviceType: 'Loading / Unloading', baseRate: 350, isAvailable: true, verificationStatus: 'approved', guarantorName: 'Danish Khan', guarantorPhone: '03034445566', profileImage: 'images/hamid.png', cnicFrontImage: 'images/products/hardwarebanner.png', cnicBackImage: 'images/products/hardwarebanner.png', vehicleImage: 'images/products/hardwarebanner.png', createdAt: now },
            { id: 'rider_demo_3', riderId: 'rider_demo_3', name: 'Noman Quick', riderName: 'Noman Quick', username: 'noman_rider', password: '1234', phone: '03069876543', cnic: '38302-9999997-5', vehicle: 'Bike', regNo: 'LEH-21-3302', city: 'Lahore', serviceType: 'Fast Delivery', baseRate: 150, isAvailable: true, verificationStatus: 'approved', profileImage: 'images/hamid.png', cnicFrontImage: 'images/products/bike.jpg', cnicBackImage: 'images/products/bike.jpg', vehicleImage: 'images/products/bike.jpg', createdAt: now },
            { id: 'rider_demo_pending', riderId: 'rider_demo_pending', name: 'Faisal Rider (Demo Pending)', riderName: 'Faisal Rider', username: 'faisal_rider', password: '1234', phone: '03159990011', cnic: '38302-5544332-1', vehicle: 'Bike', regNo: 'MWI-24-7710', city: 'Mianwali', serviceType: 'Fast Delivery', baseRate: 120, isAvailable: true, verificationStatus: 'pending', guarantorName: 'Malik Bilal', guarantorPhone: '03023334455', profileImage: 'images/hamid.png', cnicFrontImage: 'images/products/bike.jpg', cnicBackImage: 'images/products/shopfront.jpeg', vehicleImage: 'images/products/bike.jpg', createdAt: now }
        ]);
        writeJSON(KEYS.ORDERS, []);
        isApplyingCloudSnap = false;
        localStorage.setItem(KEYS.SEEDED, '1');
    }

    global.ApnaBazaar = {
        BRAND_INFO,
        PAKISTAN_CITIES, SHOP_CATEGORIES, SHOP_SUBCATEGORIES, COMMON_ITEM_CATEGORIES, USED_CATEGORIES, RENT_CATEGORIES,
        KEYS, ORDER_STATUSES,
        getTheme, applyTheme, toggleTheme,
        initNavigation, pushNavState, handleSmartBack, showExitModal,
        openAboutModal, openPrivacyModal, openSupportWhatsApp,
        readJSON, writeJSON, cleanDigits, formatCnic, formatPhone, toWhatsAppPhone,
        buildWhatsAppUrl, formatCurrency, formatDateTime, escapeHtml,
        showToast, shareContent, compressImageFile, getImageSizeKB, MAX_ITEM_IMAGES,
        getCloudinaryConfig, isCloudinaryReady, uploadDataUrlToCloudinary,
        getShopProducts, saveShopProducts,
        normalizeRiderRecord, getAllRidersNormalized, getAvailableNearbyRiders,
        getAdminSettings, saveAdminSettings, buildAdminVerificationWhatsApp,
        submitRiderVerificationDocs, deleteCloudDoc, pushLocalDemoDataToCloud, startCloudSync,
        getOrders, saveOrders, getCustomerOwnOrders, trackMyOrderId, createOrder, updateOrder, updateOrderStatus, assignRiderToOrder, getStatusMeta,
        buildOrderWhatsAppToShop, buildOrderReadyWhatsAppToCustomer, buildRiderRequestWhatsApp,
        getCustomerProfile, saveCustomerProfile, seedDemoDataIfEmpty
    };

    function migrateDemoCredentials() {
        const shopCreds = {
            shop_demo_kiryana: 'hamid_shop',
            shop_demo_milk: 'imran_milk',
            shop_demo_vegetables: 'bilal_sabzi',
            shop_demo_hardware: 'danish_hw',
            shop_demo_electronics: 'asad_elec',
            shop_demo_hotel: 'tariq_food'
        };
        const shops = readJSON(KEYS.SHOPS, []);
        let changed = false;
        shops.forEach(s => {
            if (shopCreds[s.id] && !s.username) { s.username = shopCreds[s.id]; s.password = '1234'; changed = true; }
        });
        if (changed) writeJSON(KEYS.SHOPS, shops);

        const used = readJSON(KEYS.USED_SELLERS, []);
        let uCh = false;
        used.forEach(u => { if (u.id === 'used_seller_demo_1' && !u.username) { u.username = 'kamran_used'; u.password = '1234'; uCh = true; } });
        if (uCh) writeJSON(KEYS.USED_SELLERS, used);

        const rent = readJSON(KEYS.RENT_SELLERS, []);
        let rCh = false;
        rent.forEach(r => { if (r.id === 'rent_seller_demo_1' && !r.username) { r.username = 'zubair_rent'; r.password = '1234'; rCh = true; } });
        if (rCh) writeJSON(KEYS.RENT_SELLERS, rent);

        const riders = readJSON(KEYS.RIDERS, []);
        let dCh = false;
        const rMap = { rider_demo_1: 'sajid_rider', rider_demo_2: 'rashid_loader', rider_demo_3: 'noman_rider' };
        riders.forEach(rd => {
            if (rMap[rd.id] && !rd.username) { rd.username = rMap[rd.id]; rd.password = '1234'; dCh = true; }
            if (rMap[rd.id] && !rd.verificationStatus) { rd.verificationStatus = 'approved'; dCh = true; }
        });
        if (!localStorage.getItem('apna_bazaar_pending_demo_v1') && !riders.some(r => r.id === 'rider_demo_pending')) {
            riders.push({
                id: 'rider_demo_pending', riderId: 'rider_demo_pending',
                name: 'Faisal Rider', riderName: 'Faisal Rider',
                username: 'faisal_rider', password: '1234',
                phone: '03159990011', cnic: '38302-5544332-1',
                vehicle: 'Bike', regNo: 'MWI-24-7710', city: 'Mianwali',
                serviceType: 'Fast Delivery', baseRate: 120,
                isAvailable: true, verificationStatus: 'pending',
                guarantorName: 'Malik Bilal', guarantorPhone: '03023334455',
                profileImage: 'images/hamid.png',
                cnicFrontImage: 'images/products/bike.jpg',
                cnicBackImage: 'images/products/shopfront.jpeg',
                vehicleImage: 'images/products/bike.jpg',
                createdAt: new Date().toISOString()
            });
            localStorage.setItem('apna_bazaar_pending_demo_v1', '1');
            dCh = true;
        }
        if (dCh) writeJSON(KEYS.RIDERS, riders);

        // One-time cleanup: remove old pre-seeded demo order AB-1001 so new users start with 0 orders
        if (!localStorage.getItem('apna_bazaar_clean_demo_order_v1')) {
            const curOrders = readJSON(KEYS.ORDERS, []);
            const cleaned = curOrders.filter(o => o && o.id !== 'AB-1001');
            if (cleaned.length !== curOrders.length) {
                try { localStorage.setItem(KEYS.ORDERS, JSON.stringify(cleaned)); } catch (e) {}
            }
            localStorage.setItem('apna_bazaar_clean_demo_order_v1', '1');
        }
    }

    seedDemoDataIfEmpty(false);
    migrateDemoCredentials();
    startCloudSync();
})(window);
