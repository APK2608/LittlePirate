/* ============================================================
   LITTLE PIRATE — Shared Database Layer (LocalStorage)
   All menu data, CRUD operations, auth
   ============================================================ */

const DB = (() => {

  // ==================== CONSTANTS ====================
  const KEYS = {
    ORDERS: 'lp_orders',
    CUSTOMERS: 'lp_customers',
    MENU_OVERRIDES: 'lp_menu_overrides',
    OFFERS: 'lp_offers',
    SETTINGS: 'lp_settings',
    ADMIN_SESSION: 'lp_admin_session',
    ADMINS: 'lp_admins',
    ORDER_COUNTER: 'lp_order_counter',
  };

  // ==================== DEFAULT ADMIN ====================
  function initAdmins() {
    const existing = _get(KEYS.ADMINS);
    if (!existing) {
      _set(KEYS.ADMINS, [
        { id: 'admin1', username: 'admin', password: 'pirate123', name: 'Captain Admin', role: 'superadmin' }
      ]);
    }
  }

  // ==================== MENU DATA ====================
  const MENU_CATEGORIES = [
    {
      id: 'shawarma',
      name: 'Shawarma',
      icon: '🌯',
      items: [
        { id: 'sw01', name: 'Classic Roll', subtitle: 'Sweet', price: 110 },
        { id: 'sw02', name: 'Classic Plate', subtitle: 'Sweet', price: 150 },
        { id: 'sw03', name: 'Mexican Roll', subtitle: 'Spicy & Customize', price: 120 },
        { id: 'sw04', name: 'Mexican Plate', subtitle: 'Spicy & Customize', price: 160 },
        { id: 'sw05', name: 'Moroccan Roll', subtitle: 'Chicken + Veg Added', price: 120 },
        { id: 'sw06', name: 'Moroccan Plate', subtitle: 'Chicken + Veg Added', price: 160 },
        { id: 'sw07', name: 'Peri Peri Roll', subtitle: 'Spicy', price: 130 },
        { id: 'sw08', name: 'Peri Peri Plate', subtitle: 'Spicy', price: 160 },
        { id: 'sw09', name: 'Cheese Fire Mug Shawarma', subtitle: '', price: 175 },
        { id: 'sw10', name: 'Crispy Chicken Shawarma Roll', subtitle: '', price: 140 },
        { id: 'sw11', name: 'Crispy Chicken Shawarma Plate', subtitle: '', price: 170 },
        { id: 'sw12', name: 'Jumbo Shawarma', subtitle: '', price: 200 },
        { id: 'sw13', name: 'Jumbo Shawarma Plate', subtitle: '', price: 160 },
        { id: 'sw14', name: 'Extra Kuboos', subtitle: 'Add-on', price: 15, isAddon: true },
        { id: 'sw15', name: 'Extra Mayonnaise', subtitle: 'Add-on', price: 15, isAddon: true },
      ]
    },
    {
      id: 'bbq',
      name: 'BBQ',
      icon: '🔥',
      items: [
        { id: 'bbq01', name: 'Pepper BBQ — Quarter', subtitle: '2 pcs', price: 140 },
        { id: 'bbq02', name: 'Pepper BBQ — Half', subtitle: '4 pcs', price: 260 },
        { id: 'bbq03', name: 'Pepper BBQ — Full', subtitle: '8 pcs', price: 490 },
        { id: 'bbq04', name: 'Chilli BBQ — Quarter', subtitle: '2 pcs', price: 140 },
        { id: 'bbq05', name: 'Chilli BBQ — Half', subtitle: '4 pcs', price: 260 },
        { id: 'bbq06', name: 'Chilli BBQ — Full', subtitle: '8 pcs', price: 490 },
        { id: 'bbq07', name: 'Al Faham BBQ — Quarter', subtitle: '2 pcs', price: 140 },
        { id: 'bbq08', name: 'Al Faham BBQ — Half', subtitle: '4 pcs', price: 260 },
        { id: 'bbq09', name: 'Al Faham BBQ — Full', subtitle: '8 pcs', price: 490 },
      ]
    },
    {
      id: 'grillchicken',
      name: 'Grill Chicken',
      icon: '🍗',
      items: [
        { id: 'gc01', name: 'Grill Chicken Quarter', subtitle: '2 pcs', price: 120 },
        { id: 'gc02', name: 'Grill Chicken Half', subtitle: '4 pcs', price: 220 },
        { id: 'gc03', name: 'Grill Chicken Full', subtitle: '8 pcs', price: 420 },
      ]
    },
    {
      id: 'burgers',
      name: 'Burgers',
      icon: '🍔',
      items: [
        { id: 'bu01', name: 'Veg Cheese Burger', subtitle: '', price: 110 },
        { id: 'bu02', name: 'Paneer Burger', subtitle: '', price: 130 },
        { id: 'bu03', name: 'Tandoori Paneer Burger', subtitle: '', price: 150 },
        { id: 'bu04', name: 'Chicken Cheese Burger', subtitle: '', price: 130 },
        { id: 'bu05', name: 'Crispy Chicken Burger', subtitle: '', price: 140 },
        { id: 'bu06', name: 'Mexican Grill Chicken Burger', subtitle: '', price: 170 },
        { id: 'bu07', name: 'Extra Cheese', subtitle: 'Add-on', price: 20, isAddon: true },
        { id: 'bu08', name: 'Extra Spicy Mayonnaise', subtitle: 'Add-on', price: 15, isAddon: true },
      ]
    },
    {
      id: 'momos',
      name: 'Momos',
      icon: '🥟',
      items: [
        { id: 'mo01', name: 'Chicken Steam Momos', subtitle: '5 pcs', price: 120 },
        { id: 'mo02', name: 'Chicken Fried Momos', subtitle: '5 pcs', price: 120 },
        { id: 'mo03', name: 'Chicken Kothe Momos', subtitle: '5 pcs', price: 130 },
        { id: 'mo04', name: 'Veg Fried Momos', subtitle: '5 pcs', price: 100 },
        { id: 'mo05', name: 'Paneer Steam Momos', subtitle: '5 pcs', price: 120 },
        { id: 'mo06', name: 'Paneer Fried Momos', subtitle: '5 pcs', price: 120 },
      ]
    },
    {
      id: 'crispychicken',
      name: 'Crispy Fried Chicken',
      icon: '🍿',
      items: [
        { id: 'cf01', name: 'Chicken Nuggets', subtitle: '5 pcs', price: 90 },
        { id: 'cf02', name: 'Chicken Popcorn', subtitle: '12 pcs', price: 150 },
        { id: 'cf03', name: 'Chicken Lollipop', subtitle: '', price: 150 },
        { id: 'cf04', name: 'Chicken Strips', subtitle: '5 pcs', price: 160 },
        { id: 'cf05', name: 'Chicken Wings', subtitle: '8 pcs', price: 140 },
        { id: 'cf06', name: 'Crispy Chicken Leg', subtitle: '2 pcs', price: 70 },
        { id: 'cf07', name: 'Crispy Bucket Chicken', subtitle: '6 pcs', price: 399 },
        { id: 'cf08', name: 'Peri Peri Flavoured Fries', subtitle: 'Add-on', price: 10, isAddon: true },
        { id: 'cf09', name: 'Infused Mayonnaise', subtitle: 'Add-on', price: 20, isAddon: true },
      ]
    },
    {
      id: 'friedrice',
      name: 'Fried Rice',
      icon: '🍚',
      items: [
        { id: 'fr01', name: 'Veg Fried Rice — Regular', subtitle: '', price: 100 },
        { id: 'fr02', name: 'Veg Fried Rice — Large', subtitle: '', price: 120 },
        { id: 'fr03', name: 'Mushroom Fried Rice — Regular', subtitle: '', price: 120 },
        { id: 'fr04', name: 'Mushroom Fried Rice — Large', subtitle: '', price: 140 },
        { id: 'fr05', name: 'Paneer Fried Rice — Regular', subtitle: '', price: 120 },
        { id: 'fr06', name: 'Paneer Fried Rice — Large', subtitle: '', price: 140 },
        { id: 'fr07', name: 'Gobi Fried Rice — Regular', subtitle: '', price: 110 },
        { id: 'fr08', name: 'Gobi Fried Rice — Large', subtitle: '', price: 130 },
        { id: 'fr09', name: 'Egg Fried Rice — Regular', subtitle: '', price: 120 },
        { id: 'fr10', name: 'Egg Fried Rice — Large', subtitle: '', price: 140 },
        { id: 'fr11', name: 'Chicken Fried Rice — Regular', subtitle: '', price: 130 },
        { id: 'fr12', name: 'Chicken Fried Rice — Large', subtitle: '', price: 150 },
      ]
    },
    {
      id: 'noodles',
      name: 'Noodles',
      icon: '🍜',
      items: [
        { id: 'nd01', name: 'Veg Noodles — Regular', subtitle: '', price: 100 },
        { id: 'nd02', name: 'Veg Noodles — Large', subtitle: '', price: 120 },
        { id: 'nd03', name: 'Mushroom Noodles — Regular', subtitle: '', price: 120 },
        { id: 'nd04', name: 'Mushroom Noodles — Large', subtitle: '', price: 140 },
        { id: 'nd05', name: 'Paneer Noodles — Regular', subtitle: '', price: 120 },
        { id: 'nd06', name: 'Paneer Noodles — Large', subtitle: '', price: 140 },
        { id: 'nd07', name: 'Egg Noodles — Regular', subtitle: '', price: 120 },
        { id: 'nd08', name: 'Egg Noodles — Large', subtitle: '', price: 140 },
        { id: 'nd09', name: 'Chicken Noodles — Regular', subtitle: '', price: 130 },
        { id: 'nd10', name: 'Chicken Noodles — Large', subtitle: '', price: 150 },
      ]
    },
    {
      id: 'chinesesides',
      name: 'Chinese Sides',
      icon: '🥘',
      items: [
        { id: 'cs01', name: 'Gobi Manchurian — Dry', subtitle: '', price: 100 },
        { id: 'cs02', name: 'Gobi Manchurian — Gravy', subtitle: '', price: 120 },
        { id: 'cs03', name: 'Chilli Paneer — Dry', subtitle: '', price: 110 },
        { id: 'cs04', name: 'Chilli Paneer — Gravy', subtitle: '', price: 130 },
        { id: 'cs05', name: 'Chilli Mushroom — Dry', subtitle: '', price: 110 },
        { id: 'cs06', name: 'Chilli Mushroom — Gravy', subtitle: '', price: 130 },
        { id: 'cs07', name: 'Chilli Chicken — Dry', subtitle: '', price: 120 },
        { id: 'cs08', name: 'Chilli Chicken — Gravy', subtitle: '', price: 140 },
        { id: 'cs09', name: 'Pepper Chicken — Dry', subtitle: '', price: 90 },
        { id: 'cs10', name: 'Pepper Chicken — Gravy', subtitle: '', price: 110 },
      ]
    },
    {
      id: 'vegbites',
      name: 'Veg Bites',
      icon: '🥗',
      items: [
        { id: 'vb01', name: 'French Fries', subtitle: '', price: 60 },
        { id: 'vb02', name: 'Cheese Fries', subtitle: '', price: 80 },
        { id: 'vb03', name: 'Peri Peri Fries', subtitle: '', price: 70 },
        { id: 'vb04', name: 'Sweet Corn', subtitle: '3 pcs', price: 40 },
        { id: 'vb05', name: 'Cheese Corn Bites', subtitle: '5 pcs', price: 80 },
        { id: 'vb06', name: 'Spring Potato', subtitle: '', price: 60 },
      ]
    },
    {
      id: 'drinks',
      name: 'Mojito / Drinks',
      icon: '🥤',
      items: [
        { id: 'dr01', name: 'Blue Mojito', subtitle: '', price: 70 },
        { id: 'dr02', name: 'Green Apple Mojito', subtitle: '', price: 80 },
        { id: 'dr03', name: 'Strawberry Mojito', subtitle: '', price: 80 },
        { id: 'dr04', name: 'Ice Lemon Tea', subtitle: '', price: 60 },
        { id: 'dr05', name: 'Cool Drinks', subtitle: '', price: 40 },
        { id: 'dr06', name: 'Water Bottle', subtitle: '', price: 20 },
      ]
    },
    {
      id: 'studentmenu',
      name: 'Student Menu',
      icon: '🎒',
      items: [
        { id: 'sm01', name: 'Lays Chicken', subtitle: '', price: 40 },
        { id: 'sm02', name: 'Egg Wrap', subtitle: '', price: 50 },
        { id: 'sm03', name: 'Chicken Wrap', subtitle: '', price: 60 },
        { id: 'sm04', name: 'Ice Lemon Tea', subtitle: '', price: 50 },
        { id: 'sm05', name: 'Veg Mini Sandwich', subtitle: '', price: 40 },
        { id: 'sm06', name: 'Chicken Mini Sandwich', subtitle: '', price: 50 },
      ]
    },
  ];

  // ==================== LOW-LEVEL STORAGE ====================
  function _get(key) {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : null;
    } catch (e) { return null; }
  }

  function _set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { console.error('Storage error:', e); }
  }

  // ==================== MENU ====================
  function getCategories() {
    const overrides = _get(KEYS.MENU_OVERRIDES) || {};
    return MENU_CATEGORIES.map(cat => ({
      ...cat,
      items: cat.items.map(item => {
        const override = overrides[item.id];
        return override ? { ...item, ...override } : { ...item };
      }).filter(item => !item.deleted)
    }));
  }

  function getAllItems() {
    return getCategories().flatMap(cat => cat.items.map(item => ({ ...item, categoryId: cat.id, categoryName: cat.name })));
  }

  function getItemById(id) {
    return getAllItems().find(i => i.id === id) || null;
  }

  function updateMenuItem(id, updates) {
    const overrides = _get(KEYS.MENU_OVERRIDES) || {};
    overrides[id] = { ...(overrides[id] || {}), ...updates };
    _set(KEYS.MENU_OVERRIDES, overrides);
  }

  function addMenuItem(categoryId, item) {
    const overrides = _get(KEYS.MENU_OVERRIDES) || {};
    const newId = 'custom_' + Date.now();
    const newItem = { ...item, id: newId, isCustom: true, categoryId };
    overrides['__custom__'] = overrides['__custom__'] || [];
    overrides['__custom__'].push(newItem);
    _set(KEYS.MENU_OVERRIDES, overrides);
    return newId;
  }

  function deleteMenuItem(id) {
    updateMenuItem(id, { deleted: true });
  }

  function getCustomItems() {
    const overrides = _get(KEYS.MENU_OVERRIDES) || {};
    return overrides['__custom__'] || [];
  }

  function getFullMenu() {
    const cats = getCategories();
    const customs = getCustomItems();
    if (customs.length > 0) {
      const catMap = {};
      cats.forEach(c => { catMap[c.id] = c; });
      customs.filter(i => !i.deleted).forEach(item => {
        if (catMap[item.categoryId]) {
          catMap[item.categoryId].items.push(item);
        }
      });
    }
    return cats;
  }

  // ==================== ORDERS ====================
  function generateOrderId() {
    const counter = (_get(KEYS.ORDER_COUNTER) || 1000) + 1;
    _set(KEYS.ORDER_COUNTER, counter);
    return 'LP' + counter;
  }

  function createOrder(orderData) {
    const orders = _get(KEYS.ORDERS) || [];
    const order = {
      id: generateOrderId(),
      ...orderData,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    orders.unshift(order);
    _set(KEYS.ORDERS, orders);

    // Save/update customer
    saveCustomer({
      name: orderData.customerName,
      mobile: orderData.customerMobile,
      lastOrder: order.id,
      lastOrderDate: order.createdAt,
    });

    return order;
  }

  function getOrders(filter = {}) {
    let orders = _get(KEYS.ORDERS) || [];
    if (filter.status) orders = orders.filter(o => o.status === filter.status);
    if (filter.mobile) orders = orders.filter(o => o.customerMobile === filter.mobile);
    return orders;
  }

  function getOrderById(id) {
    return (_get(KEYS.ORDERS) || []).find(o => o.id === id) || null;
  }

  function updateOrderStatus(id, status) {
    const orders = _get(KEYS.ORDERS) || [];
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) return false;
    orders[idx].status = status;
    orders[idx].updatedAt = new Date().toISOString();
    _set(KEYS.ORDERS, orders);
    return true;
  }

  function deleteOrder(id) {
    const orders = (_get(KEYS.ORDERS) || []).filter(o => o.id !== id);
    _set(KEYS.ORDERS, orders);
  }

  function getOrderStats() {
    const orders = _get(KEYS.ORDERS) || [];
    const total = orders.length;
    const active = orders.filter(o => ['Pending', 'Preparing', 'Ready'].includes(o.status)).length;
    const completed = orders.filter(o => o.status === 'Completed').length;
    const cancelled = orders.filter(o => o.status === 'Cancelled').length;
    const revenue = orders.filter(o => o.status === 'Completed').reduce((sum, o) => sum + (o.total || 0), 0);
    return { total, active, completed, cancelled, revenue };
  }

  // ==================== CUSTOMERS ====================
  function saveCustomer(data) {
    const customers = _get(KEYS.CUSTOMERS) || [];
    const idx = customers.findIndex(c => c.mobile === data.mobile);
    if (idx === -1) {
      customers.unshift({ ...data, id: 'c_' + Date.now(), createdAt: new Date().toISOString(), orderCount: 1 });
    } else {
      customers[idx] = { ...customers[idx], ...data, orderCount: (customers[idx].orderCount || 0) + 1 };
    }
    _set(KEYS.CUSTOMERS, customers);
  }

  function getCustomers() {
    return _get(KEYS.CUSTOMERS) || [];
  }

  function getCustomerOrders(mobile) {
    return getOrders({ mobile });
  }

  // ==================== OFFERS ====================
  function getOffers() {
    return _get(KEYS.OFFERS) || [];
  }

  function getActiveOffers() {
    const now = new Date();
    return getOffers().filter(o => {
      if (!o.active) return false;
      if (o.expiresAt && new Date(o.expiresAt) < now) return false;
      return true;
    });
  }

  function createOffer(offerData) {
    const offers = getOffers();
    const offer = {
      id: 'off_' + Date.now(),
      ...offerData,
      active: true,
      createdAt: new Date().toISOString(),
    };
    offers.unshift(offer);
    _set(KEYS.OFFERS, offers);
    return offer;
  }

  function updateOffer(id, updates) {
    const offers = getOffers();
    const idx = offers.findIndex(o => o.id === id);
    if (idx === -1) return false;
    offers[idx] = { ...offers[idx], ...updates };
    _set(KEYS.OFFERS, offers);
    return true;
  }

  function deleteOffer(id) {
    _set(KEYS.OFFERS, getOffers().filter(o => o.id !== id));
  }

  function applyOffer(code, cartTotal) {
    const offer = getActiveOffers().find(o => o.code && o.code.toUpperCase() === code.toUpperCase());
    if (!offer) return { valid: false, message: 'Invalid or expired offer code.' };
    if (offer.minOrder && cartTotal < offer.minOrder) {
      return { valid: false, message: `Minimum order ₹${offer.minOrder} required.` };
    }
    let discount = 0;
    if (offer.type === 'percent') {
      discount = Math.round(cartTotal * offer.value / 100);
      if (offer.maxDiscount) discount = Math.min(discount, offer.maxDiscount);
    } else if (offer.type === 'flat') {
      discount = offer.value;
    }
    discount = Math.min(discount, cartTotal);
    return { valid: true, discount, offer, message: `${offer.name} applied! You save ₹${discount}.` };
  }

  // ==================== SETTINGS ====================
  function getSettings() {
    return _get(KEYS.SETTINGS) || {
      restaurantName: 'Little Pirate',
      phone: '096264 66222',
      address: 'No.10/85A, Next to Sakthi Amma Hospital, Vellore, Tamil Nadu 632009',
      openTime: '12:00 PM',
      closeTime: '10:30 PM',
      gstPercent: 0,
      deliveryCharge: 0,
      isOpen: true,
    };
  }

  function saveSettings(data) {
    _set(KEYS.SETTINGS, { ...getSettings(), ...data });
  }

  // ==================== ADMIN AUTH ====================
  function adminLogin(username, password) {
    const admins = _get(KEYS.ADMINS) || [];
    const admin = admins.find(a => a.username === username && a.password === password);
    if (!admin) return false;
    _set(KEYS.ADMIN_SESSION, { adminId: admin.id, name: admin.name, loginAt: new Date().toISOString() });
    return admin;
  }

  function adminLogout() {
    localStorage.removeItem(KEYS.ADMIN_SESSION);
  }

  function isAdminLoggedIn() {
    return !!_get(KEYS.ADMIN_SESSION);
  }

  function getAdminSession() {
    return _get(KEYS.ADMIN_SESSION);
  }

  // ==================== INIT ====================
  function init() {
    initAdmins();
    // Seed sample offers if none exist
    if (getOffers().length === 0) {
      createOffer({
        name: 'Welcome Offer',
        code: 'PIRATE10',
        type: 'percent',
        value: 10,
        minOrder: 200,
        maxDiscount: 50,
        description: '10% off on orders above ₹200',
        active: true,
      });
      createOffer({
        name: 'Student Saver',
        code: 'STUDENT20',
        type: 'flat',
        value: 20,
        minOrder: 100,
        description: 'Flat ₹20 off for students',
        active: true,
      });
    }
  }

  init();

  // ==================== PUBLIC API ====================
  return {
    // Menu
    getCategories,
    getAllItems,
    getItemById,
    getFullMenu,
    updateMenuItem,
    addMenuItem,
    deleteMenuItem,
    getCustomItems,

    // Orders
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus,
    deleteOrder,
    getOrderStats,

    // Customers
    getCustomers,
    getCustomerOrders,

    // Offers
    getOffers,
    getActiveOffers,
    createOffer,
    updateOffer,
    deleteOffer,
    applyOffer,

    // Settings
    getSettings,
    saveSettings,

    // Auth
    adminLogin,
    adminLogout,
    isAdminLoggedIn,
    getAdminSession,

    // Constants
    ORDER_STATUSES: ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'],
    MENU_CATEGORIES,
  };
})();
