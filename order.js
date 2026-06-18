/* ============================================================
   LITTLE PIRATE — Customer Ordering Logic
   Cart management, menu rendering, order placement
   ============================================================ */

// ==================== STATE ====================
const state = {
  currentStep: 'info',
  customer: { name: '', mobile: '', orderType: 'Dining', tableNumber: '' },
  cart: {},        // { itemId: { item, qty } }
  appliedOffer: null,
  discountAmount: 0,
};

// ==================== STEP NAVIGATION ====================
function goToStep(step) {
  document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
  document.getElementById('step-' + step).classList.add('active');
  state.currentStep = step;
  window.scrollTo(0, 0);

  if (step === 'menu') {
    renderMenu();
    renderCartSidebar();
    renderActiveOffers();
  }
}

// ==================== STEP 1: CUSTOMER FORM ====================
let selectedOrderType = 'Dining';

function selectOrderType(type) {
  selectedOrderType = type;
  document.getElementById('btn-dining').classList.toggle('selected', type === 'Dining');
  document.getElementById('btn-takeaway').classList.toggle('selected', type === 'Takeaway');
  const tableField = document.getElementById('table-field');
  if (type === 'Dining') {
    tableField.classList.add('visible');
  } else {
    tableField.classList.remove('visible');
    document.getElementById('table-number').value = '';
    hideError('table');
  }
}

// Show Dining table field by default
selectOrderType('Dining');

function showError(field, msg) {
  const el = document.getElementById('err-' + field);
  if (el) { if (msg) el.textContent = msg; el.classList.add('show'); }
}
function hideError(field) {
  const el = document.getElementById('err-' + field);
  if (el) el.classList.remove('show');
}

function handleCustomerForm(e) {
  e.preventDefault();
  let valid = true;

  const name = document.getElementById('customer-name').value.trim();
  const mobile = document.getElementById('customer-mobile').value.trim();
  const table = document.getElementById('table-number').value.trim();

  if (!name) { showError('name'); valid = false; } else { hideError('name'); }
  if (!/^\d{10}$/.test(mobile)) { showError('mobile'); valid = false; } else { hideError('mobile'); }
  if (selectedOrderType === 'Dining') {
    if (!table || isNaN(table) || Number(table) < 1) { showError('table'); valid = false; } else { hideError('table'); }
  }

  if (!valid) return;

  state.customer = { name, mobile, orderType: selectedOrderType, tableNumber: selectedOrderType === 'Dining' ? table : '' };

  // Update banner
  document.getElementById('banner-name').textContent = '👤 ' + name;
  document.getElementById('banner-mobile').textContent = '📱 ' + mobile;
  document.getElementById('banner-type').textContent = selectedOrderType === 'Dining' ? '🍽️ Dining' : '🛍️ Takeaway';

  const bannerTable = document.getElementById('banner-table');
  if (selectedOrderType === 'Dining') {
    bannerTable.textContent = '🔢 Table ' + table;
    bannerTable.style.display = 'flex';
  } else {
    bannerTable.style.display = 'none';
  }

  goToStep('menu');
}

// ==================== STEP 2: MENU ====================
function renderMenu() {
  const categories = DB.getFullMenu();
  renderCatSidebar(categories);
  renderMenuSections(categories);
}

function renderCatSidebar(categories) {
  const container = document.getElementById('cat-buttons');
  container.innerHTML = categories.map(cat => `
    <button class="cat-btn" id="catbtn-${cat.id}" onclick="scrollToCategory('${cat.id}')">
      <span class="cat-icon">${cat.icon}</span>
      <span>${cat.name}</span>
    </button>
  `).join('');

  // Intersection observer to highlight active category
  observeCategories();
}

function renderMenuSections(categories, searchQuery = '') {
  const container = document.getElementById('menu-sections');
  const q = searchQuery.toLowerCase();
  let hasAny = false;

  container.innerHTML = categories.map(cat => {
    const items = q
      ? cat.items.filter(i => i.name.toLowerCase().includes(q) || (i.subtitle && i.subtitle.toLowerCase().includes(q)))
      : cat.items;

    if (items.length === 0) return '';
    hasAny = true;

    return `
      <div class="menu-category-section" id="cat-${cat.id}" data-cat="${cat.id}">
        <div class="menu-category-header">
          <span class="menu-category-icon">${cat.icon}</span>
          <h2 class="menu-category-name">${cat.name}</h2>
        </div>
        <div class="menu-items-grid">
          ${items.map(item => renderItemCard(item)).join('')}
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('no-results').classList.toggle('show', !hasAny && !!q);
}

function renderItemCard(item) {
  const qty = state.cart[item.id] ? state.cart[item.id].qty : 0;
  const inCart = qty > 0;
  return `
    <div class="menu-item-card ${inCart ? 'in-cart' : ''} ${item.isAddon ? 'addon' : ''}" id="card-${item.id}">
      ${item.isAddon ? '<span class="addon-badge">Add-on</span>' : ''}
      <div class="menu-item-info">
        <div class="menu-item-name">${item.name}</div>
        ${item.subtitle ? `<div class="menu-item-subtitle">${item.subtitle}</div>` : ''}
        <div class="menu-item-price">₹${item.price}</div>
      </div>
      <div class="menu-item-actions">
        ${qty > 0 ? `
          <div class="qty-ctrl">
            <button class="qty-btn minus" onclick="changeQty('${item.id}', -1)" aria-label="Remove one">−</button>
            <span class="qty-count">${qty}</span>
            <button class="qty-btn plus" onclick="changeQty('${item.id}', 1)" aria-label="Add one">+</button>
          </div>
        ` : `
          <button class="btn-add" onclick="changeQty('${item.id}', 1)">+ Add</button>
        `}
      </div>
    </div>
  `;
}

function scrollToCategory(catId) {
  const el = document.getElementById('cat-' + catId);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

let catObserver;
function observeCategories() {
  if (catObserver) catObserver.disconnect();
  catObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const catId = entry.target.dataset.cat;
        document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
        const btn = document.getElementById('catbtn-' + catId);
        if (btn) btn.classList.add('active');
      }
    });
  }, { rootMargin: '-60px 0px -60% 0px', threshold: 0 });

  document.querySelectorAll('.menu-category-section').forEach(el => catObserver.observe(el));
}

// ==================== SEARCH ====================
function handleSearch(value) {
  const q = value.trim();
  document.getElementById('search-clear').classList.toggle('show', !!q);
  const categories = DB.getFullMenu();
  renderMenuSections(categories, q);
  if (q) {
    document.getElementById('cat-sidebar').style.pointerEvents = 'none';
    document.getElementById('cat-sidebar').style.opacity = '0.5';
  } else {
    document.getElementById('cat-sidebar').style.pointerEvents = '';
    document.getElementById('cat-sidebar').style.opacity = '';
    observeCategories();
  }
}

function clearSearch() {
  document.getElementById('menu-search').value = '';
  handleSearch('');
}

// ==================== OFFERS STRIP ====================
function renderActiveOffers() {
  const offers = DB.getActiveOffers().filter(o => o.code);
  const strip = document.getElementById('offers-strip');
  if (offers.length === 0) { strip.style.display = 'none'; return; }
  strip.style.display = 'flex';
  document.getElementById('offer-chips').innerHTML = offers.map(o => `
    <span class="offer-chip" onclick="applyOfferChip('${o.code}')" title="${o.description || ''}">${o.code}</span>
  `).join('');
}

function applyOfferChip(code) {
  document.getElementById('offer-code-input').value = code;
  applyOfferCode();
  // Open cart on mobile
  if (window.innerWidth < 901) openMobileCart();
}

// ==================== CART ====================
function changeQty(itemId, delta) {
  const item = DB.getItemById(itemId) ||
    DB.getCustomItems().find(i => i.id === itemId);
  if (!item) return;

  const current = state.cart[itemId] ? state.cart[itemId].qty : 0;
  const newQty = Math.max(0, current + delta);

  if (newQty === 0) {
    delete state.cart[itemId];
  } else {
    state.cart[itemId] = { item, qty: newQty };
  }

  // Re-render that specific card
  const cardEl = document.getElementById('card-' + itemId);
  if (cardEl) {
    const newCard = document.createElement('div');
    newCard.innerHTML = renderItemCard({ ...item, id: itemId });
    const newCardEl = newCard.firstElementChild;
    cardEl.replaceWith(newCardEl);
  }

  renderCartSidebar();
  updateNavBadge();
  resetOffer();
}

function renderCartSidebar() {
  const items = Object.values(state.cart);
  const count = items.reduce((s, ci) => s + ci.qty, 0);
  const subtotal = getSubtotal();

  document.getElementById('cart-count').textContent = count;
  document.getElementById('cart-empty').style.display = items.length === 0 ? 'flex' : 'none';
  document.getElementById('cart-items-list').classList.toggle('has-items', items.length > 0);
  document.getElementById('cart-footer').classList.toggle('has-items', items.length > 0);

  if (items.length > 0) {
    document.getElementById('cart-items-list').innerHTML = items.map(ci => `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${ci.item.name}</div>
          <div class="cart-item-unit">₹${ci.item.price} each</div>
        </div>
        <div class="cart-item-qty">
          <button class="cqty-btn minus" onclick="changeQty('${ci.item.id}', -1)">−</button>
          <span class="cqty-count">${ci.qty}</span>
          <button class="cqty-btn plus" onclick="changeQty('${ci.item.id}', 1)">+</button>
        </div>
        <div class="cart-item-total">₹${ci.item.price * ci.qty}</div>
      </div>
    `).join('');

    document.getElementById('summary-subtotal').textContent = '₹' + subtotal;
    updateTotalDisplay();
  }
}

function getSubtotal() {
  return Object.values(state.cart).reduce((s, ci) => s + ci.item.price * ci.qty, 0);
}

function updateTotalDisplay() {
  const subtotal = getSubtotal();
  const discount = state.discountAmount || 0;
  const total = Math.max(0, subtotal - discount);

  document.getElementById('summary-subtotal').textContent = '₹' + subtotal;

  const discRow = document.getElementById('summary-discount-row');
  if (discount > 0) {
    discRow.style.display = 'flex';
    document.getElementById('summary-discount-label').textContent = state.appliedOffer ? `${state.appliedOffer.code} Applied` : 'Discount';
    document.getElementById('summary-discount-val').textContent = '-₹' + discount;
  } else {
    discRow.style.display = 'none';
  }

  document.getElementById('summary-total').textContent = '₹' + total;
}

function updateNavBadge() {
  const count = Object.values(state.cart).reduce((s, ci) => s + ci.qty, 0);
  const badge = document.getElementById('nav-cart-badge');
  badge.textContent = count;
  badge.classList.toggle('show', count > 0);
}

// ==================== OFFER CODE ====================
function applyOfferCode() {
  const code = document.getElementById('offer-code-input').value.trim();
  const msgEl = document.getElementById('offer-msg');
  msgEl.className = 'offer-msg';
  msgEl.textContent = '';

  if (!code) {
    msgEl.className = 'offer-msg error';
    msgEl.textContent = 'Please enter an offer code.';
    return;
  }

  const subtotal = getSubtotal();
  const result = DB.applyOffer(code, subtotal);

  if (result.valid) {
    state.appliedOffer = result.offer;
    state.discountAmount = result.discount;
    msgEl.className = 'offer-msg success';
    msgEl.textContent = result.message;
  } else {
    state.appliedOffer = null;
    state.discountAmount = 0;
    msgEl.className = 'offer-msg error';
    msgEl.textContent = result.message;
  }
  updateTotalDisplay();
}

function resetOffer() {
  if (state.appliedOffer) {
    // Re-apply offer to updated total
    const subtotal = getSubtotal();
    const result = DB.applyOffer(state.appliedOffer.code, subtotal);
    if (result.valid) {
      state.discountAmount = result.discount;
    } else {
      state.appliedOffer = null;
      state.discountAmount = 0;
      document.getElementById('offer-msg').className = 'offer-msg';
    }
  }
  updateTotalDisplay();
}

// ==================== MOBILE CART ====================
function toggleMobileCart() {
  const sidebar = document.getElementById('cart-sidebar');
  sidebar.classList.toggle('mobile-open');
  sidebar.classList.toggle('mobile-hidden', !sidebar.classList.contains('mobile-open'));
}
function openMobileCart() {
  const sidebar = document.getElementById('cart-sidebar');
  sidebar.classList.add('mobile-open');
  sidebar.classList.remove('mobile-hidden');
}

// ==================== PLACE ORDER ====================
function placeOrder() {
  const items = Object.values(state.cart);
  if (items.length === 0) {
    alert('Please add at least one item to your cart!');
    return;
  }

  const subtotal = getSubtotal();
  const total = Math.max(0, subtotal - (state.discountAmount || 0));

  const orderData = {
    customerName: state.customer.name,
    customerMobile: state.customer.mobile,
    orderType: state.customer.orderType,
    tableNumber: state.customer.tableNumber,
    items: items.map(ci => ({
      id: ci.item.id,
      name: ci.item.name,
      price: ci.item.price,
      qty: ci.qty,
      subtotal: ci.item.price * ci.qty,
    })),
    subtotal,
    discount: state.discountAmount || 0,
    offerCode: state.appliedOffer ? state.appliedOffer.code : null,
    total,
    itemCount: items.reduce((s, ci) => s + ci.qty, 0),
  };

  const order = DB.createOrder(orderData);
  showConfirmation(order);
}

function showConfirmation(order) {
  document.getElementById('confirm-order-id').textContent = order.id;

  document.getElementById('confirm-details').innerHTML = `
    <div class="confirm-detail-row">
      <span class="confirm-detail-label">Customer</span>
      <span class="confirm-detail-value">${order.customerName}</span>
    </div>
    <div class="confirm-detail-row">
      <span class="confirm-detail-label">Mobile</span>
      <span class="confirm-detail-value">${order.customerMobile}</span>
    </div>
    <div class="confirm-detail-row">
      <span class="confirm-detail-label">Order Type</span>
      <span class="confirm-detail-value">${order.orderType}${order.tableNumber ? ' — Table ' + order.tableNumber : ''}</span>
    </div>
    <div class="confirm-detail-row">
      <span class="confirm-detail-label">Time</span>
      <span class="confirm-detail-value">${new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
    </div>
  `;

  let itemsHtml = '<div class="confirm-items-title">Items Ordered</div>';
  order.items.forEach(i => {
    itemsHtml += `<div class="confirm-item-row"><span>${i.name} × ${i.qty}</span><span>₹${i.subtotal}</span></div>`;
  });
  if (order.discount > 0) {
    itemsHtml += `<div class="confirm-item-row" style="color:var(--success)"><span>Discount (${order.offerCode})</span><span>-₹${order.discount}</span></div>`;
  }
  itemsHtml += `<div class="confirm-total-row"><span>Total Paid</span><span>₹${order.total}</span></div>`;
  document.getElementById('confirm-items').innerHTML = itemsHtml;

  goToStep('confirm');
}

function startNewOrder() {
  state.cart = {};
  state.appliedOffer = null;
  state.discountAmount = 0;
  updateNavBadge();
  goToStep('info');
}

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
  // Check if settings say restaurant is closed
  const settings = DB.getSettings();
  // (Could show a banner if !settings.isOpen)
});
