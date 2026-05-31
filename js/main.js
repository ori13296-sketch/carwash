// ===== CART STATE =====
let cart = JSON.parse(localStorage.getItem('cw_cart') || '[]');

function saveCart() {
  localStorage.setItem('cw_cart', JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
  renderCartItems();
}

function addToCart(productId) {
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return;
  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id: productId, name: p.name, emoji: p.emoji, price: p.price, qty: 1 });
  }
  saveCart();
  showToast(`${p.name} נוסף לעגלה! 🛒`);
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  saveCart();
}

function changeQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(productId);
  else saveCart();
}

function renderCartItems() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <p>העגלה ריקה</p>
        <p style="font-size:13px;color:var(--gray);margin-top:8px">הוסף מוצרים מהחנות</p>
      </div>`;
    if (totalEl) totalEl.textContent = '₪0';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₪${(item.price * item.qty).toLocaleString()}</div>
        <div class="cart-qty">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
      <span class="cart-item-remove" onclick="removeFromCart(${item.id})">✕</span>
    </div>
  `).join('');

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  if (totalEl) totalEl.textContent = `₪${total.toLocaleString()}`;
}

// ===== CART SIDEBAR =====
function openCart() {
  document.getElementById('cart-overlay')?.classList.add('open');
  document.getElementById('cart-sidebar')?.classList.add('open');
}

function closeCart() {
  document.getElementById('cart-overlay')?.classList.remove('open');
  document.getElementById('cart-sidebar')?.classList.remove('open');
}

// ===== TOAST =====
function showToast(msg, type = '') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ===== PRODUCT CARD RENDERER =====
function renderProductCard(p) {
  const badge = p.badge ? `<span class="badge badge-${p.badge}">${p.badgeText}</span>` : '';
  const newBadge = p.isNew ? `<span class="badge badge-new">חדש</span>` : '';
  const oldPrice = p.oldPrice ? `<span class="price-old">₪${p.oldPrice}</span>` : '';
  const stars = '★'.repeat(Math.floor(p.rating)) + (p.rating % 1 ? '☆' : '');

  return `
    <div class="product-card" data-category="${p.category}" data-id="${p.id}">
      <div class="product-image">
        ${p.emoji}
        <div class="product-badges">${badge}${newBadge}</div>
        <div class="product-wishlist" onclick="toggleWishlist(this)">♡</div>
      </div>
      <div class="product-info">
        <div class="product-category">${p.categoryName}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-rating">
          <span class="stars">${stars}</span>
          <span class="rating-count">(${p.reviews})</span>
        </div>
        <div class="product-footer">
          <div class="product-price">
            <span class="price-current">₪${p.price}</span>
            ${oldPrice}
          </div>
          <button class="add-to-cart" onclick="handleAddToCart(this, ${p.id})">+ הוסף</button>
        </div>
      </div>
    </div>`;
}

function handleAddToCart(btn, id) {
  addToCart(id);
  const orig = btn.textContent;
  btn.textContent = '✓ נוסף!';
  btn.classList.add('added');
  setTimeout(() => {
    btn.textContent = orig;
    btn.classList.remove('added');
  }, 1500);
}

function toggleWishlist(el) {
  el.classList.toggle('active');
  el.textContent = el.classList.contains('active') ? '♥' : '♡';
}

// ===== HEADER SCROLL =====
function initScrollHeader() {
  const header = document.querySelector('header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  });
}

// ===== ACTIVE NAV =====
function setActiveNav() {
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(a => {
    const href = a.getAttribute('href') || '';
    a.classList.toggle('active', href === path || (path === '' && href === 'index.html'));
  });
}

// ===== MOBILE MENU =====
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileOverlay = document.getElementById('mobile-overlay');
  if (!hamburger) return;

  hamburger.addEventListener('click', () => {
    mobileNav.classList.toggle('open');
    mobileOverlay.classList.toggle('open');
  });
  mobileOverlay?.addEventListener('click', () => {
    mobileNav.classList.remove('open');
    mobileOverlay.classList.remove('open');
  });
}

// ===== NEWSLETTER =====
function handleNewsletter(e) {
  e.preventDefault();
  const input = e.target.querySelector('input');
  if (!input?.value) return;
  showToast('נרשמת בהצלחה! 10% הנחה בדרך אליך 🎉', 'success');
  input.value = '';
}

// ===== COUNTER ANIMATION =====
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    let current = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = Math.round(current).toLocaleString() + (el.dataset.suffix || '');
      if (current >= target) clearInterval(timer);
    }, 16);
  });
}

// ===== INTERSECTION OBSERVER =====
function initAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        if (entry.target.dataset.count) animateCounters();
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.product-card, .feature-card, .cat-card, .testimonial-card, .team-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
  initScrollHeader();
  setActiveNav();
  initMobileMenu();
  initAnimations();

  document.getElementById('cart-overlay')?.addEventListener('click', closeCart);
  document.getElementById('open-cart')?.addEventListener('click', openCart);
  document.getElementById('cart-close')?.addEventListener('click', closeCart);
  document.getElementById('newsletter-form')?.addEventListener('submit', handleNewsletter);

  document.getElementById('checkout-btn')?.addEventListener('click', () => {
    if (cart.length === 0) return showToast('העגלה ריקה', '');
    showToast('מעבר לתשלום... (הדמיה)', 'success');
  });
});
