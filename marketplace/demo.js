import { categories, conditions, sampleListings, seed } from './demo-data.js?v=2';

const edition = document.body.dataset.edition;
const namespace = 'njit-marketplace-demo-v1:' + edition;
const roles = {visitor: 'Public visitor', buyer: 'Verified test buyer', seller: 'Verified test seller'};
const pages = new Set(['home', 'sell', 'pickup', 'activity', 'item', 'notifications', 'settings']);
const params = new URLSearchParams(location.search);
const page = pages.has(params.get('page')) ? params.get('page') : 'home';
document.body.dataset.page = page;
const itemId = params.get('item');
const app = document.querySelector('#app');
const currency = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
const money = value => currency.format(value);
const collectionStyles = {
  Electronics: 'electronics',
  'Dorm & apartment': 'dorm',
  'Campus gear': 'gear',
  Books: 'books',
};
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]);
const editionDisplay = {
  publication: {label: 'Publication spacing', choices: {standard: 'Editorial', compact: 'Compact'}},
  classifieds: {label: 'Listing thumbnails', choices: {standard: 'Show thumbnails', compact: 'Text only'}},
  storefront: {label: 'Product photo fit', choices: {standard: 'Show the whole photo', compact: 'Fill the frame'}},
}[edition];
const sortChoices = {recent: 'Listing order', 'price-low': 'Price, low to high', 'price-high': 'Price, high to low', title: 'Item name'};
const defaultPreferences = {category: '', max: '', sold: false, sort: 'recent', text: 'standard', display: 'standard', badges: true};

let role = 'visitor';
try {
  const storedRole = sessionStorage.getItem(namespace);
  if (Object.hasOwn(roles, storedRole)) role = storedRole;
} catch { /* The role stays in memory when browser storage is disabled. */ }

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(namespace));
    if (Array.isArray(saved?.listings) && saved.threads && saved.orders) {
      const existingIds = new Set(saved.listings.map(item => item.id));
      saved.listings.push(...sampleListings.filter(item => !existingIds.has(item.id)));
      return saved;
    }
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

function preferences() {
  return {...defaultPreferences, ...state.preferences};
}

const {category, max, sold} = preferences();
const filters = {search: '', pickup: '', category, max, sold};

function save(update) {
  const next = structuredClone(load());
  update(next);
  try {
    localStorage.setItem(namespace, JSON.stringify(next));
  } catch {
    feedback('The browser could not save this change. Check that site storage is available and has space.');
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

const pickupSettings = url('settings') + '#pickup-guide';

function feedback(message, error = true) {
  const status = document.querySelector('#feedback');
  status.textContent = message;
  status.dataset.error = String(error);
  status.focus();
}

const option = (value, label, selected) =>
  '<option value="' + esc(value) + '"' + (selected === value ? ' selected' : '') + '>' + esc(label) + '</option>';

const navIcons = {
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
  sell: '<path d="M20 13.5 13.5 20a2 2 0 0 1-2.8 0L4 13.3a2 2 0 0 1-.6-1.4V5.5a2 2 0 0 1 2-2h6.4a2 2 0 0 1 1.4.6l6.7 6.6a2 2 0 0 1 .1 2.8Z"/><circle cx="8" cy="8" r="1"/>',
  settings: '<path d="M9.5 3h5l.6 2.4 2 .9 2.2-.9 2.5 4.3-1.8 1.6v2.3l1.8 1.6-2.5 4.3-2.2-.9-2 .9-.6 2.4h-5l-.6-2.4-2-.9-2.2.9-2.5-4.3L4 13.6v-2.3L2.2 9.7l2.5-4.3 2.2.9 2-.9z"/><circle cx="12" cy="12" r="3"/>',
  notifications: '<path d="M18 9a6 6 0 0 0-12 0c0 6-2 7-3 8h18c-1-1-3-2-3-8M10 21h4"/>',
  activity: '<path d="M20 13a3 3 0 0 1-3 3H9l-5 4v-4a2 2 0 0 1-2-2V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3Z"/><path d="M7 8h8M7 12h5"/>',
};

function nav(view, label, unread = 0) {
  const withinSection = (view === 'home' && page === 'item') || (view === 'settings' && page === 'pickup');
  const current = view === page ? 'page' : withinSection ? 'location' : '';
  const name = unread ? label + ', ' + unread + ' unread' : label;
  return '<a class="nav-icon" href="' + url(view) + '" aria-label="' + esc(name) + '"' +
    (current ? ' aria-current="' + current + '"' : '') + '>' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    navIcons[view] + '</svg>' + (unread ? '<span class="nav-count" aria-hidden="true">' + (unread > 9 ? '9+' : unread) + '</span>' : '') +
    '<span class="nav-tooltip" aria-hidden="true">' + esc(name) + '</span></a>';
}

function fulfillment(item) {
  if (item.delivery === 'shipping') return 'Shipping';
  return (item.pickup || 'Campus pickup') + (item.delivery === 'both' ? ' · Shipping available' : '');
}

const referencePhotos = {
  calculator: ['TI-84_Plus.jpeg', 'Calculator', 'Public domain'],
  lamp: ['Type_1227_desk_lamp,_Anglepoise,_designed_by_George_Carwardine,_manufactured_by_Herbert_Terry_and_Sons,_1935_-_Design_Museum,_Kensington_-_London_-_DSC01571.jpg', 'Lamp by Daderot', 'CC0'],
  backpack: ['Jansport_Backpack_1_2019-03-07.jpg', 'Backpack by FASTILY', 'CC BY-SA 4.0'],
  keyboard: ['Small_keyboard.jpg', 'Keyboard by Douglas Paul Perkins', 'Public domain'],
  fan: ['Small_Desk_Fan_1.jpg', 'Desk fan by Couch-scratching-cats', 'Public domain'],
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
    '</p><h4>' + title + '</h4><div class="facts"><strong>' + money(item.price) + '</strong>' +
    badge(item) + '</div><p>' + facts + '</p></div></article>';
}

function matching() {
  const search = filters.search.trim().toLowerCase();
  const items = state.listings.filter(item => (filters.sold || !item.sold) &&
    (!filters.category || filters.category === item.category) &&
    (filters.max === '' || item.price <= Number(filters.max)) &&
    (!filters.pickup || (item.delivery !== 'shipping' && item.pickup === filters.pickup)) &&
    [item.title, item.description, item.category, fulfillment(item)].some(value => String(value).toLowerCase().includes(search)));
  const sort = preferences().sort;
  if (sort === 'price-low') return items.sort((a, b) => a.price - b.price);
  if (sort === 'price-high') return items.sort((a, b) => b.price - a.price);
  if (sort === 'title') return items.sort((a, b) => a.title.localeCompare(b.title));
  return items;
}

function home() {
  const intro = {
    publication: '<section class="edition-lead"><div class="wrap edition-cover"><div class="edition-headline"><h1>Secondhand<br> at NJIT</h1><p>Textbooks, calculators, and dorm gear you can pick up between classes.</p><a class="button" href="#filters">Find a listing</a></div></div><figure><img src="../assets/eberhardt-hall.jpg" alt="Eberhardt Hall on NJIT’s Newark campus" fetchpriority="high"><figcaption>Eberhardt Hall, Newark</figcaption></figure></section>',
    classifieds: '<div class="board-intro"><div><h1>Find it at NJIT</h1><p>Compare listings by price, condition, and pickup spot.</p></div><a class="button" href="' + url('sell') + '">Post an item</a></div>',
    storefront: '<section class="catalog-title"><div><h1>Set up for the semester</h1><p>Used books, tech, and dorm gear from the NJIT campus community.</p><a class="button" href="#filters">Shop the catalog</a></div><figure><img src="../assets/field-lamp.jpg" alt="A brass adjustable desk lamp"><figcaption>Reference photo · Desk lamp</figcaption></figure></section>',
  }[edition];
  const shortcut = '<div class="category-strip" aria-label="Filter by category">' +
    ['', ...categories].map(category => '<button type="button" class="category-choice" data-category="' +
      esc(category) + '" aria-pressed="' + (filters.category === category) + '">' + esc(category || 'All items') + '</button>').join('') + '</div>';
  const locations = [...new Set(state.listings
    .filter(item => item.delivery !== 'shipping' && item.pickup)
    .map(item => item.pickup))].sort((a, b) => a.localeCompare(b));
  const search = '<form id="filters" tabindex="-1" role="search" aria-label="Filter listings" class="filters">' +
    '<label>Search listings<input name="search" type="search" placeholder="Item or pickup location" value="' + esc(filters.search) + '"></label>' +
    '<label>Category<select name="category">' + option('', 'All categories', filters.category) +
    categories.map(value => option(value, value, filters.category)).join('') + '</select></label>' +
    '<label>Max price ($)<input name="max" type="number" min="0" step="0.01" value="' + esc(filters.max) + '"></label>' +
    '<button>Search</button>' +
    '<label>Pickup location<select name="pickup">' + option('', 'Any location', filters.pickup) +
    locations.map(value => option(value, value, filters.pickup)).join('') + '</select></label>' +
    '<label class="check"><input type="checkbox" name="sold"' + (filters.sold ? ' checked' : '') +
    '> Include sold</label><button type="button" class="quiet" data-action="reset">Clear filters</button></form>';
  const heading = '<h2 id="listing-heading">' +
    ({publication: 'On the exchange', classifieds: 'For sale', storefront: 'Catalog'}[edition]) + '</h2>';
  const count = '<p id="count" class="muted" role="status" tabindex="-1"></p>';
  if (edition === 'classifieds') {
    return '<section class="board-search"><div class="wrap">' + intro + search + '</div></section>' +
      '<div class="wrap board-content"><section id="listings" class="board-results" aria-labelledby="listing-heading">' +
      '<div class="section-top">' + heading + count + '</div><table role="table" class="board-table" aria-labelledby="listing-heading">' +
      '<thead><tr><th scope="col">Item</th><th scope="col">Price</th><th scope="col">Condition</th><th scope="col">Fulfillment</th><th scope="col">Status</th></tr></thead>' +
      '<tbody role="rowgroup" id="results"></tbody></table></section>' +
      '<aside class="board-help"><h2>Before you make an offer</h2><p>Compare the condition and pickup location in the table, then open the item for photos, included parts, and contact options.</p></aside></div>';
  }
  const results = '<section id="listings" aria-labelledby="listing-heading"><div class="section-top">' +
    heading + count + '</div><div id="results" class="listings"></div></section>';
  if (edition === 'storefront') {
    return intro + search + '<div class="shop-layout"><aside aria-label="Catalog categories"><h2>Categories</h2>' +
      shortcut + '</aside>' + results + '</div>' +
      '<section class="shop-handoff"><div><h2>From listing to handoff</h2><p>Choose campus pickup or shipping on eligible items, then check the description and message the seller.</p></div><a class="button outline" href="' +
      pickupSettings + '">Pickup settings</a></section>';
  }
  return intro + '<div class="wrap edition-layout"><div>' + search + results + '</div>' +
    '<aside class="edition-sidebar"><section class="campus-note"><h2>Meet on campus</h2><p>Pickup listings name a spot near class, like the Campus Center lobby or the Van Houten Library entrance.</p><a href="' +
    pickupSettings + '">Pickup settings</a></section><section class="campus-note"><h2>Browse by section</h2>' +
    shortcut + '</section><section class="campus-note"><h2>For student sellers</h2><p>Clear out a dorm drawer or pass on last semester’s books.</p><a href="' +
    url('sell') + '">Create a listing</a></section></aside></div>';
}

function renderCollection(category, items) {
  if (!items.length) return '';
  const photos = items.filter(hasPhoto);
  const withoutPhotos = items.filter(item => !hasPhoto(item));
  const plainItem = item => '<div><a href="' + url('item', item.id) + '">' + esc(item.title) + '</a><p>' +
    esc(item.condition) + ' · ' + esc(fulfillment(item)) + '</p></div><div><strong>' + money(item.price) +
    '</strong> ' + badge(item) + '</div>';
  const sorted = preferences().sort !== 'recent';
  const products = sorted ? items : photos;
  return '<section class="collection" data-collection="' + collectionStyles[category] + '"><h3>' + esc(category) + '</h3>' +
    (products.length ? '<div class="collection-products">' + products.map(item => hasPhoto(item) ? card(item) :
      '<article class="collection-text">' + plainItem(item) + '</article>').join('') + '</div>' : '') +
    (!sorted && withoutPhotos.length
      ? '<ul class="collection-list">' + withoutPhotos.map(item => '<li>' + plainItem(item) + '</li>').join('') + '</ul>'
      : '') + '</section>';
}

function updateResults() {
  const items = matching();
  document.querySelector('#count').textContent = items.length
    ? items.length + (items.length === 1 ? ' listing' : ' listings')
    : 'No listings match. Clear filters or try a different search.';
  document.querySelector('#results').innerHTML = edition === 'storefront'
    ? Object.keys(collectionStyles).map(category => renderCollection(category, items.filter(item => item.category === category))).join('')
    : items.map(card).join('');
  for (const button of document.querySelectorAll('[data-category]')) {
    button.setAttribute('aria-pressed', String(button.dataset.category === filters.category));
  }
}

function guide() {
  return '<section class="page-lead guide-lead"><div><h1>Campus pickup guide</h1><p class="lede">Pick a public landmark, agree on a time, and inspect the item before checkout.</p>' +
    '<div class="jump-links"><a href="#landmarks">Meetup spots</a><a href="#pickup-steps">Pickup steps</a><a href="#shipping">Shipping</a></div></div>' +
    '<figure><img src="../assets/eberhardt-hall.jpg" alt="Eberhardt Hall on NJIT’s Newark campus"><figcaption>NJIT’s Newark campus</figcaption></figure></section>' +
    '<section id="landmarks" class="content-section"><h2>Meetup spots</h2><div class="guide">' +
    '<section><h3>Campus Center lobby</h3><p>Confirm the exact entrance or lobby location with the other person. Check the campus map if you’re coming from off campus.</p><a href="https://www.njit.edu/campus-parking-maps">NJIT campus map</a></section>' +
    '<section><h3>Van Houten Library entrance</h3><p>Use the library directions to identify the building, then agree where to meet near the entrance.</p><a href="https://library.njit.edu/aboutus/contact/Directions.php">Van Houten Library directions</a></section></div></section>' +
    '<div class="guide pathways"><section id="pickup-steps"><h2>Pickup steps</h2><ol class="step-list"><li><strong>Confirm the plan.</strong> Message the seller with the location and time.</li>' +
    '<li><strong>Check the item.</strong> Compare its condition and included parts with the listing.</li><li><strong>Choose how to finish.</strong> Mark it inspected and simulate payment or continue without checkout.</li></ol></section>' +
    '<section id="shipping"><h2>When an item ships</h2><ol class="step-list"><li><strong>Check the listing.</strong> Make sure the seller offers shipping.</li><li><strong>Choose checkout.</strong> Simulate payment before dispatch or continue without site checkout.</li>' +
    '<li><strong>Follow the order.</strong> The test seller marks it shipped, then the buyer can mark it received.</li></ol></section></div>' +
    '<aside class="guide-reminder"><strong>Keep contact details private.</strong> Use public campus locations in listings and fictional information in the demo.</aside>';
}

function gate(required) {
  return '<div class="role-gate"><p>Choose the ' + roles[required] +
    ' role to use this feature.</p><button type="button" data-action="switch-role" data-role="' +
    required + '">Continue as ' + (required === 'seller' ? 'test seller' : 'test buyer') + '</button></div>';
}

function listingBody(item) {
  return '<div class="item-detail" data-collection="' + (collectionStyles[item.category] ?? '') +
    '">' + photo(item) + '<div class="item-facts"><p class="category">' +
    esc(item.category) + (Object.hasOwn(referencePhotos, item.sample) ? ' · Reference photo' : '') + '</p><div class="facts"><strong>' + money(item.price) +
    '</strong>' + badge(item) + '</div><dl class="item-specs"><div><dt>Condition</dt><dd>' + esc(item.condition) +
    '</dd></div><div><dt>Fulfillment</dt><dd>' + esc(fulfillment(item)) +
    '</dd></div></dl><h2 class="description-heading">Item description</h2><p class="description">' + esc(item.description) + '</p></div></div>';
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
    return '<section class="panel order-panel"><h2>Arrange an exchange</h2><p>Start a test order to try the handoff. Site checkout is optional.</p><form id="order" data-id="' + esc(item.id) +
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
  return '<section class="panel order-panel"><h2>Test order</h2><dl class="item-specs"><div><dt>Method</dt><dd>' +
    esc(order.method === 'pickup' ? 'Pickup' : 'Shipping') + '</dd></div><div><dt>Status</dt><dd>' + esc(order.status) +
    '</dd></div><div><dt>Payment</dt><dd>' + esc(order.payment ?? 'not selected') + '</dd></div></dl>' +
    '<div class="contact-actions">' + actions.map(([action, label]) =>
      '<button type="button" data-action="' + action + '" data-id="' + esc(item.id) + '">' + label + '</button>').join('') +
    '</div><p class="muted">All order actions are simulated.</p></section>';
}

function itemView() {
  const item = state.listings.find(entry => entry.id === itemId);
  if (!item) return '<section class="page-lead"><h1>Listing unavailable</h1><p>Return to the marketplace to see currently available items.</p><a class="button" href="./#listings">Back to listings</a></section>';
  const related = state.listings.filter(entry => entry.id !== item.id && entry.category === item.category && !entry.sold).slice(0, 3);
  const exchange = item.delivery === 'shipping'
    ? '<p>Confirm what’s included with the seller before choosing checkout. In the demo, you can mark the item received once the seller marks it shipped.</p>'
    : '<p>Agree on a public meetup time at ' + esc(item.pickup || 'the campus location') + '. Inspect the item before deciding whether to use checkout.</p>';
  return '<p class="back-link"><a href="./#listings">Back to listings</a></p><h1>' + esc(item.title) + '</h1>' +
    '<div class="detail-layout"><div>' + listingBody(item) + '<section class="panel handoff-panel"><h2>Plan the handoff</h2>' +
    exchange + '<a href="' + pickupSettings + '">Pickup settings</a></section></div>' +
    '<aside class="detail-actions"><section class="panel contact-panel"><h2>Contact the seller</h2><p>Ask about condition, what’s included, or a time to meet.</p>' +
    contact(item) + '</section>' + orderPanel(item) + '</aside></div>' +
    (related.length ? '<section class="content-section related-listings"><h2>More in ' + esc(item.category) + '</h2><ul>' +
      related.map(entry => '<li><a href="' + url('item', entry.id) + '">' + esc(entry.title) +
      '</a><strong>' + money(entry.price) + '</strong><span>' + esc(fulfillment(entry)) + '</span></li>').join('') +
      '</ul></section>' : '');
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
  const checklist = '<aside class="seller-help" aria-labelledby="seller-help-heading"><h2 id="seller-help-heading">What makes a useful listing?</h2>' +
    '<ul class="step-list"><li><strong>Name the exact item.</strong> Add the model, size, or edition when you know it.</li>' +
    '<li><strong>Show the condition.</strong> Mention wear and what’s included. Use a photo of the actual item when possible.</li>' +
    '<li><strong>Set the handoff.</strong> Choose shipping, pickup, or both. For campus pickup, name a public spot.</li></ul>' +
    '<a href="' + pickupSettings + '">Pickup settings</a></aside>';
  if (role !== 'seller') {
    return '<section class="page-lead"><h1>Sell an item</h1><p class="lede">List a textbook, a piece of tech, or something from your dorm.</p></section>' +
      '<div class="sell-workspace"><section class="panel"><h2>Try the seller workspace</h2><p>Enter an item and preview how it will appear to buyers. After saving, use My listings to edit its details or mark it sold.</p>' +
      gate('seller') + '</section>' + checklist + '</div>' +
      '<section class="content-section seller-example"><h2>Example listing</h2><h3>' + esc(sampleListings[1].title) + '</h3>' +
      listingBody(sampleListings[1]) + '</section>';
  }
  const existing = state.listings.find(item => item.id === itemId);
  const editable = draft ?? existing ?? {delivery: 'pickup'};
  return '<section class="page-lead"><h1>' + (existing ? 'Edit listing' : 'Sell an item') + '</h1><p class="lede">Describe the item, set a price, and choose how it reaches the buyer.</p>' +
    '<a href="#my-listings">Manage saved listings</a></section><div class="sell-workspace">' +
    '<section class="panel editor-panel" aria-label="Listing form"><h2>Listing details</h2>' + editorForm(editable) + '</section>' +
    checklist + '</div>' +
    '<section id="my-listings" class="listing-area"><h2>My listings</h2><div class="manage-list">' +
    state.listings.map(item => '<article><div><strong>' + esc(item.title) + '</strong> ' + badge(item) +
    '<p>' + money(item.price) + ' · ' + esc(fulfillment(item)) + '</p></div><div class="contact-actions"><a href="' + url('sell', item.id) + '">Edit<span class="sr-only"> ' + esc(item.title) +
    '</span></a><button type="button" class="outline" data-action="sold" data-id="' + esc(item.id) + '">' +
    (item.sold ? 'Mark available' : 'Mark sold') + '<span class="sr-only"> ' + esc(item.title) +
    '</span></button></div></article>').join('') + '</div></section>';
}

function activity() {
  const item = state.listings.find(entry => entry.id === itemId);
  const intro = '<section class="page-lead"><h1>Messages and orders</h1><p class="lede">Follow your conversations and check what’s next for pickup or shipping.</p></section>';
  if (role === 'visitor') return intro + '<div class="activity-layout"><section class="panel"><h2>Buyer activity</h2><p>Open a sample conversation or follow a test order.</p>' +
    gate('buyer') + '</section><section class="panel"><h2>Seller activity</h2><p>Reply to buyers and mark shipping orders dispatched.</p>' + gate('seller') + '</section></div>';
  const conversations = state.listings.filter(entry => state.threads[entry.id]?.length);
  const orders = state.listings.filter(entry => state.orders[entry.id]);
  const queue = (title, entries, summary, empty) => '<section class="panel activity-queue"><h2>' + title + '</h2>' +
    (entries.length ? '<ul>' + entries.map(entry => '<li><a href="' + url('activity', entry.id) + '"' +
      (entry.id === item?.id ? ' aria-current="page"' : '') + '>' + esc(entry.title) + '</a><span>' +
      esc(summary(entry)) + '</span></li>').join('') + '</ul>' : '<p>' + empty + '</p>') + '</section>';
  const inbox = queue('Conversations', conversations, entry => {
    const count = state.threads[entry.id].length;
    return count + (count === 1 ? ' message' : ' messages');
  }, 'You have no conversations yet.');
  const orderQueue = queue('Orders', orders, entry => {
    const order = state.orders[entry.id];
    return (order.method === 'pickup' ? 'Pickup' : 'Shipping') + ' · ' + order.status;
  }, 'You have no test orders yet.');
  if (!item) return intro + '<div class="activity-layout">' + inbox + orderQueue + '</div>' +
    '<section class="panel activity-help"><h2>Try both sides of a conversation</h2><p>Open the calculator thread as a test buyer, send a message, then switch to the test seller role in this browser to reply.</p>' +
    '<a href="./#listings">Find another listing</a></section>';
  const messages = state.threads[item.id] ?? [];
  return '<p class="back-link"><a href="' + url('activity') + '">All activity</a></p><h1>' + esc(item.title) + '</h1>' +
    '<div class="conversation-layout"><div>' +
    '<section class="panel"><h2>Messages</h2><ol class="thread">' + messages.map(msg =>
    '<li><strong>' + esc(roles[msg.role] ?? msg.role) + '</strong><p>' + esc(msg.body) + '</p></li>').join('') +
    '</ol>' + (!messages.length ? '<p>No messages yet.</p>' : '') +
    '<form id="message" data-id="' + esc(item.id) + '"><label>Demo message<textarea name="body" rows="3" required maxlength="400"></textarea></label>' +
    '<button>Send simulated message</button></form></section></div><aside>' +
    '<section class="panel"><h2>Listing details</h2><p>' + money(item.price) + ' · ' + esc(fulfillment(item)) + '</p><a href="' +
    url('item', item.id) + '">View listing</a></section>' + orderPanel(item) + inbox + '</aside></div>';
}

function getNotifications() {
  if (role === 'visitor') return [];
  const seen = new Set(state.readNotices?.[role] ?? []);
  const notices = [];
  for (const item of state.listings) {
    const thread = state.threads[item.id] ?? [];
    const incoming = thread.findLastIndex(message => message.role !== role);
    if (incoming !== -1) {
      const id = 'message:' + item.id + ':' + incoming;
      notices.push({id, item, kind: 'Message', summary: thread[incoming].body, unread: !seen.has(id)});
    }
    const order = state.orders[item.id];
    if (order) {
      const id = 'order:' + item.id + ':' + order.status;
      notices.push({id, item, kind: 'Order', summary: (order.method === 'pickup' ? 'Pickup' : 'Shipping') +
        ' · ' + order.status, unread: !seen.has(id)});
    }
  }
  return notices.sort((a, b) => Number(b.unread) - Number(a.unread));
}

function notificationsPage(notices) {
  const intro = '<section class="page-lead"><h1>Notifications</h1><p class="lede">Buyer and seller updates from this browser’s demo.</p></section>';
  if (role === 'visitor') return intro + '<section class="panel"><h2>See your updates</h2>' + gate('buyer') + '</section>';
  if (!notices.length) return intro + '<p class="panel">You have no message or order updates yet.</p>';
  const unread = notices.filter(notice => notice.unread).length;
  return intro + '<section class="panel notice-panel" aria-labelledby="updates-heading">' +
    '<div class="notice-heading"><div><h2 id="updates-heading">Updates</h2><p>' + unread + ' unread</p></div>' +
    (unread ? '<button class="outline" data-action="read-notices" type="button">Mark all as read</button>' : '') +
    '</div><ul class="notice-list">' + notices.map(notice => '<li><div><p class="category">' + notice.kind +
      (notice.unread ? ' · Unread' : '') + '</p><a href="' + url('activity', notice.item.id) + '">' +
      esc(notice.item.title) + '<span class="sr-only"> ' + notice.kind.toLowerCase() + ' update</span></a><p>' +
      esc(notice.summary) + '</p></div></li>').join('') + '</ul></section>';
}

function settings() {
  const prefs = preferences();
  const select = (name, label, choices) => '<label>' + label + '<select name="' + name + '">' +
    Object.entries(choices).map(([value, text]) => option(value, text, prefs[name])).join('') + '</select></label>';
  const check = (name, label) => '<label class="check"><input type="checkbox" name="' + name + '"' +
    (prefs[name] ? ' checked' : '') + '> ' + label + '</label>';
  return '<section class="page-lead"><h1>Settings</h1><p class="lede">Set how this edition looks and how listings open. Preferences are saved in this browser for this edition.</p></section>' +
    '<form id="preferences" class="preferences-form"><div class="settings-layout">' +
    '<section class="panel"><h2>Browsing defaults</h2><p>These filters apply when you open Home.' +
    (edition === 'storefront' ? ' Sorting applies within each collection.' : '') + '</p><div class="preference-fields">' +
    select('category', 'Default category', Object.fromEntries([['', 'All categories'], ...categories.map(value => [value, value])])) +
    '<label>Default maximum price ($)<input name="max" type="number" min="0" max="99999" step="0.01" placeholder="Any price" value="' + esc(prefs.max) + '"></label>' +
    select('sort', 'Default sort order', sortChoices) + check('sold', 'Show sold listings by default') +
    '</div></section><section class="panel"><h2>Display</h2><p>Adjust reading size and how this edition presents listings.</p><div class="preference-fields">' +
    select('text', 'Text size', {standard: 'Standard', large: 'Large'}) +
    select('display', editionDisplay.label, editionDisplay.choices) +
    '</div></section><section class="panel"><h2>Notifications</h2><p>Choose whether the bell displays the unread count.</p>' +
    check('badges', 'Show unread count in navigation') +
    '<a href="' + url('notifications') + '">Open Notifications</a></section></div>' +
    '<div class="contact-actions"><button>Save preferences</button><button type="button" class="outline" data-action="restore-preferences">Restore defaults</button></div></form>' +
    '<div class="settings-layout settings-tools"><section class="panel"><h2>Demo role</h2><p>Current role <strong>' + roles[role] +
    '</strong></p><div class="contact-actions">' + Object.entries(roles).filter(([value]) => value !== role)
      .map(([value, label]) => '<button type="button" class="outline" data-action="switch-role" data-role="' + value +
      '">Use ' + label.toLowerCase() + '</button>').join('') +
    '</div></section><section class="panel" id="pickup-guide"><h2>Pickup &amp; shipping</h2><p>Find campus meetup locations and see what to do before and after a handoff.</p>' +
    '<a class="button outline" href="' + url('pickup') + '">Open Pickup Guide</a></section>' +
    '<section class="panel"><h2>Local demo data</h2><p>Download a JSON copy of this edition’s saved listings, messages, orders, and settings.</p>' +
    '<button type="button" class="outline" data-action="export-demo">Download demo data</button></section></div>';
}

function siteHeader(unread) {
  const menu = '<nav class="tab-nav" aria-label="Main navigation">' + nav('home','Home') + nav('sell','Sell') +
    (role === 'visitor' ? '' : nav('activity','Messages & orders')) +
    nav('notifications', 'Notifications', unread) + nav('settings', 'Settings') +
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
  const prefs = preferences();
  document.documentElement.dataset.textSize = prefs.text;
  document.body.dataset.display = prefs.display;
  const notices = getNotifications();
  const content = {home, sell, pickup: guide, activity, item: itemView,
    notifications: () => notificationsPage(notices), settings}[page]();
  app.innerHTML = '<a class="skip" href="#main">Skip to main content</a>' +
    siteHeader(prefs.badges ? notices.filter(notice => notice.unread).length : 0) +
    '<main class="wrap main" id="main" tabindex="-1"><p id="feedback" tabindex="-1" role="status"></p>' +
    content + '</main><footer class="wrap"><div class="footer-layout"><div><strong>Campus Marketplace</strong><p>NJIT student project · Simulated accounts, messages, and payments</p></div>' +
    '<nav aria-label="Footer navigation"><a href="./#listings">Browse listings</a><a href="' + url('sell') +
    '">Post or manage an item</a><a href="' + url('settings') + '">Demo settings</a></nav></div>' +
    '<details><summary>Photo credits</summary><p><a href="https://commons.wikimedia.org/wiki/File:NJIT-Eberhardt-Hall.jpg">Eberhardt Hall photo</a> by Andrew nyr, ' +
    '<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Cropped for the page layouts.</p><ul>' +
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
  filters.pickup = data.get('pickup');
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

function selectRole(nextRole, focus = '#role') {
  if (!Object.hasOwn(roles, nextRole)) return;
  role = nextRole;
  try { sessionStorage.setItem(namespace, role); } catch { /* In-memory role still works. */ }
  draft = null;
  revealed = false;
  render();
  document.querySelector(focus)?.focus();
}

app.addEventListener('change', event => {
  if (event.target.id === 'role') selectRole(event.target.value);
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
    if (edition === 'publication') document.querySelector('#count').focus();
  } else if (action === 'switch-role') {
    selectRole(button.dataset.role, '#main');
  } else if (action === 'restore-preferences') {
    if (save(next => { delete next.preferences; })) {
      render();
      feedback('Default preferences restored.', false);
    }
  } else if (action === 'export-demo') {
    const data = new Blob([JSON.stringify(state, null, 2) + '\n'], {type: 'application/json'});
    const href = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = href;
    link.download = 'campus-marketplace-' + edition + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  } else if (action === 'read-notices') {
    const ids = getNotifications().map(notice => notice.id);
    if (role !== 'visitor' && save(next => {
      next.readNotices ??= {};
      next.readNotices[role] = [...new Set([...(next.readNotices[role] ?? []), ...ids])];
    })) {
      render();
      feedback('Notifications marked as read.', false);
    }
  } else if (action === 'reset') {
    Object.assign(filters, {search: '', category: '', max: '', pickup: '', sold: false});
    const form = document.querySelector('#filters');
    form.elements.search.value = '';
    form.elements.category.value = '';
    form.elements.max.value = '';
    form.elements.pickup.value = '';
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
  } else if (form.id === 'preferences') {
    const values = {
      category: data.get('category'), max: data.get('max'), sold: data.has('sold'),
      sort: data.get('sort'), text: data.get('text'), display: data.get('display'), badges: data.has('badges'),
    };
    if (save(next => { next.preferences = values; })) {
      render();
      feedback('Preferences saved for this edition.', false);
    }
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
