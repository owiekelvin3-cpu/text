/**
 * PEE COLLECTIONS — Shared Data Store
 * Acts as the local database using localStorage.
 * Both index.html and admin.html use this file.
 * Changes made in admin instantly sync to the public site.
 */

const DB = {
  KEYS: {
    PRODUCTS: 'pc_products',
    SETTINGS: 'pc_settings',
    CART:     'pc_cart',
  },

  /* ── DEFAULT PRODUCTS (loaded once on first visit) ── */
  DEFAULT_PRODUCTS: [
    {id:1,  name:"Nigerian Rice (Ofada / Local)",    category:"grains",   label:"Grains",          badge:"hot",  badgeText:"🔥 Best Seller", price:3500, unit:"5kg bag",      desc:"Locally cultivated Ofada rice. Clean, no stones. Available per bag or smaller measure.", emoji:"🍚", bg:"linear-gradient(135deg,#f5e6c8,#e8d5a0)", image:"", inStock:true},
    {id:2,  name:"Oloyin / Black-Eyed Beans",        category:"grains",   label:"Legumes",          badge:"",     badgeText:"",              price:2800, unit:"3kg",           desc:"Sweet honey beans (Oloyin). Perfect for moin moin, ewa agoyin & akara. Freshly sourced.", emoji:"🫘", bg:"linear-gradient(135deg,#e8d5c0,#d4b896)", image:"", inStock:true},
    {id:3,  name:"Ijebu Garri (Fine & Crispy)",      category:"grains",   label:"Grains",          badge:"pop",  badgeText:"🔥 Popular",    price:1800, unit:"4kg",           desc:"Premium Ijebu garri — dry, crunchy, perfectly sour. Great for eba or soaked with milk.", emoji:"🌾", bg:"linear-gradient(135deg,#fef3cd,#fde68a)", image:"", inStock:true},
    {id:4,  name:"Elubo (Yam Flour / Amala)",        category:"grains",   label:"Flour",           badge:"new",  badgeText:"✨ Fresh Stock", price:2200, unit:"2kg",           desc:"Finely ground yam flour for smooth stretchy amala. Sourced from premium dried yam slices.", emoji:"🍠", bg:"linear-gradient(135deg,#e8d4b8,#c4956a)", image:"", inStock:true},
    {id:5,  name:"Semovita / Semolina",              category:"grains",   label:"Semolina",        badge:"",     badgeText:"",              price:1500, unit:"1kg",           desc:"Smooth stretchy semovita — perfect swallow for egusi, okra, and banga soup.", emoji:"🥣", bg:"linear-gradient(135deg,#fdf0e0,#f5d9b0)", image:"", inStock:true},
    {id:6,  name:"Wheat Flour (Golden Penny)",       category:"grains",   label:"Flour",           badge:"new",  badgeText:"✨ New Stock",   price:1200, unit:"2kg",           desc:"Fine wheat flour for making swallow and baking. Quick-cooking and smooth result.", emoji:"🌾", bg:"linear-gradient(135deg,#fef9e7,#fcefb0)", image:"", inStock:true},
    {id:7,  name:"Red Palm Oil (Edo State)",         category:"oils",     label:"Oil",             badge:"hot",  badgeText:"🔥 Top Pick",   price:3000, unit:"4 litres",      desc:"Unrefined, deep-red fresh palm oil from Edo State farms. 100% natural.", emoji:"🟠", bg:"linear-gradient(135deg,#fde8cc,#f4a030)", image:"", inStock:true},
    {id:8,  name:"Dry Crayfish (Ede Nsi)",           category:"oils",     label:"Seafood Spice",   badge:"",     badgeText:"",              price:2500, unit:"200g",          desc:"Ground and whole dry crayfish for that rich umami flavour in all Nigerian soups.", emoji:"🦐", bg:"linear-gradient(135deg,#ffe8d6,#ffb347)", image:"", inStock:true},
    {id:9,  name:"Egusi Seeds (Melon Seed)",         category:"oils",     label:"Soup Ingredient", badge:"new",  badgeText:"✨ In Stock",    price:3200, unit:"500g",          desc:"Freshly processed whole and blended egusi seeds — for egusi soup and ofe onugbu.", emoji:"🌿", bg:"linear-gradient(135deg,#d4edda,#90c47a)", image:"", inStock:true},
    {id:10, name:"Cameroun Pepper Blend",            category:"oils",     label:"Spices",          badge:"",     badgeText:"",              price:800,  unit:"per pack",      desc:"Whole dried Cameroun pepper blend — for soups, stews & grilled meats.", emoji:"🌶️",bg:"linear-gradient(135deg,#fde8e8,#e74c3c)", image:"", inStock:true},
    {id:11, name:"Dawadawa (Locust Beans)",           category:"oils",     label:"Spice",           badge:"",     badgeText:"",              price:600,  unit:"per wrap",      desc:"Fermented locust beans (Iru/Dawadawa) — gives Nigerian soups that special deep flavour.", emoji:"🌰", bg:"linear-gradient(135deg,#e8d5b0,#b8860b)", image:"", inStock:true},
    {id:12, name:"Pure Groundnut Oil",               category:"oils",     label:"Oil",             badge:"",     badgeText:"",              price:3500, unit:"4 litres",      desc:"Pure unblended groundnut oil for frying and cooking. Light colour with a mild nutty aroma.", emoji:"🛢️",bg:"linear-gradient(135deg,#fef9cc,#f0d060)", image:"", inStock:true},
    {id:13, name:"Indomie Instant Noodles",          category:"provisions",label:"Noodles",         badge:"hot",  badgeText:"🔥 Fast Mover", price:200,  unit:"per pack",      desc:"Chicken, onion chicken, and classic Indomie flavours. Singles or carton.", emoji:"🍜", bg:"linear-gradient(135deg,#fff3cd,#ffc107)", image:"", inStock:true},
    {id:14, name:"Tomato Paste & Tin Tomatoes",      category:"provisions",label:"Condiment",       badge:"new",  badgeText:"✨ Fresh",       price:450,  unit:"per tin",       desc:"Devon King's, Gino, and local tomato paste — for stews, soups, and jollof rice.", emoji:"🍅", bg:"linear-gradient(135deg,#fde8e8,#c0392b)", image:"", inStock:true},
    {id:15, name:"Stockfish (Panla / Okporoko)",     category:"provisions",label:"Dried Fish",      badge:"",     badgeText:"",              price:4500, unit:"medium pack",   desc:"Premium Norwegian stockfish — the quintessential Nigerian soup fish. Firm and meaty.", emoji:"🐟", bg:"linear-gradient(135deg,#d6eaf8,#5dade2)", image:"", inStock:true},
    {id:16, name:"Maggi & Knorr Cubes",             category:"provisions",label:"Seasoning",       badge:"pop",  badgeText:"🔥 Popular",    price:500,  unit:"per pack",      desc:"Maggi Crayfish, Maggi Star, and Knorr cubes. Per pack or carton for bulk buyers.", emoji:"🧂", bg:"linear-gradient(135deg,#fdebd0,#e59866)", image:"", inStock:true},
    {id:17, name:"Beverages & Biscuits",             category:"provisions",label:"Provisions",      badge:"",     badgeText:"",              price:500,  unit:"from ₦500",    desc:"Milo, Bournvita, Golden Morn, cabin biscuits, digestive biscuits and more.", emoji:"☕", bg:"linear-gradient(135deg,#d5dbdb,#a9cce3)", image:"", inStock:true},
    {id:18, name:"Banga Soup Spice Pack",            category:"provisions",label:"Spice Pack",      badge:"new",  badgeText:"✨ New",         price:700,  unit:"per pack",      desc:"Complete Banga soup spice mix — ataiko, oburunbebe stick and fresh forest spices.", emoji:"🫙", bg:"linear-gradient(135deg,#f9ebea,#c0392b)", image:"", inStock:true},
  ],

  DEFAULT_SETTINGS: {
    storeName:   "Pee Collections",
    tagline:     "Your Favourite Provision Store",
    phone:       "08064603756",
    location:    "Evbuomoma Market, Benin City, Edo State",
    whatsappMsg: "Hello, I'm interested in buying food items from Pee Collections.",
    hoursWeekday:"8:00am – 7:00pm",
    hoursSat:    "8:00am – 6:00pm",
    hoursSun:    "10:00am – 4:00pm",
    adminPassword:"pee2024",
  },

  /* ── PRODUCTS CRUD ── */
  getProducts(){
    try {
      const raw = localStorage.getItem(this.KEYS.PRODUCTS);
      if(raw) return JSON.parse(raw);
    } catch(e){}
    // First visit — seed defaults
    this.setProducts(this.DEFAULT_PRODUCTS);
    return this.DEFAULT_PRODUCTS;
  },

  setProducts(products){
    try { localStorage.setItem(this.KEYS.PRODUCTS, JSON.stringify(products)); } catch(e){}
  },

  saveProduct(product){
    const products = this.getProducts();
    const idx = products.findIndex(p => p.id === product.id);
    if(idx >= 0) products[idx] = product;
    else products.push(product);
    this.setProducts(products);
  },

  deleteProduct(id){
    const products = this.getProducts().filter(p => p.id !== id);
    this.setProducts(products);
  },

  nextId(){
    const products = this.getProducts();
    return products.length ? Math.max(...products.map(p=>p.id)) + 1 : 1;
  },

  /* ── SETTINGS ── */
  getSettings(){
    try {
      const raw = localStorage.getItem(this.KEYS.SETTINGS);
      if(raw) return { ...this.DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch(e){}
    return { ...this.DEFAULT_SETTINGS };
  },

  saveSettings(settings){
    try { localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings)); } catch(e){}
  },

  /* ── CART ── */
  getCart(){
    try { return JSON.parse(localStorage.getItem(this.KEYS.CART)||'[]'); } catch(e){ return []; }
  },
  setCart(cart){
    try { localStorage.setItem(this.KEYS.CART, JSON.stringify(cart)); } catch(e){}
  },

  /* ── UTILS ── */
  fmt(n){ return '₦' + Number(n).toLocaleString('en-NG'); },
};
