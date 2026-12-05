// app.js — NEXORA Luxury Marketplace & Directory Module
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

// Attempt to read live Firebase instances if initialized by ./firebase-auth-router.js
const routerExports = window.__NEXORA_FIREBASE__ || {};
const auth = routerExports.auth || null;
const db = routerExports.db || null;
const hasLiveFirebase = Boolean(auth && db);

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
  role: "guest", // "guest" | "user" | "seller" | "admin"
  activeView: "home",
  promoTab: "all",
  selectedLetter: "ALL",
  selectedCategory: "ALL",
  selectedSubcategory: "ALL",
  whatsappNumber: "919000000000",
  promoSections: {
    hotSale: true,
    grabNow: true,
    limitedStock: true
  },
  categories: [
    { name: "Apparel & Silk", subcategories: ["Kanchipuram Silk", "Designer Kurtas", "Bespoke Suits"] },
    { name: "Fine Jewellery", subcategories: ["Gold Temple", "Diamond Atelier", "Silverware"] },
    { name: "Home & Decor", subcategories: ["Brass & Bronze", "Artisan Rugs", "Lighting"] },
    { name: "Gourmet & Pantry", subcategories: ["Cold-Pressed Oils", "Spices & Tea", "Artisan Sweets"] },
    { name: "Wellness & Services", subcategories: ["Ayurveda", "Home Salon", "Event Concierge"] }
  ],
  shopOfferBanners: [
    {
      id: "banner-1",
      shopName: "Kaveri Heritage Weaves",
      title: "Festive Handloom Preview — Complimentary Insured Dispatch",
      state: "Tamil Nadu",
      district: "Chennai",
      area: "T. Nagar",
      image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80",
      enabled: true
    },
    {
      id: "banner-2",
      shopName: "Deccan Brass & Bronze",
      title: "Collector's Courtyard Lamps — Private Viewing Open",
      state: "Karnataka",
      district: "Bengaluru Urban",
      area: "Indiranagar",
      image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80",
      enabled: true
    }
  ],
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
      verified: true,
      promoTag: "hotSale",
      state: "Tamil Nadu",
      district: "Chennai",
      area: "T. Nagar",
      category: "Apparel & Silk",
      subcategory: "Kanchipuram Silk",
      description: "Handwoven pure mulberry silk sarees crafted by master weavers with authentic zari work.",
      photos: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80"],
      reviews: []
    },
    {
      id: "lst-2",
      type: "Item",
      name: "Single-Origin Wood-Pressed Sesame Oil",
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
      description: "Small-batch cold-pressed gingelly oil extracted in traditional wooden ghani.",
      photos: ["https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80"],
      reviews: []
    },
    {
      id: "lst-3",
      type: "Item",
      name: "Hand-Chiseled Temple Diya Set",
      owner: "Rohan Kulkarni",
      phone: "+91 98200 33445",
      price: 4200,
      rating: 0.0,
      ratingCount: 0,
      verified: true,
      promoTag: "limitedStock",
      state: "Maharashtra",
      district: "Mumbai Suburban",
      area: "Bandra West",
      category: "Home & Decor",
      subcategory: "Brass & Bronze",
      description: "Numbered edition solid brass diyas finished by traditional artisans.",
      photos: ["https://images.unsplash.com/photo-1606722590583-6951b5ea92ad?auto=format&fit=crop&w=900&q=80"],
      reviews: []
    }
  ],
  pendingRequests: [],
  broadcasts: [
    {
      id: "bc-1",
      text: "Welcome to NEXORA Atelier — Curated All-India Shops, Verified Craft & Direct Concierge Ordering.",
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
      subSel.innerHTML += `<option value="${sub}">${sub}</option>`;
    });
  }
}

function switchView(viewName) {
  if (viewName === "admin" && !isAdmin()) {
    alert("Admin access is restricted to accounts with role 'admin'. Please sign in with your Admin account.");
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
  const imgSrc = item.photos?.[0] || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80";
  const verifiedBadge = item.verified
    ? `<span class="px-2.5 py-0.5 rounded-full bg-champagne/20 border border-champagne text-goldBright text-[10px] uppercase tracking-wider font-semibold">Verified</span>`
    : `<span class="px-2.5 py-0.5 rounded-full bg-surface border border-ivory/15 text-ivory/50 text-[10px] uppercase tracking-wider">Unverified</span>`;

  return `
    <article class="luxury-card rounded-2xl overflow-hidden flex flex-col justify-between">
      <div>
        <div class="relative h-48 bg-surface cursor-pointer" onclick="openListingDetail('${item.id}')">
          <img src="${imgSrc}" alt="${item.name}" class="w-full h-full object-cover" />
          <div class="absolute top-3 left-3 flex items-center gap-1.5">
            <span class="px-2.5 py-0.5 rounded-full bg-obsidian/85 border border-champagne/25 text-[10px] uppercase tracking-wider text-champagne">${item.type}</span>
            ${verifiedBadge}
          </div>
          <div class="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-obsidian/90 border border-champagne/30 text-xs text-goldBright font-medium">
            ${formatRating(item.rating, item.ratingCount)}
          </div>
        </div>
        <div class="p-4 space-y-2">
          <p class="text-[11px] text-champagne/80">${item.category} • ${item.subcategory}</p>
          <h3 onclick="openListingDetail('${item.id}')" class="font-serif text-xl text-ivory font-semibold cursor-pointer hover:text-champagne transition">${item.name}</h3>
          <p class="text-xs text-ivory/60">${item.area}, ${item.district}, ${item.state}</p>
          <p class="text-xs text-ivory/75 line-clamp-2">${item.description || ""}</p>
        </div>
      </div>
      <div class="px-4 pb-4 pt-2 border-t border-champagne/10 flex items-center justify-between gap-2">
        <span class="text-base font-semibold text-champagne">₹${Number(item.price || 0).toLocaleString("en-IN")}</span>
        <div class="flex items-center gap-2">
          <button type="button" onclick="openListingDetail('${item.id}')" class="px-3 py-1.5 rounded-full border border-champagne/30 text-xs text-ivory hover:border-champagne">Details &amp; Reviews</button>
          <button type="button" onclick="addToCart('${item.id}')" class="gold-btn px-3.5 py-1.5 rounded-full text-xs">+ Add</button>
        </div>
      </div>
    </article>
  `;
}

function renderShopOfferBanners() {
  const container = document.getElementById("shopOfferBannersContainer");
  if (!container) return;
  const activeBanners = appState.shopOfferBanners.filter((b) => b.enabled);
  if (!activeBanners.length) {
    container.innerHTML = `<p class="text-xs text-ivory/50 col-span-2">No active shop offer banners right now.</p>`;
    return;
  }
  container.innerHTML = activeBanners.map((b) => `
    <div class="luxury-card rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-3">
      <img src="${b.image}" alt="${b.shopName}" class="h-36 sm:h-full w-full object-cover" />
      <div class="sm:col-span-2 p-4 flex flex-col justify-between space-y-2">
        <div>
          <span class="text-[10px] uppercase tracking-[0.22em] text-champagne">${b.shopName}</span>
          <h3 class="font-serif text-xl text-ivory mt-0.5">${b.title}</h3>
        </div>
        <p class="text-[11px] text-ivory/60">${b.area}, ${b.district}, ${b.state}</p>
      </div>
    </div>
  `).join("");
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
    badge.textContent = "Disabled by Admin";
    badge.className = "text-[11px] px-3 py-1 rounded-full border border-ivory/15 text-ivory/45";
    grid.innerHTML = `<p class="text-xs text-ivory/45 col-span-full">This section is currently turned off by Admin.</p>`;
    return;
  }
  badge.textContent = "Active";
  badge.className = "text-[11px] px-3 py-1 rounded-full border border-champagne/40 text-goldBright";
  const matches = getFilteredListings().filter((i) => i.promoTag === tagKey);
  grid.innerHTML = matches.length
    ? matches.map(createListingCard).join("")
    : `<p class="text-xs text-ivory/50 col-span-full">No active items in this section for the current filter.</p>`;
}

function renderListings() {
  renderShopOfferBanners();
  renderPromoSectionBlock("hotSale", "hotSaleGrid", "hotSaleStatusBadge", appState.promoSections.hotSale);
  renderPromoSectionBlock("grabNow", "grabNowGrid", "grabNowStatusBadge", appState.promoSections.grabNow);
  renderPromoSectionBlock("limitedStock", "limitedStockGrid", "limitedStockStatusBadge", appState.promoSections.limitedStock);

  const filtered = getFilteredListings();
  const countEl = document.getElementById("listingCountLabel");
  const mainGrid = document.getElementById("mainListingsGrid");
  if (countEl) countEl.textContent = `${filtered.length} listing(s) shown`;
  if (mainGrid) {
    mainGrid.innerHTML = filtered.length
      ? filtered.map(createListingCard).join("")
      : `<div class="col-span-full luxury-card rounded-2xl p-8 text-center text-sm text-ivory/60">No shops, items, or services match your selected location or search.</div>`;
  }
}

async function togglePromoSection(key, isChecked) {
  if (!isAdmin()) return;
  appState.promoSections[key] = Boolean(isChecked);
  renderListings();
  if (appState.activeView === "promos") renderPromoHub();
  if (hasLiveFirebase) {
    await setDoc(doc(db, "settings", "promoSections"), appState.promoSections, { merge: true }).catch(() => {});
  }
}

function renderCatalogView() {
  const letters = ["ALL", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")];
  const strip = document.getElementById("alphabetStrip");
  if (strip) {
    strip.innerHTML = letters.map((ltr) => {
      const active = appState.selectedLetter === ltr;
      return `<button type="button" onclick="selectAlphabet('${ltr}')" class="px-3 py-1.5 rounded-full text-xs shrink-0 ${active ? "gold-btn" : "border border-champagne/25 text-ivory/80 hover:border-champagne"}">${ltr}</button>`;
    }).join("");
  }

  const cats = appState.categories.filter((c) =>
    appState.selectedLetter === "ALL" || c.name.toUpperCase().startsWith(appState.selectedLetter)
  );

  const treeEl = document.getElementById("categoriesTreeContainer");
  if (treeEl) {
    treeEl.innerHTML = cats.map((c) => `
      <div class="luxury-card rounded-2xl p-4 space-y-2.5">
        <button type="button" onclick="selectCategory('${c.name}')" class="font-serif text-xl text-champagne hover:underline text-left">${c.name}</button>
        <div class="flex flex-wrap gap-1.5">
          ${c.subcategories.map((sub) => `
            <button type="button" onclick="selectSubcategory('${c.name}', '${sub}')" class="px-2.5 py-1 rounded-full text-[11px] border ${appState.selectedSubcategory === sub ? "border-champagne bg-champagne/20 text-goldBright" : "border-champagne/20 text-ivory/75 hover:border-champagne/50"}">${sub}</button>
          `).join("")}
        </div>
      </div>
    `).join("");
  }

  const items = appState.listings.filter((item) => {
    if (appState.selectedCategory !== "ALL" && item.category !== appState.selectedCategory) return false;
    if (appState.selectedSubcategory !== "ALL" && item.subcategory !== appState.selectedSubcategory) return false;
    if (appState.selectedLetter !== "ALL" && !item.name.toUpperCase().startsWith(appState.selectedLetter) && !item.category.toUpperCase().startsWith(appState.selectedLetter)) return false;
    return true;
  });

  const gridEl = document.getElementById("categoryFilteredGrid");
  if (gridEl) {
    gridEl.innerHTML = items.length
      ? items.map(createListingCard).join("")
      : `<p class="text-xs text-ivory/55 col-span-full">No listings under this filter yet.</p>`;
  }
}

function selectAlphabet(ltr) {
  appState.selectedLetter = ltr;
  appState.selectedCategory = "ALL";
  appState.selectedSubcategory = "ALL";
  renderCatalogView();
}

function selectCategory(catName) {
  appState.selectedCategory = catName;
  appState.selectedSubcategory = "ALL";
  renderCatalogView();
}

function selectSubcategory(catName, subName) {
  appState.selectedCategory = catName;
  appState.selectedSubcategory = subName;
  renderCatalogView();
}

function setPromoTab(tab) {
  appState.promoTab = tab;
  renderPromoHub();
}

function renderPromoHub() {
  const box = document.getElementById("promoHubContent");
  if (!box) return;

  if (appState.promoTab === "banners") {
    box.innerHTML = `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">${
      appState.shopOfferBanners.filter((b) => b.enabled).map((b) => `
        <div class="luxury-card rounded-2xl p-4 space-y-2">
          <img src="${b.image}" class="w-full h-44 object-cover rounded-xl" />
          <p class="text-xs text-champagne">${b.shopName}</p>
          <h4 class="font-serif text-xl text-ivory">${b.title}</h4>
        </div>
      `).join("") || '<p class="text-xs text-ivory/50">No active banners.</p>'
    }</div>`;
    return;
  }

  const list = appState.listings.filter((item) => {
    if (appState.promoTab === "all") {
      return (item.promoTag === "hotSale" && appState.promoSections.hotSale)
        || (item.promoTag === "grabNow" && appState.promoSections.grabNow)
        || (item.promoTag === "limitedStock" && appState.promoSections.limitedStock);
    }
    return item.promoTag === appState.promoTab && appState.promoSections[appState.promoTab];
  });

  box.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">${
    list.map(createListingCard).join("") || '<p class="text-xs text-ivory/50 col-span-full">No active promotional listings in this tab.</p>'
  }</div>`;
}

// Photo Cropper (Seller & Admin Replace)
function handleFileForCrop(event, mode, listingId = null) {
  const file = event.target.files?.[0];
  if (!file) return;
  cropTargetMode = mode;
  cropTargetListingId = listingId;

  const reader = new FileReader();
  reader.onload = (e) => {
    cropSourceImg = new Image();
    cropSourceImg.onload = () => {
      const zoomEl = document.getElementById("cropZoomRange");
      if (zoomEl) zoomEl.value = 1;
      openModal("cropModal");
      drawCropCanvas();
    };
    cropSourceImg.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = "";
}

function drawCropCanvas() {
  const canvas = document.getElementById("cropCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const zoom = parseFloat(document.getElementById("cropZoomRange")?.value || 1);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (!cropSourceImg.src) return;
  const baseScale = Math.max(canvas.width / cropSourceImg.width, canvas.height / cropSourceImg.height);
  const drawW = cropSourceImg.width * baseScale * zoom;
  const drawH = cropSourceImg.height * baseScale * zoom;
  ctx.drawImage(cropSourceImg, (canvas.width - drawW) / 2, (canvas.height - drawH) / 2, drawW, drawH);
}

async function applyCroppedPhoto() {
  const canvas = document.getElementById("cropCanvas");
  if (!canvas) return;
  const dataUrl = canvas.toDataURL("image/jpeg", 0.88);

  if (cropTargetMode === "seller") {
    appState.sellerDraftPhotos.push(dataUrl);
    renderSellerDraftPhotos();
  } else if (cropTargetMode === "adminReplace" && cropTargetListingId && isAdmin()) {
    const target = appState.listings.find((l) => l.id === cropTargetListingId);
    if (target) {
      target.photos = [dataUrl];
      renderListings();
      renderAdminSuite();
      if (hasLiveFirebase) {
        await updateDoc(doc(db, "listings", target.id), { photos: target.photos }).catch(() => {});
      }
    }
  }
  closeModal("cropModal");
}

function renderSellerDraftPhotos() {
  const box = document.getElementById("sellerCroppedPhotosPreview");
  if (!box) return;
  if (!appState.sellerDraftPhotos.length) {
    box.innerHTML = `<p class="text-xs text-ivory/45 self-center">No cropped photos added yet. Use "+ Upload &amp; Crop Photo" to add unlimited photos.</p>`;
    return;
  }
  box.innerHTML = appState.sellerDraftPhotos.map((src, idx) => `
    <div class="relative w-20 h-20 rounded-xl overflow-hidden border border-champagne/40">
      <img src="${src}" class="w-full h-full object-cover" />
      <button type="button" onclick="removeSellerDraftPhoto(${idx})" class="absolute top-1 right-1 bg-obsidian/85 text-ivory text-[10px] px-1.5 py-0.5 rounded-full">×</button>
    </div>
  `).join("");
}

function removeSellerDraftPhoto(idx) {
  appState.sellerDraftPhotos.splice(idx, 1);
  renderSellerDraftPhotos();
}

async function submitSellerRequest(e) {
  e.preventDefault();
  const req = {
    id: `req-${Date.now()}`,
    reqType: document.getElementById("sellerReqType").value,
    name: document.getElementById("sellerListingName").value.trim(),
    owner: document.getElementById("sellerOwnerName").value.trim(),
    phone: document.getElementById("sellerPhone").value.trim(),
    price: parseFloat(document.getElementById("sellerPrice").value || 0),
    promoRequest: document.getElementById("sellerPromoRequest").value,
    state: document.getElementById("sellerState").value,
    district: document.getElementById("sellerDistrict").value,
    area: document.getElementById("sellerArea").value,
    category: document.getElementById("sellerCategory").value,
    subcategory: document.getElementById("sellerSubcategory").value,
    description: document.getElementById("sellerDescription").value.trim(),
    wantVerified: document.getElementById("sellerWantVerified").checked,
    paymentRef: document.getElementById("sellerPaymentRef").value.trim(),
    photos: appState.sellerDraftPhotos.length
      ? [...appState.sellerDraftPhotos]
      : ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80"],
    createdAt: serverTimestamp()
  };

  appState.pendingRequests.unshift(req);
  appState.sellerDraftPhotos = [];
  renderSellerDraftPhotos();
  e.target.reset();
  if (hasLiveFirebase) {
    await setDoc(doc(db, "pendingRequests", req.id), req).catch(() => {});
  }
  alert("Request submitted! Admin will review and approve or reject it.");
}

async function submitCategoryRequest(e) {
  e.preventDefault();
  const cat = document.getElementById("reqCategoryName").value.trim();
  const sub = document.getElementById("reqSubcategoryName").value.trim();
  const req = {
    id: `catreq-${Date.now()}`,
    reqType: "CategoryRequest",
    name: `${cat} → ${sub}`,
    owner: appState.user?.email || "Seller / User",
    category: cat,
    subcategory: sub
  };
  appState.pendingRequests.unshift(req);
  if (hasLiveFirebase) {
    await setDoc(doc(db, "pendingRequests", req.id), req).catch(() => {});
  }
  e.target.reset();
  closeModal("categoryRequestModal");
  alert("Category / Subcategory request sent to Admin for approval.");
}

function openListingDetail(id) {
  const item = appState.listings.find((l) => l.id === id);
  if (!item) return;
  appState.activeDetailId = id;

  document.getElementById("reviewSmileyGreeting")?.classList.add("hidden");
  document.getElementById("detailTitle").textContent = item.name;
  document.getElementById("detailLocationMeta").textContent = `${item.category} • ${item.subcategory} — ${item.area}, ${item.district}, ${item.state}`;
  document.getElementById("detailImage").src = item.photos?.[0] || "";
  document.getElementById("detailDescription").textContent = item.description || "";
  document.getElementById("detailPrice").textContent = `₹${Number(item.price || 0).toLocaleString("en-IN")}`;
  document.getElementById("detailBadgeRow").innerHTML = `
    <span>${formatRating(item.rating, item.ratingCount)}</span>
    <span>•</span>
    <span>${item.verified ? "Verified Partner" : "Standard Listing"}</span>
  `;
  document.getElementById("detailAddCartBtn").onclick = () => addToCart(item.id);
  document.getElementById("detailWhatsappBtn").href = buildWhatsAppLink(item);

  renderDetailReviews(item);
  openModal("detailModal");
}

function renderDetailReviews(item) {
  const box = document.getElementById("detailReviewsList");
  if (!box) return;
  if (!item.reviews?.length) {
    box.innerHTML = `<p class="text-xs text-ivory/50">No reviews yet. Rating starts at 0.0 until reviews or admin updates are posted.</p>`;
    return;
  }
  box.innerHTML = item.reviews.map((rev) => `
    <div class="p-3 rounded-xl bg-obsidian border border-champagne/15 space-y-1">
      <div class="flex items-center justify-between text-xs">
        <span class="font-semibold text-ivory">${rev.author}</span>
        <span class="text-champagne">${Number(rev.rating).toFixed(1)} ★</span>
      </div>
      <p class="text-xs text-ivory/75">${rev.comment}</p>
    </div>
  `).join("");
}

async function submitCustomerReview(e) {
  e.preventDefault();
  const item = appState.listings.find((l) => l.id === appState.activeDetailId);
  if (!item) return;

  const author = document.getElementById("reviewerName").value.trim();
  const ratingVal = parseFloat(document.getElementById("reviewerRating").value || "5.0");
  const comment = document.getElementById("reviewerComment").value.trim();

  item.reviews = item.reviews || [];
  item.reviews.unshift({ id: `rev-${Date.now()}`, author, rating: ratingVal, comment });
  item.ratingCount = item.reviews.length;
  const total = item.reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0);
  item.rating = Number((total / item.reviews.length).toFixed(1));

  e.target.reset();
  renderDetailReviews(item);
  renderListings();
  document.getElementById("detailBadgeRow").innerHTML = `
    <span>${formatRating(item.rating, item.ratingCount)}</span>
    <span>•</span>
    <span>${item.verified ? "Verified Partner" : "Standard Listing"}</span>
  `;
  document.getElementById("reviewSmileyGreeting")?.classList.remove("hidden");

  if (hasLiveFirebase) {
    await updateDoc(doc(db, "listings", item.id), {
      reviews: item.reviews,
      rating: item.rating,
      ratingCount: item.ratingCount
    }).catch(() => {});
  }
}

function addToCart(id) {
  const item = appState.listings.find((l) => l.id === id);
  if (!item) return;
  const existing = appState.cart.find((c) => c.id === id);
  if (existing) existing.qty += 1;
  else appState.cart.push({ id: item.id, name: item.name, price: item.price || 0, qty: 1 });
  updateCartBadge();
  renderCartModal();
}

function updateCartBadge() {
  const totalQty = appState.cart.reduce((s, c) => s + c.qty, 0);
  const badge = document.getElementById("cartCountBadge");
  if (badge) badge.textContent = String(totalQty);
}

function renderCartModal() {
  const box = document.getElementById("cartItemsContainer");
  const totalEl = document.getElementById("cartTotalAmount");
  if (!box || !totalEl) return;

  if (!appState.cart.length) {
    box.innerHTML = `<p class="text-xs text-ivory/50">Your bag is empty.</p>`;
    totalEl.textContent = "₹0";
    return;
  }

  let total = 0;
  box.innerHTML = appState.cart.map((c) => {
    total += c.price * c.qty;
    return `
      <div class="flex items-center justify-between text-xs p-2.5 rounded-xl bg-obsidian border border-champagne/15">
        <span>${c.name} × ${c.qty}</span>
        <span class="text-champagne font-medium">₹${(c.price * c.qty).toLocaleString("en-IN")}</span>
      </div>
    `;
  }).join("");
  totalEl.textContent = `₹${total.toLocaleString("en-IN")}`;
}

function buildWhatsAppLink(singleItem = null) {
  const lines = ["Hello NEXORA, I would like to order:"];
  if (singleItem) {
    lines.push(`- ${singleItem.name} (₹${singleItem.price}) [${singleItem.area}, ${singleItem.district}]`);
  } else {
    appState.cart.forEach((c) => lines.push(`- ${c.name} x${c.qty} — ₹${c.price * c.qty}`));
  }
  return `https://wa.me/${appState.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function checkoutViaWhatsApp() {
  if (!appState.cart.length) {
    alert("Your bag is empty.");
    return;
  }
  window.open(buildWhatsAppLink(null), "_blank", "noopener,noreferrer");
}

async function publishBroadcast(e) {
  e.preventDefault();
  if (!isAdmin()) return;
  const text = document.getElementById("broadcastInput").value.trim();
  if (!text) return;
  const entry = { id: `bc-${Date.now()}`, text, time: "Just now" };
  appState.broadcasts.unshift(entry);
  document.getElementById("broadcastBannerText").textContent = text;
  e.target.reset();
  renderBroadcastHistory();
  if (hasLiveFirebase) {
    await setDoc(doc(db, "broadcasts", entry.id), entry).catch(() => {});
  }
}

function renderBroadcastHistory() {
  const box = document.getElementById("broadcastHistoryList");
  if (!box) return;
  box.innerHTML = appState.broadcasts.map((b) => `
    <div class="p-3 rounded-xl bg-obsidian border border-champagne/20 text-xs">
      <p class="text-ivory">${b.text}</p>
      <span class="text-[10px] text-champagne">${b.time}</span>
    </div>
  `).join("");
}

async function submitSuggestion(e) {
  e.preventDefault();
  const sug = {
    id: `sug-${Date.now()}`,
    role: document.getElementById("suggestionRole").value,
    author: document.getElementById("suggestionAuthor").value.trim(),
    text: document.getElementById("suggestionText").value.trim()
  };
  appState.suggestions.unshift(sug);
  e.target.reset();
  closeModal("suggestionModal");
  alert("Thank you! Your suggestion has been shared with Admin.");
  if (appState.activeView === "admin") renderAdminSuite();
  if (hasLiveFirebase) {
    await setDoc(doc(db, "suggestions", sug.id), sug).catch(() => {});
  }
}

function renderAdminSuite() {
  if (!isAdmin()) return;
  document.getElementById("toggleHotSale").checked = appState.promoSections.hotSale;
  document.getElementById("toggleGrabNow").checked = appState.promoSections.grabNow;
  document.getElementById("toggleLimitedStock").checked = appState.promoSections.limitedStock;

  const subCount = appState.categories.reduce((acc, c) => acc + c.subcategories.length, 0);
  document.getElementById("adminStatListings").textContent = String(appState.listings.length);
  document.getElementById("adminStatPending").textContent = String(appState.pendingRequests.length);
  document.getElementById("adminStatCategories").textContent = `${appState.categories.length} / ${subCount}`;
  document.getElementById("adminStatSuggestions").textContent = String(appState.suggestions.length);

  const reqBox = document.getElementById("adminPendingRequestsList");
  reqBox.innerHTML = appState.pendingRequests.length
    ? appState.pendingRequests.map((r) => `
      <div class="p-4 rounded-2xl bg-obsidian border border-champagne/20 flex flex-wrap items-center justify-between gap-3">
        <div class="space-y-0.5">
          <span class="text-[10px] uppercase tracking-wider text-champagne">${r.reqType}</span>
          <p class="text-sm font-semibold text-ivory">${r.name}</p>
          <p class="text-xs text-ivory/60">${r.owner || ""} ${r.district ? `• ${r.area}, ${r.district}, ${r.state}` : ""} ${r.wantVerified ? `• Verified Req (${r.paymentRef || "No Ref"})` : ""}</p>
        </div>
        <div class="flex gap-2">
          <button type="button" onclick="approvePendingRequest('${r.id}')" class="gold-btn px-4 py-1.5 rounded-full text-xs">Approve</button>
          <button type="button" onclick="rejectPendingRequest('${r.id}')" class="px-4 py-1.5 rounded-full border border-ivory/25 text-xs text-ivory/75">Reject</button>
        </div>
      </div>
    `).join("")
    : `<p class="text-xs text-ivory/50">No pending requests.</p>`;

  document.getElementById("adminCategoriesSummary").innerHTML = appState.categories.map((c) => `
    <span class="px-3 py-1 rounded-full bg-obsidian border border-champagne/25 text-xs text-ivory">${c.name} (${c.subcategories.length} subs)</span>
  `).join("");

  document.getElementById("adminListingsManager").innerHTML = appState.listings.map((item) => `
    <div class="p-4 rounded-2xl bg-obsidian border border-champagne/20 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p class="text-sm font-semibold text-ivory">${item.name} <span class="text-xs text-champagne">(${item.type})</span></p>
          <p class="text-[11px] text-ivory/60">Seller: ${item.owner} (${item.phone}) • ${item.area}, ${item.district}</p>
        </div>
        <label class="inline-flex items-center gap-2 text-xs text-champagne">
          <input type="checkbox" ${item.verified ? "checked" : ""} onchange="adminToggleVerified('${item.id}', this.checked)" class="accent-[#d4af6a]" />
          <span>Verified Badge</span>
        </label>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div>
          <label class="block text-[10px] text-ivory/60">Rating (0.0 - 5.0)</label>
          <input type="number" step="0.1" min="0" max="5" value="${item.rating}" onchange="adminUpdateRating('${item.id}', this.value, null)" class="w-full bg-charcoal border border-champagne/25 rounded-lg px-2.5 py-1.5 text-xs text-ivory" />
        </div>
        <div>
          <label class="block text-[10px] text-ivory/60">Review Count</label>
          <input type="number" min="0" value="${item.ratingCount}" onchange="adminUpdateRating('${item.id}', null, this.value)" class="w-full bg-charcoal border border-champagne/25 rounded-lg px-2.5 py-1.5 text-xs text-ivory" />
        </div>
        <div>
          <label class="block text-[10px] text-ivory/60">Price (₹)</label>
          <input type="number" min="0" value="${item.price}" onchange="adminUpdatePrice('${item.id}', this.value)" class="w-full bg-charcoal border border-champagne/25 rounded-lg px-2.5 py-1.5 text-xs text-ivory" />
        </div>
        <div class="flex items-end">
          <input id="adminReplaceInput-${item.id}" type="file" accept="image/*" class="hidden" onchange="handleFileForCrop(event, 'adminReplace', '${item.id}')" />
          <button type="button" onclick="document.getElementById('adminReplaceInput-${item.id}').click()" class="w-full py-1.5 px-3 rounded-lg border border-champagne/40 text-xs text-champagne hover:bg-champagne/10">Crop &amp; Replace Photo</button>
        </div>
      </div>
      ${(item.reviews?.length) ? `
        <div class="pt-2 border-t border-champagne/10 space-y-1.5">
          <p class="text-[11px] text-champagne">Reviews (${item.reviews.length}) — Admin Remove:</p>
          ${item.reviews.map((r, idx) => `
            <div class="flex items-center justify-between text-xs bg-charcoal px-3 py-1.5 rounded-lg">
              <span class="text-ivory/80">${r.author}: "${r.comment}" (${r.rating}★)</span>
              <button type="button" onclick="adminRemoveReview('${item.id}', ${idx})" class="text-red-300 hover:underline text-[11px]">Remove</button>
            </div>
          `).join("")}
        </div>
      ` : ""}
    </div>
  `).join("");

  document.getElementById("adminSuggestionsList").innerHTML = appState.suggestions.length
    ? appState.suggestions.map((s) => `
      <div class="p-3 rounded-xl bg-obsidian border border-champagne/15 text-xs space-y-1">
        <span class="text-champagne font-semibold">[${s.role}] ${s.author}</span>
        <p class="text-ivory/80">${s.text}</p>
      </div>
    `).join("")
    : `<p class="text-xs text-ivory/50">No suggestions submitted yet.</p>`;
}

async function approvePendingRequest(id) {
  if (!isAdmin()) return;
  const idx = appState.pendingRequests.findIndex((r) => r.id === id);
  if (idx === -1) return;
  const req = appState.pendingRequests[idx];

  if (req.reqType === "CategoryRequest") {
    const existing = appState.categories.find((c) => c.name.toLowerCase() === req.category.toLowerCase());
    if (existing) {
      if (!existing.subcategories.includes(req.subcategory)) existing.subcategories.push(req.subcategory);
    } else {
      appState.categories.push({ name: req.category, subcategories: [req.subcategory] });
    }
    syncCategoryDropdowns();
  } else if (req.reqType === "OfferBanner") {
    const banner = {
      id: `banner-${Date.now()}`,
      shopName: req.name,
      title: req.description || "Special Boutique Offer",
      state: req.state,
      district: req.district,
      area: req.area,
      image: req.photos[0],
      enabled: true
    };
    appState.shopOfferBanners.unshift(banner);
    if (hasLiveFirebase) await setDoc(doc(db, "shopOfferBanners", banner.id), banner).catch(() => {});
  } else {
    const created = {
      id: `lst-${Date.now()}`,
      type: req.reqType,
      name: req.name,
      owner: req.owner,
      phone: req.phone,
      price: req.price || 0,
      rating: 0.0,
      ratingCount: 0,
      verified: Boolean(req.wantVerified),
      promoTag: req.promoRequest && req.promoRequest !== "none" ? req.promoRequest : null,
      state: req.state,
      district: req.district,
      area: req.area,
      category: req.category,
      subcategory: req.subcategory,
      description: req.description,
      photos: req.photos,
      reviews: []
    };
    appState.listings.unshift(created);
    if (hasLiveFirebase) await setDoc(doc(db, "listings", created.id), created).catch(() => {});
  }

  appState.pendingRequests.splice(idx, 1);
  if (hasLiveFirebase) await deleteDoc(doc(db, "pendingRequests", id)).catch(() => {});
  renderListings();
  renderAdminSuite();
}

async function rejectPendingRequest(id) {
  if (!isAdmin()) return;
  appState.pendingRequests = appState.pendingRequests.filter((r) => r.id !== id);
  if (hasLiveFirebase) await deleteDoc(doc(db, "pendingRequests", id)).catch(() => {});
  renderAdminSuite();
}

async function adminAddCategoryOrSubcategory(e) {
  e.preventDefault();
  if (!isAdmin()) return;
  const catName = document.getElementById("adminNewCategoryName").value.trim();
  const subs = document.getElementById("adminNewSubcategoriesInput").value
    .split(",").map((s) => s.trim()).filter(Boolean);

  const existing = appState.categories.find((c) => c.name.toLowerCase() === catName.toLowerCase());
  if (existing) {
    subs.forEach((s) => {
      if (!existing.subcategories.includes(s)) existing.subcategories.push(s);
    });
  } else {
    appState.categories.push({ name: catName, subcategories: subs });
  }
  e.target.reset();
  syncCategoryDropdowns();
  renderAdminSuite();
  if (hasLiveFirebase) {
    await setDoc(doc(db, "settings", "categories"), { items: appState.categories }, { merge: true }).catch(() => {});
  }
}

async function adminToggleVerified(id, checked) {
  if (!isAdmin()) return;
  const item = appState.listings.find((l) => l.id === id);
  if (!item) return;
  item.verified = Boolean(checked);
  renderListings();
  if (hasLiveFirebase) await updateDoc(doc(db, "listings", id), { verified: item.verified }).catch(() => {});
}

async function adminUpdateRating(id, newRating, newCount) {
  if (!isAdmin()) return;
  const item = appState.listings.find((l) => l.id === id);
  if (!item) return;
  if (newRating !== null) item.rating = Math.max(0, Math.min(5, parseFloat(newRating) || 0));
  if (newCount !== null) item.ratingCount = Math.max(0, parseInt(newCount, 10) || 0);
  renderListings();
  if (hasLiveFirebase) {
    await updateDoc(doc(db, "listings", id), { rating: item.rating, ratingCount: item.ratingCount }).catch(() => {});
  }
}

async function adminUpdatePrice(id, newPrice) {
  if (!isAdmin()) return;
  const item = appState.listings.find((l) => l.id === id);
  if (!item) return;
  item.price = Math.max(0, parseFloat(newPrice) || 0);
  renderListings();
  if (hasLiveFirebase) await updateDoc(doc(db, "listings", id), { price: item.price }).catch(() => {});
}

async function adminRemoveReview(listingId, reviewIdx) {
  if (!isAdmin()) return;
  const item = appState.listings.find((l) => l.id === listingId);
  if (!item?.reviews) return;
  item.reviews.splice(reviewIdx, 1);
  item.ratingCount = item.reviews.length;
  item.rating = item.reviews.length
    ? Number((item.reviews.reduce((a, b) => a + Number(b.rating || 0), 0) / item.reviews.length).toFixed(1))
    : 0.0;
  renderListings();
  renderAdminSuite();
  if (hasLiveFirebase) {
    await updateDoc(doc(db, "listings", listingId), {
      reviews: item.reviews,
      rating: item.rating,
      ratingCount: item.ratingCount
    }).catch(() => {});
  }
}

async function handleDemoAuth(e) {
  e.preventDefault();
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;

  if (hasLiveFirebase) {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      await createUserWithEmailAndPassword(auth, email, password);
    }
    closeModal("authModal");
    return;
  }

  const btn = document.getElementById("authActionBtn");
  if (btn) btn.textContent = email.split("@")[0] || "Account";
  closeModal("authModal");
}

async function hydrateFromFirestore() {
  if (!hasLiveFirebase) return;
  const snap = await getDocs(collection(db, "listings")).catch(() => null);
  if (snap && !snap.empty) {
    appState.listings = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderListings();
  }
}

function bindFirebaseAuth() {
  if (!hasLiveFirebase) return;
  onAuthStateChanged(auth, async (user) => {
    appState.user = user || null;
    const btn = document.getElementById("authActionBtn");
    if (!user) {
      appState.role = "guest";
      if (btn) {
        btn.textContent = "Sign In";
        btn.onclick = () => openModal("authModal");
      }
      return;
    }

    const userDoc = await getDoc(doc(db, "users", user.uid)).catch(() => null);
    appState.role = userDoc?.exists() ? (userDoc.data().role || "user") : "user";
    if (btn) {
      btn.textContent = appState.role === "admin" ? "Admin Signed In" : (user.email?.split("@")[0] || "Account");
      btn.onclick = () => signOut(auth);
    }
    if (appState.activeView === "admin" && !isAdmin()) {
      switchView("home");
    }
  });
}

// Expose inline HTML handlers to window for module scope compatibility
Object.assign(window, {
  onFilterStateChange,
  onFilterDistrictChange,
  syncSellerDistricts,
  syncSellerAreas,
  resetLocationFilters,
  syncSellerSubcategories,
  switchView,
  openModal,
  closeModal,
  togglePromoSection,
  selectAlphabet,
  selectCategory,
  selectSubcategory,
  setPromoTab,
  handleFileForCrop,
  drawCropCanvas,
  applyCroppedPhoto,
  removeSellerDraftPhoto,
  submitSellerRequest,
  submitCategoryRequest,
  openListingDetail,
  submitCustomerReview,
  addToCart,
  checkoutViaWhatsApp,
  publishBroadcast,
  submitSuggestion,
  approvePendingRequest,
  rejectPendingRequest,
  adminAddCategoryOrSubcategory,
  adminToggleVerified,
  adminUpdateRating,
  adminUpdatePrice,
  adminRemoveReview,
  handleDemoAuth
});

// Boot
initLocationDropdowns();
syncCategoryDropdowns();
renderListings();
bindFirebaseAuth();
hydrateFromFirestore();
