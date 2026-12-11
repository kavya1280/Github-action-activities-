// ============ helpers ============
const $ = (id) => document.getElementById(id);
const rupees = (n) => '₹' + n.toLocaleString('en-IN');
const find = (id) => PRODUCTS.find(p => p.id === id);

// cart is saved in the browser so it stays after a refresh
let cart = [];
try { cart = JSON.parse(localStorage.getItem('aurelle-cart')) || []; } catch (e) { cart = []; }
const saveCart = () => { try { localStorage.setItem('aurelle-cart', JSON.stringify(cart)); } catch (e) {} };

// ============ shop name + hero ============
$('brandName').textContent = SHOP.name;
document.title = SHOP.name + ' – Fine Jewellery';
$('heroTitle').innerHTML = SHOP.heroTitle.replace('\n', '<br>');
$('heroText').textContent = SHOP.heroText;
$('heroImg').style.backgroundImage = `url(${SHOP.heroImage})`;

// ============ products ============
function drawProducts() {
  $('itemCount').textContent = PRODUCTS.length + ' pieces';
  $('grid').innerHTML = PRODUCTS.map(p => `
    <article class="card">
      <div class="photo">
        <img src="${p.image}" alt="${p.name}" style="object-position:${p.focus || '50% 50%'}" loading="lazy">
      </div>
      <div class="info">
        <div><h4>${p.name}</h4><small>${p.tag}</small></div>
        <span class="price">${rupees(p.price)}</span>
      </div>
      <div class="actions">
        <button class="btn" data-add="${p.id}">Add to cart</button>
        <button class="btn solid" data-buy="${p.id}">Buy now</button>
      </div>
    </article>`).join('');
  watchCards();
  updateSlider();
}

// cards rise in as they come into view
function watchCards() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  document.querySelectorAll('.card').forEach(c => io.observe(c));
}

// ============ slider (arrows + progress line) ============
const slider = $('slider');
const step = () => { const c = document.querySelector('.card'); return c ? c.offsetWidth + 28 : 300; };
function updateSlider() {
  const max = slider.scrollWidth - slider.clientWidth;
  const ratio = max > 0 ? slider.scrollLeft / max : 0;
  const total = PRODUCTS.length;
  const shown = Math.max(1, Math.round(slider.clientWidth / step()));
  const barW = Math.max(12, (shown / total) * 100);
  $('progressBar').style.width = barW + '%';
  $('progressBar').style.left = (ratio * (100 - barW)) + '%';
  const idx = Math.min(total, Math.round(slider.scrollLeft / step()) + 1);
  $('counter').textContent = String(idx).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
}
slider.addEventListener('scroll', () => requestAnimationFrame(updateSlider), { passive: true });
addEventListener('resize', updateSlider);
$('nextBtn').onclick = () => slider.scrollBy({ left: step(), behavior: 'smooth' });
$('prevBtn').onclick = () => slider.scrollBy({ left: -step(), behavior: 'smooth' });

// ============ cart ============
function addToCart(id) {
  const found = cart.find(i => i.id === id);
  if (found) found.qty++; else cart.push({ id, qty: 1 });
  saveCart(); drawCart();
  $('openCart').classList.remove('bump'); void $('openCart').offsetWidth; $('openCart').classList.add('bump');
  toast('Added to cart');
}
function changeQty(id, d) {
  const item = cart.find(i => i.id === id); if (!item) return;
  item.qty += d;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  saveCart(); drawCart();
}
function removeItem(id) { cart = cart.filter(i => i.id !== id); saveCart(); drawCart(); }
const cartTotal = () => cart.reduce((s, i) => s + find(i.id).price * i.qty, 0);

function drawCart() {
  // forget products that no longer exist in products.js
  cart = cart.filter(i => find(i.id));
  const count = cart.reduce((s, i) => s + i.qty, 0);
  $('cartCount').textContent = count;
  $('cartTotal').textContent = rupees(cartTotal());
  $('checkoutBtn').disabled = !count;
  $('cartItems').innerHTML = !count ? '<p class="empty">Your cart is empty.</p>' : cart.map(i => {
    const p = find(i.id);
    return `<div class="row">
      <div class="thumb"><img src="${p.image}" alt="" style="object-position:${p.focus || '50% 50%'}"></div>
      <div>
        <h5>${p.name}</h5>
        <div class="qty"><button data-minus="${p.id}" aria-label="Less">−</button>${i.qty}<button data-plus="${p.id}" aria-label="More">+</button></div>
        <button class="rm" data-remove="${p.id}">Remove</button>
      </div>
      <div>${rupees(p.price * i.qty)}</div>
    </div>`;
  }).join('');
}

const openDrawer = () => { $('drawer').classList.add('show'); $('overlay').classList.add('show'); };
const closeDrawer = () => { $('drawer').classList.remove('show'); $('overlay').classList.remove('show'); };

// ============ buy now / order ============
let orderItems = [];
function startOrder(items) {
  orderItems = items;
  const total = items.reduce((s, i) => s + find(i.id).price * i.qty, 0);
  $('modalList').innerHTML = items.map(i => {
    const p = find(i.id);
    return `<div><span>${p.name} × ${i.qty}</span><span>${rupees(p.price * i.qty)}</span></div>`;
  }).join('');
  $('modalTotal').textContent = rupees(total);
  $('formErr').textContent = '';
  closeDrawer();
  $('modal').classList.add('show');
}
function placeOrder() {
  const name = $('custName').value.trim(), phone = $('custPhone').value.trim(), addr = $('custAddress').value.trim();
  if (!name || !addr) return $('formErr').textContent = 'Please enter your name and address.';
  if (!/^[0-9+\s-]{10,14}$/.test(phone)) return $('formErr').textContent = 'Please enter a valid phone number.';

  // The order is saved in the browser here. Later you can send it to a real server.
  const order = { name, phone, address: addr, items: orderItems, date: new Date().toISOString() };
  try {
    const all = JSON.parse(localStorage.getItem('aurelle-orders')) || [];
    all.push(order); localStorage.setItem('aurelle-orders', JSON.stringify(all));
  } catch (e) {}

  cart = cart.filter(c => !orderItems.some(o => o.id === c.id));
  saveCart(); drawCart();

  document.querySelector('.modal-box').innerHTML = `
    <div class="success">
      <div class="tick">✓</div>
      <h3>Thank you, ${name.split(' ')[0]}</h3>
      <p>Your order is placed. We will call you on ${phone} to confirm delivery.</p>
      <br><button class="btn solid" onclick="location.reload()">Continue shopping</button>
    </div>`;
}

// ============ small things ============
let toastTimer;
function toast(msg) {
  $('toast').textContent = msg; $('toast').classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 1800);
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.add) addToCart(+t.dataset.add);
  if (t.dataset.buy) startOrder([{ id: +t.dataset.buy, qty: 1 }]);
  if (t.dataset.plus) changeQty(+t.dataset.plus, 1);
  if (t.dataset.minus) changeQty(+t.dataset.minus, -1);
  if (t.dataset.remove) removeItem(+t.dataset.remove);
});
$('openCart').onclick = openDrawer;
$('closeCart').onclick = closeDrawer;
$('overlay').onclick = closeDrawer;
$('checkoutBtn').onclick = () => cart.length && startOrder(cart.map(i => ({ ...i })));
$('modalCancel').onclick = () => $('modal').classList.remove('show');
$('placeOrder').onclick = placeOrder;
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeDrawer(); $('modal').classList.remove('show'); }
});

// ============ scrolling animation ============
const nav = $('nav');
const storyImgs = document.querySelectorAll('.story-img img');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function onScroll() {
  const y = scrollY;
  nav.classList.toggle('scrolled', y > 60);
  if (reduce) return;
  if (y < innerHeight) $('heroImg').style.translate = `0 ${y * 0.22}px`;   // hero moves slower than the page
  storyImgs.forEach(img => {                                                 // story photos drift
    const r = img.parentElement.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) img.style.transform = `translateY(${(r.top - innerHeight / 2) * -0.07}px)`;
  });
}
addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });

drawProducts();
drawCart();
onScroll();
