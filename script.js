(function () {
  var M = {
    "muesli-bowl": {"name":"Muesli Bowl","price":79,"portion":"~280 g","kcal":300,"p":9,"c":47,"f":9,"fi":5,"ing":["Muesli","Milk","Banana","Apple","Honey","Peanut butter"]},
    "dark-chocolate-oats": {"name":"Dark Chocolate Oats","price":69,"portion":"1 bowl","kcal":275,"p":10,"c":35,"f":11,"fi":6,"ing":["Oats","Milk","Chia seeds","Pumpkin seeds","Sunflower seeds","Watermelon seeds","Almonds","Banana","Apple","Honey","Peanut butter","Dark chocolate"]},
    "classic-oats": {"name":"Classic Oats","price":59,"portion":"1 bowl","kcal":245,"p":9,"c":34,"f":8,"fi":6,"ing":["Oats","Milk","Chia seeds","Pumpkin seeds","Sunflower seeds","Watermelon seeds","Almonds","Banana","Apple","Honey"]},
    "masala-oats": {"name":"Masala Oats","price":49,"portion":"1 serving","kcal":165,"p":6,"c":25,"f":5,"fi":5,"ing":["Oats","Beans","Green peas","Carrot","Onion","Tomato","Oil","Spices"]},
    "banana-pb-sandwich": {"name":"Banana Peanut Butter Sandwich","price":49,"portion":"1 sandwich","kcal":250,"p":9,"c":35,"f":9,"fi":5,"ing":["Whole wheat bread","Peanut butter","Banana","Almonds"]},
    "muesli-protein-30": {"name":"Muesli Protein Bowl – 30g","price":129,"portion":"1 bowl","kcal":430,"p":30,"c":32,"f":12,"fi":8,"ing":["50g muesli","25g oats","120g Greek yogurt","100ml milk","18g peanut butter","5g mixed seeds","30g banana","30g apple","5g honey"]},
    "chocolate-protein-30": {"name":"Dark Chocolate Protein Oats – 30g","price":129,"portion":"1 bowl","kcal":470,"p":30,"c":35,"f":14,"fi":9,"ing":["65g oats","120g Greek yogurt","100ml milk","18g peanut butter","2g each chia, pumpkin, sunflower and watermelon seeds","5g almonds","5g dark chocolate","30g banana","20g apple"]},
    "classic-protein-30": {"name":"Classic Protein Oats – 30g","price":119,"portion":"1 bowl","kcal":450,"p":30,"c":37,"f":13,"fi":9,"ing":["65g oats","120g Greek yogurt","100ml milk","15g peanut butter","2g each chia, pumpkin, sunflower and watermelon seeds","5g almonds","30g banana","20g apple","5g honey"]},
    "muesli-protein-40": {"name":"Muesli Protein Bowl – 40g","price":159,"portion":"1 bowl","kcal":390,"p":40,"c":38,"f":11,"fi":7,"ing":["35g muesli","30g whey protein","80g Greek yogurt","100ml milk","5g mixed seeds","5g peanut butter","25g banana","25g apple"]},
    "chocolate-protein-40": {"name":"Dark Chocolate Protein Oats – 40g","price":159,"portion":"1 bowl","kcal":410,"p":40,"c":39,"f":12,"fi":8,"ing":["35g oats","30g whey protein","80g Greek yogurt","100ml milk","5g peanut butter","2g each chia, pumpkin, sunflower and watermelon seeds","5g almonds","5g dark chocolate","25g banana"]},
    "classic-protein-40": {"name":"Classic Protein Oats – 40g","price":149,"portion":"1 bowl","kcal":390,"p":40,"c":40,"f":10,"fi":8,"ing":["35g oats","30g whey protein","80g Greek yogurt","100ml milk","2g each chia, pumpkin, sunflower and watermelon seeds","5g almonds","25g banana","25g apple","5g honey"]}
  };
  var prices = {
    "muesli-bowl": {daily:79, weekly:427, monthly:1706},
    "dark-chocolate-oats": {daily:69, weekly:373, monthly:1490},
    "classic-oats": {daily:59, weekly:319, monthly:1274},
    "masala-oats": {daily:49, weekly:265, monthly:1058},
    "banana-pb-sandwich": {daily:49, weekly:265, monthly:1058},
    "muesli-protein-30": {daily:129, weekly:697, monthly:2786},
    "chocolate-protein-30": {daily:129, weekly:697, monthly:2786},
    "classic-protein-30": {daily:119, weekly:643, monthly:2570},
    "muesli-protein-40": {daily:159, weekly:859, monthly:3434},
    "chocolate-protein-40": {daily:159, weekly:859, monthly:3434},
    "classic-protein-40": {daily:149, weekly:805, monthly:3218}
  };
  function updateSubscriptionEstimate() {
    var choice = $('s-choice').value;
    var id = Object.keys(M).find(function (key) { return M[key].name === choice; });
    var plan = $('s-plan').value;
    var summary = $('s-price-summary');
    if (!id) {
      summary.innerHTML = '<strong>Mix of menu dishes</strong><br>We’ll confirm the combined price on WhatsApp. 6 delivery days per week · 10% discount.';
      return;
    }
    var p = prices[id];
    var amount = plan === 'Weekly' ? p.weekly : p.monthly;
    var days = plan === 'Weekly' ? '6 deliveries' : '24 deliveries (4 weeks)';
    summary.innerHTML = '<strong>₹' + amount + ' / ' + plan.toLowerCase() + '</strong><br>' +
      'Regular total: ₹' + (p.daily * (plan === 'Weekly' ? 6 : 24)) +
      ' · You save 10% · ' + days + '.';
  }

  var ids = Object.keys(M), qty = {}, cur = null, lastFocus = null;
  var WA = 'https://wa.me/916361228225?text=';
  var CART_KEY = 'arogyaKitchenCartV1';
  var ORDERS_KEY = 'arogyaKitchenOrdersV1';
  // CHANGE THIS PASSWORD before publishing your website.
  // This client-side password is a basic UI lock, not secure authentication.
  var ADMIN_PASSWORD = 'Arogya@Admin2026';
  var ADMIN_SESSION_KEY = 'arogyaKitchenAdminUnlockedV1';
  var adminUnlocked = false;
  var ORDER_STATUSES = ['Awaiting confirmation', 'Confirmed', 'Preparing', 'Out for delivery', 'Delivered', 'Cancelled'];
  var PAYMENT_STATUSES = ['Pending', 'Paid', 'Refunded'];
  var orders = [];
  function $(id) { return document.getElementById(id); }
  function money(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }
  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function getWA(text) { return WA + encodeURIComponent(text); }
  function safeRead(key, fallback) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  }
  function safeWrite(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
  function cartItems() {
    return ids.filter(function (id) { return (qty[id] || 0) > 0; }).map(function (id) {
      return {id:id, name:M[id].name, qty:qty[id], price:M[id].price, lineTotal:qty[id] * M[id].price};
    });
  }
  function cartTotals() {
    var items = cartItems();
    return {
      items:items,
      count:items.reduce(function (sum, item) { return sum + item.qty; }, 0),
      total:items.reduce(function (sum, item) { return sum + item.lineTotal; }, 0)
    };
  }
  function saveCart() { safeWrite(CART_KEY, qty); }
  function renderCart() {
    var totals = cartTotals();
    $('cart-item-count').textContent = totals.count + (totals.count === 1 ? ' item' : ' items');
    $('cart-count').textContent = totals.count;
    $('cart-total').textContent = money(totals.total);
    $('nav-cart-count').textContent = '(' + totals.count + ')';
    if (!totals.items.length) {
      $('cart-lines').innerHTML = '<p class="empty">Your cart is empty. Add a dish from Our menu.</p>';
    } else {
      $('cart-lines').innerHTML = totals.items.map(function (item) {
        return '<div class="cart-line"><div><strong>' + escapeHTML(item.name) + '</strong><small>' + money(item.price) + ' each</small></div>' +
          '<div class="cart-line-price">' + money(item.lineTotal) + '</div>' +
          '<div class="stepper"><button data-dec="' + item.id + '" type="button" aria-label="Remove one ' + escapeHTML(item.name) + '">−</button>' +
          '<output>' + item.qty + '</output><button data-inc="' + item.id + '" type="button" aria-label="Add one ' + escapeHTML(item.name) + '">+</button></div></div>';
      }).join('');
    }
  }
  function render() {
    var totals = cartTotals(), html = '';
    ids.forEach(function (id) {
      var n = qty[id] || 0, it = M[id];
      var output = $('q-' + id);
      if (output) output.textContent = n;
      var b = document.querySelector('[data-add="' + id + '"]');
      if (b) {
        b.textContent = n ? 'Added \u00b7 ' + n : 'Add to order';
        b.classList.toggle('on', n > 0);
      }
      if (n) html += '<li><span>' + n + ' \u00d7 ' + escapeHTML(it.name) + '</span><span>' + money(n * it.price) + '</span></li>';
    });
    $('sumlist').innerHTML = html || '<li class="empty">Nothing added yet. Use + next to an item.</li>';
    $('sum-items').textContent = totals.count;
    $('sum-total').textContent = money(totals.total);
    var f = $('float');
    f.href = '#cart';
    f.removeAttribute('target');
    f.querySelector('span').textContent = totals.count ? 'Cart · ' + totals.count + ' · ' + money(totals.total) : 'View cart';
    $('m-add').textContent = cur && qty[cur] ? 'Added \u00b7 ' + qty[cur] + ' (add one more)' : 'Add to order';
    renderCart();
  }
  function change(id, d) {
    if (!M[id]) return;
    qty[id] = Math.max(0, Math.min(20, (qty[id] || 0) + d));
    $('sendbox').hidden = true;
    saveCart();
    render();
  }
  function loadSavedState() {
    var savedCart = safeRead(CART_KEY, {});
    ids.forEach(function (id) {
      var value = Number(savedCart[id] || 0);
      qty[id] = Number.isFinite(value) ? Math.max(0, Math.min(20, Math.floor(value))) : 0;
    });
    var savedOrders = safeRead(ORDERS_KEY, []);
    orders = Array.isArray(savedOrders) ? savedOrders.filter(function (order) {
      return order && order.id && Array.isArray(order.items) && order.customer && order.delivery;
    }) : [];
  }
  function saveOrders() { return safeWrite(ORDERS_KEY, orders); }
  function makeOrderId() { return 'AK-' + Date.now().toString(36).toUpperCase(); }
  function paymentMethod() {
    var selected = document.querySelector('input[name="paymentMethod"]:checked');
    return selected ? selected.value : 'Cash on Delivery';
  }
  function orderMessage(order) {
    var lines = order.items.map(function (item) {
      return '- ' + item.qty + ' x ' + item.name + ' (' + money(item.lineTotal) + ')';
    });
    return 'NEW ORDER REQUEST · AROGYA KITCHEN\nOrder ID: ' + order.id + '\n\n' + lines.join('\n') +
      '\n\nTotal: ' + money(order.total) + ' (free delivery)\nPayment: ' + order.paymentMethod +
      '\n\nCustomer: ' + order.customer.name + '\nPhone: ' + order.customer.phone +
      '\nArea: ' + order.customer.area + '\nAddress: ' + order.customer.address +
      '\nDelivery: ' + order.delivery.date + ', ' + order.delivery.slot +
      '\nSpecial instructions: ' + (order.note || 'None') + '\n\nPlease confirm availability and this order.';
  }
  function statusOptions(current) {
    return ORDER_STATUSES.map(function (status) {
      return '<option value="' + escapeHTML(status) + '"' + (status === current ? ' selected' : '') + '>' + escapeHTML(status) + '</option>';
    }).join('');
  }
  function renderReceipt(order) {
    if (!order) return;
    $('receipt').hidden = false;
    $('receipt-card').dataset.orderId = order.id;
    $('receipt-card').innerHTML =
      '<div class="receipt-head"><div><h3>Arogya Kitchen</h3><div class="receipt-meta">Order receipt · ' + escapeHTML(order.id) + '<br>' +
      escapeHTML(new Date(order.createdAt).toLocaleString('en-IN')) + '</div></div><span class="status-pill ' +
      (order.status === 'Delivered' ? 'is-done' : '') + '">' + escapeHTML(order.status) + '</span></div>' +
      '<div class="receipt-section-title">Items</div><table class="receipt-items"><thead><tr><th>Item</th><th>Qty</th><th>Amount</th></tr></thead><tbody>' +
      order.items.map(function (item) { return '<tr><td>' + escapeHTML(item.name) + '</td><td>' + item.qty + '</td><td>' + money(item.lineTotal) + '</td></tr>'; }).join('') +
      '</tbody></table><div class="receipt-total"><span>Total</span><span>' + money(order.total) + '</span></div>' +
      '<div class="receipt-section-title">Customer and delivery</div><div class="receipt-details">' +
      '<div><small>Customer</small><strong>' + escapeHTML(order.customer.name) + '</strong></div>' +
      '<div><small>Phone</small><strong>' + escapeHTML(order.customer.phone) + '</strong></div>' +
      '<div><small>Area</small><strong>' + escapeHTML(order.customer.area) + '</strong></div>' +
      '<div><small>Delivery schedule</small><strong>' + escapeHTML(order.delivery.date) + ' · ' + escapeHTML(order.delivery.slot) + '</strong></div>' +
      '<div><small>Address</small><strong>' + escapeHTML(order.customer.address) + '</strong></div>' +
      '<div><small>Payment method</small><strong>' + escapeHTML(order.paymentMethod) + ' · ' + escapeHTML(order.paymentStatus) + '</strong></div></div>' +
      '<div class="receipt-actions"><button class="btn" type="button" data-mark-delivered="' + escapeHTML(order.id) + '"' + (order.status === 'Delivered' ? ' disabled' : '') + '>' + (order.status === 'Delivered' ? 'Delivered' : 'Mark as delivered') + '</button>' +
      '<a class="btn ghost" href="' + getWA('Please confirm order ' + order.id + ' for ' + order.customer.name + '.') + '" target="_blank" rel="noopener">Message shop</a></div>' +
      '<p class="payment-disclaimer">This is a provisional receipt for your order request. It becomes an accepted order after Arogya Kitchen confirms it on WhatsApp.</p>';
  }
  function updateOrderPayment(id, status) {
    var order = orders.find(function (item) { return item.id === id; });
    if (!order || PAYMENT_STATUSES.indexOf(status) === -1) return;
    order.paymentStatus = status;
    order.paymentUpdatedAt = new Date().toISOString();
    saveOrders();
    renderOrders();
    if (!$('receipt').hidden && $('receipt-card').dataset.orderId === id) renderReceipt(order);
  }
  function updateOrderStatus(id, status) {
    var order = orders.find(function (item) { return item.id === id; });
    if (!order || ORDER_STATUSES.indexOf(status) === -1) return;
    order.status = status;
    order.updatedAt = new Date().toISOString();
    saveOrders();
    renderOrders();
    if (!$('receipt').hidden && $('receipt-card').dataset.orderId === id) renderReceipt(order);
  }
  function deleteOrderFromHistory(id) {
    if (!adminUnlocked) return;
    var order = orders.find(function (item) { return item.id === id; });
    if (!order) return;
    if (!window.confirm('Delete bill ' + id + ' from this browser? This cannot be undone.')) return;

    var updatedOrders = orders.filter(function (item) { return item.id !== id; });
    if (!safeWrite(ORDERS_KEY, updatedOrders)) {
      window.alert('Could not update Local Storage. The bill was not deleted.');
      return;
    }

    orders = updatedOrders;
    if (!$('receipt').hidden && $('receipt-card').dataset.orderId === id) {
      $('receipt').hidden = true;
      $('receipt-card').innerHTML = '';
    }
    renderOrders();
  }

  function clearBillHistory() {
    if (!adminUnlocked || !orders.length) return;
    if (!window.confirm('Delete ALL bill history saved in this browser? This cannot be undone.')) return;

    try {
      localStorage.removeItem(ORDERS_KEY);
      orders = [];
      $('receipt').hidden = true;
      $('receipt-card').innerHTML = '';
      renderOrders();
    } catch (error) {
      window.alert('Could not delete bill history from Local Storage. Please check your browser storage settings.');
    }
  }

  function syncAdminAccess() {
    $('admin-login-panel').hidden = adminUnlocked;
    $('admin-history-panel').hidden = !adminUnlocked;
    if (adminUnlocked) $('admin-password').value = '';
  }

  function lockAdminHistory() {
    adminUnlocked = false;
    try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) {}
    $('admin-password').value = '';
    $('admin-login-error').hidden = true;
    syncAdminAccess();
    renderOrders();
  }

  function renderOrders() {
    if (!adminUnlocked) {
      // Do not leave bill/customer details in the visible DOM while the history is locked.
      $('history-count').textContent = '';
      $('bill-history-list').innerHTML = '';
      $('clear-bill-history').disabled = true;
      return;
    }
    $('history-count').textContent = orders.length + (orders.length === 1 ? ' bill saved on this device' : ' bills saved on this device');
    $('clear-bill-history').disabled = orders.length === 0;
    if (!orders.length) {
      $('bill-history-list').innerHTML = '<div class="norev"><b>No bills yet</b><span>Your completed order requests will appear here.</span></div>';
      return;
    }
    $('bill-history-list').innerHTML = orders.map(function (order) {
      var itemSummary = order.items.map(function (item) { return item.qty + ' × ' + item.name; }).join(', ');
      return '<article class="history-card"><div class="history-head"><div><h3>' + escapeHTML(order.id) + '</h3><div class="history-meta">' +
        escapeHTML(new Date(order.createdAt).toLocaleString('en-IN')) + ' · ' + escapeHTML(order.customer.name) + ' · ' + escapeHTML(order.customer.phone) +
        '</div></div><span class="status-pill ' + (order.status === 'Delivered' ? 'is-done' : '') + '">' + escapeHTML(order.status) + '</span></div>' +
        '<div class="history-body"><div class="history-items">' + escapeHTML(itemSummary) + '<br>Payment: ' + escapeHTML(order.paymentMethod) +
        ' (' + escapeHTML(order.paymentStatus) + ')<br>Delivery: ' + escapeHTML(order.delivery.date) + ' · ' + escapeHTML(order.delivery.slot) +
        '</div><div class="history-total">' + money(order.total) + '</div></div><div class="history-controls"><label>Update status <select data-status-order="' +
        escapeHTML(order.id) + '">' + statusOptions(order.status) + '</select></label><label>Payment <select data-payment-order="' + escapeHTML(order.id) + '">' +
        PAYMENT_STATUSES.map(function (paymentStatus) { return '<option value="' + escapeHTML(paymentStatus) + '"' + (paymentStatus === order.paymentStatus ? ' selected' : '') + '> ' + escapeHTML(paymentStatus) + '</option>'; }).join('') +
        '</select></label><button class="btn ghost" type="button" data-mark-delivered="' + escapeHTML(order.id) + '"' + (order.status === 'Delivered' ? ' disabled' : '') + '>Mark delivered</button><button class="btn ghost" type="button" data-view-receipt="' +
        escapeHTML(order.id) + '">View receipt</button><button class="btn danger" type="button" data-delete-order="' + escapeHTML(order.id) + '">Delete bill</button></div></article>';
    }).join('');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.closest('#bill-history') && !adminUnlocked) return;
    if (t.id === 'admin-lock') { lockAdminHistory(); return; }
    if (t.dataset.add) change(t.dataset.add, 1);
    else if (t.dataset.markDelivered) updateOrderStatus(t.dataset.markDelivered, 'Delivered');
    else if (t.dataset.deleteOrder) deleteOrderFromHistory(t.dataset.deleteOrder);
    else if (t.id === 'clear-bill-history') clearBillHistory();
    else if (t.dataset.viewReceipt) {
      var selectedOrder = orders.find(function (order) { return order.id === t.dataset.viewReceipt; });
      if (selectedOrder) { renderReceipt(selectedOrder); $('receipt').scrollIntoView({behavior:'smooth',block:'start'}); }
    }
    else if (t.dataset.subscribe) {
      var chosen = M[t.dataset.subscribe];
      if (chosen) { $('s-choice').value = chosen.name; updateSubscriptionEstimate(); }
      $('subscription').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('s-name').focus({ preventScroll: true });
    }
    else if (t.dataset.inc) change(t.dataset.inc, 1);
    else if (t.dataset.dec) change(t.dataset.dec, -1);
    else if (t.dataset.info) openModal(t.dataset.info, t);
  });

  function openModal(id, opener) {
    var it = M[id]; cur = id; lastFocus = opener;
    $('m-title').textContent = it.name;
    var photo = document.querySelector('.card[data-id="' + id + '"] .card-img img, .card[data-id="' + id + '"] .card-img svg');
    $('m-img').innerHTML = photo ? photo.outerHTML : '';
    $('m-meta').textContent = it.portion + ' \u00b7 ' + it.kcal + ' kcal \u00b7 Rs ' + it.price;
    $('m-ing').innerHTML = it.ing.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    $('m-nut').innerHTML = [['Protein', it.p], ['Carbs', it.c], ['Fats', it.f], ['Fibre', it.fi]].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + ' g</dd></div>'; }).join('');
    $('modal').hidden = false; render(); $('m-close').focus();
  }
  function closeModal() { $('modal').hidden = true; cur = null; if (lastFocus) lastFocus.focus(); }
  $('m-close').addEventListener('click', closeModal);
  $('modal').addEventListener('click', function (e) { if (e.target === $('modal')) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('modal').hidden) closeModal(); });
  $('m-add').addEventListener('click', function () { if (cur) change(cur, 1); });

  // date: today is the earliest, tomorrow is the default
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var now = new Date(), tom = new Date(now.getTime() + 864e5);
  $('f-date').min = iso(now); $('f-date').value = iso(tom);
  function niceDate(s) { var p = s.split('-'); var m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return parseInt(p[2], 10) + ' ' + m[parseInt(p[1], 10) - 1] + ' ' + p[0]; }

  function showSend(boxId, preId, linkId, text) {
    $(preId).textContent = text; $(linkId).href = WA + encodeURIComponent(text); $(boxId).hidden = false;
  }
  function copyText(btn, text, label) {
    try { navigator.clipboard.writeText(text).then(function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = label; }, 1800); }, function () { btn.textContent = 'Select the text above'; }); }
    catch (e) { btn.textContent = 'Select the text above'; }
  }

  $('orderForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('err'); err.hidden = true;
    var totals = cartTotals();
    if (!totals.count) { err.textContent = 'Please add at least one item before placing your order.'; err.hidden = false; $('cart').scrollIntoView({behavior:'smooth'}); return; }
    if (!$('orderForm').reportValidity()) { err.textContent = 'Please complete the highlighted fields.'; err.hidden = false; return; }
    var order = {
      id: makeOrderId(),
      createdAt: new Date().toISOString(),
      status: 'Awaiting confirmation',
      paymentMethod: paymentMethod(),
      paymentStatus: 'Pending',
      items: totals.items,
      total: totals.total,
      customer: {
        name: $('f-name').value.trim(),
        phone: $('f-phone').value.trim(),
        area: $('f-area').value,
        address: $('f-addr').value.trim()
      },
      delivery: {date: niceDate($('f-date').value), slot: $('f-slot').value},
      note: $('f-note').value.trim()
    };
    orders.unshift(order);
    saveOrders();
    renderReceipt(order);
    renderOrders();
    var msg = orderMessage(order);
    showSend('sendbox', 'msgpre', 'sendlink', msg);
    // Open WhatsApp directly from the customer's button click. The customer still presses Send in WhatsApp.
    var whatsappWindow = window.open(getWA(msg), '_blank');
    if (whatsappWindow) whatsappWindow.opener = null;
    // Clear the cart only after creating the local order record.
    ids.forEach(function (id) { qty[id] = 0; });
    saveCart();
    render();
    $('receipt').scrollIntoView({behavior:'smooth',block:'start'});
    if (!whatsappWindow) {
      $('sendbox').hidden = false;
      $('msgpre').textContent = msg + '\n\nWhatsApp did not open automatically. Use the Open WhatsApp link below.';
    }
  });
  $('copymsg').addEventListener('click', function () { copyText(this, $('msgpre').textContent, 'Copy message'); });


  $('cart-checkout').addEventListener('click', function (e) {
    if (!cartTotals().count) { e.preventDefault(); $('cart-lines').innerHTML = '<p class="err">Add at least one item before checkout.</p>'; }
  });
  $('cart-whatsapp').addEventListener('click', function () {
    var totals = cartTotals();
    if (!totals.count) { $('cart-lines').innerHTML = '<p class="err">Your cart is empty. Add a dish first.</p>'; return; }
    var text = 'Hi Arogya Kitchen, I would like to enquire about this cart:\n' + totals.items.map(function (item) { return '- ' + item.qty + ' x ' + item.name + ' (' + money(item.lineTotal) + ')'; }).join('\n') + '\nTotal: ' + money(totals.total) + '\nI will share delivery details in the chat.';
    window.open(getWA(text), '_blank', 'noopener,noreferrer');
  });
  $('bill-history-list').addEventListener('change', function (e) {
    if (!adminUnlocked) return;
    if (e.target && e.target.matches('[data-status-order]')) updateOrderStatus(e.target.getAttribute('data-status-order'), e.target.value);
    if (e.target && e.target.matches('[data-payment-order]')) updateOrderPayment(e.target.getAttribute('data-payment-order'), e.target.value);
  });

  $('admin-login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var enteredPassword = $('admin-password').value;
    if (enteredPassword === ADMIN_PASSWORD) {
      adminUnlocked = true;
      try { sessionStorage.setItem(ADMIN_SESSION_KEY, '1'); } catch (error) {}
      $('admin-login-error').hidden = true;
      $('admin-password').value = '';
      syncAdminAccess();
      renderOrders();
    } else {
      $('admin-login-error').textContent = 'Incorrect password. Please try again.';
      $('admin-login-error').hidden = false;
      $('admin-password').focus();
    }
  });

  $('reviewForm').addEventListener('submit', function (e) {
    e.preventDefault(); $('rerr').hidden = true;
    if (!$('reviewForm').reportValidity()) { $('rerr').textContent = 'Please fill in your name and review.'; $('rerr').hidden = false; return; }
    var msg = 'Review for Arogya Kitchen\nFrom: ' + $('r-name').value.trim() + '\nRating: ' + $('r-rate').value + ' out of 5\n' + $('r-text').value.trim();
    showSend('rbox', 'rpre', 'rlink', msg);
  });
  $('s-choice').addEventListener('change', updateSubscriptionEstimate);
  $('s-plan').addEventListener('change', updateSubscriptionEstimate);
  updateSubscriptionEstimate();

  $('subscriptionForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('s-err'); err.hidden = true;
    if (!$('subscriptionForm').reportValidity()) { err.textContent = 'Please complete the required fields.'; err.hidden = false; return; }
    var selected = $('s-choice').value;
    var selectedId = Object.keys(M).find(function (id) { return M[id].name === selected; });
    var planPrice = selectedId ? ( $('s-plan').value === 'Weekly' ? prices[selectedId].weekly : prices[selectedId].monthly ) : null;
    var priceLine = planPrice ? '\\nEstimated subscription price: Rs ' + planPrice + ' (' + $('s-plan').value.toLowerCase() + ')' : '\\nDish mix: price to be confirmed';
    var msg = 'Hi Arogya Kitchen, I would like to enquire about a breakfast subscription.\\nDish: ' + selected + priceLine + '\\nName: ' + $('s-name').value.trim() + '\\nWhatsApp: ' + $('s-phone').value.trim() + '\\nSchedule: ' + $('s-plan').value + ' (6 delivery days per week, 10% discount)' + '\\nDays / notes: ' + ($('s-notes').value.trim() || 'Not specified') + '\\nPlease confirm the subscription and delivery details.';
    window.open(WA + encodeURIComponent(msg), '_blank', 'noopener');
  });

  try { adminUnlocked = sessionStorage.getItem(ADMIN_SESSION_KEY) === '1'; } catch (e) { adminUnlocked = false; }
  loadSavedState();
  syncAdminAccess();
  render();
  renderOrders();
})();
