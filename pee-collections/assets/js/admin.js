/* PEE COLLECTIONS — ADMIN JS (Fixed edit bug) */
const SESSION_KEY='pc_admin_auth',LOCK_KEY='pc_lock_until';
let pwAttempts=0,MAX_ATT=5;
function isAuthed(){return sessionStorage.getItem(SESSION_KEY)==='yes';}
function isLocked(){return Date.now()<parseInt(localStorage.getItem(LOCK_KEY)||'0');}
function lockMins(){return Math.ceil((parseInt(localStorage.getItem(LOCK_KEY)||'0')-Date.now())/60000);}
function checkAuth(){if(isLocked()){showPage('login');setErr('Locked for '+lockMins()+' more min(s).');return;}isAuthed()?showDashboard():showPage('login');}
function submitLogin(){
  const input=document.getElementById('pwInput'),val=input.value.trim(),S=DB.getSettings();
  if(!val)return;
  if(val===S.adminPassword){sessionStorage.setItem(SESSION_KEY,'yes');input.value='';setErr('');showDashboard();}
  else{
    pwAttempts++;input.classList.add('shake');setTimeout(()=>input.classList.remove('shake'),450);input.value='';
    if(pwAttempts>=MAX_ATT){localStorage.setItem(LOCK_KEY,Date.now()+10*60*1000);setErr('Too many attempts — locked 10 min.');document.getElementById('lockMsg').classList.add('on');document.getElementById('loginBtn').disabled=true;document.getElementById('pwInput').disabled=true;}
    else{const l=MAX_ATT-pwAttempts;setErr('Wrong password. '+l+' attempt'+(l===1?'':'s')+' left.');document.getElementById('attemptsEl').textContent='Attempt '+pwAttempts+' of '+MAX_ATT;}
  }
}
function setErr(m){const e=document.getElementById('loginError');if(e)e.textContent=m;}
function logout(){sessionStorage.removeItem(SESSION_KEY);showPage('login');aToast('Logged out','');}
function showPage(pg){document.getElementById('login-page').style.display=pg==='login'?'flex':'none';document.getElementById('dashboard').style.display=pg==='dashboard'?'flex':'none';}
function showDashboard(){showPage('dashboard');navigateTo('overview');}
function togglePwVis(){const i=document.getElementById('pwInput'),b=document.querySelector('.eye-btn');i.type=i.type==='password'?'text':'password';b.innerHTML=i.type==='password'?'<i class="fa-solid fa-eye"></i>':'<i class="fa-solid fa-eye-slash"></i>';}
let currentPage='overview';
function navigateTo(page){
  currentPage=page;
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.page===page));
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));
  document.getElementById('pageTitle').textContent={overview:'Dashboard',products:'Products',add:'Add / Edit Product',settings:'Settings'}[page]||'Dashboard';
  if(page==='overview')loadOverview();
  if(page==='products'){editingId=null;loadProductsPage();}
  if(page==='settings')loadSettingsPage();
  if(page==='add'&&editingId===null)resetProductForm();
  closeSidebar();
}
function openSidebar(){document.querySelector('.sidebar').classList.add('open');document.getElementById('sidebarOverlay').classList.add('on');}
function closeSidebar(){document.querySelector('.sidebar').classList.remove('open');document.getElementById('sidebarOverlay').classList.remove('on');}
function loadOverview(){
  const prods=DB.getProducts(),inStock=prods.filter(p=>p.inStock).length,photos=prods.filter(p=>p.image&&p.image.trim()).length;
  document.getElementById('stat-total').textContent=prods.length;
  document.getElementById('stat-instock').textContent=inStock;
  document.getElementById('stat-oos').textContent=prods.length-inStock;
  document.getElementById('stat-photos').textContent=photos;
  const tb=document.getElementById('recent-products');
  if(tb)tb.innerHTML=prods.slice(-6).reverse().map(pr=>`<tr>
    <td><div style="display:flex;align-items:center;gap:10px">
      <div class="prod-thumb" style="background:${pr.bg};display:inline-flex;align-items:center;justify-content:center;overflow:hidden;position:relative">
        ${pr.image&&pr.image.trim()?`<img src="${pr.image}" alt="${pr.name}"/>`:`<span style="font-size:1.4rem;position:relative;z-index:1">${pr.emoji}</span>`}
      </div>
      <div class="prod-name-cell">${pr.name}<br><small>${pr.label}</small></div>
    </div></td>
    <td>${DB.fmt(pr.price)}</td>
    <td><span class="${pr.inStock?'stock-on':'stock-off'}">${pr.inStock?'✅ In Stock':'❌ Out of Stock'}</span></td>
    <td><div class="action-btns"><button class="btn-primary btn-sm" onclick="editProduct(${pr.id})"><i class="fa-solid fa-pen-to-square"></i> Edit</button></div></td>
  </tr>`).join('');
}
let prodSearch='';
function loadProductsPage(){renderProductTable(DB.getProducts());}
function renderProductTable(prods){
  const q=prodSearch.toLowerCase(),filtered=q?prods.filter(p=>p.name.toLowerCase().includes(q)||p.label.toLowerCase().includes(q)):prods;
  document.getElementById('prod-count').textContent=filtered.length+' product'+(filtered.length!==1?'s':'');
  const tb=document.getElementById('prod-tbody');
  if(!filtered.length){tb.innerHTML=`<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--muted)">No products found.</td></tr>`;return;}
  tb.innerHTML=filtered.map(pr=>`<tr>
    <td><div style="display:flex;align-items:center;gap:10px">
      <div class="prod-thumb" style="background:${pr.bg};display:inline-flex;align-items:center;justify-content:center;overflow:hidden;position:relative">
        ${pr.image&&pr.image.trim()?`<img src="${pr.image}" alt="${pr.name}"/>`:`<span style="font-size:1.4rem;position:relative;z-index:1">${pr.emoji}</span>`}
      </div>
      <div class="prod-name-cell">${pr.name}<br><small>${pr.label}·${pr.unit}</small></div>
    </div></td>
    <td>${pr.category}</td><td>${DB.fmt(pr.price)}</td>
    <td>${pr.badge?`<span class="badge-${pr.badge}">${pr.badgeText}</span>`:'–'}</td>
    <td><span class="${pr.inStock?'stock-on':'stock-off'}">${pr.inStock?'✅':'❌'}</span></td>
    <td>${pr.image&&pr.image.trim()?'✅':'❌'}</td>
    <td><div class="action-btns">
      <button class="btn-primary btn-sm" onclick="editProduct(${pr.id})"><i class="fa-solid fa-pen-to-square"></i></button>
      <button class="toggle-stock ${pr.inStock?'in':'out'}" onclick="toggleStock(${pr.id})">${pr.inStock?'Mark OOS':'Mark In'}</button>
      <button class="btn-danger" onclick="deleteProduct(${pr.id})"><i class="fa-solid fa-trash"></i></button>
    </div></td>
  </tr>`).join('');
}
function toggleStock(id){const prods=DB.getProducts(),pr=prods.find(p=>p.id===id);if(!pr)return;pr.inStock=!pr.inStock;DB.saveProduct(pr);aToast(pr.name+' → '+(pr.inStock?'In Stock':'Out of Stock'),'s');loadProductsPage();loadOverview();}
function deleteProduct(id){const pr=DB.getProducts().find(p=>p.id===id);if(!pr)return;if(!confirm('Delete "'+pr.name+'"?'))return;DB.deleteProduct(id);aToast('"'+pr.name+'" deleted','e');loadProductsPage();loadOverview();}
let editingId=null,uploadedImageData='';
function resetProductForm(){
  document.getElementById('prod-form').reset();
  document.getElementById('img-preview-wrap').innerHTML='';
  document.getElementById('form-title').textContent='Add New Product';
  document.getElementById('submit-btn').innerHTML='<i class="fa-solid fa-floppy-disk"></i> Save Product';
  document.getElementById('inStock').checked=true;
  document.getElementById('badge-sel').value='';
  document.getElementById('badge-text-input').value='';
  document.getElementById('cat-sel').value='grains';
  document.getElementById('badge-text-group').style.display='none';
  document.getElementById('stockLabel').textContent='In Stock';
  uploadedImageData='';
}
/* ✅ FIXED: editingId set BEFORE navigateTo so form reset guard works */
function editProduct(id){
  const pr=DB.getProducts().find(p=>p.id===id);
  if(!pr){aToast('Product not found','e');return;}
  editingId=id;uploadedImageData=pr.image||'';
  navigateTo('add');
  document.getElementById('form-title').textContent='Editing: '+pr.name;
  document.getElementById('submit-btn').innerHTML='<i class="fa-solid fa-floppy-disk"></i> Update Product';
  document.getElementById('prod-name').value=pr.name;
  document.getElementById('prod-price').value=pr.price;
  document.getElementById('prod-unit').value=pr.unit;
  document.getElementById('prod-desc').value=pr.desc||'';
  document.getElementById('cat-sel').value=pr.category;
  document.getElementById('badge-sel').value=pr.badge||'';
  document.getElementById('badge-text-input').value=pr.badgeText||'';
  document.getElementById('badge-text-group').style.display=pr.badge?'block':'none';
  document.getElementById('inStock').checked=pr.inStock;
  document.getElementById('stockLabel').textContent=pr.inStock?'In Stock':'Out of Stock';
  document.getElementById('img-preview-wrap').innerHTML=pr.image&&pr.image.trim()?
    `<div class="img-preview"><img src="${pr.image}" alt="Current photo"/><button class="img-preview-remove" onclick="clearImg()"><i class="fa-solid fa-xmark"></i></button></div>
     <p style="font-size:.72rem;color:var(--muted);margin-top:6px">✅ Current photo loaded. Upload new to replace.</p>`:'';
}
function clearImg(){uploadedImageData='';document.getElementById('img-preview-wrap').innerHTML='';}
function handleImgUpload(event){
  const file=event.target.files[0];if(!file)return;
  if(!file.type.startsWith('image/')){aToast('Please select an image file','e');return;}
  aToast('Processing image…','');
  const reader=new FileReader();
  reader.onload=e=>{compressImg(e.target.result,800,.82,data=>{
    uploadedImageData=data;
    document.getElementById('img-preview-wrap').innerHTML=`<div class="img-preview"><img src="${data}" alt="preview"/><button class="img-preview-remove" onclick="clearImg()"><i class="fa-solid fa-xmark"></i></button></div>`;
    aToast('Image ready ✅','s');
  });};
  reader.readAsDataURL(file);
}
function compressImg(dataUrl,maxW,q,cb){
  const img=new Image();
  img.onload=function(){const c=document.createElement('canvas');let w=img.width,h=img.height;if(w>maxW){h=Math.round(h*maxW/w);w=maxW;}c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);cb(c.toDataURL('image/jpeg',q));};
  img.onerror=()=>cb(dataUrl);img.src=dataUrl;
}
/* ✅ FIXED: preserves original ID when editing */
function submitProductForm(){
  const name=document.getElementById('prod-name').value.trim(),price=parseInt(document.getElementById('prod-price').value)||0,unit=document.getElementById('prod-unit').value.trim(),desc=document.getElementById('prod-desc').value.trim(),cat=document.getElementById('cat-sel').value,badge=document.getElementById('badge-sel').value,badgeText=document.getElementById('badge-text-input').value.trim(),inStock=document.getElementById('inStock').checked;
  if(!name){aToast('Product name is required','e');document.getElementById('prod-name').focus();return;}
  if(!price||price<=0){aToast('Enter a valid price (₦)','e');document.getElementById('prod-price').focus();return;}
  if(!unit){aToast('Unit/size is required','e');document.getElementById('prod-unit').focus();return;}
  const CAT_META={grains:{label:'Grains',emoji:'🌾',bg:'linear-gradient(135deg,#fef3cd,#fde68a)'},oils:{label:'Oil',emoji:'🟠',bg:'linear-gradient(135deg,#fde8cc,#f4a030)'},provisions:{label:'Provisions',emoji:'🥫',bg:'linear-gradient(135deg,#d5dbdb,#a9cce3)'},flour:{label:'Flour',emoji:'🍠',bg:'linear-gradient(135deg,#e8d4b8,#c4956a)'},spices:{label:'Spices',emoji:'🌶️',bg:'linear-gradient(135deg,#fde8e8,#e74c3c)'},fish:{label:'Dried Fish',emoji:'🐟',bg:'linear-gradient(135deg,#d6eaf8,#5dade2)'}};
  const meta=CAT_META[cat]||{label:cat,emoji:'🛒',bg:'linear-gradient(135deg,#f5eaec,#f0d5d9)'};
  const existing=editingId!==null?DB.getProducts().find(p=>p.id===editingId):null;
  const product={id:editingId!==null?editingId:DB.nextId(),name,price,unit,desc,category:cat,label:meta.label,badge:badge||'',badgeText:badge?badgeText:'',inStock,emoji:existing?existing.emoji:meta.emoji,bg:existing?existing.bg:meta.bg,image:uploadedImageData};
  const wasEditing=editingId!==null;
  DB.saveProduct(product);
  aToast('"'+name+'" '+(wasEditing?'updated':'added')+' successfully! ✅','s');
  editingId=null;uploadedImageData='';
  navigateTo('products');loadProductsPage();
}
function loadSettingsPage(){
  const S=DB.getSettings();
  document.getElementById('set-name').value=S.storeName;document.getElementById('set-tagline').value=S.tagline;document.getElementById('set-phone').value=S.phone;document.getElementById('set-location').value=S.location;document.getElementById('set-wa-msg').value=S.whatsappMsg;document.getElementById('set-hrs-wd').value=S.hoursWeekday;document.getElementById('set-hrs-sat').value=S.hoursSat;document.getElementById('set-hrs-sun').value=S.hoursSun;document.getElementById('set-new-pw').value='';document.getElementById('set-confirm-pw').value='';
}
function saveSettings(){
  const S=DB.getSettings();
  S.storeName=document.getElementById('set-name').value.trim()||S.storeName;S.tagline=document.getElementById('set-tagline').value.trim()||S.tagline;S.phone=document.getElementById('set-phone').value.trim()||S.phone;S.location=document.getElementById('set-location').value.trim()||S.location;S.whatsappMsg=document.getElementById('set-wa-msg').value.trim()||S.whatsappMsg;S.hoursWeekday=document.getElementById('set-hrs-wd').value.trim()||S.hoursWeekday;S.hoursSat=document.getElementById('set-hrs-sat').value.trim()||S.hoursSat;S.hoursSun=document.getElementById('set-hrs-sun').value.trim()||S.hoursSun;
  DB.saveSettings(S);aToast('Settings saved! ✅','s');
}
function changePassword(){
  const n=document.getElementById('set-new-pw').value.trim(),c=document.getElementById('set-confirm-pw').value.trim();
  if(!n){aToast('Enter a new password','e');return;}if(n.length<4){aToast('Min 4 characters','e');return;}if(n!==c){aToast('Passwords do not match','e');return;}
  const S=DB.getSettings();S.adminPassword=n;DB.saveSettings(S);document.getElementById('set-new-pw').value='';document.getElementById('set-confirm-pw').value='';aToast('Password changed to "'+n+'" — remember it!','s');
}
function resetToDefaults(){if(!confirm('Reset ALL products to defaults? All changes and photos will be lost.'))return;DB.setProducts(DB.DEFAULT_PRODUCTS);aToast('Products reset to defaults','s');loadProductsPage();loadOverview();}
function onBadgeChange(){
  const v=document.getElementById('badge-sel').value;document.getElementById('badge-text-group').style.display=v?'block':'none';
  if(v==='hot')document.getElementById('badge-text-input').value='🔥 Best Seller';
  if(v==='new')document.getElementById('badge-text-input').value='✨ New Stock';
  if(v==='pop')document.getElementById('badge-text-input').value='🔥 Popular';
  if(!v)document.getElementById('badge-text-input').value='';
}
function initDragDrop(){
  const zone=document.getElementById('img-zone');if(!zone)return;
  zone.addEventListener('dragover',e=>{e.preventDefault();zone.classList.add('drag');});
  zone.addEventListener('dragleave',()=>zone.classList.remove('drag'));
  zone.addEventListener('drop',e=>{
    e.preventDefault();zone.classList.remove('drag');
    const file=e.dataTransfer.files[0];
    if(file&&file.type.startsWith('image/')){const reader=new FileReader();reader.onload=ev=>compressImg(ev.target.result,800,.82,data=>{uploadedImageData=data;document.getElementById('img-preview-wrap').innerHTML=`<div class="img-preview"><img src="${data}" alt="preview"/><button class="img-preview-remove" onclick="clearImg()"><i class="fa-solid fa-xmark"></i></button></div>`;aToast('Image ready ✅','s');});reader.readAsDataURL(file);}
  });
}
function aToast(msg,type=''){
  const c=document.getElementById('a-toasts'),t=document.createElement('div');
  t.className='a-toast '+(type||'');
  t.innerHTML='<i class="fa-solid '+(type==='s'?'fa-circle-check':type==='e'?'fa-circle-xmark':'fa-circle-info')+'"></i> '+msg;
  c.appendChild(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),300);},3200);
}
document.getElementById('pwInput').addEventListener('keydown',e=>{if(e.key==='Enter')submitLogin();});
document.getElementById('inStock').addEventListener('change',e=>{document.getElementById('stockLabel').textContent=e.target.checked?'In Stock':'Out of Stock';});
initDragDrop();
checkAuth();
