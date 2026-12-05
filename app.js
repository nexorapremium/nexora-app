import {
  isFirebaseConfigured,
  registerWithRole,
  loginWithEmail,
  logoutUser,
  watchAuthAndRoute
} from "./firebase-auth-router.js";

const AZ_CATEGORIES = [
  { l: 'A', name: 'Automobiles & Spares', color: 'bg-orange-500' },
  { l: 'B', name: 'Books & Stationery', color: 'bg-blue-600' },
  { l: 'C', name: 'Clothing & Fashion', color: 'bg-pink-600' },
  { l: 'D', name: 'Dairy & Food Products', color: 'bg-amber-600' },
  { l: 'E', name: 'Electronics', color: 'bg-indigo-600' },
  { l: 'F', name: 'Furniture & Home Decor', color: 'bg-rose-600' },
  { l: 'G', name: 'Grocery & General Stores', color: 'bg-emerald-600' },
  { l: 'H', name: 'Hardware & Tools', color: 'bg-orange-600' },
  { l: 'I', name: 'Industrial Products', color: 'bg-sky-600' },
  { l: 'J', name: 'Jewellery', color: 'bg-yellow-500' },
  { l: 'K', name: 'Kitchen Products', color: 'bg-amber-500' },
  { l: 'L', name: 'Lighting & Electricals', color: 'bg-purple-600' },
  { l: 'M', name: 'Mobile & Accessories', color: 'bg-cyan-600' },
  { l: 'N', name: 'Nursery & Gardening', color: 'bg-green-600' },
  { l: 'O', name: 'Office Supplies', color: 'bg-red-600' },
  { l: 'P', name: 'Pharmacy & Personal Care', color: 'bg-teal-600' },
  { l: 'Q', name: 'Quality Handmade Products', color: 'bg-amber-700' },
  { l: 'R', name: 'Real Estate & Rentals', color: 'bg-orange-700' },
  { l: 'S', name: 'Sports & Fitness', color: 'bg-blue-700' },
  { l: 'T', name: 'Toys & Baby Products', color: 'bg-rose-500' },
  { l: 'U', name: 'Used Products', color: 'bg-violet-600' },
  { l: 'V', name: 'Vehicle Services', color: 'bg-indigo-700' },
  { l: 'W', name: 'Watches & Accessories', color: 'bg-yellow-600' },
  { l: 'X', name: 'Xerox & Printing Services', color: 'bg-emerald-700' },
  { l: 'Y', name: 'Yoga & Wellness', color: 'bg-lime-600' },
  { l: 'Z', name: 'Zero-Waste & Eco Products', color: 'bg-green-700' }
];

const DEMO_SHOPS = [
  {
    id: 'demo-shop-1',
    ownerId: 'demo-seller-1',
    sellerName: 'Ramesh Kumar [Demo]',
    shopName: '[DEMO] Kovai ElectroHub',
    mobile: '919840011223',
    whatsapp: '919840011223',
    email: 'electrohub@demo.nexora',
    address: '142 Cross Cut Road',
    location: 'Coimbatore',
    category: 'E',
    gst: '33DEMO1234F1Z5',
    openTime: '08:00',
    closeTime: '23:00',
    deliveryOptions: ['Home Delivery', 'Store Pickup'],
    description: 'Demo electronics & gadgets storefront.',
    logo: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=300&q=80',
    status: 'approved',
    verified: true
  },
  {
    id: 'demo-shop-2',
    ownerId: 'demo-seller-2',
    sellerName: 'Meenakshi [Demo]',
    shopName: '[DEMO] Madras Organic Grocers',
    mobile: '919840044556',
    whatsapp: '919840044556',
    email: 'organic@demo.nexora',
    address: '28 Anna Nagar 2nd Ave',
    location: 'Chennai',
    category: 'G',
    gst: '',
    openTime: '07:00',
    closeTime: '22:30',
    deliveryOptions: ['Home Delivery', 'Store Pickup'],
    description: 'Demo cold-pressed oils & groceries.',
    logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80',
    status: 'approved',
    verified: true
  },
  {
    id: 'demo-shop-3',
    ownerId: 'demo-seller-3',
    sellerName: 'Aravindhan [Demo]',
    shopName: '[DEMO] Madurai Eco Craft',
    mobile: '919840077889',
    whatsapp: '919840077889',
    email: 'eco@demo.nexora',
    address: '19 KK Nagar',
    location: 'Madurai',
    category: 'Z',
    gst: '',
    openTime: '09:00',
    closeTime: '20:00',
    deliveryOptions: ['Home Delivery'],
    description: 'Demo eco-friendly zero-waste products.',
    logo: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=300&q=80',
    status: 'pending',
    verified: false
  }
];

const DEMO_PRODUCTS = [
  {
    id: 'demo-prod-1',
    shopId: 'demo-shop-1',
    name: '[DEMO] Wireless Noise Headphones',
    price: 2499,
    tag: 'deal',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
    description: 'Bluetooth wireless headphones with crisp audio.'
  },
  {
    id: 'demo-prod-2',
    shopId: 'demo-shop-1',
    name: '[DEMO] Smart Watch Series',
    price: 1799,
    tag: 'offer',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80',
    description: 'Fitness & notification smartwatch.'
  },
  {
    id: 'demo-prod-3',
    shopId: 'demo-shop-2',
    name: '[DEMO] Cold-Pressed Groundnut Oil (1L)',
    price: 340,
    tag: 'offer',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80',
    description: 'Pure wood-pressed oil.'
  },
  {
    id: 'demo-prod-4',
    shopId: 'demo-shop-2',
    name: '[DEMO] Organic Spice Combo',
    price: 499,
    tag: 'deal',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80',
    description: 'Aromatic whole & ground spices.'
  }
];

class NexoraApp {
  constructor() {
    this.isDemoMode = !isFirebaseConfigured;
    this.currentRole = 'customer';
    this.currentUser = { uid: 'demo-user', email: 'guest@nexora.in', name: 'Guest' };
    this.shops = [...DEMO_SHOPS];
    this.products = [...DEMO_PRODUCTS];
    this.categories = AZ_CATEGORIES.map(c => ({ ...c, active: true }));
    this.offers = [
      { id: 'o1', title: 'Festival Combo', discountText: '20% OFF', tag: 'offer' },
      { id: 'o2', title: 'Tech & Gadgets', discountText: 'VIP DEAL', tag: 'deal' }
    ];
    this.cart = [];
    this.wishlist = [];
    this.orders = [];
    this.selectedCategory = 'ALL';
    this.activeTag = null;
    this.init();
  }

  init() {
    setTimeout(() => {
      const bar = document.getElementById('splash-bar');
      if (bar) bar.style.width = '100%';
    }, 120);
    setTimeout(() => {
      const splash = document.getElementById('splash-screen');
      if (splash) {
        splash.style.opacity = '0';
        setTimeout(() => splash.remove(), 450);
      }
    }, 1200);

    this.populateCategories();
    this.populateLocations();
    this.renderOffersStrip();
    this.renderCMSPanel();
    this.applyFilters();
    this.updateBadges();
    lucide.createIcons();

    if (!this.isDemoMode) {
      document.getElementById('demo-banner')?.classList.add('hidden');
      document.getElementById('demo-role-switcher')?.classList.add('hidden');
      watchAuthAndRoute((profile) => this.handleAuthStateChange(profile));
    }
  }

  showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `${type === 'error' ? 'bg-rose-600' : 'bg-slate-900 border border-purple-500/40'} text-white px-4 py-2.5 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 animate-fadeIn`;
    el.innerHTML = `<i data-lucide="${type === 'error' ? 'alert-circle' : 'check-circle'}" class="w-4 h-4 text-amber-400"></i><span>${msg}</span>`;
    container.appendChild(el);
    lucide.createIcons();
    setTimeout(() => el.remove(), 3200);
  }

  isShopOpen(openTime, closeTime) {
    if (!openTime || !closeTime) return true;
    const now = new Date();
    const cur = now.getHours() * 60 + now.getMinutes();
    const [oh, om] = openTime.split(':').map(Number);
    const [ch, cm] = closeTime.split(':').map(Number);
    return cur >= oh * 60 + om && cur <= ch * 60 + cm;
  }

  navigate(view) {
    if (view === 'admin-dashboard' && !this.isDemoMode && this.currentRole !== 'admin') {
      this.showToast('Admin access required.', 'error');
      view = 'home';
    }
    if (view === 'seller-dashboard' && !this.isDemoMode && !['seller', 'admin'].includes(this.currentRole)) {
      this.showToast('Sign in or register as a Seller first.', 'error');
      view = 'seller-register';
    }

    ['home', 'shop-profile', 'seller-register', 'seller-dashboard', 'admin-dashboard', 'wishlist', 'orders'].forEach(v => {
      document.getElementById(`view-${v}`)?.classList.add('hidden');
    });
    document.getElementById(`view-${view}`)?.classList.remove('hidden');

    if (view === 'seller-dashboard') this.renderSellerDashboard();
    if (view === 'admin-dashboard') this.renderAdminDashboard();
    if (view === 'wishlist') this.renderWishlist();
    if (view === 'orders') this.renderOrders();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  switchDemoRole(role) {
    this.currentRole = role;
    this.showToast(`Switched to ${role.toUpperCase()} view`);
    if (role === 'seller') this.navigate('seller-dashboard');
    else if (role === 'admin') this.navigate('admin-dashboard');
    else this.navigate('home');
  }

  populateCategories() {
    const s1 = document.getElementById('search-category-select');
    const s2 = document.getElementById('reg-category-select');
    s1.innerHTML = '<option value="ALL">All A–Z</option>';
    s2.innerHTML = '';
    this.categories.filter(c => c.active !== false).forEach(c => {
      s1.add(new Option(`${c.l} – ${c.name}`, c.l));
      s2.add(new Option(`${c.l} – ${c.name}`, c.l));
    });
  }

  populateLocations() {
    const picker = document.getElementById('location-picker');
    const locs = [...new Set(this.shops.map(s => s.location))];
    picker.innerHTML = '<option value="ALL" class="text-slate-900">All Locations</option>' +
      locs.map(l => `<option value="${l}" class="text-slate-900">${l}</option>`).join('');
  }

  toggleAZModal(show) {
    const modal = document.getElementById('az-modal');
    if (show) {
      document.getElementById('az-directory-list').innerHTML = this.categories.filter(c => c.active !== false).map(c => {
        const count = this.shops.filter(s => s.category === c.l && s.status === 'approved').length;
        return `
          <button onclick="app.selectCategory('${c.l}'); app.toggleAZModal(false);"
            class="flex items-center justify-between p-2.5 rounded-2xl border border-slate-100 hover:border-purple-400 hover:bg-purple-50/60 transition text-left">
            <div class="flex items-center gap-3">
              <span class="w-9 h-9 rounded-full ${c.color || 'bg-purple-700'} text-white font-extrabold text-sm flex items-center justify-center shrink-0">${c.l}</span>
              <div>
                <p class="text-xs sm:text-sm font-bold text-slate-800">${c.name}</p>
                <p class="text-[11px] text-slate-500">${count} Active ${count === 1 ? 'Shop' : 'Shops'}</p>
              </div>
            </div>
            <i data-lucide="chevron-right" class="w-4 h-4 text-slate-400"></i>
          </button>
        `;
      }).join('');
      lucide.createIcons();
      modal.classList.remove('hidden');
    } else {
      modal.classList.add('hidden');
    }
  }

  selectCategory(letter) {
    this.selectedCategory = letter;
    this.activeTag = null;
    document.getElementById('search-category-select').value = letter;
    this.navigate('home');
    this.applyFilters();
  }

  filterByTag(tag) {
    this.activeTag = this.activeTag === tag ? null : tag;
    this.applyFilters();
  }

  resetFilters() {
    this.selectedCategory = 'ALL';
    this.activeTag = null;
    document.getElementById('search-category-select').value = 'ALL';
    document.getElementById('global-search-input').value = '';
    document.getElementById('location-picker').value = 'ALL';
    document.getElementById('filter-price').value = 'ALL';
    this.applyFilters();
  }

  applyFilters() {
    const q = document.getElementById('global-search-input').value.toLowerCase().trim();
    const cat = document.getElementById('search-category-select').value;
    const loc = document.getElementById('location-picker').value;
    const price = document.getElementById('filter-price').value;

    const approvedShops = this.shops.filter(s => {
      if (s.status !== 'approved') return false;
      if (cat !== 'ALL' && s.category !== cat) return false;
      if (loc !== 'ALL' && s.location !== loc) return false;
      if (q && !s.shopName.toLowerCase().includes(q) && !s.description.toLowerCase().includes(q)) return false;
      return true;
    });

    const approvedIds = new Set(this.shops.filter(s => s.status === 'approved').map(s => s.id));
    const filteredProducts = this.products.filter(p => {
      if (!approvedIds.has(p.shopId)) return false;
      const shop = this.shops.find(s => s.id === p.shopId);
      if (cat !== 'ALL' && shop?.category !== cat) return false;
      if (loc !== 'ALL' && shop?.location !== loc) return false;
      if (this.activeTag && p.tag !== this.activeTag) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q) && !shop?.shopName.toLowerCase().includes(q)) return false;
      if (price !== 'ALL') {
        if (price === '0-500' && p.price > 500) return false;
        if (price === '500-2000' && (p.price < 500 || p.price > 2000)) return false;
        if (price === '2000-10000' && (p.price < 2000 || p.price > 10000)) return false;
        if (price === '10000+' && p.price < 10000) return false;
      }
      return true;
    });

    this.renderShops(approvedShops);
    this.renderProducts(filteredProducts);
    document.getElementById('results-counter').textContent = `${approvedShops.length} Shops • ${filteredProducts.length} Products`;
  }

  renderShops(list) {
    const grid = document.getElementById('shops-grid');
    if (!list.length) {
      grid.innerHTML = `<div class="col-span-full text-center py-6 text-xs text-slate-500 bg-white rounded-2xl border">No active shops match this filter.</div>`;
      return;
    }
    grid.innerHTML = list.map(s => {
      const openNow = this.isShopOpen(s.openTime, s.closeTime);
      return `
        <div class="bg-white rounded-2xl p-4 border border-purple-100 shadow-xs hover:shadow-md transition flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <img src="${s.logo}" alt="${s.shopName}" class="w-14 h-14 rounded-2xl object-cover border shrink-0" />
            <div class="min-w-0">
              <div class="flex items-center gap-1">
                <h4 class="font-extrabold text-sm text-slate-900 truncate">${s.shopName}</h4>
                ${s.verified ? `<i data-lucide="badge-check" class="w-4 h-4 text-blue-600 shrink-0"></i>` : ''}
              </div>
              <p class="text-[11px] text-slate-500">${s.location} • Cat ${s.category}</p>
              <span class="text-[10px] font-bold ${openNow ? 'text-emerald-600' : 'text-rose-600'}">${openNow ? '● Open' : '● Closed'}</span>
            </div>
          </div>
          <button onclick="app.openShopProfile('${s.id}')" class="royal-gradient text-white text-xs font-bold px-3 py-2 rounded-xl shrink-0">
            Visit
          </button>
        </div>
      `;
    }).join('');
    lucide.createIcons();
  }

  renderProducts(list, containerId = 'products-grid') {
    const grid = document.getElementById(containerId);
    if (!list.length) {
      grid.innerHTML = `<div class="col-span-full text-center py-6 text-xs text-slate-500 bg-white rounded-2xl border">No products to display.</div>`;
      return;
    }
    grid.innerHTML = list.map(p => {
      const shop = this.shops.find(s => s.id === p.shopId);
      const wished = this.wishlist.includes(p.id);
      return `
        <div class="bg-white rounded-2xl border border-purple-100 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between">
          <div>
            <div class="relative h-36 bg-slate-100">
              <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover" />
              <button onclick="app.toggleWishlist('${p.id}')" class="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 shadow">
                <i data-lucide="heart" class="w-4 h-4 ${wished ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}"></i>
              </button>
              <span class="absolute bottom-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded ${p.inStock ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}">
                ${p.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>
            <div class="p-3 space-y-1">
              <button onclick="app.openShopProfile('${shop?.id}')" class="text-[10px] font-bold text-purple-700 hover:underline truncate block">${shop?.shopName || ''}</button>
              <h4 class="text-xs sm:text-sm font-bold text-slate-900 line-clamp-1">${p.name}</h4>
              <p class="text-[11px] text-slate-500 line-clamp-1">${p.description}</p>
            </div>
          </div>
          <div class="p-3 pt-0 flex items-center justify-between gap-1">
            <span class="text-sm sm:text-base font-extrabold text-slate-900">₹${p.price.toLocaleString('en-IN')}</span>
            <button ${!p.inStock ? 'disabled' : ''} onclick="app.addToCart('${p.id}')" class="gold-gradient disabled:opacity-40 text-slate-950 font-extrabold text-[11px] px-2.5 py-1.5 rounded-xl">
              + Add
            </button>
          </div>
        </div>
      `;
    }).join('');
    lucide.createIcons();
  }

  openShopProfile(shopId) {
    const s = this.shops.find(x => x.id === shopId);
    if (!s) return;
    document.getElementById('shop-profile-header').innerHTML = `
      <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <img src="${s.logo}" class="w-20 h-20 rounded-2xl object-cover border" />
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <h2 class="text-2xl font-extrabold">${s.shopName}</h2>
            ${s.verified ? `<span class="bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-0.5 rounded-full">Verified</span>` : ''}
          </div>
          <p class="text-xs text-slate-600">${s.description}</p>
          <p class="text-xs text-slate-500">${s.address}, ${s.location} • Hours: ${s.openTime}–${s.closeTime} • ${s.deliveryOptions.join(', ')}</p>
        </div>
      </div>
    `;
    this.renderProducts(this.products.filter(p => p.shopId === shopId), 'shop-profile-products');
    this.navigate('shop-profile');
  }

  // Cart & Multi-Item WhatsApp Checkout
  addToCart(prodId) {
    const prod = this.products.find(p => p.id === prodId);
    if (!prod) return;
    const found = this.cart.find(c => c.productId === prodId);
    if (found) found.qty += 1;
    else this.cart.push({ productId: prod.id, shopId: prod.shopId, qty: 1 });
    this.updateBadges();
    this.showToast(`Added ${prod.name}`);
  }

  updateCartQty(prodId, delta) {
    const idx = this.cart.findIndex(c => c.productId === prodId);
    if (idx === -1) return;
    this.cart[idx].qty += delta;
    if (this.cart[idx].qty <= 0) this.cart.splice(idx, 1);
    this.updateBadges();
    this.renderCartDrawer();
  }

  toggleCartDrawer(show) {
    const d = document.getElementById('cart-drawer');
    if (show) { this.renderCartDrawer(); d.classList.remove('hidden'); d.classList.add('flex'); }
    else { d.classList.add('hidden'); d.classList.remove('flex'); }
  }

  renderCartDrawer() {
    const container = document.getElementById('cart-items-container');
    if (!this.cart.length) {
      container.innerHTML = `<p class="text-center text-xs text-slate-400 py-10">Your order bag is empty.</p>`;
      return;
    }
    const grouped = {};
    this.cart.forEach(i => { (grouped[i.shopId] = grouped[i.shopId] || []).push(i); });

    container.innerHTML = Object.entries(grouped).map(([shopId, items]) => {
      const shop = this.shops.find(s => s.id === shopId);
      let subtotal = 0;
      const rows = items.map(i => {
        const p = this.products.find(x => x.id === i.productId);
        const line = p.price * i.qty;
        subtotal += line;
        return `
          <div class="flex items-center justify-between text-xs py-1.5 border-b border-slate-100">
            <div>
              <p class="font-bold">${p.name}</p>
              <p class="text-slate-500">₹${p.price} × ${i.qty} = <strong>₹${line}</strong></p>
            </div>
            <div class="flex items-center gap-1">
              <button onclick="app.updateCartQty('${p.id}', -1)" class="w-6 h-6 rounded bg-slate-200 font-bold">-</button>
              <span class="w-5 text-center font-bold">${i.qty}</span>
              <button onclick="app.updateCartQty('${p.id}', 1)" class="w-6 h-6 rounded bg-slate-200 font-bold">+</button>
            </div>
          </div>
        `;
      }).join('');

      return `
        <div class="border rounded-2xl p-3.5 bg-slate-50 space-y-2.5">
          <div class="flex justify-between items-center">
            <p class="text-xs font-extrabold text-purple-950">${shop.shopName}</p>
            <span class="text-xs font-bold text-purple-700">₹${subtotal.toLocaleString('en-IN')}</span>
          </div>
          ${rows}
          <button onclick="app.checkoutShopViaWhatsApp('${shopId}')" class="w-full bg-[#25D366] text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow">
            <i data-lucide="message-circle" class="w-4 h-4"></i> Send Order via WhatsApp (₹${subtotal.toLocaleString('en-IN')})
          </button>
        </div>
      `;
    }).join('');
    lucide.createIcons();
  }

  checkoutShopViaWhatsApp(shopId) {
    const custName = document.getElementById('checkout-cust-name').value.trim();
    const custAddress = document.getElementById('checkout-cust-address').value.trim();
    const mode = document.getElementById('checkout-delivery-mode').value;
    if (!custName || !custAddress) {
      this.showToast('Enter your Name and Delivery Address.', 'error');
      return;
    }
    const shop = this.shops.find(s => s.id === shopId);
    const items = this.cart.filter(i => i.shopId === shopId);
    let total = 0;
    const lines = items.map((i, idx) => {
      const p = this.products.find(x => x.id === i.productId);
      const line = p.price * i.qty;
      total += line;
      return `${idx + 1}. ${p.name} x${i.qty} = ₹${line}`;
    }).join('\n');

    const orderId = 'NXR-' + Math.floor(100000 + Math.random() * 900000);
    const msg = `*NEXORA ORDER*\nOrder ID: ${orderId}\nShop: *${shop.shopName}*\nCustomer: ${custName}\nMode: ${mode}\nAddress: ${custAddress}\n---\n${lines}\n---\n*Total: ₹${total.toLocaleString('en-IN')}*`;

    this.orders.unshift({
      orderId,
      shopId: shop.id,
      shopName: shop.shopName,
      customerName: custName,
      address: custAddress,
      mode,
      total,
      date: new Date().toLocaleString()
    });
    this.cart = this.cart.filter(i => i.shopId !== shopId);
    this.updateBadges();
    this.renderCartDrawer();
    window.open(`https://wa.me/${shop.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
  }

  // Seller & Admin Workflows
  handleSellerRegistration(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const deliveryOptions = [];
    if (fd.get('deliveryHome')) deliveryOptions.push('Home Delivery');
    if (fd.get('deliveryPickup')) deliveryOptions.push('Store Pickup');

    this.shops.push({
      id: 'shop-' + Date.now(),
      ownerId: this.currentUser.uid,
      sellerName: fd.get('sellerName'),
      shopName: fd.get('shopName'),
      mobile: fd.get('mobile'),
      whatsapp: fd.get('whatsapp').replace(/\D/g, ''),
      email: fd.get('email'),
      address: fd.get('address'),
      location: fd.get('location'),
      category: fd.get('category'),
      gst: fd.get('gst'),
      openTime: fd.get('openTime'),
      closeTime: fd.get('closeTime'),
      deliveryOptions: deliveryOptions.length ? deliveryOptions : ['Store Pickup'],
      description: fd.get('description'),
      logo: fd.get('logoUrl') || 'https://placehold.co/200x200?text=NEXORA',
      status: 'pending',
      verified: false
    });
    e.target.reset();
    this.populateLocations();
    this.showToast('Shop submitted for Admin approval!');
    this.navigate('admin-dashboard');
  }

  renderSellerDashboard() {
    const shop = this.shops.find(s => s.ownerId === this.currentUser.uid) || this.shops[0];
    document.getElementById('seller-dash-shop-name').textContent = shop.shopName;
    document.getElementById('seller-dash-status').textContent = `Status: ${shop.status.toUpperCase()} • WhatsApp: +${shop.whatsapp}`;

    document.getElementById('seller-products-table').innerHTML = this.products.filter(p => p.shopId === shop.id).map(p => `
      <tr class="border-b">
        <td class="py-2 px-2 font-bold">${p.name}</td>
        <td class="py-2 px-2"><input type="number" value="${p.price}" onchange="app.updateProductPrice('${p.id}', this.value)" class="w-24 border rounded px-2 py-1 text-xs" /></td>
        <td class="py-2 px-2"><button onclick="app.toggleProductStock('${p.id}')" class="px-2 py-0.5 rounded-full text-xs font-bold ${p.inStock ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${p.inStock ? 'In Stock' : 'Out'}</button></td>
        <td class="py-2 px-2"><button onclick="app.deleteProduct('${p.id}')" class="text-rose-600 text-xs font-bold">Delete</button></td>
      </tr>
    `).join('');

    const sOrders = this.orders.filter(o => o.shopId === shop.id);
    document.getElementById('seller-orders-list').innerHTML = sOrders.length
      ? sOrders.map(o => `<div class="p-3 border rounded-xl text-xs"><strong>${o.orderId}</strong> — ${o.customerName} — <strong>₹${o.total}</strong></div>`).join('')
      : `<p class="text-xs text-slate-400">No orders yet.</p>`;
  }

  handleAddProduct(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const shop = this.shops.find(s => s.ownerId === this.currentUser.uid) || this.shops[0];
    this.products.unshift({
      id: 'prod-' + Date.now(),
      shopId: shop.id,
      name: fd.get('name'),
      price: Number(fd.get('price')),
      tag: 'offer',
      inStock: true,
      image: fd.get('image') || 'https://placehold.co/400x300?text=Product',
      description: fd.get('description')
    });
    e.target.reset();
    document.getElementById('add-product-modal').classList.add('hidden');
    this.renderSellerDashboard();
    this.applyFilters();
    this.showToast('Product added!');
  }

  updateProductPrice(id, val) {
    const p = this.products.find(x => x.id === id);
    if (p && Number(val) > 0) { p.price = Number(val); this.applyFilters(); this.showToast('Price updated'); }
  }

  toggleProductStock(id) {
    const p = this.products.find(x => x.id === id);
    if (p) { p.inStock = !p.inStock; this.renderSellerDashboard(); this.applyFilters(); }
  }

  deleteProduct(id) {
    this.products = this.products.filter(x => x.id !== id);
    this.renderSellerDashboard();
    this.applyFilters();
  }

  renderAdminDashboard() {
    document.getElementById('admin-stats-cards').innerHTML = [
      ['Shops', this.shops.length],
      ['Products', this.products.length],
      ['Pending', this.shops.filter(s => s.status === 'pending').length],
      ['Approved', this.shops.filter(s => s.status === 'approved').length],
      ['Paused', this.shops.filter(s => s.status === 'paused').length]
    ].map(([k, v]) => `
      <div class="bg-black/25 p-3 rounded-2xl border border-white/10">
        <p class="text-[11px] text-purple-200">${k}</p>
        <p class="text-xl font-extrabold mt-0.5">${v}</p>
      </div>
    `).join('');

    document.getElementById('admin-shops-table').innerHTML = this.shops.map(s => `
      <tr class="border-b">
        <td class="py-2.5 px-2 font-bold">${s.shopName} <span class="text-xs font-normal text-slate-500">(${s.location})</span></td>
        <td class="py-2.5 px-2 font-bold">${s.category}</td>
        <td class="py-2.5 px-2 text-xs uppercase font-bold">${s.status}</td>
        <td class="py-2.5 px-2"><button onclick="app.toggleVerified('${s.id}')" class="text-xs font-bold text-blue-600">${s.verified ? '★ Verified' : '☆ Verify'}</button></td>
        <td class="py-2.5 px-2 space-x-2 text-xs">
          <button onclick="app.setShopStatus('${s.id}', 'approved')" class="text-emerald-600 font-bold">Approve</button>
          <button onclick="app.setShopStatus('${s.id}', 'paused')" class="text-rose-600 font-bold">Pause</button>
        </td>
      </tr>
    `).join('');
    this.renderCMSPanel();
  }

  setShopStatus(id, status) {
    const s = this.shops.find(x => x.id === id);
    if (s) { s.status = status; this.renderAdminDashboard(); this.applyFilters(); this.showToast(`Shop ${status}`); }
  }

  toggleVerified(id) {
    const s = this.shops.find(x => x.id === id);
    if (s) { s.verified = !s.verified; this.renderAdminDashboard(); this.applyFilters(); }
  }

  // CMS Helpers
  renderOffersStrip() {
    document.getElementById('active-offers-strip').innerHTML = this.offers.map(o => `
      <button onclick="app.filterByTag('${o.tag}')" class="bg-white border border-purple-100 px-3 py-1.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-2xs">
        <span class="bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded text-[10px]">${o.discountText}</span>
        <span>${o.title}</span>
      </button>
    `).join('');
  }

  handleBannerSave(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    document.getElementById('hero-badge').textContent = fd.get('badgeText') || 'NEXORA SPECIAL';
    document.getElementById('hero-headline').textContent = fd.get('headline');
    document.getElementById('hero-highlight').textContent = fd.get('highlightText');
    document.getElementById('hero-cta-label').textContent = fd.get('ctaLabel');
    document.getElementById('hero-subtext').textContent = fd.get('subtext') || '';
    document.getElementById('hero-banner-section').classList.toggle('hidden', !fd.get('active'));
    this.showToast('Banner updated!');
  }

  handleOfferCreate(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    this.offers.push({ id: 'o-' + Date.now(), title: fd.get('title'), discountText: fd.get('discountText'), tag: fd.get('tag') });
    e.target.reset();
    this.renderOffersStrip();
    this.renderCMSPanel();
  }

  handleSeedCategories() {
    this.showToast('Ready for Firestore batch write when Firebase config is added.');
  }

  renderCMSPanel() {
    document.getElementById('cms-offers-list').innerHTML = this.offers.map(o => `
      <span class="bg-white border px-2.5 py-1 rounded-xl text-xs font-bold">
        ${o.discountText} ${o.title}
        <button onclick="app.deleteOffer('${o.id}')" class="text-rose-600 ml-1">✕</button>
      </span>
    `).join('');

    document.getElementById('cms-categories-editor').innerHTML = this.categories.map(c => `
      <div class="flex items-center gap-2 bg-white border rounded-xl p-2 text-xs">
        <span class="w-6 h-6 rounded bg-purple-900 text-amber-400 font-extrabold flex items-center justify-center shrink-0">${c.l}</span>
        <input value="${c.name}" onchange="app.renameCategory('${c.l}', this.value)" class="flex-1 border rounded px-2 py-1 text-xs" />
        <input type="checkbox" ${c.active !== false ? 'checked' : ''} onchange="app.toggleCategory('${c.l}', this.checked)" />
      </div>
    `).join('');
  }

  deleteOffer(id) {
    this.offers = this.offers.filter(o => o.id !== id);
    this.renderOffersStrip();
    this.renderCMSPanel();
  }

  renameCategory(l, name) {
    const c = this.categories.find(x => x.l === l);
    if (c && name.trim()) { c.name = name.trim(); this.populateCategories(); }
  }

  toggleCategory(l, active) {
    const c = this.categories.find(x => x.l === l);
    if (c) { c.active = active; this.populateCategories(); }
  }

  // Wishlist, Orders, Auth, Voice
  toggleWishlist(id) {
    this.wishlist = this.wishlist.includes(id) ? this.wishlist.filter(x => x !== id) : [...this.wishlist, id];
    this.updateBadges();
    this.applyFilters();
  }

  renderWishlist() {
    this.renderProducts(this.products.filter(p => this.wishlist.includes(p.id)), 'wishlist-grid');
  }

  renderOrders() {
    const el = document.getElementById('customer-orders-list');
    el.innerHTML = this.orders.length
      ? this.orders.map(o => `<div class="bg-white p-4 rounded-2xl border text-xs"><strong>${o.orderId}</strong> — ${o.shopName} — ₹${o.total} <span class="text-slate-400">(${o.date})</span></div>`).join('')
      : `<div class="bg-white p-6 rounded-2xl border text-center text-xs text-slate-400">No orders placed yet.</div>`;
  }

  updateBadges() {
    document.getElementById('cart-badge').textContent = this.cart.reduce((s, i) => s + i.qty, 0);
    document.getElementById('wishlist-badge').textContent = this.wishlist.length;
  }

  openAuthModal() {
    document.getElementById('auth-modal').classList.remove('hidden');
  }

  handleAuthStateChange(profile) {
    const area = document.getElementById('auth-nav-area');
    if (!profile) {
      this.currentUser = null;
      this.currentRole = 'customer';
      area.innerHTML = `<button onclick="app.openAuthModal()" class="gold-gradient text-slate-950 text-xs font-extrabold px-3.5 py-2 rounded-xl">Login / Sign Up</button>`;
      this.navigate('home');
      return;
    }
    this.currentUser = { uid: profile.uid, email: profile.email, name: profile.email.split('@')[0] };
    this.currentRole = profile.role;
    area.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="text-xs font-bold text-amber-300 hidden sm:inline">${this.currentUser.name} (${this.currentRole})</span>
        <button onclick="app.handleLogout()" class="bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-2.5 py-1.5 rounded-xl">Logout</button>
      </div>
    `;
    if (this.currentRole === 'admin') this.navigate('admin-dashboard');
    else if (this.currentRole === 'seller') this.navigate('seller-dashboard');
    else this.navigate('home');
  }

  async handleAuthSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = fd.get('email').trim();
    const password = fd.get('password');
    const role = fd.get('role');
    const mode = fd.get('authMode');

    if (this.isDemoMode) {
      this.currentUser = { uid: 'demo-' + Date.now(), email, name: email.split('@')[0] };
      document.getElementById('auth-modal').classList.add('hidden');
      this.switchDemoRole(role);
      return;
    }

    try {
      if (mode === 'register') await registerWithRole(email, password, role);
      else await loginWithEmail(email, password);
      document.getElementById('auth-modal').classList.add('hidden');
      e.target.reset();
      this.showToast('Signed in!');
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  async handleLogout() {
    if (this.isDemoMode) { this.switchDemoRole('customer'); return; }
    await logoutUser();
    this.showToast('Signed out');
  }

  startVoiceSearch() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { this.showToast('Voice search works on Chrome / Android.', 'error'); return; }
    const rec = new SR();
    rec.onresult = (e) => {
      document.getElementById('global-search-input').value = e.results[0][0].transcript;
      this.applyFilters();
    };
    rec.start();
  }
}

window.app = new NexoraApp();
