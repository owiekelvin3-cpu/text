/* ═══════════════════════════════════════════════
   PEE COLLECTIONS — PUBLIC SITE JS
   Font Awesome icons + Web Share API order image
═══════════════════════════════════════════════ */

let S        = DB.getSettings();
let PRODUCTS = DB.getProducts();
let cart     = DB.getCart();
let currentFilter = 'all';

/* ── APPLY SETTINGS ── */
function applySettings(){
  S = DB.getSettings();
  document.querySelectorAll('[data-store-name]').forEach(el => el.textContent = S.storeName);
  document.querySelectorAll('[data-store-tagline]').forEach(el => el.textContent = S.tagline);
  document.querySelectorAll('[data-store-phone]').forEach(el => el.textContent = S.phone);
  document.querySelectorAll('[data-store-location]').forEach(el => el.textContent = S.location);
  const waNum = '234' + S.phone.replace(/^0/,'');
  const waMsg = encodeURIComponent(S.whatsappMsg);
  document.querySelectorAll('[data-wa-link]').forEach(el => {
    el.href = `https://wa.me/${waNum}?text=${waMsg}`;
  });
}

/* ── PRODUCT VISUAL (image or emoji) ── */
function cardVisual(pr){
  if(pr.image && pr.image.trim()){
    return `<div class="cvis" style="background:${pr.bg}">
      <img src="${pr.image}" alt="${pr.name}" loading="lazy"
        onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"/>
      <div class="efb" style="display:none">
        <span class="em">${pr.emoji}</span><span class="el">${pr.label}</span>
      </div>
    </div>`;
  }
  return `<div class="cvis" style="background:${pr.bg}">
    <div class="efb"><span class="em">${pr.emoji}</span><span class="el">${pr.label}</span></div>
  </div>`;
}

/* ── RENDER PRODUCTS ── */
function renderProducts(list){
  const grid = document.getElementById('pgrid');
  const num  = document.getElementById('pnum');
  if(num) num.textContent = list.length;
  if(!list.length){
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:48px 20px;color:var(--muted)">
      <i class="fa-solid fa-magnifying-glass" style="font-size:2.5rem;opacity:.2;display:block;margin-bottom:12px"></i>
      <p style="font-weight:700;font-size:1rem">No products found.</p>
    </div>`;
    return;
  }
  grid.innerHTML = list.map((pr,i) => `
    <div class="card${pr.inStock?'':' oos'}" data-cat="${pr.category}" style="transition-delay:${(i%4)*60}ms">
      <div class="cimg">
        ${cardVisual(pr)}
        ${pr.badge ? `<span class="cbadge b-${pr.badge}"><i class="fa-solid ${pr.badge==='hot'?'fa-fire':pr.badge==='new'?'fa-star':'fa-fire-flame-curved'}"></i>${pr.badgeText}</span>` : ''}
        ${!pr.inStock ? `<span class="b-oos"><i class="fa-solid fa-xmark"></i> Out of Stock</span>` : ''}
        <button class="qvb" onclick="openModal(${pr.id})"><i class="fa-solid fa-eye"></i> Quick View</button>
      </div>
      <div class="cbody">
        <div class="ccat">${pr.label}</div>
        <div class="cname">${pr.name}</div>
        <div class="cdesc">${pr.desc}</div>
        <div class="cfoot">
          <div class="cprice">${DB.fmt(pr.price)}<small>/ ${pr.unit}</small></div>
          ${pr.inStock
            ? `<button class="addbtn" onclick="addToCart(${pr.id})"><i class="fa-solid fa-cart-plus"></i> Add</button>`
            : `<button class="oosbtn" disabled><i class="fa-solid fa-ban"></i> Out of Stock</button>`}
        </div>
      </div>
    </div>`).join('');
  doReveal();
}

function filterProducts(f){
  currentFilter = f;
  document.querySelectorAll('.fb').forEach(b => b.classList.toggle('active', b.dataset.f === f));
  let list = f==='all' ? PRODUCTS : f==='instock' ? PRODUCTS.filter(p=>p.inStock) : PRODUCTS.filter(p=>p.category===f);
  renderProducts(list);
}

/* ── CART ── */
function totItems(){ return cart.reduce((s,i)=>s+i.qty, 0); }
function totPrice(){
  return cart.reduce((s,i)=>{
    const p = PRODUCTS.find(x=>x.id===i.id);
    return s + (p ? p.price*i.qty : 0);
  }, 0);
}

function addToCart(id){
  const pr = PRODUCTS.find(x=>x.id===id);
  if(!pr || !pr.inStock) return;
  const ex = cart.find(x=>x.id===id);
  if(ex){ ex.qty++; toast(`Updated: ${pr.name} ×${ex.qty}`, 's'); }
  else { cart.push({id, qty:1}); toast(`Added: ${pr.name}`, 's'); }
  DB.setCart(cart);
  updateCartUI();
}
function removeFromCart(id){
  const pr = PRODUCTS.find(x=>x.id===id);
  cart = cart.filter(x=>x.id!==id);
  DB.setCart(cart);
  updateCartUI();
  if(pr) toast(`Removed: ${pr.name}`, 'e');
}
function changeQty(id, d){
  const it = cart.find(x=>x.id===id);
  if(!it) return;
  it.qty = Math.max(1, it.qty+d);
  DB.setCart(cart);
  updateCartUI();
}
function clearCart(){
  if(!confirm('Clear all items from cart?')) return;
  cart = []; DB.setCart(cart); updateCartUI();
  toast('Cart cleared', 'e');
}

function updateCartUI(){
  const cnt = totItems(), tot = totPrice();
  const dot = document.getElementById('cdot');
  if(dot){ dot.textContent = cnt; dot.classList.toggle('on', cnt>0); }
  const cb = document.getElementById('chbadge');
  if(cb) cb.textContent = cnt + (cnt===1?' item':' items');
  ['csub','ctot'].forEach(id=>{ const el=document.getElementById(id); if(el) el.textContent=DB.fmt(tot); });
  const mt = document.getElementById('mctot'); if(mt) mt.textContent = DB.fmt(tot);
  const bar = document.getElementById('mcbar');
  if(bar) bar.classList.toggle('on', cnt>0 && window.innerWidth<=768);
  renderCartBody();
}

function renderCartBody(){
  const body = document.getElementById('cbody');
  const foot = document.getElementById('cfoot');
  if(!body) return;
  if(!totItems()){
    body.innerHTML = `<div class="cempty">
      <div class="cempty-ico"><i class="fa-solid fa-cart-shopping"></i></div>
      <p>Your cart is empty. Start adding items!</p>
      <a href="#products" class="cempty-btn" onclick="closeCart()">Browse Products</a>
    </div>`;
    if(foot) foot.style.display='none'; return;
  }
  let h = '';
  cart.forEach(it=>{
    const pr = PRODUCTS.find(x=>x.id===it.id); if(!pr) return;
    const thumb = pr.image && pr.image.trim()
      ? `<img src="${pr.image}" alt="${pr.name}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"/>`
      : `<span style="font-size:1.8rem;position:relative;z-index:1">${pr.emoji}</span>`;
    h += `<div class="citem">
      <div class="cthumb" style="background:${pr.bg};display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative">${thumb}</div>
      <div class="cinfo">
        <div class="ciname">${pr.name}</div>
        <div class="ciunit">${pr.unit}</div>
        <div class="cirow">
          <div class="qty">
            <button class="qb" onclick="changeQty(${it.id},-1)"><i class="fa-solid fa-minus"></i></button>
            <span class="qn">${it.qty}</span>
            <button class="qb" onclick="changeQty(${it.id},1)"><i class="fa-solid fa-plus"></i></button>
          </div>
          <span class="cliprice">${DB.fmt(pr.price*it.qty)}</span>
        </div>
        <button class="rmbtn" onclick="removeFromCart(${it.id})"><i class="fa-solid fa-trash-can"></i> Remove</button>
      </div>
    </div>`;
  });
  body.innerHTML = h;
  if(foot) foot.style.display='block';
}

/* ══════════════════════════════════════════════════
   ORDER RECEIPT — Canvas image → Share to WhatsApp
   Uses Web Share API on mobile (native share sheet)
   Falls back to auto-download on desktop
══════════════════════════════════════════════════ */
function checkoutWA(){
  if(!cart.length){ toast('Your cart is empty!', 'e'); return; }
  closeCart();
  toast('Generating your order receipt…', '');
  // Small delay so cart closes smoothly before modal opens
  setTimeout(generateAndShareOrder, 350);
}

function generateAndShareOrder(){
  const items   = cart.map(it => ({ ...it, product: PRODUCTS.find(p=>p.id===it.id) })).filter(it=>it.product);
  const total   = totPrice();
  const now     = new Date();
  const dateStr = now.toLocaleDateString('en-NG',{weekday:'short',year:'numeric',month:'short',day:'numeric'});
  const timeStr = now.toLocaleTimeString('en-NG',{hour:'2-digit',minute:'2-digit'});
  const orderNo = 'PC-' + Date.now().toString().slice(-6);

  /* ── Canvas setup ── */
  const W      = 640;
  const rowH   = 58;
  const headH  = 210;
  const footH  = 170;
  const H      = headH + items.length * rowH + footH + 20;

  const canvas = document.createElement('canvas');
  canvas.width  = W * 2;
  canvas.height = H * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);

  /* ── Background ── */
  ctx.fillStyle = '#FDF6EF';
  ctx.fillRect(0, 0, W, H);

  /* ── Red header ── */
  const hg = ctx.createLinearGradient(0,0,W,0);
  hg.addColorStop(0,'#8B0A1E'); hg.addColorStop(1,'#C8102E');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, W, headH);

  /* ── Decorative circles ── */
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath(); ctx.arc(W-60, -30, 100, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(-30, headH-20, 80, 0, Math.PI*2); ctx.fill();

  /* ── Store name ── */
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(S.storeName, W/2, 46);

  ctx.font = '13px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillText(S.location, W/2, 66);
  ctx.fillText('Phone: ' + S.phone, W/2, 84);

  /* ── ORDER badge ── */
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  rRect(ctx, W/2-120, 96, 240, 40, 20); ctx.fill();
  ctx.fillStyle = '#F5C842';
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText('ORDER RECEIPT  ·  ' + orderNo, W/2, 122);

  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '11px Arial, sans-serif';
  ctx.fillText(dateStr + '   |   ' + timeStr, W/2, 148);

  /* ── Column headers ── */
  const tY = headH + 18;
  ctx.fillStyle = '#8B0A1E';
  ctx.font = 'bold 9px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ITEM', 24, tY);
  ctx.textAlign = 'center';
  ctx.fillText('QTY', W-170, tY);
  ctx.fillText('UNIT PRICE', W-100, tY);
  ctx.textAlign = 'right';
  ctx.fillText('SUBTOTAL', W-18, tY);

  /* ── Header line ── */
  ctx.strokeStyle = 'rgba(200,16,46,0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(18, tY+8); ctx.lineTo(W-18, tY+8); ctx.stroke();

  /* ── Items ── */
  items.forEach((it, i) => {
    const y  = tY + 22 + i * rowH;
    const pr = it.product;
    const sub = pr.price * it.qty;

    // Alternating row bg
    if(i % 2 === 0){
      ctx.fillStyle = 'rgba(200,16,46,0.04)';
      ctx.fillRect(18, y-18, W-36, rowH-2);
    }

    // Emoji circle
    ctx.fillStyle = 'rgba(200,16,46,0.12)';
    ctx.beginPath(); ctx.arc(42, y+4, 20, 0, Math.PI*2); ctx.fill();
    ctx.font = '20px serif';
    ctx.textAlign = 'center';
    ctx.fillText(pr.emoji, 42, y+11);

    // Name + unit
    ctx.fillStyle = '#130608';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.textAlign = 'left';
    const nm = pr.name.length > 30 ? pr.name.slice(0,28)+'…' : pr.name;
    ctx.fillText(nm, 72, y+2);
    ctx.fillStyle = '#9A6070';
    ctx.font = '10px Arial, sans-serif';
    ctx.fillText(pr.unit, 72, y+16);

    // Qty
    ctx.fillStyle = '#C8102E';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('×' + it.qty, W-170, y+6);

    // Unit price
    ctx.fillStyle = '#5A3038';
    ctx.font = '11px Arial, sans-serif';
    ctx.fillText(DB.fmt(pr.price), W-100, y+6);

    // Subtotal
    ctx.fillStyle = '#8B0A1E';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(DB.fmt(sub), W-18, y+6);

    // Row divider
    ctx.strokeStyle = 'rgba(200,16,46,0.08)';
    ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(18, y+rowH-14); ctx.lineTo(W-18, y+rowH-14); ctx.stroke();
  });

  /* ── Total box ── */
  const totY = tY + 22 + items.length * rowH + 14;
  const tg = ctx.createLinearGradient(0,totY,W,totY+50);
  tg.addColorStop(0,'#8B0A1E'); tg.addColorStop(1,'#C8102E');
  ctx.fillStyle = tg;
  rRect(ctx, 18, totY, W-36, 50, 14); ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '10px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TOTAL AMOUNT', 32, totY+18);

  const iCount = items.length;
  const uCount = cart.reduce((s,i)=>s+i.qty, 0);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '9px Arial, sans-serif';
  ctx.fillText(`${iCount} item${iCount!==1?'s':''} · ${uCount} unit${uCount!==1?'s':''}`, 32, totY+34);

  ctx.fillStyle = '#F5C842';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(DB.fmt(total), W-24, totY+38);

  /* ── Footer ── */
  const fY = totY + 68;
  ctx.fillStyle = '#C8102E';
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Thank you for shopping with us!', W/2, fY+10);

  ctx.fillStyle = '#9A6070';
  ctx.font = '10px Arial, sans-serif';
  ctx.fillText('Reply to confirm your order and arrange payment/delivery.', W/2, fY+26);

  /* ── WhatsApp strip ── */
  ctx.fillStyle = '#25D366';
  rRect(ctx, 18, fY+38, W-36, 36, 18); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WhatsApp: ' + S.phone + '  ·  ' + S.storeName, W/2, fY+60);

  /* ── Bottom powered line ── */
  ctx.fillStyle = 'rgba(200,16,46,0.25)';
  ctx.font = '9px Arial, sans-serif';
  ctx.fillText('Powered by Pee Collections Digital Store', W/2, fY + 108);

  /* ── Share the image ── */
  canvas.toBlob(blob => {
    const file = new File([blob], `pee-collections-order-${orderNo}.png`, { type:'image/png' });

    // ── Try native Web Share API (works on Android Chrome → opens WhatsApp directly) ──
    if(navigator.share && navigator.canShare && navigator.canShare({ files: [file] })){
      navigator.share({
        files: [file],
        title:  `Order from ${S.storeName}`,
        text:   `My order from ${S.storeName} - ${orderNo}`,
      })
      .then(()=>{
        toast('Order shared! ✅', 's');
        // Clear cart after successful share
        cart = []; DB.setCart(cart); updateCartUI();
      })
      .catch(err => {
        // User cancelled share — don't clear cart
        if(err.name !== 'AbortError') autoDownload(blob, orderNo);
      });
    } else {
      // ── Fallback: auto-download image ──
      autoDownload(blob, orderNo);
    }
  }, 'image/png', 1.0);
}

function autoDownload(blob, orderNo){
  const url = URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href     = url;
  a.download = `pee-collections-order-${orderNo}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(()=> URL.revokeObjectURL(url), 1000);

  toast('Order image downloaded! Send it on WhatsApp.', 's');

  // After download open WA (desktop fallback)
  setTimeout(()=>{
    const waNum = '234' + S.phone.replace(/^0/,'');
    window.open(`https://wa.me/${waNum}`, '_blank', 'noopener');
    cart = []; DB.setCart(cart); updateCartUI();
  }, 800);
}

/* ── Rounded rectangle helper ── */
function rRect(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.lineTo(x+w-r, y);
  ctx.quadraticCurveTo(x+w, y, x+w, y+r);
  ctx.lineTo(x+w, y+h-r);
  ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
  ctx.lineTo(x+r, y+h);
  ctx.quadraticCurveTo(x, y+h, x, y+h-r);
  ctx.lineTo(x, y+r);
  ctx.quadraticCurveTo(x, y, x+r, y);
  ctx.closePath();
}

/* ── CART OPEN/CLOSE ── */
function openCart(){
  document.getElementById('cmask').classList.add('on');
  document.getElementById('cdrawer').classList.add('on');
  document.body.style.overflow = 'hidden';
  renderCartBody();
}
function closeCart(){
  document.getElementById('cmask').classList.remove('on');
  document.getElementById('cdrawer').classList.remove('on');
  document.body.style.overflow = '';
}

/* ── QUICK VIEW MODAL ── */
function openModal(id){
  const pr = PRODUCTS.find(x=>x.id===id); if(!pr) return;
  const mImgEl = document.getElementById('mimg');
  if(pr.image && pr.image.trim()){
    mImgEl.innerHTML = `<img src="${pr.image}" alt="${pr.name}" style="width:100%;height:100%;object-fit:cover"
      onerror="this.parentElement.innerHTML='<div style=\\'height:100%;background:${pr.bg};display:flex;align-items:center;justify-content:center;font-size:5rem\\'>${pr.emoji}</div>'"/>`;
  } else {
    mImgEl.innerHTML = `<div style="height:100%;background:${pr.bg};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">
      <span style="font-size:5rem;filter:drop-shadow(0 6px 14px rgba(0,0,0,.18))">${pr.emoji}</span>
      <span style="font-size:.72rem;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:rgba(0,0,0,.35)">${pr.label}</span>
    </div>`;
  }
  document.getElementById('mcnt').innerHTML = `
    <div class="meye">${pr.label}</div>
    <div class="mname">${pr.name}</div>
    <p class="mdesc">${pr.desc}</p>
    <div class="mrow">
      <div class="mprice">${DB.fmt(pr.price)}<small>per ${pr.unit}</small></div>
      ${pr.inStock
        ? `<button class="madd" onclick="addToCart(${pr.id});closeModal()"><i class="fa-solid fa-cart-plus"></i> Add to Cart</button>`
        : `<span class="moos"><i class="fa-solid fa-ban"></i> Out of Stock</span>`}
    </div>
    ${pr.inStock
      ? `<p class="msok"><i class="fa-solid fa-circle-check"></i> In Stock — Ready for Order</p>`
      : `<p class="msno">Out of Stock — Ask on WhatsApp for restock date</p>`}`;
  document.getElementById('mmask').classList.add('on');
  document.body.style.overflow = 'hidden';
}
function closeModal(){
  document.getElementById('mmask').classList.remove('on');
  document.body.style.overflow = '';
}

/* ── CONTACT FORM ── */
function sendContactWA(){
  const n  = document.getElementById('cn').value.trim();
  const ph = document.getElementById('cp').value.trim();
  const m  = document.getElementById('cm').value.trim();
  if(!n || !m){ toast('Please fill in your name and message.','e'); return; }
  const waNum = '234' + S.phone.replace(/^0/,'');
  let msg = `Hello ${S.storeName}! 👋\n\n*Name:* ${n}\n`;
  if(ph) msg += `*Phone:* ${ph}\n`;
  msg += `\n*Message:*\n${m}`;
  window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  toast('Opening WhatsApp…','s');
  document.getElementById('cn').value = '';
  document.getElementById('cp').value = '';
  document.getElementById('cm').value = '';
}

/* ── NAV / HAMBURGER ── */
const ham = document.getElementById('ham');
const mob = document.getElementById('mobMenu');
ham.addEventListener('click',()=>{
  ham.classList.toggle('open');
  mob.classList.toggle('open');
  document.body.style.overflow = mob.classList.contains('open') ? 'hidden' : '';
});
function closeNav(){ ham.classList.remove('open'); mob.classList.remove('open'); document.body.style.overflow = ''; }

/* ── SCROLL ── */
window.addEventListener('scroll',()=>{
  const y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById('pgbar').style.width = (h>0?(y/h)*100:0) + '%';
  document.querySelector('.topnav').classList.toggle('scrolled', y>50);
  const bt = document.getElementById('bktop'); if(bt) bt.classList.toggle('on', y>400);
  const bar = document.getElementById('mcbar'); if(bar) bar.classList.toggle('on', totItems()>0 && window.innerWidth<=768);
  document.querySelectorAll('section[id]').forEach(s=>{
    if(y >= s.offsetTop-95) document.querySelectorAll('.nav-links-d a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+s.id));
  });
},{passive:true});

/* ── REVEAL ── */
function doReveal(){
  const io = new IntersectionObserver(e=>{e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target);}});},{threshold:0.08,rootMargin:'0px 0px -36px 0px'});
  document.querySelectorAll('.rv:not(.on),.rvl:not(.on),.rvr:not(.on)').forEach(el=>io.observe(el));
}

/* ── REVIEWS CAROUSEL ── */
let rsl=0, rtmr;
function initCarousel(){
  const tr = document.getElementById('rtrack'), dots = document.getElementById('rdots');
  if(!tr||!dots) return;
  const cards = tr.querySelectorAll('.rcard'), tot = cards.length;
  const vis = ()=> window.innerWidth>=900?3:window.innerWidth>=580?2:1;
  const maxSl = ()=> tot-vis();
  function goTo(n){ rsl=Math.max(0,Math.min(n,maxSl())); tr.style.transform=`translateX(-${rsl*(cards[0].offsetWidth+16)}px)`; dots.querySelectorAll('.rd').forEach((d,i)=>d.classList.toggle('on',i===rsl)); }
  function bDots(){ dots.innerHTML=''; for(let i=0;i<=maxSl();i++){const d=document.createElement('div');d.className='rd'+(i===0?' on':'');d.onclick=()=>{clearInterval(rtmr);goTo(i);startA();};dots.appendChild(d);} }
  function startA(){ clearInterval(rtmr); rtmr=setInterval(()=>goTo(rsl+1>maxSl()?0:rsl+1),4500); }
  bDots(); startA();
  document.getElementById('rprev').onclick=()=>{clearInterval(rtmr);goTo(rsl-1);startA();};
  document.getElementById('rnext').onclick=()=>{clearInterval(rtmr);goTo(rsl+1>maxSl()?0:rsl+1);startA();};
  window.addEventListener('resize',()=>{bDots();goTo(0);},{passive:true});
  let sx=0;
  tr.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;},{passive:true});
  tr.addEventListener('touchend',e=>{const d=sx-e.changedTouches[0].clientX;if(Math.abs(d)>40){clearInterval(rtmr);goTo(d>0?rsl+1:rsl-1);startA();}},{passive:true});
}

/* ── HOURS ── */
function highlightToday(){
  const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const today=days[new Date().getDay()];
  document.querySelectorAll('#htable tr').forEach(r=>{
    if(r.cells[0]&&r.cells[0].textContent.trim()===today){r.classList.add('today');r.cells[0].innerHTML=`<strong><i class="fa-solid fa-calendar-day"></i> ${today} (Today)</strong>`;}
  });
  const w=document.getElementById('hrs-weekday'); if(w) w.textContent=S.hoursWeekday;
  const sat=document.getElementById('hrs-sat'); if(sat) sat.textContent=S.hoursSat;
  const sun=document.getElementById('hrs-sun'); if(sun) sun.textContent=S.hoursSun;
}

/* ── ANNOUNCEMENT ROTATION ── */
function initAnn(){
  const msgs=[
    `<i class="fa-solid fa-bell"></i> <strong>Welcome to ${S.storeName}!</strong> Order via WhatsApp · <strong>${S.phone}</strong>`,
    `<i class="fa-solid fa-box"></i> <strong>Bulk Orders Welcome</strong> — Restaurants & caterers get special pricing!`,
    `<i class="fa-solid fa-star"></i> <strong>Fresh Stock In</strong> — Egusi, Palm Oil, Rice & more now available!`,
    `<i class="fa-solid fa-circle-check"></i> <strong>Quality Guaranteed</strong> — Every item checked for freshness before selling.`,
    `<i class="fa-solid fa-location-dot"></i> <strong>Find Us</strong> at ${S.location} — Open 7 days a week!`,
  ];
  const el = document.getElementById('annp'); if(!el) return;
  el.style.transition = 'opacity .4s'; let i=0;
  setInterval(()=>{ i=(i+1)%msgs.length; el.style.opacity='0'; setTimeout(()=>{el.innerHTML=msgs[i];el.style.opacity='1';},430); },5500);
}

/* ── SMOOTH SCROLL ── */
document.addEventListener('click', e=>{
  const a = e.target.closest('a[href^="#"]'); if(!a) return;
  const t = document.querySelector(a.getAttribute('href')); if(!t) return;
  e.preventDefault();
  window.scrollTo({top: t.getBoundingClientRect().top + window.scrollY - 64, behavior:'smooth'});
});

/* ── ESC ── */
document.addEventListener('keydown', e=>{ if(e.key==='Escape'){closeCart();closeModal();closeNav();} });

/* ── STORAGE SYNC (real-time update when admin makes changes) ── */
window.addEventListener('storage', e=>{
  if(e.key===DB.KEYS.PRODUCTS){ PRODUCTS=DB.getProducts(); filterProducts(currentFilter); }
  if(e.key===DB.KEYS.SETTINGS){ applySettings(); }
});

/* ── TOAST ── */
function toast(msg, type=''){
  const c = document.getElementById('toasts');
  const t = document.createElement('div');
  t.className = 'toast ' + (type||'');
  const ico = type==='s' ? 'fa-circle-check' : type==='e' ? 'fa-circle-xmark' : 'fa-circle-info';
  t.innerHTML = `<i class="fa-solid ${ico}"></i> ${msg}`;
  c.appendChild(t);
  setTimeout(()=>{ t.classList.add('out'); setTimeout(()=>t.remove(),300); }, 2600);
}

/* ── RESIZE ── */
window.addEventListener('resize',()=>{
  const bar=document.getElementById('mcbar'); if(bar) bar.classList.toggle('on',totItems()>0&&window.innerWidth<=768);
},{passive:true});

/* ── INIT ── */
document.getElementById('yr').textContent = new Date().getFullYear();
document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('cmask').addEventListener('click', closeCart);
document.getElementById('mmask').addEventListener('click', function(e){ if(e.target===this) closeModal(); });
document.getElementById('filterRow').addEventListener('click', e=>{ const b=e.target.closest('.fb'); if(b) filterProducts(b.dataset.f); });

applySettings();
renderProducts(PRODUCTS);
updateCartUI();
doReveal();
initCarousel();
highlightToday();
initAnn();

window.addEventListener('load',()=>{
  doReveal();
  setTimeout(()=> toast(`Welcome to ${S.storeName}!`, 's'), 700);
});
