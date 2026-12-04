import { categories, conditions, seed } from './demo-data.js';

const edition = document.body.dataset.edition;
const namespace = 'njit-marketplace-demo-v1:' + edition;
const roles = {visitor: 'Public visitor', buyer: 'Verified test buyer', seller: 'Verified test seller'};
const pages = new Set(['home', 'sell', 'pickup', 'activity', 'item']);
const params = new URLSearchParams(location.search);
const page = pages.has(params.get('page')) ? params.get('page') : 'home';
document.body.dataset.page = page;
const itemId = params.get('item');
const app = document.querySelector('#app');
const currency = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
const money = value => currency.format(value);
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]);

let role = 'visitor';
try {
  const storedRole = sessionStorage.getItem(namespace);
  if (Object.hasOwn(roles, storedRole)) role = storedRole;
} catch { /* The role stays in memory when browser storage is disabled. */ }

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(namespace));
    if (Array.isArray(saved?.listings) && saved.threads && saved.orders) return saved;
  } catch { /* Start with demo fixtures when saved data is unavailable. */ }

  const initial = seed();
  try {
    const legacy = JSON.parse(localStorage.getItem('njit-campus-marketplace-v1'));
    if (Array.isArray(legacy)) {
      const imported = legacy.filter(item => item?.id && item.title && item.pickup);
      initial.listings.unshift(...imported.map(item => ({...item, delivery: 'pickup'})));
    }
  } catch { /* Older saved listings are optional. */ }
  return initial;
}

let state = load();
let draft = null;
let revealed = false;
const filters = {search: '', category: '', max: '', sold: false};

function save(update) {
  const next = structuredClone(load());
  update(next);
  try {
    localStorage.setItem(namespace, JSON.stringify(next));
  } catch {
    feedback('The browser could not save this change. Try a smaller photo or enable site storage.');
    return false;
  }
  state = next;
  return true;
}

function url(view, id) {
  if (view === 'home') return './';
  const query = new URLSearchParams({page: view});
  if (id) query.set('item', id);
  return './?' + query;
}

function feedback(message, error = true) {
  const status = document.querySelector('#feedback');
  status.textContent = message;
  status.dataset.error = String(error);
  status.focus();
}

const option = (value, label, selected) =>
  '<option value="' + esc(value) + '"' + (selected === value ? ' selected' : '') + '>' + esc(label) + '</option>';

function nav(view, label) {
  return '<a href="' + url(view) + '"' + (view === page ? ' aria-current="page"' : '') + '>' + label + '</a>';
}

function fulfillment(item) {
  if (item.delivery === 'shipping') return 'Shipping';
  return (item.pickup || 'Campus pickup') + (item.delivery === 'both' ? ' · Shipping available' : '');
}

const referencePhotos = {
  calculator: ['TI-84_Plus.jpeg', 'Calculator', 'Public domain'],
  lamp: ['Type_1227_desk_lamp,_Anglepoise,_designed_by_George_Carwardine,_manufactured_by_Herbert_Terry_and_Sons,_1935_-_Design_Museum,_Kensington_-_London_-_DSC01571.jpg', 'Lamp by Daderot', 'CC0'],
  backpack: ['Jansport_Backpack_1_2019-03-07.jpg', 'Backpack by FASTILY', 'CC BY-SA 4.0'],
};

function photo(item) {
  if (/^data:image\/(jpeg|png|webp|gif);base64,/i.test(item.photo ?? '')) {
    return '<img class="photo" src="' + esc(item.photo) + '" alt="' + esc(item.title) + '">';
  }
  if (Object.hasOwn(referencePhotos, item.sample)) {
    return '<img class="photo reference" src="../assets/field-' + item.sample +
      '.jpg" alt="" loading="lazy">';
  }
  return '<div class="photo placeholder">No photo</div>';
}

function hasPhoto(item) {
  return item.photo || Object.hasOwn(referencePhotos, item.sample);
}

function badge(item) {
  return '<span class="status' + (item.sold ? ' sold' : '') + '">' + (item.sold ? 'Sold' : 'Available') + '</span>';
}

function card(item) {
  const link = url('item', item.id);
  const title = '<a href="' + link + '">' + esc(item.title) + '</a>';
  const facts = esc(item.condition) + ' · ' + esc(fulfillment(item));
  if (edition === 'classifieds') {
    return '<tr role="row"><td role="cell"><div class="board-item">' + (hasPhoto(item) ? photo(item) : '') +
      '<div>' + title + '<small>' + esc(item.category) + '</small></div></div></td><td role="cell" class="board-price">' + money(item.price) +
      '</td><td role="cell"><span class="cell-label">Condition </span>' + esc(item.condition) +
      '</td><td role="cell"><span class="cell-label">Fulfillment </span>' + esc(fulfillment(item)) +
      '</td><td role="cell">' + badge(item) + '</td></tr>';
  }
  if (edition === 'publication') {
    return '<article class="dispatch"><div><p class="category">' + esc(item.category) +
      '</p><h3>' + title + '</h3><p>' + facts + '</p></div><div class="dispatch-price"><strong>' +
      money(item.price) + '</strong>' + badge(item) + '</div></article>';
  }
  return '<article class="product"><a class="product-image" href="' + link + '" aria-label="View ' +
    esc(item.title) + '">' + photo(item) + '</a><div class="product-copy"><p class="category">' + esc(item.category) +
    (Object.hasOwn(referencePhotos, item.sample) ? ' · Reference photo' : '') +
    '</p><h3>' + title + '</h3><div class="facts"><strong>' + money(item.price) + '</strong>' +
    badge(item) + '</div><p>' + facts + '</p></div></article>';
}

function matching() {
  const search = filters.search.trim().toLowerCase();
  return state.listings.filter(item => (filters.sold || !item.sold) &&
    (!filters.category || filters.category === item.category) &&
    (filters.max === '' || item.price <= Number(filters.max)) &&
    [item.title, item.description, item.category].some(value => String(value).toLowerCase().includes(search)));
}

function home() {
  const intro = {
    publication: '<section class="edition-lead"><div><h1>Secondhand<br> at NJIT</h1><p>Textbooks, calculators, and dorm gear you can pick up between classes.</p><a class="button" href="#listings">Find a listing</a></div><figure><img src="../assets/eberhardt-hall.jpg" alt="Eberhardt Hall on NJIT’s Newark campus"><figcaption>Eberhardt Hall, Newark</figcaption></figure></section>',
    classifieds: '<div class="board-intro"><div><h1>Find it at NJIT</h1><p>Compare listings by price, condition, and pickup spot.</p></div><a class="button" href="' + url('sell') + '">Post an item</a></div>',
    storefront: '<section class="catalog-title"><div><h1>Set up for the semester</h1><p>Used books, tech, and dorm gear from the NJIT campus community.</p><a class="button" href="#listings">Shop the catalog</a></div><figure><img src="../assets/field-lamp.jpg" alt="A brass adjustable desk lamp"><figcaption>Reference photo · Desk lamp</figcaption></figure></section>',
  }[edition];
  const shortcut = '<div class="category-strip" aria-label="Filter by category">' +
    ['', ...categories].map(category => '<button type="button" class="category-choice" data-category="' +
      esc(category) + '" aria-pressed="' + (filters.category === category) + '">' + esc(category || 'All items') + '</button>').join('') + '</div>';
  const search = '<form id="filters" role="search" aria-label="Filter listings" class="filters">' +
    '<label>Search listings<input name="search" type="search" placeholder="Calculator or textbook" value="' + esc(filters.search) + '"></label>' +
    '<label>Category<select name="category">' + option('', 'All categories', filters.category) +
    categories.map(value => option(value, value, filters.category)).join('') + '</select></label>' +
    '<label>Max price ($)<input name="max" type="number" min="0" step="0.01" value="' + esc(filters.max) + '"></label>' +
    '<button>Search</button><label class="check"><input type="checkbox" name="sold"' + (filters.sold ? ' checked' : '') +
    '> Include sold</label><button type="button" class="quiet" data-action="reset">Clear filters</button></form>';
  const heading = '<h2 id="listing-heading">' +
    ({publication: 'On the exchange', classifieds: 'For sale', storefront: 'Catalog'}[edition]) + '</h2>';
  const count = '<p id="count" class="muted" role="status" tabindex="-1"></p>';
  if (edition === 'classifieds') {
    return intro + search + '<section id="listings" class="board-results" aria-labelledby="listing-heading">' +
      '<div class="section-top">' + heading + count + '</div><table role="table" class="board-table" aria-labelledby="listing-heading">' +
      '<thead><tr><th scope="col">Item</th><th scope="col">Price</th><th scope="col">Condition</th><th scope="col">Fulfillment</th><th scope="col">Status</th></tr></thead>' +
      '<tbody role="rowgroup" id="results"></tbody></table></section>';
  }
  const results = '<section id="listings" aria-labelledby="listing-heading"><div class="section-top">' +
    heading + count + '</div><div id="results" class="listings"></div></section>';
  if (edition === 'storefront') {
    return intro + '<div class="shop-layout"><aside aria-label="Catalog filters"><h2>Categories</h2>' +
      shortcut + search + '</aside>' + results + '</div>';
  }
  return intro + '<div class="edition-layout"><div>' + search + results + '</div>' +
    '<aside class="campus-note"><h2>Meet on campus</h2><p>Pickup listings name a spot near class, like the Campus Center lobby or the Van Houten Library entrance.</p><a href="' +
    url('pickup') + '">Open the pickup guide</a></aside></div>';
}

function updateResults() {
  const items = matching();
  document.querySelector('#count').textContent = items.length
    ? items.length + (items.length === 1 ? ' listing' : ' listings')
    : 'No listings match. Clear filters or try a different search.';
  const results = document.querySelector('#results');
  if (edition === 'storefront') {
    const withoutPhotos = items.filter(item => !hasPhoto(item));
    results.innerHTML = items.filter(hasPhoto).map(card).join('') + (withoutPhotos.length
      ? '<section class="photo-free"><h3>Listings without photos</h3><ul>' + withoutPhotos.map(item =>
        '<li><div><a href="' + url('item', item.id) + '">' + esc(item.title) + '</a><p>' +
        esc(item.condition) + ' · ' + esc(fulfillment(item)) + '</p></div><div><strong>' +
        money(item.price) + '</strong> ' + badge(item) + '</div></li>').join('') + '</ul></section>'
      : '');
  } else {
    results.innerHTML = items.map(card).join('');
  }
  for (const button of document.querySelectorAll('[data-category]')) {
    button.setAttribute('aria-pressed', String(button.dataset.category === filters.category));
  }
}

function guide() {
  return '<h1>Campus pickup guide</h1><p class="lede">Agree on a public meetup spot and a time both people can make.</p>' +
    '<div class="guide"><section><h2>Know your landmark</h2><p>Sample listings use the Campus Center lobby and Van Houten Library entrance.</p>' +
    '<ul><li><a href="https://www.njit.edu/campus-parking-maps">NJIT campus map</a></li>' +
    '<li><a href="https://library.njit.edu/aboutus/contact/Directions.php">Van Houten Library directions</a></li></ul></section>' +
    '<section><h2>At the handoff</h2><p>Confirm the location before leaving. Inspect the item before you choose simulated checkout, and keep private addresses out of listing descriptions.</p></section></div>';
}

function gate(required) {
  return '<p class="panel">Choose the ' + roles[required] +
    ' role in the demo role menu to use this feature.</p>';
}

function listingBody(item) {
  return '<div class="item-detail">' + photo(item) + '<div><p class="category">' +
    esc(item.category) + (Object.hasOwn(referencePhotos, item.sample) ? ' · Reference photo' : '') + '</p><div class="facts"><strong>' + money(item.price) +
    '</strong>' + badge(item) + '</div><p><strong>Condition</strong> ' + esc(item.condition) +
    '</p><p><strong>Fulfillment</strong> ' + esc(fulfillment(item)) +
    '</p><p class="description">' + esc(item.description) + '</p></div></div>';
}

function contact(item) {
  if (role === 'visitor') return gate('buyer');
  if (role === 'seller') return '<p><a href="' + url('activity', item.id) + '">Open buyer messages</a></p>';
  return '<div class="contact-actions"><a class="button" href="' + url('activity', item.id) +
    '">Message seller</a><button class="outline" type="button" data-action="email">' +
    (revealed ? 'Hide seller email' : 'Show seller email') + '</button></div>' +
    (revealed ? '<p><strong>Fictional seller email</strong> seller@njit.example</p>' : '');
}

function orderPanel(item) {
  const order = state.orders[item.id];
  if (role === 'visitor') return '';
  if (!order) {
    if (role !== 'buyer' || item.sold) return '';
    const methods = item.delivery === 'both' ? ['pickup', 'shipping'] : [item.delivery];
    return '<section class="panel"><h2>Arrange an exchange</h2><form id="order" data-id="' + esc(item.id) +
      '"><label>Fulfillment<select name="method">' + methods.map(method =>
        option(method, method === 'pickup' ? 'Campus pickup' : 'Shipping')).join('') +
      '</select></label><button>Create test order</button></form></section>';
  }
  const actions = [];
  if (role === 'buyer' && order.status === 'awaiting pickup') actions.push(['inspect', 'Mark inspected']);
  if (role === 'buyer' && ['inspected', 'awaiting payment choice'].includes(order.status)) {
    actions.push(['pay', 'Simulate payment'], ['skip', 'Continue without checkout']);
  }
  if (role === 'seller' && order.status === 'awaiting shipment') actions.push(['ship', 'Mark shipped']);
  if (role === 'buyer' && order.status === 'shipped') actions.push(['receive', 'Mark received']);
  return '<section class="panel"><h2>Test order</h2><p><strong>' + esc(order.method === 'pickup' ? 'Pickup' : 'Shipping') +
    '</strong> · ' + esc(order.status) + '</p><p>Payment ' + esc(order.payment ?? 'not selected') +
    '</p><div class="contact-actions">' + actions.map(([action, label]) =>
      '<button type="button" data-action="' + action + '" data-id="' + esc(item.id) + '">' + label + '</button>').join('') +
    '</div><p class="muted">All order actions are simulated.</p></section>';
}

function itemView() {
  const item = state.listings.find(entry => entry.id === itemId);
  if (!item) return '<h1>Listing unavailable</h1><p><a href="./#listings">Back to listings</a></p>';
  return '<p><a href="./#listings">Back to listings</a></p><h1>' + esc(item.title) + '</h1>' + listingBody(item) +
    '<section class="panel"><h2>Contact the seller</h2>' + contact(item) + '</section>' + orderPanel(item);
}

function editorForm(item) {
  const field = (name, label, attributes = '') => '<label>' + label + '<input name="' + name +
    '" value="' + esc(item[name]) + '" ' + attributes + '></label>';
  return '<form id="editor"><div class="form-grid">' +
    field('title', 'Item title', 'required maxlength="80"') +
    field('price', 'Price ($)', 'type="number" required min="0" max="99999" step="0.01"') +
    '<label>Category<select name="category" required>' + option('', 'Choose a category', item.category) +
    categories.map(value => option(value, value, item.category)).join('') + '</select></label>' +
    '<label>Condition<select name="condition" required>' + option('', 'Choose a condition', item.condition) +
    conditions.map(value => option(value, value, item.condition)).join('') + '</select></label>' +
    '<label>Fulfillment<select name="delivery">' + option('pickup', 'Campus pickup', item.delivery) +
    option('shipping', 'Shipping', item.delivery) + option('both', 'Pickup and shipping', item.delivery) + '</select></label>' +
    field('pickup', 'Public pickup location', 'maxlength="120"') + '</div>' +
    '<label>Description<textarea name="description" required maxlength="650" rows="4">' + esc(item.description) +
    '</textarea></label><label>Photo (optional, up to 1 MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif"></label>' +
    (item.photo ? '<label class="check"><input type="checkbox" name="removePhoto"> Remove current photo</label>' : '') +
    '<button>Preview listing</button></form>';
}

function sell() {
  if (role !== 'seller') return '<h1>Sell an item</h1>' + gate('seller');
  const existing = state.listings.find(item => item.id === itemId);
  const editable = draft ?? existing ?? {delivery: 'pickup'};
  return '<h1>' + (existing ? 'Edit listing' : 'Sell an item') + '</h1><p class="lede">Describe the item, set a price, and choose how it reaches the buyer.</p>' +
    '<div class="sell-layout"><section class="panel editor-panel" aria-label="Listing form">' + editorForm(editable) + '</section>' +
    '<section id="my-listings" class="listing-area"><h2>My listings</h2><div class="manage-list">' +
    state.listings.map(item => '<article><div><strong>' + esc(item.title) + '</strong> ' + badge(item) +
    '</div><div class="contact-actions"><a href="' + url('sell', item.id) + '">Edit<span class="sr-only"> ' + esc(item.title) +
    '</span></a><button type="button" class="outline" data-action="sold" data-id="' + esc(item.id) + '">' +
    (item.sold ? 'Mark available' : 'Mark sold') + '<span class="sr-only"> ' + esc(item.title) +
    '</span></button></div></article>').join('') + '</div></section></div>';
}

function activity() {
  if (role === 'visitor') return '<h1>Messages and orders</h1>' + gate('buyer');
  const item = state.listings.find(entry => entry.id === itemId);
  const related = state.listings.filter(entry => state.threads[entry.id] || state.orders[entry.id]);
  const list = '<ul class="activity-list">' + related.map(entry =>
    '<li><a href="' + url('activity', entry.id) + '">' + esc(entry.title) + '</a></li>').join('') + '</ul>';
  if (!item) return '<h1>Messages and orders</h1><p class="lede">Choose a seeded conversation or order to try the demo.</p>' + list;
  const messages = state.threads[item.id] ?? [];
  return '<p><a href="' + url('activity') + '">All activity</a></p><h1>' + esc(item.title) + '</h1>' +
    '<section class="panel"><h2>Messages</h2><ol class="thread">' + messages.map(msg =>
    '<li><strong>' + esc(roles[msg.role] ?? msg.role) + '</strong><p>' + esc(msg.body) + '</p></li>').join('') +
    '</ol>' + (!messages.length ? '<p>No messages yet.</p>' : '') +
    '<form id="message" data-id="' + esc(item.id) + '"><label>Demo message<textarea name="body" rows="3" required maxlength="400"></textarea></label>' +
    '<button>Send simulated message</button></form></section>' + orderPanel(item);
}

function siteHeader() {
  const menu = '<nav aria-label="Main navigation">' + nav('home','Home') + nav('sell','Sell') +
    nav('pickup','Pickup Guide') + (role === 'visitor' ? '' : nav('activity','Messages & orders')) +
    '</nav>';
  const roleMenu = '<label class="role-menu">Demo role<select id="role">' +
    Object.entries(roles).map(([value, label]) => option(value, label, role)).join('') +
    '</select></label>';
  const notice = '<p class="demo-note">Class demo · Activity stays in this browser</p>';
  if (edition === 'publication') {
    return '<header><div class="wrap masthead"><div class="edition-meta"><p>University Heights, Newark</p>' +
      roleMenu + '</div><a class="wordmark" href="./">Campus Marketplace</a><div class="edition-nav">' +
      menu + notice + '</div></div></header>';
  }
  if (edition === 'classifieds') {
    return '<header><div class="wrap header"><a class="wordmark" href="./">NJIT <span>Classifieds</span></a>' +
      menu + '</div></header><div class="board-toolbar"><div class="wrap demo-inner">' +
      notice + roleMenu + '</div></div>';
  }
  return '<header><div class="wrap header"><a class="wordmark" href="./">Campus <span>Resale</span></a>' +
    menu + roleMenu + '</div></header><div class="shop-toolbar"><div class="wrap">' + notice + '</div></div>';
}

function render() {
  const content = {home, sell, pickup: guide, activity, item: itemView}[page]();
  app.innerHTML = '<a class="skip" href="#main">Skip to main content</a>' + siteHeader() +
    '<main class="wrap main" id="main" tabindex="-1"><p id="feedback" tabindex="-1" role="status"></p>' +
    content + '</main><footer class="wrap"><p>NJIT student project · Simulated accounts, messages, and payments</p>' +
    '<details><summary>Photo credits</summary><p><a href="https://commons.wikimedia.org/wiki/File:NJIT-Eberhardt-Hall.jpg">Eberhardt Hall photo</a> by Andrew nyr, ' +
    '<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Cropped for the publication cover.</p><ul>' +
    Object.values(referencePhotos).map(([file, label, license]) => '<li><a href="https://commons.wikimedia.org/wiki/File:' +
      encodeURIComponent(file) + '">' + esc(label) + '</a> · ' +
      (license === 'CC BY-SA 4.0' ? '<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>' : license) + '</li>').join('') +
    '</ul><p>Item photos are references for sample listings.</p></details>' +
    '</footer><dialog id="preview" aria-labelledby="preview-title"></dialog>';
  if (page === 'home') updateResults();
}

function updateFilters(form) {
  const data = new FormData(form);
  filters.search = data.get('search');
  filters.category = data.get('category');
  filters.max = data.get('max');
  filters.sold = data.has('sold');
  updateResults();
}

function changeOrder(action, id) {
  const current = state.orders[id];
  const allowed = {
    inspect: ['buyer', 'awaiting pickup', 'inspected'],
    ship: ['seller', 'awaiting shipment', 'shipped'],
    receive: ['buyer', 'shipped', 'complete'],
  };
  let updated;
  if (action === 'pay' || action === 'skip') {
    if (role !== 'buyer' || !['inspected', 'awaiting payment choice'].includes(current?.status)) return;
    updated = {...current, payment: action === 'pay' ? 'simulated' : 'handled outside checkout',
      status: current.method === 'pickup' ? 'complete' : 'awaiting shipment'};
  } else {
    const [requiredRole, from, to] = allowed[action];
    if (role !== requiredRole || current?.status !== from) return;
    updated = {...current, status: to};
  }
  if (save(next => { next.orders[id] = updated; })) {
    render();
    feedback('Order updated: ' + updated.status + '.', false);
  }
}

app.addEventListener('change', event => {
  if (event.target.id !== 'role') return;
  role = event.target.value;
  try { sessionStorage.setItem(namespace, role); } catch { /* In-memory role still works. */ }
  draft = null;
  revealed = false;
  render();
  document.querySelector('#role').focus();
});

app.addEventListener('input', event => {
  if (event.target.form?.id === 'filters') updateFilters(event.target.form);
});

app.addEventListener('click', event => {
  const button = event.target.closest('button[data-action], button[data-category]');
  if (!button) return;
  const {action, id, category} = button.dataset;
  if (category !== undefined) {
    document.querySelector('#filters').elements.category.value = category;
    updateFilters(document.querySelector('#filters'));
  } else if (action === 'reset') {
    Object.assign(filters, {search: '', category: '', max: '', sold: false});
    const form = document.querySelector('#filters');
    form.elements.search.value = '';
    form.elements.category.value = '';
    form.elements.max.value = '';
    form.elements.sold.checked = false;
    updateResults();
    form.elements.search.focus();
  } else if (action === 'email' && role === 'buyer') {
    revealed = !revealed;
    render();
    document.querySelector('[data-action="email"]').focus();
  } else if (action === 'sold' && role === 'seller') {
    if (save(next => {
      const listing = next.listings.find(item => item.id === id);
      if (listing) listing.sold = !listing.sold;
    })) {
      render();
      feedback('Listing availability updated.', false);
    }
  } else if (action === 'close') {
    document.querySelector('#preview').close();
  } else if (action === 'save-draft' && role === 'seller' && draft) {
    const item = draft;
    document.querySelector('#preview').close();
    if (save(next => {
      const index = next.listings.findIndex(entry => entry.id === item.id);
      if (index === -1) next.listings.unshift(item);
      else next.listings[index] = item;
    })) {
      draft = null;
      render();
      feedback('Listing saved in this browser.', false);
    }
  } else if (['inspect', 'pay', 'skip', 'ship', 'receive'].includes(action)) {
    changeOrder(action, id);
  }
});

app.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const id = form.dataset.id;
  if (form.id === 'filters') {
    updateFilters(form);
    document.querySelector('#count').focus();
  } else if (form.id === 'message' && role !== 'visitor') {
    const body = data.get('body').trim();
    if (!body) return feedback('Enter a message before sending.');
    if (save(next => { (next.threads[id] ??= []).push({role, body}); })) {
      render();
      feedback('Message saved in this browser.', false);
    }
  } else if (form.id === 'order' && role === 'buyer') {
    const method = data.get('method');
    const item = state.listings.find(entry => entry.id === id);
    if (!item || item.sold || state.orders[id] || !['pickup', 'shipping'].includes(method) ||
        (item.delivery !== 'both' && item.delivery !== method)) return feedback('This order is unavailable.');
    if (save(next => { next.orders[id] ??= {method, status: method === 'pickup' ? 'awaiting pickup' : 'awaiting payment choice'}; })) {
      render();
      feedback('Test order created.', false);
    }
  } else if (form.id === 'editor' && role === 'seller') {
    const title = data.get('title').trim();
    const description = data.get('description').trim();
    const pickup = data.get('pickup').trim();
    const delivery = data.get('delivery');
    if (!title || !description || (delivery !== 'shipping' && !pickup)) {
      return feedback('Enter a title, description, and a public pickup location when offering pickup.');
    }
    const file = form.elements.photo.files[0];
    if (file && (file.size > 1024 * 1024 || !/^image\/(jpeg|png|webp|gif)$/.test(file.type))) {
      return feedback('Use a JPEG, PNG, WebP, or GIF photo up to 1 MB.');
    }
    const existing = draft ?? state.listings.find(item => item.id === itemId);
    let image = data.has('removePhoto') ? '' : existing?.photo ?? '';
    if (file) {
      try {
        image = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      } catch { return feedback('The photo could not be read. Try another file.'); }
    }
    if (!form.isConnected || role !== 'seller') return;
    draft = {id: existing?.id ?? crypto.randomUUID(), title, description, pickup, delivery,
      category: data.get('category'), condition: data.get('condition'), price: Number(data.get('price')),
      photo: image, sample: image ? undefined : existing?.sample, sold: existing?.sold ?? false};
    const dialog = document.querySelector('#preview');
    dialog.innerHTML = '<h2 id="preview-title" tabindex="-1">' + esc(draft.title) + '</h2>' + listingBody(draft) +
      '<div class="contact-actions"><button type="button" data-action="close" class="outline">Back to edit</button>' +
      '<button type="button" data-action="save-draft">Save listing</button></div>' +
      '<p class="muted">Preview. This listing will be saved in this browser.</p>';
    dialog.showModal();
    dialog.querySelector('h2').focus();
  }
});

render();
