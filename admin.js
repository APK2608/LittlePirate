/* ============================================================
   LITTLE PIRATE — Admin Dashboard Logic
   Auth, CRUD, Order Management, Stats
   ============================================================ */

// ==================== AUTH ====================
function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const admin = DB.adminLogin(username, password);

  if (admin) {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('admin-layout').classList.add('visible');
    document.getElementById('admin-name').textContent = admin.name;
    document.getElementById('admin-avatar').textContent = admin.name.charAt(0).toUpperCase();
    initDashboard();
    startPolling();
  } else {
    document.getElementById('login-error').classList.add('show');
  }
}

function handleLogout() {
  DB.adminLogout();
  location.reload();
}

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
  if (DB.isAdminLoggedIn()) {
    const session = DB.getAdminSession();
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('admin-layout').classList.add('visible');
    if (session && session.name) {
      document.getElementById('admin-name').textContent = session.name;
      document.getElementById('admin-avatar').textContent = session.name.charAt(0).toUpperCase();
    }
    initDashboard();
    startPolling();
  }

  // Populate menu category filter dropdowns
  populateCategorySelects();

  // Clock
  updateClock();
  setInterval(updateClock, 1000);

  // Load settings form
  loadSettingsForm();
});

function updateClock() {
  const now = new Date();
  const el = document.getElementById('topbar-time');
  if (el) el.textContent = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function populateCategorySelects() {
  const cats = DB.MENU_CATEGORIES;
  const filterSel = document.getElementById('menu-cat-filter');
  const itemCatSel = document.getElementById('item-cat');

  cats.forEach(c => {
    const opt1 = new Option(`${c.icon} ${c.name}`, c.id);
    filterSel.appendChild(opt1);
    const opt2 = new Option(`${c.icon} ${c.name}`, c.id);
    itemCatSel.appendChild(opt2);
  });
}

// ==================== TABS ====================
const TABS = {
  dashboard: '📊 Dashboard',
  orders: '📋 Orders',
  menu: '🍽️ Menu Items',
  offers: '🎁 Offers',
  customers: '👥 Customers',
  settings: '⚙️ Settings',
};

function switchTab(tab) {
  // Update nav
  document.querySelectorAll('.nav-item').forEach(b => {
    b.classList.remove('active');
    if (b.id === 'nav-' + tab) b.classList.add('active');
  });
  // Update panels
  document.querySelectorAll('.tab-panel').forEach(p => {
    p.classList.remove('active');
    if (p.id === 'tab-' + tab) p.classList.add('active');
  });
  // Update topbar title
  document.getElementById('topbar-title').textContent = TABS[tab] || '';

  // Render tab content
  if (tab === 'dashboard') initDashboard();
  else if (tab === 'orders') renderOrdersTable();
  else if (tab === 'menu') renderMenuTable();
  else if (tab === 'offers') renderOffers();
  else if (tab === 'customers') renderCustomers();
  else if (tab === 'settings') loadSettingsForm();

  // Close sidebar on mobile
  if (window.innerWidth < 900) {
    document.getElementById('admin-sidebar').classList.remove('open');
  }
}

function toggleSidebar() {
  document.getElementById('admin-sidebar').classList.toggle('open');
}

// ==================== DASHBOARD ====================
function initDashboard() {
  renderStats();
  renderRecentOrdersWidget();
  renderActiveOffersWidget();
  updateActiveBadge();
}

function renderStats() {
  const stats = DB.getOrderStats();
  document.getElementById('stats-grid').innerHTML = `
    <div class="stat-card">
      <div class="stat-card-glow primary"></div>
      <span class="stat-card-icon">📋</span>
      <div class="stat-card-value primary">${stats.total}</div>
      <div class="stat-card-label">Total Orders</div>
    </div>
    <div class="stat-card">
      <div class="stat-card-glow warning"></div>
      <span class="stat-card-icon">🔥</span>
      <div class="stat-card-value warning">${stats.active}</div>
      <div class="stat-card-label">Active Orders</div>
    </div>
    <div class="stat-card">
      <div class="stat-card-glow success"></div>
      <span class="stat-card-icon">✅</span>
      <div class="stat-card-value success">${stats.completed}</div>
      <div class="stat-card-label">Completed</div>
    </div>
    <div class="stat-card">
      <div class="stat-card-glow info"></div>
      <span class="stat-card-icon">💰</span>
      <div class="stat-card-value info">₹${stats.revenue.toLocaleString('en-IN')}</div>
      <div class="stat-card-label">Total Revenue</div>
    </div>
  `;
}

function renderRecentOrdersWidget() {
  const orders = DB.getOrders().slice(0, 8);
  const el = document.getElementById('recent-orders-widget');
  if (orders.length === 0) {
    el.innerHTML = '<div class="empty-state" style="padding:2rem"><div class="empty-state-icon">📋</div><div class="empty-state-text">No orders yet</div></div>';
    return;
  }
  el.innerHTML = orders.map(o => `
    <div class="recent-order-row" onclick="openOrderModal('${o.id}')">
      <div class="recent-order-id">${o.id}</div>
      <div class="recent-order-name">${o.customerName}</div>
      <span class="status-badge ${o.status.toLowerCase()}">
        <span class="status-dot"></span>${o.status}
      </span>
      <div class="recent-order-total">₹${o.total}</div>
    </div>
  `).join('');
}

function renderActiveOffersWidget() {
  const offers = DB.getActiveOffers().filter(o => o.code);
  const el = document.getElementById('active-offers-widget');
  if (offers.length === 0) {
    el.innerHTML = '<div class="empty-state" style="padding:2rem"><div class="empty-state-icon">🎁</div><div class="empty-state-text">No active offers</div></div>';
    return;
  }
  el.innerHTML = offers.map(o => `
    <div class="recent-order-row">
      <div class="recent-order-id" style="color:var(--accent)">${o.code}</div>
      <div class="recent-order-name">${o.name}</div>
      <div class="recent-order-total" style="color:var(--success)">${o.type === 'percent' ? o.value + '%' : '₹' + o.value} off</div>
    </div>
  `).join('');
}

function updateActiveBadge() {
  const stats = DB.getOrderStats();
  const badge = document.getElementById('active-orders-badge');
  if (stats.active > 0) {
    badge.textContent = stats.active;
    badge.style.display = 'flex';
  } else {
    badge.style.display = 'none';
  }
}

// ==================== ORDERS ==================== 
function renderOrdersTable() {
  const searchQ = (document.getElementById('order-search').value || '').toLowerCase();
  const statusFilter = document.getElementById('order-status-filter').value;
  const typeFilter = document.getElementById('order-type-filter').value;

  let orders = DB.getOrders();
  if (statusFilter) orders = orders.filter(o => o.status === statusFilter);
  if (typeFilter) orders = orders.filter(o => o.orderType === typeFilter);
  if (searchQ) {
    orders = orders.filter(o =>
      o.id.toLowerCase().includes(searchQ) ||
      o.customerName.toLowerCase().includes(searchQ) ||
      o.customerMobile.includes(searchQ)
    );
  }

  const tbody = document.getElementById('orders-tbody');
  const emptyEl = document.getElementById('orders-empty');

  if (orders.length === 0) {
    tbody.innerHTML = '';
    emptyEl.style.display = 'block';
    document.querySelector('.table-wrap').style.display = 'none';
    return;
  }
  emptyEl.style.display = 'none';
  document.querySelector('#tab-orders .table-wrap').style.display = 'block';

  tbody.innerHTML = orders.map(o => `
    <tr>
      <td><strong style="color:var(--primary)">${o.id}</strong></td>
      <td>${o.customerName}</td>
      <td>${o.customerMobile}</td>
      <td>${o.orderType}${o.tableNumber ? ' · T' + o.tableNumber : ''}</td>
      <td>${o.itemCount} item${o.itemCount !== 1 ? 's' : ''}</td>
      <td><strong>₹${o.total}</strong></td>
      <td>
        <span class="status-badge ${o.status.toLowerCase()}">
          <span class="status-dot"></span>${o.status}
        </span>
      </td>
      <td style="color:var(--text-muted);font-size:0.78rem">${formatTime(o.createdAt)}</td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-ghost btn-sm btn-icon" onclick="openOrderModal('${o.id}')" title="View Details">👁</button>
          <select class="status-select" onchange="updateStatus('${o.id}', this.value)" title="Change Status">
            ${DB.ORDER_STATUSES.map(s => `<option value="${s}" ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
          <button class="btn btn-danger btn-sm btn-icon" onclick="deleteOrderConfirm('${o.id}')" title="Delete">🗑</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function updateStatus(id, status) {
  DB.updateOrderStatus(id, status);
  renderOrdersTable();
  updateActiveBadge();
  renderStats();
}

function refreshOrders() {
  renderOrdersTable();
  renderStats();
  updateActiveBadge();
}

function openOrderModal(id) {
  const order = DB.getOrderById(id);
  if (!order) return;

  document.getElementById('modal-order-id').textContent = order.id;

  let html = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1.25rem">
      <div>
        <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.25rem">CUSTOMER</div>
        <div style="font-weight:700">${order.customerName}</div>
        <div style="color:var(--text-secondary);font-size:0.85rem">${order.customerMobile}</div>
      </div>
      <div>
        <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.25rem">ORDER TYPE</div>
        <div style="font-weight:700">${order.orderType}${order.tableNumber ? ' — Table ' + order.tableNumber : ''}</div>
        <div style="color:var(--text-muted);font-size:0.82rem">${new Date(order.createdAt).toLocaleString('en-IN')}</div>
      </div>
    </div>

    <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:1.25rem">
      <span style="font-size:0.8rem;color:var(--text-muted)">Current Status:</span>
      <span class="status-badge ${order.status.toLowerCase()}">
        <span class="status-dot"></span>${order.status}
      </span>
      <select class="status-select" onchange="updateStatus('${order.id}', this.value)">
        ${DB.ORDER_STATUSES.map(s => `<option value="${s}" ${s === order.status ? 'selected' : ''}>${s}</option>`).join('')}
      </select>
    </div>

    <div style="font-size:0.8rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);margin-bottom:0.5rem">Items</div>
    <div class="order-items-list">
      ${order.items.map(i => `
        <div class="order-item-row">
          <div>
            <div class="order-item-name">${i.name}</div>
            <div class="order-item-qty">₹${i.price} × ${i.qty}</div>
          </div>
          <div class="order-item-price">₹${i.subtotal}</div>
        </div>
      `).join('')}
    </div>

    <div style="margin-top:0.75rem;background:var(--bg-card2);border-radius:8px;padding:0.75rem">
      <div style="display:flex;justify-content:space-between;font-size:0.85rem;color:var(--text-secondary);margin-bottom:0.3rem">
        <span>Subtotal</span><span>₹${order.subtotal}</span>
      </div>
      ${order.discount > 0 ? `<div style="display:flex;justify-content:space-between;font-size:0.85rem;color:var(--success);margin-bottom:0.3rem">
        <span>Discount (${order.offerCode})</span><span>-₹${order.discount}</span>
      </div>` : ''}
      <div class="order-total-row"><span>Total</span><span>₹${order.total}</span></div>
    </div>
  `;

  document.getElementById('order-modal-body').innerHTML = html;
  openModal('order-modal');
}

function deleteOrderConfirm(id) {
  showConfirmModal('Are you sure you want to delete Order ' + id + '? This cannot be undone.', () => {
    DB.deleteOrder(id);
    renderOrdersTable();
    renderStats();
    updateActiveBadge();
  });
}

// ==================== MENU MANAGEMENT ====================
let editingItemId = null;

function renderMenuTable() {
  const searchQ = (document.getElementById('menu-item-search').value || '').toLowerCase();
  const catFilter = document.getElementById('menu-cat-filter').value;
  const categories = DB.getFullMenu();

  let allItems = [];
  categories.forEach(cat => {
    cat.items.forEach(item => {
      allItems.push({ ...item, categoryId: cat.id, categoryName: cat.name, categoryIcon: cat.icon });
    });
  });

  if (catFilter) allItems = allItems.filter(i => i.categoryId === catFilter);
  if (searchQ) allItems = allItems.filter(i => i.name.toLowerCase().includes(searchQ));

  const tbody = document.getElementById('menu-tbody');
  if (allItems.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-muted)">No items found</td></tr>`;
    return;
  }

  tbody.innerHTML = allItems.map(item => `
    <tr>
      <td><strong>${item.name}</strong></td>
      <td><span style="font-size:0.85rem">${item.categoryIcon} ${item.categoryName}</span></td>
      <td style="color:var(--text-secondary);font-size:0.85rem">${item.subtitle || '—'}</td>
      <td><strong style="color:var(--primary)">₹${item.price}</strong></td>
      <td>${item.isAddon ? '<span style="font-size:0.75rem;background:rgba(255,209,102,0.1);color:var(--accent);border:1px solid rgba(255,209,102,0.2);padding:2px 7px;border-radius:4px">Add-on</span>' : '<span style="font-size:0.75rem;color:var(--text-muted)">Regular</span>'}</td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-ghost btn-sm" onclick="openEditItemModal('${item.id}')">✎ Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteItemConfirm('${item.id}')">🗑</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openAddItemModal() {
  editingItemId = null;
  document.getElementById('item-modal-title').textContent = '➕ Add Menu Item';
  document.getElementById('item-name').value = '';
  document.getElementById('item-subtitle').value = '';
  document.getElementById('item-price').value = '';
  document.getElementById('item-isaddon').checked = false;
  document.getElementById('item-cat').value = DB.MENU_CATEGORIES[0].id;
  openModal('item-modal');
}

function openEditItemModal(id) {
  const item = DB.getAllItems().find(i => i.id === id) || DB.getCustomItems().find(i => i.id === id);
  if (!item) return;
  editingItemId = id;
  document.getElementById('item-modal-title').textContent = '✎ Edit Menu Item';
  document.getElementById('item-name').value = item.name;
  document.getElementById('item-subtitle').value = item.subtitle || '';
  document.getElementById('item-price').value = item.price;
  document.getElementById('item-isaddon').checked = !!item.isAddon;
  if (item.categoryId) document.getElementById('item-cat').value = item.categoryId;
  openModal('item-modal');
}

function saveMenuItem() {
  const name = document.getElementById('item-name').value.trim();
  const subtitle = document.getElementById('item-subtitle').value.trim();
  const price = parseFloat(document.getElementById('item-price').value);
  const isAddon = document.getElementById('item-isaddon').checked;
  const catId = document.getElementById('item-cat').value;

  if (!name) { alert('Item name is required.'); return; }
  if (isNaN(price) || price < 0) { alert('Valid price is required.'); return; }

  if (editingItemId) {
    DB.updateMenuItem(editingItemId, { name, subtitle, price, isAddon });
  } else {
    DB.addMenuItem(catId, { name, subtitle, price, isAddon });
  }

  closeModal('item-modal');
  renderMenuTable();
}

function deleteItemConfirm(id) {
  const item = DB.getAllItems().find(i => i.id === id);
  const name = item ? item.name : id;
  showConfirmModal(`Delete "${name}"? This cannot be undone.`, () => {
    DB.deleteMenuItem(id);
    renderMenuTable();
  });
}

// ==================== OFFERS ====================
let editingOfferId = null;

function renderOffers() {
  const offers = DB.getOffers();
  const grid = document.getElementById('offers-grid');
  const emptyEl = document.getElementById('offers-empty');

  if (offers.length === 0) {
    grid.innerHTML = '';
    emptyEl.style.display = 'block';
    return;
  }
  emptyEl.style.display = 'none';

  grid.innerHTML = offers.map(o => `
    <div class="offer-card">
      <div class="offer-card-icon">🎁</div>
      <div class="offer-card-body">
        <div class="offer-card-code">${o.code || '—'}</div>
        <div class="offer-card-name">${o.name}</div>
        <div class="offer-card-desc">${o.description || ''}</div>
        <div class="offer-card-meta">
          <span class="offer-meta-tag">${o.type === 'percent' ? o.value + '% off' : '₹' + o.value + ' off'}</span>
          ${o.minOrder ? `<span class="offer-meta-tag">Min ₹${o.minOrder}</span>` : ''}
          ${o.maxDiscount ? `<span class="offer-meta-tag">Max ₹${o.maxDiscount}</span>` : ''}
          ${o.expiresAt ? `<span class="offer-meta-tag">Exp: ${new Date(o.expiresAt).toLocaleDateString('en-IN')}</span>` : ''}
        </div>
      </div>
      <div class="offer-card-actions">
        <label class="toggle-switch" title="${o.active ? 'Active' : 'Inactive'}">
          <input type="checkbox" ${o.active ? 'checked' : ''} onchange="toggleOffer('${o.id}', this.checked)">
          <span class="toggle-slider"></span>
        </label>
        <button class="btn btn-ghost btn-sm btn-icon" onclick="openEditOfferModal('${o.id}')" title="Edit">✎</button>
        <button class="btn btn-danger btn-sm btn-icon" onclick="deleteOfferConfirm('${o.id}')" title="Delete">🗑</button>
      </div>
    </div>
  `).join('');
}

function openAddOfferModal() {
  editingOfferId = null;
  document.getElementById('offer-modal-title').textContent = '🎁 Create Offer';
  document.getElementById('offer-name').value = '';
  document.getElementById('offer-code').value = '';
  document.getElementById('offer-desc').value = '';
  document.getElementById('offer-type').value = 'percent';
  document.getElementById('offer-value').value = '';
  document.getElementById('offer-minorder').value = '';
  document.getElementById('offer-maxdiscount').value = '';
  document.getElementById('offer-expires').value = '';
  document.getElementById('offer-active').checked = true;
  toggleOfferFields();
  openModal('offer-modal');
}

function openEditOfferModal(id) {
  const offer = DB.getOffers().find(o => o.id === id);
  if (!offer) return;
  editingOfferId = id;
  document.getElementById('offer-modal-title').textContent = '✎ Edit Offer';
  document.getElementById('offer-name').value = offer.name;
  document.getElementById('offer-code').value = offer.code || '';
  document.getElementById('offer-desc').value = offer.description || '';
  document.getElementById('offer-type').value = offer.type;
  document.getElementById('offer-value').value = offer.value;
  document.getElementById('offer-minorder').value = offer.minOrder || '';
  document.getElementById('offer-maxdiscount').value = offer.maxDiscount || '';
  document.getElementById('offer-expires').value = offer.expiresAt ? offer.expiresAt.slice(0, 16) : '';
  document.getElementById('offer-active').checked = !!offer.active;
  toggleOfferFields();
  openModal('offer-modal');
}

function toggleOfferFields() {
  const type = document.getElementById('offer-type').value;
  document.getElementById('offer-maxdiscount-group').style.display = type === 'percent' ? 'block' : 'none';
}

function saveOffer() {
  const name = document.getElementById('offer-name').value.trim();
  const code = document.getElementById('offer-code').value.trim().toUpperCase();
  const desc = document.getElementById('offer-desc').value.trim();
  const type = document.getElementById('offer-type').value;
  const value = parseFloat(document.getElementById('offer-value').value);
  const minOrder = parseFloat(document.getElementById('offer-minorder').value) || 0;
  const maxDiscount = parseFloat(document.getElementById('offer-maxdiscount').value) || 0;
  const expiresAt = document.getElementById('offer-expires').value || null;
  const active = document.getElementById('offer-active').checked;

  if (!name) { alert('Offer name required.'); return; }
  if (isNaN(value) || value <= 0) { alert('Discount value required.'); return; }

  const data = { name, code, description: desc, type, value, minOrder, maxDiscount, expiresAt, active };

  if (editingOfferId) {
    DB.updateOffer(editingOfferId, data);
  } else {
    DB.createOffer(data);
  }

  closeModal('offer-modal');
  renderOffers();
  renderActiveOffersWidget();
}

function toggleOffer(id, active) {
  DB.updateOffer(id, { active });
  renderOffers();
}

function deleteOfferConfirm(id) {
  const offer = DB.getOffers().find(o => o.id === id);
  showConfirmModal(`Delete offer "${offer ? offer.name : id}"?`, () => {
    DB.deleteOffer(id);
    renderOffers();
  });
}

// ==================== CUSTOMERS ====================
function renderCustomers() {
  const searchQ = (document.getElementById('customer-search').value || '').toLowerCase();
  let customers = DB.getCustomers();
  if (searchQ) {
    customers = customers.filter(c =>
      (c.name || '').toLowerCase().includes(searchQ) ||
      (c.mobile || '').includes(searchQ)
    );
  }

  const grid = document.getElementById('customers-grid');
  const emptyEl = document.getElementById('customers-empty');

  if (customers.length === 0) {
    grid.innerHTML = '';
    emptyEl.style.display = 'block';
    return;
  }
  emptyEl.style.display = 'none';

  grid.innerHTML = customers.map(c => {
    const orders = DB.getCustomerOrders(c.mobile);
    const totalSpent = orders.filter(o => o.status === 'Completed').reduce((s, o) => s + (o.total || 0), 0);
    return `
      <div class="customer-card" onclick="openCustomerModal('${c.mobile}')">
        <div class="customer-avatar-lg">${(c.name || '?').charAt(0).toUpperCase()}</div>
        <div class="customer-info">
          <div class="customer-name">${c.name}</div>
          <div class="customer-mobile">📱 ${c.mobile}</div>
          <div class="customer-stats">
            <span class="customer-stat-pill">📋 ${orders.length} order${orders.length !== 1 ? 's' : ''}</span>
            ${totalSpent > 0 ? `<span class="customer-stat-pill">💰 ₹${totalSpent}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function openCustomerModal(mobile) {
  const customers = DB.getCustomers();
  const customer = customers.find(c => c.mobile === mobile);
  if (!customer) return;

  const orders = DB.getCustomerOrders(mobile);
  document.getElementById('customer-modal-name').textContent = customer.name;

  const totalSpent = orders.filter(o => o.status === 'Completed').reduce((s, o) => s + (o.total || 0), 0);

  let html = `
    <div style="display:flex;gap:1rem;margin-bottom:1.25rem;flex-wrap:wrap">
      <div style="flex:1;min-width:150px;background:var(--bg-card2);border-radius:8px;padding:1rem">
        <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.3rem">Mobile</div>
        <div style="font-weight:700">${customer.mobile}</div>
      </div>
      <div style="flex:1;min-width:150px;background:var(--bg-card2);border-radius:8px;padding:1rem">
        <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.3rem">Total Orders</div>
        <div style="font-weight:700;color:var(--primary)">${orders.length}</div>
      </div>
      <div style="flex:1;min-width:150px;background:var(--bg-card2);border-radius:8px;padding:1rem">
        <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.3rem">Total Spent</div>
        <div style="font-weight:700;color:var(--success)">₹${totalSpent}</div>
      </div>
    </div>
    <div style="font-size:0.8rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);margin-bottom:0.75rem">Order History</div>
  `;

  if (orders.length === 0) {
    html += '<div class="empty-state"><div class="empty-state-icon">📋</div><div class="empty-state-text">No orders yet</div></div>';
  } else {
    html += orders.map(o => `
      <div style="background:var(--bg-card2);border:1px solid var(--border);border-radius:8px;padding:0.9rem;margin-bottom:0.5rem;cursor:pointer" onclick="closeModal('customer-modal');openOrderModal('${o.id}')">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.4rem">
          <strong style="color:var(--primary)">${o.id}</strong>
          <span class="status-badge ${o.status.toLowerCase()}"><span class="status-dot"></span>${o.status}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.82rem;color:var(--text-secondary)">
          <span>${o.orderType}${o.tableNumber ? ' · Table ' + o.tableNumber : ''} · ${o.itemCount} items</span>
          <strong style="color:var(--text-primary)">₹${o.total}</strong>
        </div>
        <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.2rem">${new Date(o.createdAt).toLocaleString('en-IN')}</div>
      </div>
    `).join('');
  }

  document.getElementById('customer-modal-body').innerHTML = html;
  openModal('customer-modal');
}

// ==================== SETTINGS ====================
function loadSettingsForm() {
  const s = DB.getSettings();
  document.getElementById('s-name').value = s.restaurantName || '';
  document.getElementById('s-phone').value = s.phone || '';
  document.getElementById('s-address').value = s.address || '';
  document.getElementById('s-open').value = s.openTime || '';
  document.getElementById('s-close').value = s.closeTime || '';
  document.getElementById('s-gst').value = s.gstPercent || 0;
  document.getElementById('s-delivery').value = s.deliveryCharge || 0;
  document.getElementById('s-isopen').checked = s.isOpen !== false;
}

function saveSettings(e) {
  e.preventDefault();
  DB.saveSettings({
    restaurantName: document.getElementById('s-name').value.trim(),
    phone: document.getElementById('s-phone').value.trim(),
    address: document.getElementById('s-address').value.trim(),
    openTime: document.getElementById('s-open').value.trim(),
    closeTime: document.getElementById('s-close').value.trim(),
    gstPercent: parseFloat(document.getElementById('s-gst').value) || 0,
    deliveryCharge: parseFloat(document.getElementById('s-delivery').value) || 0,
    isOpen: document.getElementById('s-isopen').checked,
  });
  showToast('✅ Settings saved!');
}

// ==================== CHANGE PASSWORD ====================
function changeAdminPassword() {
  const current  = document.getElementById('pw-current').value;
  const newPw    = document.getElementById('pw-new').value;
  const confirm  = document.getElementById('pw-confirm').value;
  const msgEl    = document.getElementById('pw-msg');

  function showPwMsg(text, success) {
    msgEl.textContent = text;
    msgEl.style.display = 'block';
    msgEl.style.background = success ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)';
    msgEl.style.color = success ? 'var(--success)' : 'var(--danger)';
    msgEl.style.border = success ? '1px solid rgba(34,197,94,0.25)' : '1px solid rgba(239,68,68,0.25)';
  }

  // Verify current password
  const session = DB.getAdminSession();
  const admins = JSON.parse(localStorage.getItem('lp_admins') || '[]');
  const admin = admins.find(a => a.id === session.adminId);

  if (!admin || admin.password !== current) {
    showPwMsg('❌ Current password is incorrect.', false);
    return;
  }
  if (newPw.length < 6) {
    showPwMsg('❌ New password must be at least 6 characters.', false);
    return;
  }
  if (newPw !== confirm) {
    showPwMsg('❌ New passwords do not match.', false);
    return;
  }

  // Update password in localStorage
  admin.password = newPw;
  localStorage.setItem('lp_admins', JSON.stringify(admins));

  // Clear fields
  document.getElementById('pw-current').value = '';
  document.getElementById('pw-new').value = '';
  document.getElementById('pw-confirm').value = '';

  showPwMsg('✅ Password updated successfully!', true);
  showToast('🔑 Admin password changed!');
}

// ==================== UTILITIES ====================
function formatTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) +
    ' · ' + d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

function openModal(id) {
  document.getElementById(id).classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
}

// Close modals on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});
// Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.active').forEach(m => closeModal(m.id));
  }
});

let confirmCallback = null;
function showConfirmModal(msg, callback) {
  document.getElementById('confirm-modal-msg').textContent = msg;
  confirmCallback = callback;
  openModal('confirm-modal');
}
document.getElementById('confirm-modal-ok').addEventListener('click', () => {
  if (confirmCallback) { confirmCallback(); confirmCallback = null; }
  closeModal('confirm-modal');
});

function showToast(msg) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position:fixed;bottom:1.5rem;right:1.5rem;z-index:9999;
    background:var(--bg-card);border:1px solid var(--border);
    color:var(--text-primary);font-family:'Outfit',sans-serif;
    font-size:0.9rem;font-weight:600;
    padding:0.75rem 1.25rem;border-radius:10px;
    box-shadow:0 8px 30px rgba(0,0,0,0.4);
    animation:slideUp 0.3s ease;
  `;
  toast.textContent = msg;
  document.body.appendChild(toast);

  const style = document.createElement('style');
  style.textContent = '@keyframes slideUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}';
  document.head.appendChild(style);

  setTimeout(() => { toast.remove(); style.remove(); }, 3000);
}

// ==================== POLLING (Live Order Updates) ====================
let pollInterval;
function startPolling() {
  clearInterval(pollInterval);
  pollInterval = setInterval(() => {
    updateActiveBadge();
    // If on orders tab, silently refresh
    const ordersTab = document.getElementById('tab-orders');
    if (ordersTab && ordersTab.classList.contains('active')) {
      renderOrdersTable();
    }
    // If on dashboard, refresh stats
    const dashTab = document.getElementById('tab-dashboard');
    if (dashTab && dashTab.classList.contains('active')) {
      renderStats();
      renderRecentOrdersWidget();
    }
  }, 5000); // Every 5 seconds
}
