'use strict';

const demoMode = Boolean(naboskabData.updateDemo);

function demoDate(value) {
  return dateLabel(value + 'T12:00:00');
}
function residentLink(id) {
  return `<a href="#resident/${encodeURIComponent(id)}" data-close>${escape(people[id] ?? 'Neighbour')}</a>`;
}
function toolFor(id) {
  return tools.find((tool) => tool.id === id);
}
function reminderLabel(booking) {
  const today = demoLoans.dateKey();
  if (booking.status === 'reserved') return booking.end < today ? 'Missed pickup' : 'Ready for pickup';
  return booking.end < today ? 'Return overdue' : booking.end === today ? 'Return today' : 'Upcoming return';
}
function demoReminders() {
  const rows = demoLoans.upcoming(state).map((booking) => {
    const tool = toolFor(booking.toolId);
    return `<article class="loan"><div><h3>${reminderLabel(booking)} · ${escape(tool.name)}</h3>
      <p>${demoDate(booking.status === 'active' ? booking.end : booking.start)} · ${residentLink(tool.owner)}</p></div>
      <div class="actions"><button class="secondary" data-tool="${escape(tool.id)}">Manage booking</button>
      <a href="${messageLink(tool.owner)}">Message lender</a></div></article>`;
  });
  return rows.join('') || '<p>No pickups or returns due in the next two days.</p>';
}
function demoHome() {
  const area = state.resident.area;
  const localTools = tools.filter((tool) => tool.area === area && !isOwned(tool) && isAvailable(tool));
  const nearest = localTools.slice(0, 3);
  return `<div class="library-hero">
    <section class="library-search">
      <p class="eyebrow">${escape(communityName(area))} · Odense</p>
      <h1>Community tool library</h1>
      <p class="library-intro">Find a tool, check its dates and arrange a free loan.</p>
      <form class="search" id="home-search"><input type="search" name="query" aria-label="Search for a tool" placeholder="Search the tool library…"><button>Find a tool</button></form>
      <div class="library-links"><a href="#calendar">Availability calendar →</a><a href="#browse/${encodeURIComponent(area)}">Community map →</a></div>
    </section>
    <aside class="library-agenda"><p class="eyebrow">${escape(viewer.name)}</p><h2>My loans</h2>
      <div class="loan-stat"><strong>${state.bookings.length}</strong><span>reservations and active loans</span></div>
      <div data-reminder-list aria-live="polite">${demoReminders()}</div>
      <a class="agenda-link" href="#loans">Open my loans →</a>
    </aside>
  </div>
  <div class="library-shortcuts">
    <a class="community-card" href="#share"><strong>Share a tool →</strong><span>List a tool and offer help with it.</span></a>
    <a class="community-card" href="#residents"><strong>Residents &amp; skills →</strong><span>Meet a lender or send a message.</span></a>
    <a class="community-card" href="#loans/history"><strong>Loan history →</strong><span>View returns, agreements and condition photos.</span></a>
    <a class="community-card" href="#loans/fund"><strong>Damage fund →</strong><span>Review your community’s mock claims.</span></a>
  </div>
  ${!state.resident.verifiedArea ? `<div class="verify-callout"><span>Verify your residency in ${escape(communityName(area))} to reserve or share tools.</span>
    <a href="#profile">Verify residency →</a></div>` : ''}
  <section class="section"><div class="section-head"><div><h2>Available near you</h2><p>${escape(communityName(area))} · ${localTools.length} available</p></div>
    <a href="#browse/${encodeURIComponent(area)}">Browse community →</a></div>
    ${nearest.length ? `<div class="near-list">${nearest.map((tool) => `<article class="near-row">
      <span class="near-icon" aria-hidden="true">${escape(tool.icon)}</span><div><h3>${escape(tool.name)}</h3>
      <p>${escape(people[tool.owner])} · ${escape(tool.category)}</p></div>
      <a href="#calendar/${encodeURIComponent(tool.id)}" aria-label="Check dates for ${escape(tool.name)}">Check dates →</a></article>`).join('')}</div>` :
      '<p>No tools available here today. Browse all communities to see more.</p>'}
  </section>
  <section class="section"><div class="section-head"><h2>Odense communities</h2><a href="#browse">Browse all →</a></div>${communityDirectory()}</section>`;
}

function verificationPanel() {
  const { area, verifiedArea } = state.resident;
  if (verifiedArea === area) return `<p class="pill available">Verified demo resident · ${escape(communityName(area))}</p>`;
  return `<section class="verification panel"><h3>Verify residency</h3>
    <p>Use your mock invitation for ${escape(communityName(area))}. Its code is <strong>${demoLoans.associationCodes[area]}</strong>.</p>
    <form class="stack" data-demo-action="verify"><label>Association code<input name="code" maxlength="30" required></label>
    <p role="alert"></p><button>Verify residency</button></form></section>`;
}
function demoProfile() {
  const { name, area, bio, skill } = state.resident;
  return `<div class="profile-layout section">
    <section class="panel"><h2>Resident profile</h2>
      <form class="stack" data-demo-action="profile">
        <label>Display name<input name="name" value="${escape(name)}" maxlength="80" required></label>
        <label>Home community<select name="area">${areaOptions(area)}</select></label>
        <label>About you<textarea name="bio" maxlength="350">${escape(bio ?? '')}</textarea></label>
        <label>Skills you can share<textarea name="skill" maxlength="160">${escape(skill ?? '')}</textarea></label>
        <p role="alert"></p><button>Save profile</button>
      </form><div class="actions">${residentLink(viewer.id)}</div>
    </section>
    <div class="profile-side">${verificationPanel()}
      <section class="panel"><h2>Demo residents</h2>
        <p>Switch residents to reply to a message or manage a loan as its lender.</p>
        <form class="stack" id="switch-resident"><label>Switch demo resident<select name="resident">${Object.entries(people).map(([id, name]) =>
          `<option value="${escape(id)}" ${id === viewer.id ? 'selected' : ''}>${escape(name)}</option>`).join('')}</select></label>
          <button>Switch resident</button></form>
        <a href="#residents/new">Create a resident profile</a>
      </section>
    </div>
  </div>
  <div class="actions"><a class="button" href="#share">Share a tool</a><a class="button secondary" href="#loans">Manage my loans</a></div>`;
}
function areaOptions(selected) {
  return pickupAreas.map((area) => `<option value="${area}" ${area === selected ? 'selected' : ''}>${communityName(area)}</option>`).join('');
}
function sharePage() {
  return `<h1>Share a tool</h1><p class="subtitle">Free pickup in ${communityName(state.resident.area)}.</p>
    <div class="section">${state.resident.verifiedArea ? `<form class="stack panel" data-demo-action="list">
      <label>Tool name<input name="name" maxlength="80" required></label>
      <label>Category<select name="category">${Object.keys(toolIcons).map((category) => `<option>${category}</option>`).join('')}</select></label>
      <label>Description<textarea name="summary" maxlength="400" required></textarea></label>
      <label>Help you can offer with this tool (optional)<input name="help" maxlength="160"></label>
      <p role="alert"></p><button>Publish demo listing</button>
    </form>` : verificationPanel()}</div>
    ${state.listings.length ? `<section class="section"><div class="section-head"><h2>Your listings</h2></div>${cards(state.listings)}</section>` : ''}`;
}
function residentsPage(detail) {
  if (detail === 'new') return `<a class="community-back" href="#residents">← Residents</a><h1>Create a resident profile</h1>
    <form class="section panel stack" data-demo-action="create-profile">
      <label>Display name<input name="name" maxlength="80" required></label><label>Home community<select name="area">${areaOptions('Dalum')}</select></label>
      <label>About you<textarea name="bio" maxlength="350"></textarea></label><label>Skills you can share<input name="skill" maxlength="160"></label>
      <p role="alert"></p><button>Create demo profile</button>
    </form>`;
  return `<div class="section-head"><h1>Residents &amp; skills</h1><a class="button" href="#residents/new">Create profile</a></div>
    <div class="grid">${Object.entries(state.residents).map(([id, profile]) => `<article class="panel person-card">
      <h3>${residentLink(id)}</h3><p>${communityName(profile.area)}${profile.verifiedArea ? ' · Demo verified' : ''}</p>
      ${profile.skill ? `<p>${escape(profile.skill)}</p>` : ''}
      ${viewer.id === id ? '<a href="#profile">Edit your profile</a>' : `<a href="${messageLink(id)}">Send a message</a>`}
    </article>`).join('')}</div>`;
}
function residentPage(id) {
  if (!Object.hasOwn(state.residents, id)) return residentsPage();
  const person = state.residents[id];
  const listings = tools.filter((tool) => tool.owner === id);
  return `<a class="community-back" href="#residents">← Residents</a><h1>${escape(person.name)}</h1>
    <p class="subtitle">${communityName(person.area)} · Odense</p>
    ${person.verifiedArea ? '<p class="pill available">Verified demo resident</p>' : ''}
    ${person.bio ? `<p class="subtitle">${escape(person.bio)}</p>` : ''}
    ${person.skill ? `<section class="section panel"><h2>Skill sharing</h2><p>${escape(person.skill)}</p></section>` : ''}
    <div class="actions">${viewer.id === id ? '<a class="button" href="#profile">Edit your profile</a>' : `<a class="button" href="${messageLink(id)}">Send a message</a>`}</div>
    <section class="section"><div class="section-head"><h2>Tools they share</h2></div>${listings.length ? cards(listings) : '<p>No tools listed yet.</p>'}</section>`;
}

function monthStart(value, delta = 0) {
  const date = new Date(value + 'T12:00:00');
  return demoLoans.dateKey(new Date(date.getFullYear(), date.getMonth() + delta, 1, 12));
}
function calendarGrid(tool, month) {
  const first = new Date(month + 'T12:00:00');
  const blanks = (first.getDay() + 6) % 7;
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const today = demoLoans.dateKey();
  const bookings = state.calendarBookings.filter((item) => item.toolId === tool.id);
  const title = dateLabel(first, { month: 'long', year: 'numeric' });
  let days = '<span class="calendar-blank" aria-hidden="true"></span>'.repeat(blanks);
  for (let day = 1; day <= count; day++) {
    const date = month.slice(0, 8) + String(day).padStart(2, '0');
    const booking = bookings.find((item) => item.start <= date && demoLoans.activeThrough(item) >= date);
    const busy = Boolean(booking) || date <= demoLoans.blockedUntil(tool, state);
    const own = booking?.borrower === viewer.id;
    const label = own ? 'Your booking' : busy ? 'Unavailable' : date < today ? 'Past' : 'Available';
    const disabled = busy || date < today || isOwned(tool);
    days += `<button type="button" class="day ${busy ? 'day-busy' : ''} ${own ? 'day-own' : ''}" data-calendar-day="${date}"
      aria-label="${demoDate(date)}, ${label}" ${disabled ? 'disabled' : ''} ${date === today ? 'aria-current="date"' : ''}>
      <time datetime="${date}">${day}</time></button>`;
  }
  return `<div class="month-nav"><button class="secondary" type="button" data-calendar-step="-1" aria-label="Previous month">‹</button>
    <strong aria-live="polite">${title}</strong><button class="secondary" type="button" data-calendar-step="1" aria-label="Next month">›</button></div>
    <div class="month-grid">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((name) => `<span class="weekday">${name}</span>`).join('')}${days}</div>
    <div class="calendar-key"><span>Available</span><span class="key-busy">Unavailable</span><span class="key-own">Your booking</span></div>`;
}
function reservationFlow(tool) {
  const today = demoLoans.dateKey();
  const month = monthStart(today);
  const owned = isOwned(tool);
  return `<section class="reservation-flow" data-flow="${escape(tool.id)}">
    <div class="calendar-box" aria-label="Availability calendar" data-calendar-month="${month}">${calendarGrid(tool, month)}</div>
    ${owned ? '<p>Your listing · Residents can reserve the available dates.</p>' : `
      ${state.resident.verifiedArea ? '' : verificationPanel()}
      <form class="stack reserve-form" data-demo-action="reserve">
        <input type="hidden" name="toolId" value="${escape(tool.id)}">
        <div class="date-fields"><label>Pickup date<input type="date" name="start" min="${today}" required></label>
        <label>Return date<input type="date" name="end" min="${today}" required></label></div>
        <details><summary>Digital loan agreement</summary><p>${demoLoans.agreement}</p></details>
        <label class="check"><input type="checkbox" name="agreed" required> I accept the demo loan agreement</label>
        <p role="alert"></p><button ${state.resident.verifiedArea ? '' : 'disabled'}>Reserve for free</button>
      </form>`}
  </section>`;
}
function calendarPage(toolId) {
  const tool = toolFor(toolId) ?? tools.find((item) => item.area === state.resident.area && isAvailable(item) && !isOwned(item)) ?? tools[0];
  if (!tool) return '<h1>Availability calendar</h1><p>No tools have been listed yet.</p>';
  const entries = [...tools].sort((a, b) => a.name.localeCompare(b.name));
  return `<h1>Availability calendar</h1>
    <div class="calendar-layout section">
      <aside class="panel calendar-tool"><label>Choose a tool<select id="calendar-tool">${entries.map((item) =>
        `<option value="${escape(item.id)}" ${item.id === tool.id ? 'selected' : ''}>${escape(item.name)} · ${escape(item.area)}</option>`).join('')}</select></label>
        ${tile(tool)}<h2>${escape(tool.name)}</h2><p>${escape(tool.summary)}</p>
        <p>${residentLink(tool.owner)} · ${escape(communityName(tool.area))}</p><p>${pickupDistance(tool.area)} · Free to borrow</p>
        ${isOwned(tool) ? '' : `<a href="${messageLink(tool.owner)}">Message lender →</a>`}
      </aside>
      <div class="panel"><h2>Choose your dates</h2>${reservationFlow(tool)}</div>
    </div>`;
}

function agreementDetails(booking, tool) {
  if (!booking.agreement) return '';
  const lender = booking.lenderName ?? people[tool.owner];
  const borrower = booking.borrowerName ?? people[booking.borrower];
  return `<details class="agreement-record"><summary>Accepted loan agreement</summary>
    <p>${escape(tool.name)} · ${escape(lender)} lending to ${escape(borrower)} for DKK 0.</p>
    <p>Agreed dates ${demoDate(booking.start)} to ${demoDate(booking.agreedReturn ?? booking.end)}.
    Accepted ${dateLabel(booking.acceptedAt)}.</p><p>${escape(booking.agreement)}</p></details>`;
}
function photoInput(phase) {
  return `<label>${phase} condition photo<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>
    <label class="check"><input type="checkbox" name="sample"> Use a sample image for this demo</label>`;
}
function photoPreview(photo, title) {
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo ?? '')) return '';
  return `<figure class="condition-photo"><img src="${photo}" alt="${title} condition"><figcaption>${title}</figcaption></figure>`;
}
function bookingCard(booking, tool) {
  const hidden = `<input type="hidden" name="bookingId" value="${escape(booking.id)}">`;
  const reserved = booking.status === 'reserved';
  const borrowing = viewer.id === booking.borrower;
  const today = demoLoans.dateKey();
  let actions = '';
  if (reserved && borrowing) {
    actions = `${today >= booking.start && today <= booking.end ? `<form class="stack" data-demo-action="pickup">
      ${hidden}${photoInput('Pickup')}<p role="alert"></p><button>Confirm pickup</button></form>` :
      `<p>${today > booking.end ? 'Pickup window has passed.' : 'Pickup opens on ' + demoDate(booking.start) + '.'}</p>`}
      <form data-demo-action="cancel">${hidden}<button class="secondary">Cancel reservation</button></form>`;
  } else if (!reserved && borrowing) {
    actions = `${booking.extension ? `<p>Extension requested to ${demoDate(booking.extension)} · Awaiting ${residentLink(tool.owner)}</p>` :
      `<details><summary>Request an extension</summary><form class="stack" data-demo-action="extension">
        ${hidden}<label>New return date<input type="date" name="end" min="${demoLoans.offset(demoLoans.activeThrough(booking), 1)}" required></label>
        <p role="alert"></p><button>Send extension request</button></form></details>`}
      <details><summary>Return tool</summary><form class="stack" data-demo-action="return">
        ${hidden}${photoInput('Return')}
        <label>Damage report for the association (optional)<textarea name="damage" maxlength="400"></textarea></label>
        <label>Requested compensation in DKK (if reporting damage)<input type="number" min="1" step="1" name="claimAmount" placeholder="150"></label>
        <p role="alert"></p><button>Complete return</button></form></details>`;
  } else if (booking.extension) {
    actions = `<p>${residentLink(booking.borrower)} requests a new return date of ${demoDate(booking.extension)}.</p>
      <form class="actions" data-demo-action="extension-response">${hidden}
        <button name="response" value="approve">Approve extension</button>
        <button class="secondary" name="response" value="decline">Decline extension</button><p role="alert"></p></form>`;
  }
  const other = borrowing ? tool.owner : booking.borrower;
  return `<article class="panel booking" data-booking="${escape(booking.id)}"><h3>${escape(tool.name)} · ${reserved ? 'Reserved' : 'On loan'}</h3>
    <p>${demoDate(booking.start)} to ${demoDate(booking.end)} · ${borrowing ? 'Lender' : 'Borrower'} ${residentLink(other)}</p>
    <a href="${messageLink(other)}" data-close>Message ${borrowing ? 'lender' : 'borrower'}</a>
    ${agreementDetails(booking, tool)}${photoPreview(booking.before, 'At pickup')}${actions}</article>`;
}
function historyEntry(entry) {
  const tool = toolFor(entry.toolId);
  return `<article class="panel booking"><h3>${escape(tool.name)}</h3>
    <p>Returned ${demoDate(entry.returned)} · Borrower ${residentLink(entry.borrower)} · Lender ${residentLink(tool.owner)}</p>
    ${agreementDetails(entry, tool)}
    <div class="condition-photos">${photoPreview(entry.before, 'At pickup')}${photoPreview(entry.after, 'At return')}</div>
    ${entry.damage ? `<p>Damage report · ${escape(entry.damage)} · ${escape(entry.fundDecision ?? 'Pending community review')}</p>` : ''}
  </article>`;
}
function fundPage() {
  const area = state.resident.area;
  return `<section class="panel section"><h2>${communityName(area)} damage fund</h2>
    <p class="fund-balance">DKK ${state.fundBalance.toLocaleString('en-GB')} <small>available in the demo fund</small></p>
    <p>This community starts with DKK ${demoLoans.openingFund.toLocaleString('en-GB')} in pooled demo contributions.
    Report damage at return to request compensation. An approval deducts the requested amount from the pickup community’s fund.</p>
    ${state.claims.length ? state.claims.map((entry) => `<article class="booking" data-claim="${escape(entry.id)}">
      <h3>${escape(toolFor(entry.toolId).name)} · DKK ${entry.claimAmount ?? 150}</h3><p>${escape(entry.damage)}</p>
      <div class="condition-photos">${photoPreview(entry.before, 'At pickup')}${photoPreview(entry.after, 'At return')}</div>
      ${entry.fundDecision ? `<p class="pill">Claim ${escape(entry.fundDecision)}</p>` : state.resident.verifiedArea === area ?
      `<form class="actions" data-demo-action="fund-review"><input type="hidden" name="bookingId" value="${escape(entry.id)}">
        <button name="response" value="fund-approve">Simulate association approval</button>
        <button class="secondary" name="response" value="fund-decline">Simulate decline</button><p role="alert"></p></form>` :
      '<p>Pending review by the demo association.</p>'}
    </article>`).join('') : '<p class="subtitle">No damage reports for this community.</p>'}</section>`;
}
function loansPage(detail) {
  const sections = { borrowing: 'Borrowing', lending: 'Lending', history: 'Loan history', fund: 'Damage fund' };
  const page = Object.hasOwn(sections, detail) ? detail : 'borrowing';
  const borrowing = page === 'borrowing';
  let content;
  if (page === 'fund') {
    content = fundPage();
  } else if (page === 'history') {
    content = `<section class="section"><h2>Completed loans</h2>${state.history.map(historyEntry).join('') || '<p>Your completed loans and condition photos appear here.</p>'}</section>`;
  } else {
    const bookings = borrowing ? state.bookings : state.lending;
    content = `${borrowing ? `<section class="panel section"><h2>Reminders</h2><div data-reminder-list aria-live="polite">${demoReminders()}</div></section>` : ''}
      <section class="section"><h2>${borrowing ? 'Your reservations and loans' : 'Loans of your tools'}</h2>
      ${bookings.map((item) => bookingCard(item, toolFor(item.toolId))).join('') ||
      `<p>${borrowing ? 'No current bookings. Choose a tool from the calendar.' : 'Your neighbours’ bookings and extension requests appear here.'}</p>`}</section>`;
  }
  return `<h1>My loans</h1><p class="subtitle">${escape(viewer.name)} · ${communityName(state.resident.area)}</p>
    <div class="loan-tabs" role="group" aria-label="Loan views">${Object.entries(sections).map(([id, name]) =>
      `<a href="#loans/${id}" ${page === id ? 'aria-current="page"' : ''}>${name}</a>`).join('')}</div>${content}`;
}
function demoToolPanel(tool) {
  const personal = [...state.bookings, ...state.lending].filter((booking) => booking.toolId === tool.id);
  const skill = tool.help || state.residents[tool.owner]?.skill;
  return `<p><strong>Free to borrow · DKK 0</strong> · ${pickupDistance(tool.area)}</p>
    <p>Resident profile · ${residentLink(tool.owner)}</p>
    ${skill ? `<div class="skill-offer"><strong>Skill sharing</strong><p>${escape(skill)}</p>
      ${isOwned(tool) ? '' : `<a data-close href="${messageLink(tool.owner)}" data-ask-help="${escape(tool.id)}">Ask for help with this tool</a>`}</div>` : ''}
    ${personal.map((booking) => bookingCard(booking, tool)).join('')}
    <h3>Availability calendar</h3>${reservationFlow(tool)}`;
}

async function conditionPhoto(file, sample, phase, tool) {
  if (!file?.size && !sample) throw new Error('Choose a condition photo or use a demo image.');
  if (file?.size && (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12_000_000)) {
    throw new Error('Choose a JPG, PNG or WebP under 12 MB.');
  }
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (file?.size) {
    const url = URL.createObjectURL(file);
    try {
      const photo = new Image();
      photo.src = url;
      await photo.decode();
      const ratio = Math.min(1, 640 / Math.max(photo.naturalWidth, photo.naturalHeight));
      canvas.width = Math.max(1, Math.round(photo.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(photo.naturalHeight * ratio));
      context.drawImage(photo, 0, 0, canvas.width, canvas.height);
    } catch { throw new Error('This image could not be opened. Try another photo.'); }
    finally { URL.revokeObjectURL(url); }
  } else {
    canvas.width = 480;
    canvas.height = 260;
    context.fillStyle = phase === 'pickup' ? '#dce8d9' : '#f1e8d2';
    context.fillRect(0, 0, 480, 260);
    context.font = '74px system-ui';
    context.fillText(tool.icon, 24, 102);
    context.fillStyle = '#20352d';
    context.font = 'bold 23px system-ui';
    context.fillText(tool.name, 24, 165, 430);
    context.font = '18px system-ui';
    context.fillText('Demo sample · ' + (phase === 'pickup' ? 'At pickup' : 'At return'), 24, 211);
  }
  return canvas.toDataURL('image/jpeg', .72);
}

function changeResidentView(snapshot, page) {
  for (const id of Object.keys(messageDrafts)) delete messageDrafts[id];
  Object.assign(browse, { query: '', category: '', purpose: '', area: '', radius: '', nearby: false, available: false });
  applySnapshot(snapshot);
  location.hash = page;
  render();
}
async function submitDemo(event) {
  const form = event.target;
  const action = form.dataset.demoAction;
  if (!action) return;
  event.preventDefault();
  const data = new FormData(form);
  const input = Object.fromEntries([...data].filter(([, value]) => typeof value === 'string').map(([key, value]) => [key, value.trim()]));
  const toolId = input.toolId || state.calendarBookings.find(({ id }) => id === input.bookingId)?.toolId;
  const inside = dialog.contains(form);
  const toolInDialog = dialog.dataset.showingTool;
  const alerts = { reserve: 'Reservation confirmed.', pickup: 'Pickup recorded.', return: 'Return saved in Loan history.',
    cancel: 'Reservation cancelled.', extension: 'Extension request sent to the lender.', 'extension-response': 'Response sent to the borrower.',
    profile: 'Profile saved.', list: 'Tool listed in your community.', 'fund-review': 'Demo fund decision recorded.', verify: 'Demo residency verified.' };
  const errorTarget = form.querySelector('[role="alert"]') ?? (inside ? dialog.querySelector('#loan-error') : undefined);
  await runAction(event.submitter, async () => {
    if (action === 'pickup' || action === 'return') input.photo = await conditionPhoto(data.get('photo'), data.has('sample'), action, toolFor(toolId));
    let snapshot;
    try {
      const decision = action === 'extension-response' || action === 'fund-review' ? event.submitter.value : action;
      snapshot = await naboskabData.updateDemo(decision, input);
    } catch (error) {
      if (error.name === 'QuotaExceededError') throw new Error('Browser storage is full. Use a smaller photo or a demo image.');
      throw error;
    }
    if (inside) dialog.close();
    if (action === 'create-profile') {
      changeResidentView(snapshot, 'profile');
      announce('Resident profile created.');
      return;
    }
    applySnapshot(snapshot);
    if (action === 'reserve') location.hash = 'loans/borrowing';
    if (action === 'return') location.hash = 'loans/history';
    render();
    if (inside && action !== 'reserve' && action !== 'return' && toolInDialog) showTool(toolFor(toolInDialog));
    announce(alerts[action]);
  }, errorTarget);
}

function setSelectedDays(flow) {
  const form = flow.querySelector('.reserve-form');
  if (!form) return;
  const { start, end } = form.elements;
  for (const cell of flow.querySelectorAll('[data-calendar-day]')) {
    const day = cell.dataset.calendarDay;
    cell.classList.toggle('day-selected', day === start.value || day === end.value);
    cell.classList.toggle('day-range', Boolean(start.value && end.value && day > start.value && day < end.value));
  }
}
function calendarClick(event) {
  const flow = event.target.closest('[data-flow]');
  if (!flow) return;
  const monthBox = flow.querySelector('[data-calendar-month]');
  const step = event.target.closest('[data-calendar-step]');
  if (step) {
    const month = monthStart(monthBox.dataset.calendarMonth, Number(step.dataset.calendarStep));
    monthBox.dataset.calendarMonth = month;
    monthBox.innerHTML = calendarGrid(toolFor(flow.dataset.flow), month);
    setSelectedDays(flow);
    monthBox.querySelector(`[data-calendar-step="${step.dataset.calendarStep}"]`).focus();
    return;
  }
  const date = event.target.closest('[data-calendar-day]')?.dataset.calendarDay;
  const form = flow.querySelector('.reserve-form');
  if (!date || !form) return;
  const { start, end } = form.elements;
  if (!start.value || end.value || date < start.value) {
    start.value = date;
    end.value = '';
    end.min = date;
  } else {
    end.value = date;
  }
  setSelectedDays(flow);
}

function bindDemoUI() {
  if (!demoMode) return;
  let observedDay = demoLoans.dateKey();
  function refreshDay() {
    const today = demoLoans.dateKey();
    if (!state || today === observedDay) return;
    observedDay = today;
    document.querySelectorAll('[data-reminder-list]').forEach((list) => { list.innerHTML = demoReminders(); });
    const due = demoLoans.upcoming(state).filter((booking) => booking.status === 'active');
    if (due.length) announce(`${due.length} upcoming or overdue return${due.length === 1 ? '' : 's'}. See My loans.`);
  }
  window.setInterval(refreshDay, 60_000);
  document.addEventListener('visibilitychange', refreshDay);
  window.addEventListener('storage', async (event) => {
    if (event.key !== 'naboskab-demo-v1' || pending) return;
    applySnapshot(await naboskabData.load());
    const editing = document.activeElement?.closest('form');
    if (!dialog.open && (!editing || editing.id === 'compose')) render();
  });
  for (const scope of [app, dialog]) {
    scope.addEventListener('submit', submitDemo);
    scope.addEventListener('click', calendarClick);
    scope.addEventListener('click', (event) => {
      const id = event.target.closest('[data-ask-help]')?.dataset.askHelp;
      const tool = toolFor(id);
      if (tool) messageDrafts[tool.owner] = 'Could you help me use the ' + tool.name.toLowerCase() + '?';
    });
    scope.addEventListener('change', (event) => {
      const field = event.target;
      const form = field.closest('.reserve-form');
      if (!form) return;
      if (field.name === 'start') form.elements.end.min = field.value || demoLoans.dateKey();
      setSelectedDays(form.closest('[data-flow]'));
    });
  }
  app.addEventListener('change', (event) => {
    if (event.target.id === 'calendar-tool') location.hash = 'calendar/' + encodeURIComponent(event.target.value);
  });
  app.addEventListener('submit', async (event) => {
    if (event.target.id !== 'switch-resident') return;
    event.preventDefault();
    const id = new FormData(event.target).get('resident');
    await runAction(event.submitter, async () => {
      const snapshot = await naboskabData.switchResident(id);
      changeResidentView(snapshot, 'home');
      announce('Viewing as ' + snapshot.viewer.name + '.');
    });
  });
}
