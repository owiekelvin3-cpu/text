═══════════════════════════════════════════════════════
  PEE COLLECTIONS — WEBSITE PROJECT
  Provision Store · Evbuomoma Market · Benin City
═══════════════════════════════════════════════════════

HOW TO OPEN THE WEBSITE
───────────────────────
1. Extract this ZIP to a folder on your computer
2. Double-click  index.html  to open the PUBLIC website
3. Open  admin/index.html  to access the ADMIN DASHBOARD

No internet server needed — everything runs directly in your browser!

═══════════════════════════════════════════════════════
  PROJECT STRUCTURE
═══════════════════════════════════════════════════════

pee-collections/
│
├── index.html              ← PUBLIC WEBSITE (for customers)
│
├── admin/
│   └── index.html          ← ADMIN DASHBOARD (owner only)
│
└── assets/
    ├── css/
    │   ├── main.css        ← Public website styles
    │   └── admin.css       ← Admin dashboard styles
    └── js/
        ├── store.js        ← SHARED DATABASE (localStorage)
        ├── main.js         ← Public website logic
        └── admin.js        ← Admin dashboard logic

═══════════════════════════════════════════════════════
  ADMIN DASHBOARD
═══════════════════════════════════════════════════════

URL:      admin/index.html
Password: pee2024  (you can change this in Settings)

FEATURES:
  ✅ Add new products
  ✅ Edit existing products (name, price, unit, description)
  ✅ Upload real product photos
  ✅ Toggle products In Stock / Out of Stock
  ✅ Delete products
  ✅ Edit store settings (name, phone, hours)
  ✅ Change admin password
  ✅ View dashboard stats

All changes instantly appear on the public website.

SECURITY:
  - Password lock screen before any admin access
  - Locked for 10 minutes after 5 wrong password attempts
  - Session expires when browser tab is closed
  - Admin page returns noindex to prevent search engines
  - The admin button / gear icon is NOT visible on the public site

═══════════════════════════════════════════════════════
  HOW PRODUCTS SYNC
═══════════════════════════════════════════════════════

Products are stored in your browser's localStorage (a built-in
browser database). This means:

  ✅ Products survive page refresh
  ✅ Uploaded photos are saved permanently (in the same browser)
  ✅ Changes in admin instantly show on the public site
  ✅ Works completely offline — no internet needed

NOTE: If you switch to a different browser (e.g. from Chrome to 
Firefox), you'll start with the default products. To share across 
devices, host the site on a web server (like Netlify — free).

═══════════════════════════════════════════════════════
  CHANGING THE ADMIN PASSWORD
═══════════════════════════════════════════════════════

Option 1 (Easiest): Login to admin → click Settings → 
  scroll to "Change Admin Password" → enter new password → Save.

Option 2 (Manual): Open  assets/js/store.js  in Notepad.
  Find this line:   adminPassword: "pee2024",
  Change "pee2024" to your new password. Save the file.
  NOTE: This only affects the very first time (if no settings 
  are saved yet). Use Option 1 after that.

═══════════════════════════════════════════════════════
  UPLOADING PRODUCT PHOTOS
═══════════════════════════════════════════════════════

1. Go to  admin/index.html
2. Login with your password
3. Click "All Products" in the sidebar
4. Click the ✏️ Edit button on any product
5. On the edit form, click the photo upload area
6. Select a photo from your phone or computer
7. Click "✅ Update Product"
8. The photo now appears on the public website!

═══════════════════════════════════════════════════════
  HOSTING ONLINE (optional)
═══════════════════════════════════════════════════════

To make the website live on the internet for FREE:

1. Go to https://www.netlify.com and create a free account
2. Drag and drop this entire project folder onto the Netlify dashboard
3. Netlify gives you a free link like: https://pee-collections.netlify.app
4. Share that link with customers!

WhatsApp number: 08064603756

═══════════════════════════════════════════════════════
