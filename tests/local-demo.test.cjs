const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const { test } = require('node:test');

function storage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

function tab(shared, session = storage()) {
  const context = vm.createContext({
    crypto: webcrypto, localStorage: shared, sessionStorage: session, navigator: {},
    document: { querySelector: () => ({ content: '' }) },
  });
  for (const file of ['config.js', 'supabase-data.js', 'demo-loans.js', 'data.js']) {
    vm.runInContext(readFileSync(join(__dirname, '..', file), 'utf8'), context, { filename: file });
  }
  return vm.runInContext('({ api: naboskabData, dates: demoLoans })', context);
}

test('existing loans, conversations, owned listings and condition history migrate once', async () => {
  const shared = storage();
  const old = {
    resident: { name: 'Clara J.', area: 'Dalum', verifiedArea: 'Dalum' },
    loans: { ladder: '2026-02-02T12:00:00Z' },
    conversations: { sofie: [{ mine: true, text: 'My existing message' }] },
    history: [{ id: 'old', toolId: 'drill', returned: '2026-01-02', before: 'old-before', after: 'old-after' }],
    listings: [{ id: 'old-tool', name: 'Bucket', owner: 'local-resident', category: 'Garden', area: 'Dalum' }],
  };
  shared.setItem('naboskab-demo-v1', JSON.stringify(old));
  const { api, dates } = tab(shared);
  const a = await api.load();
  assert.equal(a.viewer.name, 'Clara J.');
  assert.equal(a.tools.length, 73);
  assert.equal(a.state.bookings[0].toolId, 'ladder');
  assert.equal(dates.upcoming(a.state).length, 1);
  assert.equal(a.state.history[0].after, 'old-after');
  const sofie = await api.switchResident('sofie');
  assert.equal(sofie.state.conversations['local-resident'][0].mine, false);
  assert.equal(sofie.state.lending[0].toolId, 'ladder');
  const again = await tab(shared).api.load();
  assert.equal(again.state.bookings.length, 1);
  assert.equal(again.state.conversations.sofie.length, 1);
});

test('each resident can create a profile, verify their association and share a tool with help', async () => {
  const shared = storage();
  const session = storage();
  const { api } = tab(shared, session);
  await api.load();
  const profile = await api.updateDemo('create-profile', { name: 'Test Resident', area: 'Tarup', bio: 'A cyclist', skill: 'Wheel repairs' });
  assert.equal(profile.state.resident.verifiedArea, '');
  await assert.rejects(api.updateDemo('verify', { code: 'NABO-DEMO' }));
  await api.updateDemo('verify', { code: 'TARUP-DEMO' });
  const result = await api.updateDemo('list', { name: 'Spoke wrench', category: 'Bicycle', summary: 'For truing wheels', help: 'Ask me to demonstrate.' });
  assert.equal(result.state.listings[0].owner, profile.viewer.id);
  assert.equal(result.state.listings[0].area, 'Tarup');
  const reloaded = await tab(shared, session).api.load();
  assert.equal(reloaded.viewer.id, profile.viewer.id);
  assert.equal(reloaded.state.listings[0].help, 'Ask me to demonstrate.');
  const changed = await api.updateDemo('profile', { name: 'Test Resident', area: 'Dalum' });
  assert.equal(changed.state.resident.verifiedArea, '');
});

test('two residents share one calendar, conversation, extension, return and community fund', async () => {
  const shared = storage();
  const { api: borrower, dates } = tab(shared);
  const { api: lender } = tab(shared);
  const { api: neighbour } = tab(shared);
  const fresh = await borrower.load();
  assert.equal(fresh.tools.length, 72);
  for (const area of Object.keys(dates.associationCodes)) assert.equal(fresh.tools.filter(t => t.area === area).length, 12);
  await lender.switchResident('mikkel');
  await neighbour.switchResident('anna');
  const start = dates.dateKey();
  const end = dates.offset(start, 1);
  const input = { toolId: 'drill', start, end, agreed: true };
  await assert.rejects(borrower.updateDemo('reserve', input), /Verify/);
  await borrower.updateDemo('verify', { code: 'NABO-DEMO' });
  await assert.rejects(borrower.updateDemo('reserve', { ...input, agreed: false }), /agreement/);
  const reserved = await borrower.updateDemo('reserve', input);
  const loan = reserved.state.bookings.find(item => item.toolId === 'drill');
  assert.equal(loan.borrowerName, 'Clara Jensen');
  assert.equal(loan.agreedReturn, end);
  await assert.rejects(neighbour.updateDemo('reserve', { ...input, start: end }), /unavailable/);
  const owner = await lender.load();
  assert.equal(owner.state.lending[0].id, loan.id);
  assert.equal(owner.state.bookings.length, 0);
  assert.equal(owner.state.conversations['local-resident'].at(-1).mine, false);
  await lender.sendMessage('local-resident', 'Meet at the shared workshop.');
  assert.equal((await borrower.load()).state.conversations.mikkel.at(-1).text, 'Meet at the shared workshop.');
  assert.equal(Object.keys((await neighbour.load()).state.conversations).length, 0);
  const bookingId = loan.id;
  await assert.rejects(borrower.updateDemo('pickup', { bookingId }), /photo/);
  const pickup = await borrower.updateDemo('pickup', { bookingId, photo: 'pickup-image' });
  assert.ok(dates.upcoming(pickup.state).some(item => item.id === bookingId));
  const later = dates.offset(end, 2);
  await borrower.updateDemo('extension', { bookingId, end: later });
  await assert.rejects(borrower.updateDemo('approve', { bookingId }), /lender/);
  await lender.updateDemo('approve', { bookingId });
  assert.equal((await borrower.load()).state.bookings.find(item => item.id === bookingId).end, later);
  const returned = await borrower.updateDemo('return', { bookingId, photo: 'return-image', damage: 'Case cracked', claimAmount: '180' });
  assert.equal(returned.state.history[0].before, 'pickup-image');
  assert.equal(returned.state.history[0].after, 'return-image');
  assert.equal(returned.state.bookings.some(item => item.id === bookingId), false);
  await assert.rejects(borrower.updateDemo('fund-approve', { bookingId }), /community/);
  const fund = await lender.updateDemo('fund-approve', { bookingId });
  assert.equal(fund.state.fundBalance, dates.openingFund - 180);
  await assert.rejects(lender.updateDemo('fund-approve', { bookingId }));
  assert.equal((await tab(shared).api.load()).state.history[0].fundDecision, 'approved');
});

test('overlapping requests cannot both win and cancelling frees the dates', async () => {
  const shared = storage();
  const a = tab(shared), b = tab(shared);
  await a.api.load();
  await a.api.switchResident('sofie');
  await b.api.switchResident('freja');
  const start = a.dates.offset(a.dates.dateKey(), 3);
  const input = { toolId: 'drill', start, end: start, agreed: true };
  const attempts = await Promise.allSettled([a.api.updateDemo('reserve', input), b.api.updateDemo('reserve', input)]);
  assert.equal(attempts.filter(x => x.status === 'fulfilled').length, 1);
  const winner = attempts[0].status === 'fulfilled' ? a : b;
  const loser = winner === a ? b : a;
  const current = await winner.api.load();
  const bookingId = current.state.bookings[0].id;
  await assert.rejects(winner.api.updateDemo('pickup', { bookingId, photo: 'sample' }), /dates/);
  await winner.api.updateDemo('cancel', { bookingId });
  assert.equal((await loser.api.updateDemo('reserve', input)).state.bookings.length, 1);
});
