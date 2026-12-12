'use strict';

let people, tools, state;
let viewer = { id: null, name: 'Clara Jensen' };
const live = Boolean(naboskabData.signIn);
const navigation = document.querySelector('nav');
const avatar = document.querySelector('.avatar');
let pending = false;
const app = document.querySelector('#app');
const dialog = document.querySelector('#tool-dialog');
const notice = document.querySelector('#notice');
let noticeTimer;

function dateLabel(date, options = { day: 'numeric', month: 'long' }) {
  return new Intl.DateTimeFormat('en-GB', options).format(new Date(date));
}
const escape = (value) => String(value).replace(/[&<>"']/g, (char) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
let browseView = 'map';
const browse = { query: '', category: '', area: '', purpose: '', available: false, nearby: false, radius: '' };
const purposes = {
  'Home projects': ['DIY', 'Cleaning'],
  'Outdoor upkeep': ['Garden', 'Cleaning'],
  'Repairs and maintenance': ['DIY', 'Bicycle'],
  'Moving and transport': ['Moving'],
};
// Fictional pickup hubs near Odense; all distances are estimates from the resident's home hub.
const areaPositions = {
  'Odense C': [55.397, 10.385], Skibhus: [55.415, 10.405], Bolbro: [55.398, 10.350],
  Dalum: [55.366, 10.367], Hjallese: [55.356, 10.398], Tarup: [55.414, 10.337],
};
function distanceFromHome(area) {
  const point = areaPositions[area];
  if (!point) return Infinity;
  const [lat, lon] = areaPositions[state.resident.area];
  const north = (point[0] - lat) * 111.2;
  const east = (point[1] - lon) * 111.2 * Math.cos(lat * Math.PI / 180);
  return Math.hypot(north, east);
}
function pickupDistance(area) {
  const km = distanceFromHome(area);
  return km === 0 ? 'Your community' : `About ${km.toFixed(1)} km away`;
}
const isOwned = (tool) => viewer.id === tool.owner;
const isAvailable = (tool) => status(tool) === 'Available';
const messageLink = (owner) => '#messages/' + encodeURIComponent(owner);

function status(tool) {
  if (state.loans[tool.id]) return 'Borrowed by you';
  if (!demoMode) return tool.unavailable ? 'Borrowed' : 'Available';
  const today = demoLoans.dateKey();
  const booking = state.calendarBookings.find((item) => item.toolId === tool.id &&
    item.start <= today && demoLoans.activeThrough(item) >= today);
  if (booking) {
    if (booking.borrower === viewer.id) return 'Reserved by you';
    return booking.status === 'active' ? 'Borrowed' : 'Reserved';
  }
  return today <= demoLoans.blockedUntil(tool, state) ? 'Borrowed' : 'Available';
}
function tile(tool) {
  return `<div class="tile" data-category="${escape(tool.category)}" aria-hidden="true">${escape(tool.icon)}</div>`;
}
function cards(items) {
  if (!items.length) return '<p class="panel">No tools match those filters.</p>';
  return `<div class="grid">${items.map((tool) => `
    <article class="panel tool">
      ${tile(tool)}
      <span class="pill ${isAvailable(tool) ? 'available' : ''}">${status(tool)}</span>
      <h3>${escape(tool.name)}</h3>
      <p>${escape(tool.category)} · ${escape(people[tool.owner] ?? 'Neighbour')}${tool.area ? ' · ' + escape(tool.area) : ''}</p>
      ${demoMode && tool.area ? `<p class="distance-label">${pickupDistance(tool.area)}</p>` : ''}
      <button class="secondary" data-tool="${escape(tool.id)}" aria-label="View ${escape(tool.name)}">View tool</button>
    </article>`).join('')}</div>`;
}
function communityName(area) {
  return area === 'Dalum' ? 'Dalum Have' : area + ' Bofællesskab';
}
function communityDirectory() {
  const counts = new Map();
  for (const { area } of tools) counts.set(area, (counts.get(area) ?? 0) + 1);
  return `<div class="community-grid">${pickupAreas.map((area) => {
    const count = counts.get(area) ?? 0;
    return `<a class="community-card" href="#browse/${encodeURIComponent(area)}">
      <strong>${communityName(area)}</strong>
      <span>${area} · ${count} ${count === 1 ? 'tool' : 'tools'}</span>
    </a>`;
  }).join('')}</div>`;
}

function home() {
  if (demoMode) return demoHome();
  const next = Object.entries(state.loans).sort((a, b) => a[1].localeCompare(b[1]))[0];
  const tool = tools.find((item) => item.id === next?.[0]);
  const reminder = tool ? `
    <section class="section panel reminder" aria-label="Return reminder">
      <div><p class="eyebrow">Return reminder</p><h3>${escape(tool.icon)} ${escape(tool.name)}</h3>
      <p>Return by ${dateLabel(next[1])} · Borrowed from ${escape(people[tool.owner])}</p></div>
      <a class="button secondary" href="${messageLink(tool.owner)}">Message ${escape(people[tool.owner].split(' ')[0])} →</a>
    </section>` : '';
  return `
    <section class="hero">
      <p class="eyebrow">${dateLabel(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1>Welcome, ${escape(viewer.name.split(' ')[0])}.</h1>
      <p class="subtitle">Borrow tools from neighbours in Odense.</p>
      <form class="search" id="home-search">
        <input type="search" name="query" aria-label="Search for a tool" placeholder="Search for a tool…">
        <button>Find a tool</button>
      </form>
    </section>
    ${reminder}
    <section class="section"><div class="section-head"><h2>Find a community</h2><a href="#browse">Browse all →</a></div>
      ${communityDirectory()}
    </section>`;
}
function matchingTools() {
  const query = browse.query.trim().toLocaleLowerCase();
  const matches = tools.filter((tool) =>
    (!browse.category || tool.category === browse.category)
    && (!browse.area || tool.area === browse.area)
    && (!browse.purpose || purposes[browse.purpose].includes(tool.category))
    && (!browse.radius || distanceFromHome(tool.area) <= Number(browse.radius))
    && (!browse.available || isAvailable(tool))
    && `${tool.name} ${tool.category} ${tool.summary} ${tool.area ?? ''} ${people[tool.owner]}`.toLocaleLowerCase().includes(query));
  return demoMode && browse.nearby ? matches.sort((a, b) => distanceFromHome(a.area) - distanceFromHome(b.area)) : matches;
}
function browsePage() {
  return `
    ${browse.area ? `<a class="community-back" href="#browse">← All communities</a>
      <h1>${communityName(browse.area)}</h1>
      <p class="subtitle">${browse.area} · Odense</p>`
      : `<h1>Browse tools</h1>
      <details class="section communities-disclosure"><summary>Explore all six communities</summary>${communityDirectory()}</details>`}
    <div class="search filters">
      <input type="search" id="browse-query" aria-label="Search tools" placeholder="Search tools…" value="${escape(browse.query)}">
      <select id="category" aria-label="Category">
        ${['', ...new Set(tools.map((tool) => tool.category))].map((category) =>
          `<option value="${escape(category)}" ${browse.category === category ? 'selected' : ''}>${escape(category || 'All categories')}</option>`).join('')}
      </select>
      ${demoMode ? `<select id="purpose" aria-label="Purpose"><option value="">All purposes</option>
        ${Object.keys(purposes).map((purpose) => `<option ${browse.purpose === purpose ? 'selected' : ''}>${purpose}</option>`).join('')}
      </select>` : ''}
      <select id="area" aria-label="Community">
        <option value="">All communities</option>
        ${pickupAreas.map((area) => `<option value="${area}" ${browse.area === area ? 'selected' : ''}>${communityName(area)}</option>`).join('')}
      </select>
      <label class="check"><input id="available" type="checkbox" ${browse.available ? 'checked' : ''}> Available only</label>
    </div>
    ${demoMode && !browse.area ? `<div class="actions location-actions">
      <a class="button secondary" href="#browse/${encodeURIComponent(state.resident.area)}">My community · ${communityName(state.resident.area)}</a>
      <label>Distance from ${escape(state.resident.area)}
        <select id="radius" aria-label="Pickup distance">
          ${[['', 'Any distance'], ['0', 'In my community'], ['3', 'Within 3 km'], ['6', 'Within 6 km']].map(([value, name]) =>
            `<option value="${value}" ${browse.radius === value ? 'selected' : ''}>${name}</option>`).join('')}
        </select>
      </label>
      <label class="check"><input id="nearby" type="checkbox" ${browse.nearby ? 'checked' : ''}> Closest first in List</label>
    </div>` : ''}
    <div class="section-head browse-toolbar">
      <div id="results-count" role="status"></div>
      <div class="view-switch" role="group" aria-label="Tool view">
        <button type="button" class="secondary" data-view="map" aria-controls="results">Map</button>
        <button type="button" class="secondary" data-view="list" aria-controls="results">List</button>
      </div>
    </div>
    <div id="results"></div>`;
}
// The map arranges approximate neighbourhoods across Odense from north to south.
const mapAreas = [
  ['Tarup', 'tarup'], ['Skibhus', 'skibhus'], ['Bolbro', 'bolbro'],
  ['Odense C', 'centre'], ['Dalum', 'dalum'], ['Hjallese', 'hjallese'],
];

function mapResults(items) {
  if (!items.length) return cards(items);
  const unmapped = items.filter((tool) => !pickupAreas.includes(tool.area));
  const visibleAreas = browse.area ? mapAreas.filter(([area]) => area === browse.area) : mapAreas;
  return `<figure class="pickup-map" aria-label="${browse.area ? communityName(browse.area) + ' tool map' : 'Tool pickup areas in Odense'}">
    <div class="map-grid ${browse.area ? 'community-map' : ''}">
      ${visibleAreas.map(([area, position]) => {
        const markers = items.filter((tool) => tool.area === area);
        return `<section class="map-area map-${position} ${markers.length ? '' : 'map-empty'}" aria-label="${communityName(area)}">
          <h2>${communityName(area)}</h2>
          <div class="map-markers">${markers.map((tool) => `
            <button type="button" class="map-marker" data-tool="${escape(tool.id)}"
              aria-label="View ${escape(tool.name)} in ${area}, ${status(tool)}">
              <span aria-hidden="true">${escape(tool.icon)}</span> ${escape(tool.name)}
            </button>`).join('')}</div>
        </section>`;
      }).join('')}
    </div>
    <figcaption>Illustrative map · Approximate pickup areas</figcaption>
  </figure>
  ${unmapped.length ? `<section class="section">
    <div class="section-head"><h2>Pickup area unspecified</h2></div>
    ${cards(unmapped)}
  </section>` : ''}`;
}

function updateResults() {
  const items = matchingTools();
  document.querySelector('#results-count').textContent = `${items.length} ${items.length === 1 ? 'tool' : 'tools'}`;
  document.querySelectorAll('[data-view]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.view === browseView));
  });
  document.querySelector('#results').innerHTML = browseView === 'map' ? mapResults(items) : cards(items);
}
function messages(owner) {
  const neighbours = Object.keys(people).filter((id) => id !== viewer.id);
  const active = neighbours.includes(owner) ? owner : Object.keys(state.conversations)[0] ?? neighbours[0];
  if (!active) return '<h1>Messages</h1><p>No neighbours are available to message.</p>';
  const conversation = state.conversations[active] ?? [];
  const threads = [...new Set([...Object.keys(state.conversations), active])];
  return `<h1>Messages</h1>
    
    ${(live || demoMode) ? `<label class="search">Message a neighbour
      <select id="neighbour" aria-label="Message a neighbour">
        ${neighbours.map((id) => `<option value="${escape(id)}" ${id === active ? 'selected' : ''}>${escape(people[id])}</option>`).join('')}
      </select></label>` : ''}
    <div class="section inbox">
      <aside class="panel" aria-label="Conversations">${threads.map((id) =>
        `<a class="thread" href="${messageLink(id)}" ${active === id ? 'aria-current="page"' : ''}>
          <strong>${escape(people[id])}</strong><small>${escape(state.conversations[id]?.at(-1)?.text ?? 'New conversation')}</small>
        </a>`).join('')}</aside>
      <section class="panel chat" aria-label="Conversation with ${escape(people[active])}">
        <div class="section-head"><h2>${escape(people[active])}</h2>
          ${demoMode ? `<a href="#resident/${encodeURIComponent(active)}">View profile</a>` : ''}</div>
        <div class="chat-log" role="log" aria-label="Conversation history">${conversation.length ?
          conversation.map(({ mine, text }) =>
            `<p class="bubble ${mine ? 'mine' : ''}"><strong>${mine ? 'You' : escape(people[active].split(' ')[0])}</strong><br>${escape(text)}</p>`).join('')
          : '<p>Send a message to start the conversation.</p>'}</div>
        <form class="compose" id="compose" data-owner="${escape(active)}">
          <input name="message" aria-label="Message" maxlength="500" required placeholder="Write a message…" value="${escape(demoMode ? messageDrafts[active] ?? '' : '')}">
          <button>Send</button>
        </form>
      </section>
    </div>`;
}
const messageDrafts = Object.create(null);
function profile() {
  if (demoMode) return `<h1>${escape(viewer.name)}</h1><p class="subtitle">Odense, Denmark · Demo resident</p>
    ${demoProfile()}`;
  const loans = tools.filter((tool) => state.loans[tool.id]);
  return `<h1>${escape(viewer.name)}</h1><p class="subtitle">Odense, Denmark</p>
    ${live ? `<section class="section panel">
      <div class="section-head"><h2>List a tool</h2><button class="secondary" id="sign-out">Sign out</button></div>
      <form class="stack" id="list-tool">
        <label>Tool name<input name="name" maxlength="80" required></label>
        <label>Category<select name="category">${Object.keys(toolIcons).map((category) => `<option>${category}</option>`).join('')}</select></label>
        <label>Pickup neighbourhood<select name="area">${pickupAreas.map((area) => `<option>${area}</option>`).join('')}</select></label>
        <label>Description<textarea name="summary" maxlength="400" required></textarea></label>
        <button>List tool</button>
      </form>
    </section>` : ''}
    <section class="section"><h2>Your loans</h2>
      ${loans.length ? loans.map((tool) => `<article class="panel loan">
        <div><h3>${escape(tool.icon)} ${escape(tool.name)}</h3><p>Return by ${dateLabel(state.loans[tool.id])} · ${escape(people[tool.owner])}</p></div>
        <button class="secondary" data-tool="${escape(tool.id)}">Manage loan</button></article>`).join('')
        : '<p class="subtitle">You have no active loans.</p>'}
    </section>`;
}

function render() {
  const [route, encoded] = location.hash.slice(1).split('/');
  const page = Object.hasOwn(pages, route) ? route : 'home';
  let detail = '';
  try { detail = decodeURIComponent(encoded || ''); } catch { /* An incomplete link opens the section. */ }
  app.innerHTML = pages[page](detail);
  document.querySelectorAll('nav a').forEach((link) => {
    if (link.hash === '#' + page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (page === 'browse') updateResults();
}
const pages = { home, browse: browsePage, messages, profile };
if (demoMode) Object.assign(pages, { loans: loansPage, calendar: calendarPage, residents: residentsPage, resident: residentPage, share: sharePage });

function showTool(tool) {
  dialog.dataset.showingTool = tool.id;
  const loan = state.loans[tool.id];
  dialog.innerHTML = `${demoMode ? '<button class="secondary dialog-close" data-close>Close</button>' : ''}
    ${tile(tool)}<h2 id="tool-title">${escape(tool.name)}</h2>
    <p>${escape(people[tool.owner])} · ${escape(tool.category)}</p><p>${escape(tool.summary)}</p>
    <p><strong>${status(tool)}</strong>${loan ? ' · Return by ' + dateLabel(loan) : ''}</p>
    ${tool.area ? `<p>Pickup near <a href="https://www.openstreetmap.org/search?query=${encodeURIComponent(tool.area + ', Odense, Denmark')}" target="_blank" rel="noopener noreferrer">${escape(tool.area)}</a></p>` : ''}
    <p id="loan-error" role="alert" tabindex="-1"></p>
    ${demoMode ? demoToolPanel(tool) : isAvailable(tool) && !isOwned(tool) ? '<p>Loans are due in seven days.</p>' : ''}
    <div class="actions">
      ${!demoMode && isAvailable(tool) && !isOwned(tool) ? `<button data-borrow="${escape(tool.id)}">Borrow for 7 days</button>` : ''}
      ${!demoMode && loan ? `<button data-return="${escape(tool.id)}">Mark returned</button>` : ''}
      ${isOwned(tool) ? '' : `<a class="button secondary" data-close href="${messageLink(tool.owner)}">Message owner</a>`}
      ${demoMode ? '' : '<button class="secondary" data-close>Close</button>'}
    </div>`;
  dialog.showModal();
}
function announce(message) {
  clearTimeout(noticeTimer);
  notice.textContent = message;
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 3500);
}
async function updateLoan(tool, borrowing, button) {
  if (pending) return;
  pending = true;
  button.disabled = true;
  try {
    applyMutation(await (borrowing ? naboskabData.borrow(tool.id) : naboskabData.returnLoan(tool.id)));
    dialog.close();
    render();
    const focusTarget = app.querySelector(`[data-tool="${CSS.escape(tool.id)}"]`) ?? app.querySelector('h1');
    if (focusTarget.matches('h1')) focusTarget.tabIndex = -1;
    focusTarget.focus();
  } catch (error) {
    dialog.querySelector('#loan-error').textContent = error.message;
    return;
  } finally {
    pending = false;
    button.disabled = false;
  }
  announce(borrowing ? `${tool.name} borrowed for seven days.` : `${tool.name} marked as returned.`);
}

app.addEventListener('click', async (event) => {
  if (event.target.id === 'sign-out' && !pending) {
    await runAction(event.target, async () => {
      await naboskabData.signOut();
      dialog.close();
      showAuth();
    });
    return;
  }
  const view = event.target.closest('[data-view]')?.dataset.view;
  if (view) {
    browseView = view;
    updateResults();
    return;
  }
  const id = event.target.closest('[data-tool]')?.dataset.tool;
  if (id && !pending) showTool(tools.find((tool) => tool.id === id));
});
dialog.addEventListener('click', (event) => {
  const action = event.target.closest('[data-close], [data-borrow], [data-return]');
  if (!action || pending) return;
  if (action.hasAttribute('data-close')) {
    dialog.close();
    return;
  }
  const { borrow, return: returned } = action.dataset;
  updateLoan(tools.find((tool) => tool.id === (borrow ?? returned)), Boolean(borrow), action);
});
app.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  if (form.id === 'auth-form') {
    const signingUp = form.dataset.mode === 'signup';
    await runAction(event.submitter, async () => {
      if (signingUp) {
        const name = data.get('name').trim();
        if (!name) throw new Error('Enter a display name.');
        const signedIn = await naboskabData.signUp(data.get('email'), data.get('password'), name,
          location.origin + location.pathname);
        if (!signedIn) {
          showAuth(false, 'Check your email to confirm your account, then sign in.');
          return;
        }
      } else {
        await naboskabData.signIn(data.get('email'), data.get('password'));
      }
      await start();
    }, form.querySelector('[role="alert"]'));
    return;
  }
  if (form.id === 'list-tool') {
    await runAction(event.submitter, async () => {
      const listing = Object.fromEntries([...data].map(([key, value]) => [key, value.trim()]));
      if (!listing.name || !listing.summary) throw new Error('Enter a tool name and description.');
      applyMutation(await naboskabData.listTool(listing));
      render();
      announce('Tool listed.');
    });
    return;
  }
  if (form.id === 'home-search') {
    Object.assign(browse, { query: data.get('query'), category: '', area: '', purpose: '', available: false, nearby: false, radius: '' });
    location.hash = 'browse';
  }
  if (form.id === 'compose') {
    const message = data.get('message').trim();
    if (!message || pending) return;
    const button = form.querySelector('button');
    pending = true;
    button.disabled = true;
    try {
      applyMutation(await naboskabData.sendMessage(form.dataset.owner, message));
      delete messageDrafts[form.dataset.owner];
      const restoreFocus = form.isConnected;
      render();
      if (restoreFocus) document.querySelector('#compose input').focus();
      announce('Message saved.');
    } catch (error) {
      announce(error.message);
    } finally {
      pending = false;
      button.disabled = false;
    }
  }
});
app.addEventListener('input', ({ target }) => {
  if (demoMode && target.name === 'message' && target.form?.id === 'compose') {
    messageDrafts[target.form.dataset.owner] = target.value;
  }
  if (target.id === 'browse-query') {
    browse.query = target.value;
    updateResults();
  }
});
app.addEventListener('change', ({ target }) => {
  if (target.id === 'neighbour') {
    location.hash = messageLink(target.value);
    return;
  }
  if (target.id === 'area') {
    location.hash = target.value ? 'browse/' + encodeURIComponent(target.value) : 'browse';
    return;
  }
  if (target.id === 'radius') browse.radius = target.value;
  else if (target.id === 'category') browse.category = target.value;
  else if (target.id === 'available') browse.available = target.checked;
  else if (target.id === 'purpose') browse.purpose = target.value;
  else if (target.id === 'nearby') {
    browse.nearby = target.checked;
    if (browse.nearby) browseView = 'list';
  }
  else return;
  updateResults();
});
function applySnapshot(snapshot) {
  ({ people, tools, state } = snapshot);
  if (snapshot.viewer) viewer = snapshot.viewer;
  if (demoMode) {
    viewer.name = state.resident.name;
    document.body.dataset.demo = 'true';
  }
  avatar.textContent = viewer.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  avatar.setAttribute('aria-label', viewer.name + '’s profile');
}

function applyMutation(result) {
  if (live || demoMode) applySnapshot(result);
  else state = result;
}

async function runAction(button, action, errorTarget) {
  if (pending) return;
  pending = true;
  if (button) button.disabled = true;
  if (errorTarget) errorTarget.textContent = '';
  try {
    await action();
  } catch (error) {
    if (errorTarget) {
      errorTarget.textContent = error.message;
      if (errorTarget.hasAttribute('tabindex')) errorTarget.focus();
    } else announce(error.message);
  } finally {
    pending = false;
    if (button) button.disabled = false;
  }
}

function showAuth(signingUp = false, message = '') {
  state = undefined;
  people = undefined;
  tools = undefined;
  navigation.hidden = avatar.hidden = true;
  app.innerHTML = `<h1>${signingUp ? 'Join Naboskab' : 'Sign in'}</h1>
    <p class="subtitle" role="status">${escape(message)}</p>
    <form class="panel section stack" id="auth-form" data-mode="${signingUp ? 'signup' : 'signin'}">
      ${signingUp ? '<label>Display name<input name="name" autocomplete="name" maxlength="80" required></label>' : ''}
      <label>Email<input name="email" type="email" autocomplete="email" required></label>
      <label>Password<input name="password" type="password" autocomplete="${signingUp ? 'new-password' : 'current-password'}" ${signingUp ? 'minlength="8"' : ''} required></label>
      <p role="alert"></p>
      <button>${signingUp ? 'Create account' : 'Sign in'}</button>
      <button type="button" class="secondary" id="toggle-auth">${signingUp ? 'Back to sign in' : 'Create an account'}</button>
    </form>`;
  app.querySelector('#toggle-auth').addEventListener('click', () => {
    if (!pending) showAuth(!signingUp);
  });
}

function readAreaRoute() {
  const [route, detail] = location.hash.slice(1).split('/');
  if (route === 'browse') {
    browse.area = pickupAreas.find((area) => encodeURIComponent(area) === detail) ?? '';
    if (browse.area) browse.radius = '';
  }
}

window.addEventListener('hashchange', () => {
  readAreaRoute();
  if (state) render();
  window.scrollTo(0, 0);
});

async function start() {
  navigation.hidden = avatar.hidden = true;
  app.textContent = 'Loading Naboskab…';
  try {
    const snapshot = await naboskabData.load();
    if (!snapshot) {
      showAuth();
      return;
    }
    applySnapshot(snapshot);
    readAreaRoute();
    navigation.querySelectorAll('[data-demo-nav]').forEach((link) => { link.hidden = !demoMode; });
    navigation.hidden = avatar.hidden = false;
    render();
  } catch (error) {
    state = undefined;
    app.innerHTML = '<h1>Naboskab is unavailable</h1><p class="subtitle"></p><button class="section">Retry</button>';
    app.querySelector('p').textContent = error.message;
    app.querySelector('button').addEventListener('click', start, { once: true });
  }
}
bindDemoUI();
start();
