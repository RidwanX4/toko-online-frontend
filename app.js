const products = [
  {id:'vas-bumi',name:'Vas Bumi',category:'Dekorasi',price:189000,image:'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=700&q=82',badge:'Pilihan kami'},
  {id:'linen-senja',name:'Sarung Bantal Senja',category:'Tekstil',price:245000,image:'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=700&q=82'},
  {id:'mug-tanah',name:'Cangkir Tanah',category:'Dapur',price:98000,image:'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=82',badge:'Dibuat tangan'},
  {id:'lampu-ara',name:'Lampu Meja Ara',category:'Dekorasi',price:420000,image:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=82'},
  {id:'meja-pagi',name:'Meja Samping Pagi',category:'Furniture',price:1290000,image:'https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=700&q=82',badge:'Favorit'},
  {id:'keranjang-rotan',name:'Keranjang Anyam',category:'Dekorasi',price:315000,image:'https://images.unsplash.com/photo-1593085260707-5377ba37f868?auto=format&fit=crop&w=700&q=82'},
  {id:'taplak-loka',name:'Taplak Loka',category:'Tekstil',price:275000,image:'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=700&q=82'},
  {id:'piring-pasir',name:'Piring Pasir',category:'Dapur',price:145000,image:'https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=700&q=82'}
];
const currency = new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0});
const grid = document.querySelector('#product-grid');
const emptyState = document.querySelector('#empty-state');
const resultCount = document.querySelector('#result-count');
const searchInput = document.querySelector('#search-input');
const cart = new Map();
let activeCategory = 'Semua';
let toastTimer;

function renderProducts(){
  const query = searchInput.value.trim().toLocaleLowerCase('id');
  const shown = products.filter(product => (activeCategory === 'Semua' || product.category === activeCategory) && `${product.name} ${product.category}`.toLocaleLowerCase('id').includes(query));
  grid.innerHTML = shown.map(product => `<article class="product-card">
    <div class="product-image-wrap"><img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
      <button class="favorite-button" type="button" aria-label="Simpan ${product.name}" aria-pressed="false">♡</button>
      <button class="quick-add" type="button" data-add="${product.id}"><span>Tambah ke tas</span><span>＋</span></button>
    </div><div class="product-meta"><div><p class="product-name">${product.name}</p><p class="product-category">${product.category}</p></div><span class="product-price">${currency.format(product.price)}</span></div>
  </article>`).join('');
  emptyState.hidden = shown.length > 0;
  resultCount.textContent = `${shown.length} produk`;
  document.querySelector('.category-chip[data-category="Semua"] span').textContent = String(products.length).padStart(2,'0');
}
function renderCart(){
  const entries = [...cart.entries()];
  const count = entries.reduce((sum,[,quantity]) => sum + quantity,0);
  const subtotal = entries.reduce((sum,[id,quantity]) => sum + products.find(product => product.id === id).price * quantity,0);
  document.querySelector('#cart-count').textContent = count;
  document.querySelector('#drawer-count').textContent = `(${count})`;
  document.querySelector('#cart-subtotal').textContent = currency.format(subtotal);
  document.querySelector('#cart-items').innerHTML = entries.map(([id,quantity]) => {
    const product = products.find(item => item.id === id);
    return `<div class="cart-line"><img src="${product.image}" alt="" loading="lazy"><div><p class="cart-line-name">${product.name}</p><p class="cart-line-price">${currency.format(product.price)}</p><div class="quantity-control"><button type="button" data-quantity="${id}" data-change="-1" aria-label="Kurangi ${product.name}">−</button><span>${quantity}</span><button type="button" data-quantity="${id}" data-change="1" aria-label="Tambah ${product.name}">＋</button></div></div><button class="remove-item" type="button" data-remove="${id}">Hapus</button></div>`;
  }).join('');
  document.querySelector('#cart-empty').hidden = count > 0;
  document.querySelector('#drawer-footer').hidden = count === 0;
}
function showToast(message){
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'),2200);
}
function setDrawer(open){
  const drawer = document.querySelector('#cart-drawer');
  drawer.classList.toggle('is-open',open);
  drawer.setAttribute('aria-hidden',String(!open));
  document.querySelector('#drawer-backdrop').classList.toggle('is-open',open);
  document.body.classList.toggle('drawer-open',open);
  if(open) document.querySelector('#cart-close').focus();
}

document.querySelector('.category-list').addEventListener('click',event => {
  const button = event.target.closest('[data-category]');
  if(!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll('.category-chip').forEach(chip => chip.classList.toggle('active',chip === button));
  renderProducts();
});
searchInput.addEventListener('input',renderProducts);
grid.addEventListener('click',event => {
  const add = event.target.closest('[data-add]');
  if(add){cart.set(add.dataset.add,(cart.get(add.dataset.add) || 0) + 1);renderCart();showToast('Ditambahkan ke tas belanja');return;}
  const favorite = event.target.closest('.favorite-button');
  if(favorite){const active = favorite.getAttribute('aria-pressed') !== 'true';favorite.setAttribute('aria-pressed',String(active));favorite.classList.toggle('is-favorite',active);favorite.textContent = active ? '♥' : '♡';showToast(active ? 'Disimpan ke favorit' : 'Dihapus dari favorit');}
});
document.querySelector('#cart-items').addEventListener('click',event => {
  const change = event.target.closest('[data-quantity]');
  const remove = event.target.closest('[data-remove]');
  if(change){const id = change.dataset.quantity;const quantity = (cart.get(id) || 0) + Number(change.dataset.change);if(quantity <= 0) cart.delete(id);else cart.set(id,quantity);renderCart();}
  if(remove){cart.delete(remove.dataset.remove);renderCart();}
});
document.querySelector('#cart-open').addEventListener('click',() => setDrawer(true));
document.querySelector('#cart-close').addEventListener('click',() => setDrawer(false));
document.querySelector('#drawer-backdrop').addEventListener('click',() => setDrawer(false));
document.querySelector('#continue-shopping').addEventListener('click',() => setDrawer(false));
document.addEventListener('keydown',event => {if(event.key === 'Escape') setDrawer(false);});
document.querySelector('#checkout-button').addEventListener('click',() => showToast('Demo frontend — checkout belum terhubung.'));
document.querySelector('#newsletter-form').addEventListener('submit',event => {
  event.preventDefault();
  document.querySelector('#newsletter-message').textContent = 'Terima kasih! Formulir ini hanya demo.';
  event.currentTarget.reset();
});
renderProducts();
renderCart();
