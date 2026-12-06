// app.js — NEXORA Vibrant Luxury All-India Marketplace Module
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const routerExports = window.__NEXORA_FIREBASE__ || {};
const auth = routerExports.auth || null;
const db = routerExports.db || null;
const hasLiveFirebase = Boolean(auth && db);

const DEFAULT_REALISTIC_PHOTO =
  "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80";

const SUBCATEGORY_PHOTOS = {
  "Kanchipuram Silk": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80",
  "Designer Kurtas": "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80",
  "Bespoke Suits": "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=80",
  "Gold Temple": "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=900&q=80",
  "Diamond Atelier": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80",
  "Silverware": "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=900&q=80",
  "Brass & Bronze": "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80",
  "Artisan Rugs": "https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=900&q=80",
  "Lighting": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
  "Cold-Pressed Oils": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80",
  "Spices & Tea": "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=80",
  "Artisan Sweets": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80",
  "Ayurveda": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=80",
  "Home Salon": "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80",
  "Event Concierge": "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80"
};

function getRealisticPhoto(nameOrSub) {
  return SUBCATEGORY_PHOTOS[nameOrSub] || DEFAULT_REALISTIC_PHOTO;
}

const INDIA_LOCATIONS = {
  "Tamil Nadu": {
    "Chennai": ["T. Nagar", "Anna Nagar", "Adyar", "Mylapore", "Velachery", "Guindy", "Nungambakkam", "Porur"],
    "Coimbatore": ["RS Puram", "Gandhipuram", "Peelamedu", "Saibaba Colony", "Singanallur"],
    "Madurai": ["KK Nagar", "Anna Nagar", "Tallakulam", "Mattuthavani"],
    "Tiruchirappalli": ["Thillai Nagar", "Cantonment", "Srirangam", "KK Nagar"],
    "Salem": ["Fairlands", "Hasthampatti", "Gugai", "Suramangalam"]
  },
  "Karnataka": {
    "Bengaluru Urban": ["Indiranagar", "Koramangala", "Whitefield", "Jayanagar", "Malleshwaram", "HSR Layout"],
    "Mysuru": ["Vijayanagar", "Gokulam", "Saraswathipuram", "Yadavagiri"],
    "Mangaluru": ["Hampankatta", "Bejai", "Kadri", "Pandeshwar"]
  },
  "Maharashtra": {
    "Mumbai Suburban": ["Bandra West", "Andheri West", "Juhu", "Powai", "Goregaon"],
    "Mumbai City": ["Colaba", "Fort", "Worli", "Lower Parel", "Marine Drive"],
    "Pune": ["Koregaon Park", "Kothrud", "Baner", "Viman Nagar", "Deccan"]
  },
  "Delhi": {
    "New Delhi": ["Connaught Place", "Chanakyapuri", "Khan Market", "Saket"],
    "South Delhi": ["Greater Kailash", "Hauz Khas", "Defence Colony", "Malviya Nagar"]
  },
  "Telangana": {
    "Hyderabad": ["Banjara Hills", "Jubilee Hills", "Gachibowli", "Madhapur", "Secunderabad"]
  },
  "Kerala": {
    "Ernakulam": ["Kochi Marine Drive", "Edappally", "Palarivattom", "MG Road"],
    "Thiruvananthapuram": ["Pattom", "Kowdiar", "Kazhakuttam", "Vellayambalam"]
  },
  "Gujarat": {
    "Ahmedabad": ["SG Highway", "Navrangpura", "Satellite", "Bodakdev"],
    "Surat": ["Adajan", "Vesu", "Athwa", "Piplod"]
  },
  "West Bengal": {
    "Kolkata": ["Park Street", "Salt Lake", "Ballygunge", "Alipore", "New Town"]
  },
  "Rajasthan": {
    "Jaipur": ["C-Scheme", "Malviya Nagar", "Vaishali Nagar", "MI Road"]
  },
  "Uttar Pradesh": {
    "Lucknow": ["Gomti Nagar", "Hazratganj", "Indira Nagar", "Aliganj"],
    "Gautam Buddha Nagar": ["Noida Sector 18", "Noida Sector 62", "Greater Noida"]
  }
};

const ALL_INDIA_STATES_AND_UTS = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
];

const appState = {
  user: null,
  role: "guest",
  activeView: "home",
  promoTab: "all",
  selectedLetter: "ALL",
  selectedCategory: "ALL",
  selectedSubcategory: "ALL",
  whatsappNumber: "919000000000",
  promoSections: {
    hotSale: false,
    grabNow: false,
    limitedStock: false
  },
  categories: [
    {
      name: "Apparel & Silk",
      image: getRealisticPhoto("Kanchipuram Silk"),
      subcategories: [
        { name: "Kanchipuram Silk", image: getRealisticPhoto("Kanchipuram Silk") },
        { name: "Designer Kurtas", image: getRealisticPhoto("Designer Kurtas") },
        { name: "Bespoke Suits", image: getRealisticPhoto("Bespoke Suits") }
      ]
    },
    {
      name: "Fine Jewellery",
      image: getRealisticPhoto("Gold Temple"),
      subcategories: [
        { name: "Gold Temple", image: getRealisticPhoto("Gold Temple") },
        { name: "Diamond Atelier", image: getRealisticPhoto("Diamond Atelier") },
        { name: "Silverware", image: getRealisticPhoto("Silverware") }
      ]
    },
    {
      name: "Home & Decor",
      image: getRealisticPhoto("Brass & Bronze"),
      subcategories: [
        { name: "Brass & Bronze", image: getRealisticPhoto("Brass & Bronze") },
        { name: "Artisan Rugs", image: getRealisticPhoto("Artisan Rugs") },
        { name: "Lighting", image: getRealisticPhoto("Lighting") }
      ]
    },
    {
      name: "Gourmet & Pantry",
      image: getRealisticPhoto("Cold-Pressed Oils"),
      subcategories: [
        { name: "Cold-Pressed Oils", image: getRealisticPhoto("Cold-Pressed Oils") },
        { name: "Spices & Tea", image: getRealisticPhoto("Spices & Tea") },
        { name: "Artisan Sweets", image: getRealisticPhoto("Artisan Sweets") }
      ]
    },
    {
      name: "Wellness & Services",
      image: getRealisticPhoto("Ayurveda"),
      subcategories: [
        { name: "Ayurveda", image: getRealisticPhoto("Ayurveda") },
        { name: "Home Salon", image: getRealisticPhoto("Home Salon") },
        { name: "Event Concierge", image: getRealisticPhoto("Event Concierge") }
      ]
    }
  ],
  shopOfferBanners: [],
  listings: [
    {
      id: "lst-1",
      type: "Shop",
      name: "Kaveri Heritage Weaves",
      owner: "Meenakshi Sundaram",
      phone: "+91 98400 11223",
      price: 14500,
      rating: 0.0,
      ratingCount: 0,
      verified: false,
      promoTag: "hotSale",
      state: "Tamil Nadu",
      district: "Chennai",
      area: "T. Nagar",
      category: "Apparel & Silk",
      subcategory: "Kanchipuram Silk",
      description: "Pure mulberry silk sarees and handloom collections.",
      photos: [getRealisticPhoto("Kanchipuram Silk")],
      reviews: []
    },
    {
      id: "lst-2",
      type: "Item",
      name: "Cold-Pressed Gingelly Oil",
      owner: "Arjun Nair",
      phone: "+91 98450 22334",
      price: 680,
      rating: 0.0,
      ratingCount: 0,
      verified: false,
      promoTag: "grabNow",
      state: "Tamil Nadu",
      district: "Coimbatore",
      area: "RS Puram",
      category: "Gourmet & Pantry",
      subcategory: "Cold-Pressed Oils",
      description: "Traditional wooden ghani oil for daily cooking.",
      photos: [getRealisticPhoto("Cold-Pressed Oils")],
      reviews: []
    },
    {
      id: "lst-3",
      type: "Service",
      name: "Royal Bridal & Temple Jewellery Styling",
      owner: "Kavya Iyer",
      phone: "+91 98410 55667",
      price: 5500,
      rating: 0.0,
      ratingCount: 0,
      verified: false,
      promoTag: "limitedStock",
      state: "Tamil Nadu",
      district: "Madurai",
      area: "KK Nagar",
      category: "Fine Jewellery",
      subcategory: "Gold Temple",
      description: "Curated bridal jewellery consultation and styling service.",
      photos: [getRealisticPhoto("Gold Temple")],
      reviews: []
    }
  ],
  pendingRequests: [],
  broadcasts: [
    {
      id: "bc-1",
      text: "NEXORA All-India Luxury Market — Realistic Categories, Subcategories & Direct Ordering.",
      time: "Live"
    }
  ],
  suggestions: [],
  cart: [],
  sellerDraftPhotos: [],
  activeDetailId: null
};

let cropTargetMode = "seller";
let cropTargetListingId = null;
let cropSourceImg = new Image();

function isAdmin() {
  return !hasLiveFirebase || appState.role === "admin";
}

function initLocationDropdowns() {
  const filterState = document.getElementById("filterState");
  const sellerState = document.getElementById("sellerState");
  if (!filterState || !sellerState) return;

  filterState.innerHTML = '<option value="">All India — States &amp; UTs</option>';
  sellerState.innerHTML = '<option value="">Select State / UT</option>';

  ALL_INDIA_STATES_AND_UTS.forEach((st) => {
    filterState.innerHTML += `<option value="${st}">${st}</option>`;
    sellerState.innerHTML += `<option value="${st}">${st}</option>`;
  });

  onFilterStateChange();
  syncSellerDistricts();
}

function onFilterStateChange() {
  const st = document.getElementById("filterState")?.value || "";
  const distSel = document.getElementById("filterDistrict");
  const areaSel = document.getElementById("filterArea");
  if (!distSel || !areaSel) return;

  distSel.innerHTML = '<option value="">All Districts</option>';
  areaSel.innerHTML = '<option value="">All Areas &amp; Localities</option>';

  if (st && INDIA_LOCATIONS[st]) {
    Object.keys(INDIA_LOCATIONS[st]).forEach((dist) => {
      distSel.innerHTML += `<option value="${dist}">${dist}</option>`;
    });
  } else if (st) {
    distSel.innerHTML += `<option value="${st} Central">${st} Central</option>`;
  }
  renderListings();
}

function onFilterDistrictChange() {
  const st = document.getElementById("filterState")?.value || "";
  const dist = document.getElementById("filterDistrict")?.value || "";
  const areaSel = document.getElementById("filterArea");
  if (!areaSel) return;

  areaSel.innerHTML = '<option value="">All Areas &amp; Localities</option>';
  if (st && dist && INDIA_LOCATIONS[st]?.[dist]) {
    INDIA_LOCATIONS[st][dist].forEach((area) => {
      areaSel.innerHTML += `<option value="${area}">${area}</option>`;
    });
  } else if (dist) {
    areaSel.innerHTML += `<option value="${dist} Main Market">${dist} Main Market</option>`;
  }
  renderListings();
}

function syncSellerDistricts() {
  const st = document.getElementById("sellerState")?.value || "";
  const distSel = document.getElementById("sellerDistrict");
  const areaSel = document.getElementById("sellerArea");
  if (!distSel || !areaSel) return;

  distSel.innerHTML = '<option value="">Select District</option>';
  areaSel.innerHTML = '<option value="">Select Area</option>';

  if (st && INDIA_LOCATIONS[st]) {
    Object.keys(INDIA_LOCATIONS[st]).forEach((dist) => {
      distSel.innerHTML += `<option value="${dist}">${dist}</option>`;
    });
  } else if (st) {
    distSel.innerHTML += `<option value="${st} Central">${st} Central</option>`;
  }
}

function syncSellerAreas() {
  const st = document.getElementById("sellerState")?.value || "";
  const dist = document.getElementById("sellerDistrict")?.value || "";
  const areaSel = document.getElementById("sellerArea");
  if (!areaSel) return;

  areaSel.innerHTML = '<option value="">Select Area / Locality</option>';
  if (st && dist && INDIA_LOCATIONS[st]?.[dist]) {
    INDIA_LOCATIONS[st][dist].forEach((area) => {
      areaSel.innerHTML += `<option value="${area}">${area}</option>`;
    });
  } else if (dist) {
    areaSel.innerHTML += `<option value="${dist} Main Market">${dist} Main Market</option>`;
  }
}

function resetLocationFilters() {
  const stEl = document.getElementById("filterState");
  const distEl = document.getElementById("filterDistrict");
  const areaEl = document.getElementById("filterArea");
  const qEl = document.getElementById("searchInput");
  if (stEl) stEl.value = "";
  if (distEl) distEl.innerHTML = '<option value="">All Districts</option>';
  if (areaEl) areaEl.innerHTML = '<option value="">All Areas &amp; Localities</option>';
  if (qEl) qEl.value = "";
  renderListings();
}

function syncCategoryDropdowns() {
  const sellerCat = document.getElementById("sellerCategory");
  if (!sellerCat) return;
  sellerCat.innerHTML = '<option value="">Select Category</option>';
  appState.categories.forEach((cat) => {
    sellerCat.innerHTML += `<option value="${cat.name}">${cat.name}</option>`;
  });
  syncSellerSubcategories();
}

function syncSellerSubcategories() {
  const catName = document.getElementById("sellerCategory")?.value || "";
  const subSel = document.getElementById("sellerSubcategory");
  if (!subSel) return;
  subSel.innerHTML = '<option value="">Select Subcategory</option>';
  const found = appState.categories.find((c) => c.name === catName);
  if (found) {
    found.subcategories.forEach((sub) => {
      const subName = typeof sub === "string" ? sub : sub.name;
      subSel.innerHTML += `<option value="${subName}">${subName}</option>`;
    });
  }
}

function switchView(viewName) {
  if (viewName === "admin" && !isAdmin()) {
    alert("Admin access is restricted to accounts with role 'admin'.");
    openModal("authModal");
    return;
  }
  appState.activeView = viewName;
  ["home", "catalog", "promos", "sell", "admin"].forEach((v) => {
    document.getElementById(`view-${v}`)?.classList.toggle("hidden", v !== viewName);
  });
  if (viewName === "catalog") renderCatalogView();
  if (viewName === "promos") renderPromoHub();
  if (viewName === "admin") renderAdminSuite();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(id) {
  if (id === "broadcastModal") renderBroadcastHistory();
  document.getElementById(id)?.classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id)?.classList.add("hidden");
}

function formatRating(val, count) {
  return `${Number(val || 0).toFixed(1)} ★ (${Number(count || 0)})`;
}

function createListingCard(item) {
  const imgSrc = item.photos?.[0] || getRealisticPhoto(item.subcategory);
  const badge = item.verified
    ? `<span class="px-2 py-0.5 rounded-full bg-royalGold text-royalInk text-[10px] font-bold uppercase">Verified</span>`
    : `<span class="px-2 py-0.5 rounded-full bg-royalInk/85 text-white/65 text-[10px] uppercase">Standard</span>`;

  return `
    <article class="vibrant-card rounded-2xl overflow-hidden flex flex-col justify-between">
      <div>
        <div class="relative h-44 bg-royalInk cursor-pointer" onclick="openListingDetail('${item.id}')">
          <img src="${imgSrc}" alt="${item.name}" class="w-full h-full object-cover" />
          <div class="absolute top-2.5 left-2.5 flex gap-1.5">
            <span class="px-2 py-0.5 rounded-full bg-royalInk/85 text-royalCyan text-[10px] font-semibold uppercase">${item.type}</span>
            ${badge}
          </div>
          <div class="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-royalInk/90 border border-royalGold/40 text-xs text-royalGold font-semibold">
            ${formatRating(item.rating, item.ratingCount)}
          </div>
        </div>
        <div class="p-4 space-y-1.5">
          <p class="text-[11px] text-royalCyan">${item.category} • ${item.subcategory}</p>
          <h3 onclick="openListingDetail('${item.id}')" class="font-serif text-xl text-white font-bold cursor-pointer hover:text-royalGold">${item.name}</h3>
          <p class="text-xs text-white/65">${item.area}, ${item.district}, ${item.state}</p>
          <p class="text-xs text-white/80 line-clamp-2">${item.description || ""}</p>
        </div>
      </div>
      <div class="px-4 pb-4 pt-2 border-t border-white/10 flex items-center justify-between gap-2">
        <span class="text-base font-bold text-royalGold">₹${Number(item.price || 0).toLocaleString("en-IN")}</span>
        <div class="flex gap-1.5">
          <button type="button" onclick="openListingDetail('${item.id}')" class="px-3 py-1.5 rounded-full border border-white/25 text-xs text-white">Reviews</button>
          <button type="button" onclick="addToCart('${item.id}')" class="vibrant-cta px-3.5 py-1.5 rounded-full text-xs">+ Add</button>
        </div>
      </div>
    </article>
  `;
}

function renderShopOfferBanners() {
  const container = document.getElementById("shopOfferBannersContainer");
  if (!container) return;
  const active = appState.shopOfferBanners.filter((b) => b.enabled);
  container.innerHTML = active.length
    ? active.map((b) => `
      <div class="vibrant-card rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-3">
        <img src="${b.image}" alt="${b.shopName}" class="h-32 sm:h-full w-full object-cover" />
        <div class="sm:col-span-2 p-4 flex flex-col justify-between">
          <div>
            <span class="text-[10px] uppercase tracking-widest text-royalGold font-bold">${b.shopName}</span>
            <h4 class="font-serif text-xl text-white mt-0.5">${b.title}</h4>
          </div>
          <p class="text-[11px] text-white/65">${b.area}, ${b.district}, ${b.state}</p>
        </div>
      </div>
    `).join("")
    : `<p class="text-xs text-white/55 col-span-2">Shop offer banners appear here when requested and enabled by Admin.</p>`;
}

function getFilteredListings() {
  const st = document.getElementById("filterState")?.value || "";
  const dist = document.getElementById("filterDistrict")?.value || "";
  const area = document.getElementById("filterArea")?.value || "";
  const q = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();

  return appState.listings.filter((item) => {
    if (st && item.state !== st) return false;
    if (dist && item.district !== dist) return false;
    if (area && item.area !== area) return false;
    if (q) {
      const hay = `${item.name} ${item.category} ${item.subcategory} ${item.state} ${item.district} ${item.area} ${item.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderPromoSectionBlock(tagKey, gridId, badgeId, enabled) {
  const grid = document.getElementById(gridId);
  const badge = document.getElementById(badgeId);
  if (!grid || !badge) return;

  if (!enabled) {
    badge.textContent = "Disabled (Admin)";
    grid.innerHTML = `<p class="text-xs text-white/50 col-span-full">Enabled only when requested and turned ON by Admin.</p>`;
    return;
  }
  badge.textContent = "Enabled";
  const matches = getFilteredListings().filter((i) => i.promoTag === tagKey);
  grid.innerHTML = matches.length
    ? matches.map(createListingCard).join("")
    : `<p class="text-xs text-white/50 col-span-full">No active items in this section.</p>`;
}

function renderListings() {
  renderShopOfferBanners();
  renderPromoSectionBlock("hotSale", "hotSaleGrid", "hotSaleStatusBadge", appState.promoSections.hotSale);
  renderPromoSectionBlock("grabNow", "grabNowGrid", "grabNo
