'use strict';

const demoLoans = (() => {
  const residentId = 'local-resident';
  const agreement = 'Borrowing is free. Use the tool as intended, record its condition at pickup and return, report damage to the lender, and return it by the agreed date.';
  const skills = {
    mikkel: 'Help choosing drill bits and getting started with woodworking.',
    sofie: 'Help setting up ladders and planning small repair jobs.',
    anna: 'Help with lawn care and choosing the right garden tool.',
    jonas: 'Help setting up cleaning equipment and fixing bicycle punctures.',
    freja: 'Help with pruning and caring for raised beds.',
    theo: 'Help repairing punctures and adjusting bicycle brakes.',
    karla: 'Help sanding and preparing small woodworking projects.',
    liva: 'Help with pruning and getting garden tools ready for spring.',
  };
  const associationCodes = {
    'Odense C': 'ODENSE-C-DEMO', Skibhus: 'SKIBHUS-DEMO', Bolbro: 'BOLBRO-DEMO',
    Dalum: 'NABO-DEMO', Hjallese: 'HJALLESE-DEMO', Tarup: 'TARUP-DEMO',
  };
  const openingFund = 3000;

  function dateKey(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }
  function offset(date, days) {
    const local = new Date(date + 'T12:00:00');
    local.setDate(local.getDate() + days);
    return dateKey(local);
  }
  function validDate(date) {
    return /^\d{4}-\d{2}-\d{2}$/.test(date) && dateKey(new Date(date + 'T12:00:00')) === date;
  }
  function id() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  // Upgrade the single-resident demo once, preserving its listings, dates, photos and messages.
  function prepare(store, neighbours, catalog) {
    if (store.demoSchema === 2) return store;
    const today = dateKey();
    const residents = {};
    for (const [key, name] of Object.entries(neighbours)) {
      const area = catalog.find((tool) => tool.owner === key)?.area ?? 'Dalum';
      residents[key] = { name, area, bio: '', skill: skills[key] ?? '', verifiedArea: area };
    }
    residents[residentId] = { name: 'Clara Jensen', area: 'Dalum', bio: '', skill: '', verifiedArea: '', ...store.resident };
    const bookings = (store.bookings ?? []).map((booking) => ({ borrower: residentId, ...booking }));
    for (const [toolId, due] of Object.entries(store.loans ?? {})) {
      if (bookings.some((booking) => booking.toolId === toolId && booking.status === 'active')) continue;
      const end = dateKey(new Date(due));
      bookings.push({ id: 'existing-' + toolId, toolId, borrower: residentId, start: offset(end, -7), end, status: 'active' });
    }
    const messages = [];
    for (const [neighbour, thread] of Object.entries(store.conversations ?? {})) {
      for (const { mine, text } of thread) {
        messages.push({ from: mine ? residentId : neighbour, to: mine ? neighbour : residentId, text });
      }
    }
    return {
      demoSchema: 2, residents, messages, bookings, listings: store.listings ?? [],
      history: (store.history ?? []).map((loan) => ({ borrower: residentId, ...loan })),
      demoBusyUntil: store.demoBusyUntil ?? offset(today, 3),
    };
  }

  function blockedUntil(tool, store) {
    return tool.unavailable ? store.demoBusyUntil : '';
  }
  function activeThrough(booking) {
    return booking.status === 'active' && booking.end < dateKey() ? dateKey() : booking.end;
  }
  function conflicts(store, tool, start, end, except) {
    return start <= blockedUntil(tool, store) || store.bookings.some((other) =>
      other.id !== except && other.toolId === tool.id && start <= activeThrough(other) && end >= other.start);
  }
  function upcoming(state) {
    const soon = offset(dateKey(), 2);
    return state.bookings.filter(({ status, start, end }) => status === 'active' ? end <= soon : start <= soon)
      .sort((a, b) => (a.status === 'active' ? a.end : a.start).localeCompare(b.status === 'active' ? b.end : b.start));
  }
  function fundBalance(store, area, catalog) {
    const paid = store.history.filter((entry) => entry.fundDecision === 'approved' &&
      catalog.some((tool) => tool.id === entry.toolId && tool.area === area));
    return openingFund - paid.reduce((sum, entry) => sum + (entry.claimAmount ?? 150), 0);
  }
  function message(store, from, to, text) {
    if (!Object.hasOwn(store.residents, to) || to === from || !text || text.length > 500) throw new Error('Choose a neighbour and enter a message of up to 500 characters.');
    store.messages.push({ from, to, text });
  }
  function apply(store, catalog, actor, action, input) {
    const profile = store.residents[actor];
    const today = dateKey();
    const verified = profile.verifiedArea === profile.area;
    if (action === 'profile' || action === 'create-profile') {
      const { name, area, bio = '', skill = '' } = input;
      if (!name || name.length > 80 || !Object.hasOwn(associationCodes, area) || bio.length > 350 || skill.length > 160) throw new Error('Check your name, home community, bio and skills.');
      if (action === 'create-profile') {
        const newId = id();
        store.residents[newId] = { name, area, bio, skill, verifiedArea: '' };
        return newId;
      }
      if (profile.area !== area) profile.verifiedArea = '';
      Object.assign(profile, { name, area, bio, skill });
      return;
    }
    if (action === 'verify') {
      if (input.code.toUpperCase() !== associationCodes[profile.area]) throw new Error('Enter the invitation code for your selected community.');
      profile.verifiedArea = profile.area;
      return;
    }
    if (action === 'message') return message(store, actor, input.to, input.text);
    if (action === 'list') {
      if (!verified) throw new Error('Verify your demo residency to list a tool.');
      const { name, category, summary, help = '' } = input;
      if (!name || name.length > 80 || !summary || summary.length > 400 || help.length > 160 || !Object.hasOwn(toolIcons, category)) {
        throw new Error('Check the tool name, category and description.');
      }
      store.listings.push({ id: id(), owner: actor, name, category, summary, help, area: profile.area, icon: toolIcons[category] });
      return;
    }
    if (action === 'reserve') {
      const tool = catalog.find(({ id }) => id === input.toolId);
      if (!tool || !verified) throw new Error('Verify your demo residency to reserve tools.');
      if (tool.owner === actor) throw new Error('This is your own listing.');
      const { start, end } = input;
      if (!validDate(start) || !validDate(end) || start < today || end < start) throw new Error('Choose valid pickup and return dates starting today or later.');
      if (!input.agreed) throw new Error('Accept the demo loan agreement to continue.');
      if (conflicts(store, tool, start, end)) throw new Error('Those dates are unavailable. Choose a different period.');
      store.bookings.push({ id: id(), borrower: actor, toolId: tool.id, start, end, status: 'reserved',
        agreement, acceptedAt: new Date().toISOString(), agreedReturn: end,
        borrowerName: profile.name, lenderName: store.residents[tool.owner].name });
      message(store, actor, tool.owner, 'I reserved ' + tool.name + ' for ' + start + ' to ' + end + '. When can we arrange pickup?');
      return;
    }
    if (action === 'fund-approve' || action === 'fund-decline') {
      const entry = store.history.find(({ id }) => id === input.bookingId);
      const tool = catalog.find((item) => item.id === entry?.toolId);
      if (!tool || !entry.damage || entry.fundDecision || !verified || profile.area !== tool.area) throw new Error('Choose a pending claim for your verified community.');
      if (action === 'fund-approve' && (entry.claimAmount ?? 150) > fundBalance(store, tool.area, catalog)) throw new Error('This claim exceeds the available demo fund.');
      entry.fundDecision = action === 'fund-approve' ? 'approved' : 'declined';
      return;
    }
    const booking = store.bookings.find(({ id }) => id === input.bookingId);
    if (!booking) throw new Error('This booking is no longer active.');
    const tool = catalog.find(({ id }) => id === booking.toolId);
    const responding = action === 'approve' || action === 'decline';
    if (actor !== (responding ? tool.owner : booking.borrower)) throw new Error('Open the booking as its ' + (responding ? 'lender.' : 'borrower.'));
    switch (action) {
      case 'cancel':
        if (booking.status !== 'reserved') throw new Error('Only reservations can be cancelled.');
        store.bookings = store.bookings.filter(({ id }) => id !== booking.id);
        message(store, actor, tool.owner, 'I cancelled my reservation for ' + tool.name + '.');
        break;
      case 'pickup':
        if (booking.status !== 'reserved' || today < booking.start || today > booking.end) throw new Error('Pickup is available during your reservation dates.');
        if (store.bookings.some((other) => other.toolId === tool.id && other.status === 'active')) throw new Error('This tool is still out on loan.');
        if (!input.photo) throw new Error('Add a pickup condition photo.');
        Object.assign(booking, { status: 'active', before: input.photo, pickedUp: today });
        break;
      case 'extension':
        if (booking.status !== 'active' || !validDate(input.end) || input.end <= activeThrough(booking)) throw new Error('Choose a later return date.');
        if (booking.extension) throw new Error('An extension request is already pending.');
        if (conflicts(store, tool, offset(booking.end, 1), input.end, booking.id)) throw new Error('The requested dates overlap another booking.');
        booking.extension = input.end;
        message(store, actor, tool.owner, 'Could I keep ' + tool.name + ' until ' + input.end + '?');
        break;
      case 'approve':
      case 'decline':
        if (booking.status !== 'active' || !booking.extension) throw new Error('There is no pending extension.');
        if (action === 'approve') {
          if (booking.extension <= today || conflicts(store, tool, offset(booking.end, 1), booking.extension, booking.id)) throw new Error('Those dates are no longer available.');
          booking.end = booking.extension;
        }
        delete booking.extension;
        message(store, actor, booking.borrower, action === 'approve' ? 'Yes, you can keep ' + tool.name + ' until ' + booking.end + '.' : 'Please return ' + tool.name + ' on the agreed date.');
        break;
      case 'return': {
        if (booking.status !== 'active' || !input.photo) throw new Error('Add a return condition photo to complete the loan.');
        const damage = input.damage ?? '';
        const amount = damage ? Number(input.claimAmount || 150) : 0;
        if (damage.length > 400 || !Number.isSafeInteger(amount) || (damage && amount <= 0)) throw new Error('Enter a damage description and a positive whole DKK amount.');
        store.history.unshift({ ...booking, after: input.photo, returned: today, damage, claimAmount: amount });
        store.bookings = store.bookings.filter(({ id }) => id !== booking.id);
        message(store, actor, tool.owner, 'I returned ' + tool.name + '.' + (damage ? ' I have filed a demo damage report.' : ''));
        break;
      }
      default:
        throw new Error('Unknown demo action.');
    }
  }
  return { residentId, agreement, skills, associationCodes, openingFund, fundBalance, dateKey, offset, prepare, apply, blockedUntil, activeThrough, upcoming };
})();
