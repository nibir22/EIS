(() => {
  const model = NeighbourHelp, local = helpLocal, e = local.escape;
  const storeKey = 'naboskab-neighbour-help-v1';
  const actorKey = 'naboskab-neighbour-resident';
  const main = document.querySelector('#app'), switcher = document.querySelector('#switch-resident');
  let actor = sessionStorage.getItem(actorKey) || 'clara', state, me;
  let search = '', category = '', working = false, toastTimer;
  const person = id => model.findResident(state, id);
  const mine = item => item.owner === actor;
  const visible = () => model.board(state, actor);
  const initials = name => name.split(' ').map(word => word[0]).slice(0, 2).join('');
  const mark = (p) => `<span class="monogram tone-${['clara','mikkel','sofie','anna'].indexOf(p.id) + 1}" aria-hidden="true">${e(initials(p.name))}</span>`;
  const linkPerson = id => `<a href="#resident/${e(id)}">${e(person(id).name)}</a>`;
  const back = (href, label) => `<a class="back" href="${href}">← ${label}</a>`;
  const option = (value, selected) => `<option value="${e(value)}" ${value === selected ? 'selected' : ''}>${e(value)}</option>`;
  const flag = item => `<span class="state-tag">${e(model.status(item))}</span>`;
  const field = (name, label, value = '', limit = 160, multiline = false, optional = false) => `<label>${label}${multiline ? `<textarea name="${name}" maxlength="${limit}" ${optional ? '' : 'required'}>${e(value)}</textarea>` : `<input name="${name}" value="${e(value)}" maxlength="${limit}" ${optional ? '' : 'required'}>`}</label>`;
  const formError = '<p class="error" role="alert"></p>';
  function announce(text) {
    const notice = document.querySelector('#notice'); notice.textContent = text;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { notice.textContent = ''; }, 3000);
  }
  function taskRow(item) {
    const owner = person(item.owner);
    return `<article class="request-row"><div><div class="meta">${e(item.category)}<span>·</span>${e(item.setting)}</div>
      <h3><a href="#task/${e(item.id)}">${e(item.title)}</a></h3><p>${e(item.availability)}</p></div>
      <div class="row-end"><span>${mine(item) ? 'Your request' : e(owner.name)}</span>${flag(item)}</div></article>`;
  }
  function matchedRows() {
    const needle = search.toLocaleLowerCase().trim();
    const rows = visible().filter(t => !t.assigned && (!category || category === t.category) && [t.title, t.description, t.category].some(v => v.toLocaleLowerCase().includes(needle)));
    return `<p class="count" role="status">${rows.length} open request${rows.length === 1 ? '' : 's'}</p>${rows.map(taskRow).join('') || '<p class="empty">No requests match these filters.</p>'}`;
  }
  function neighbourRow(p) {
    return `<a class="person-row" href="#resident/${e(p.id)}">${mark(p)}<div><strong>${e(p.name)}</strong><small>${e(p.skills || 'Skills to be added')}</small><small>${e(p.availability || 'Ask about availability')}</small></div></a>`;
  }
  function boardPage() {
    const residents = state.residents.filter(p => p.area === me.area && p.verified && p.id !== actor && p.availability);
    return `<section class="board-intro"><div><p class="overline light">${e(me.area)} · Odense</p><h1>Neighbour help</h1><p>Ask for a hand with a household task, or offer your time and skills.</p></div><a class="button light-button" href="#new">Request help <span aria-hidden="true">＋</span></a></section>
      <div class="board-layout"><section><h2>Community requests</h2><div class="filter-bar"><label>Find a task<input type="search" id="task-search" value="${e(search)}" placeholder="Search requests"></label><label>Category<select id="category"><option value="">All categories</option>${model.categories.map(c => option(c, category)).join('')}</select></label></div><div id="results">${matchedRows()}</div></section>
      <aside class="side-panel"><h2>Available to help</h2>${residents.slice(0, 3).map(neighbourRow).join('') || '<p>No neighbours have listed their availability yet.</p>'}<a href="#profile">Edit my skill profile →</a></aside></div>`;
  }
  function verifyPage() {
    return `<div class="narrow">${mark(me)}<h1>Verify residency</h1><p>Join ${e(me.area)}’s request board as ${e(me.name)}. Your mock association invitation is <strong>${e(model.invite[me.area])}</strong>.</p>
      <form class="form-card" data-action="verify">${field('code', 'Association invitation code', '', 40)}${formError}<button>Verify and join</button></form></div>`;
  }
  function newPage() {
    return `<div class="narrow">${back('#board','Requests')}<h1>Request help</h1><p>Your verified neighbours in ${e(me.area)} can see this request. Share exact meeting details in a private offer.</p>
      <form class="form-card" data-action="request">${field('title','What do you need help with?', '', 90)}${field('description','Task description','',600,true)}
      <div class="two-fields"><label>Category<select name="category">${model.categories.map(c => option(c)).join('')}</select></label><label>Setting<select name="setting">${model.settings.map(c => option(c,'Decide together')).join('')}</select></label></div>${field('availability','When are you available?')}${formError}<button>Post request</button></form></div>`;
  }
  function activityPage() {
    const own = visible().filter(mine), offers = visible().filter(t => t.offers.some(o => o.helper === actor));
    return `<div class="page-head"><p class="overline">${e(me.name)}</p><h1>My activity</h1></div><section class="activity-block"><h2>My requests</h2>${own.map(taskRow).join('') || '<p class="empty">You haven’t posted a request yet.</p>'}<a href="#new">Request help →</a></section><section class="activity-block"><h2>My offers</h2>${offers.map(taskRow).join('') || '<p class="empty">Your offers will appear here. <a href="#board">Explore requests</a>.</p>'}</section>`;
  }
  function directory() {
    return `<div class="page-head"><p class="overline">${e(me.area)}</p><h1>Resident skills</h1></div><div class="person-grid">${state.residents.filter(p => p.verified && p.area === me.area).map(neighbourRow).join('')}</div><p class="below"><a href="#profile">Edit my skill profile →</a></p>`;
  }
  function profilePage(id) {
    const p = person(id || actor);
    if (!p?.verified || p.area !== me.area) return unavailable();
    const fields = [['skills','Practical skills'],['experience','Experience'],['equipment','Equipment I can bring'],['availability','Availability']];
    return `<div class="narrow">${back('#residents','Residents')}<div class="identity">${mark(p)}<div><h1>${e(p.name)}</h1><p>Verified resident · ${e(p.area)}</p></div></div>${id && id !== actor ? `<dl class="facts">${fields.map(([k,label]) => `<dt>${label}</dt><dd>${e(p[k] || 'Not specified')}</dd>`).join('')}</dl>` : `<form class="form-card" data-action="profile">${fields.map(([k,label]) => field(k,label,p[k],600,true,true)).join('')}${formError}<button>Save profile</button></form>`}</div>`;
  }
  function unavailable() { return `<div class="narrow"><h1>Unavailable</h1><p>This page is unavailable for this resident.</p>${back('#board','Community requests')}</div>`; }
  const proposalFields = (offer = {}) => field('time','Proposed time',offer.time,160) + field('place','Meeting place',offer.place,200) + field('scope','What will you do and bring?',offer.scope,600,true);
  const actionForm = (action, label, secondary = false) => `<form data-action="${action}">${formError}<button ${secondary ? 'class="secondary"' : ''}>${label}</button></form>`;
  function offerCard(item, offer) {
    const owner = mine(item), helper = person(offer.helper);
    const active = ['pending','accepted'].includes(offer.status) && model.status(item) !== 'Completed';
    const profile = owner ? helper : person(item.owner);
    return `<section class="offer-card" data-offer="${e(offer.id)}"><div class="split"><h3>${owner ? `Offer from ${linkPerson(helper.id)}` : `Your offer to ${linkPerson(item.owner)}`}</h3><span class="state-tag">${e(offer.status)}</span></div>
      <dl class="plan"><dt>Time</dt><dd>${e(offer.time)}</dd><dt>Meeting place</dt><dd>${e(offer.place)}</dd><dt>Work and equipment</dt><dd>${e(offer.scope)}</dd></dl>
      ${offer.status === 'pending' && owner ? `<div class="action-line">${actionForm('accept','Agree to this plan')}${actionForm('decline','Decline',true)}</div>` : ''}
      ${offer.status === 'pending' && !owner ? `<details><summary>Revise proposal</summary><form class="form-card" data-action="revise">${proposalFields(offer)}${formError}<button>Save proposal</button></form></details>` : ''}
      <div class="conversation"><h4>Private messages with ${e(profile.name.split(' ')[0])}</h4>${offer.messages.map(m => `<p class="msg ${m.from === actor ? 'self' : ''}"><strong>${e(person(m.from).name)}</strong> ${e(m.text)}</p>`).join('')}
      ${active ? `<form data-action="message" class="compose-help"><label>Message<input name="message" maxlength="600" required></label><button>Send message</button>${formError}</form>` : ''}</div>
      ${item.assigned === offer.id ? `<div class="confirmation"><h4>Task completion</h4><p>${[item.owner,offer.helper].map(id => `${e(person(id).name)} · ${item.confirmed.includes(id) ? 'confirmed' : 'awaiting confirmation'}`).join('<br>')}</p>${item.confirmed.includes(actor) ? '' : actionForm('confirm','Confirm I completed the task')}</div>` : ''}</section>`;
  }
  function taskPage(id) {
    const item = visible().find(t => t.id === id);
    if (!item) return unavailable();
    const offers = model.threads(item, actor);
    const canOffer = !mine(item) && !item.assigned && !offers.some(o => o.status === 'pending');
    return `<div class="narrow task-page" data-task="${e(id)}">${back('#board','Requests')}<div class="split"><p class="overline">${e(item.category)}</p>${flag(item)}</div><h1>${e(item.title)}</h1><p>Requested by ${linkPerson(item.owner)} · ${e(item.area)}</p><p class="description">${e(item.description)}</p>
      <dl class="plan"><dt>Requester availability</dt><dd>${e(item.availability)}</dd><dt>Setting</dt><dd>${e(item.setting)}</dd></dl>
      ${offers.length ? `<h2>Offers and coordination</h2>${offers.map(o => offerCard(item,o)).join('')}` : ''}
      ${canOffer ? `<h2>Offer assistance</h2><p>Propose a time, meeting place and scope. Only you and the requester see your offer.</p><form class="form-card" data-action="offer">${proposalFields()}${formError}<button>Offer help</button></form>` : ''}
      ${mine(item) && !offers.length ? '<p class="empty">Offers from your neighbours will appear here.</p>' : ''}</div>`;
  }
  function render() {
    state = local.read(storeKey, model.seed); me = person(actor) || person('clara'); actor = me.id;
    switcher.innerHTML = state.residents.map(p => `<option value="${e(p.id)}" ${p.id === actor ? 'selected' : ''}>${e(p.name)}${p.verified ? '' : ' · unverified'} · ${e(p.area)}</option>`).join('');
    const [page, id] = location.hash.slice(1).split('/');
    const views = {board:boardPage, new:newPage, activity:activityPage, residents:directory, profile:()=>profilePage(), resident:()=>profilePage(id), task:()=>taskPage(id)};
    main.innerHTML = !me.verified ? verifyPage() : (Object.hasOwn(views,page || 'board') ? views[page || 'board']() : unavailable());
    const nav = ({new:'board', task:'board', profile:'residents', resident:'residents'})[page] || page || 'board';
    document.querySelectorAll('nav a').forEach(a => { if (a.hash === '#' + nav) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
    document.title = (main.querySelector('h1')?.textContent || 'Neighbour help') + ' · Naboskab';
  }
  switcher.addEventListener('change', () => {
    if (working) return;
    actor = switcher.value; sessionStorage.setItem(actorKey,actor); search = ''; category = '';
    if (!location.hash.startsWith('#task/')) location.hash = 'board';
    render();
  });
  main.addEventListener('input', ({target}) => {
    if (target.id !== 'task-search' && target.id !== 'category') return;
    if (target.id === 'task-search') search = target.value; else category = target.value;
    document.querySelector('#results').innerHTML = matchedRows();
  });
  main.addEventListener('submit', async event => {
    event.preventDefault(); const form = event.target, action = form.dataset.action;
    if (!action || working) return;
    working = true; switcher.disabled = true;
    const values = Object.fromEntries(new FormData(form));
    values.taskId = form.closest('[data-task]')?.dataset.task;
    values.offerId = form.closest('[data-offer]')?.dataset.offer;
    try {
      const id = await local.update(storeKey, model.seed, data => model.apply(data, actor, action, values, local.id));
      if (action === 'request') location.hash = 'task/' + id;
      if (action === 'verify') location.hash = 'board';
      render(); announce(({request:'Request posted.', offer:'Offer sent.', message:'Message sent.', accept:'Plan agreed.', confirm:'Completion recorded.', verify:'Residency verified.'})[action] || 'Saved.');
    } catch (error) { form.querySelector('[role="alert"]').textContent = error.message; }
    finally { working = false; switcher.disabled = false; }
  });
  window.addEventListener('hashchange', () => { render(); main.focus({preventScroll:true}); window.scrollTo(0,0); });
  window.addEventListener('storage', event => { if (event.key === storeKey && !working) render(); });
  render();
})();
