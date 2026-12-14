const NeighbourHelp = (() => {
  const invite = { 'Dalum Have': 'DALUM-DEMO', 'Skibhus': 'SKIBHUS-DEMO' };
  const categories = ['Home repairs', 'Assembly', 'Garden', 'Bicycle care'];
  function resident(id, name, skills, experience, equipment, availability, area = 'Dalum Have', verified = true) {
    return { id, name, area, verified, skills, experience, equipment, availability };
  }
  function task(id, owner, area, title, category, description, availability, setting) {
    return { id, owner, area, title, category, description, availability, setting, offers: [], assigned: null, confirmed: [] };
  }
  function seed() {
    const residents = [
      resident('clara', 'Clara Jensen', 'Furniture assembly', 'I recently moved in and have put together flat-pack furniture.', 'Hex keys and a small toolbox', 'Weekday evenings'),
      resident('mikkel', 'Mikkel Sørensen', 'Shelf mounting and small repairs', 'I have fitted shelves and curtain rails in several flats here.', 'Cordless drill, stud finder and spirit level', 'Saturday mornings'),
      resident('sofie', 'Sofie Andersen', 'Plant care and gardening', 'I look after the planters in our shared courtyard.', 'Hand trowel and pruning shears', 'Most afternoons'),
      resident('anna', 'Anna Nielsen', 'Bicycle care and furniture assembly', 'I help at our community bike afternoons.', 'Allen keys and bike stand', 'After 17:00 on weekdays'),
      resident('liv', 'Liv Hansen', '', '', '', '', 'Dalum Have', false),
      resident('jonas', 'Jonas Lund', 'Woodwork', 'I build planters for the common garden.', 'Hand saw and clamps', 'Sunday afternoons', 'Skibhus'),
      resident('ida', 'Ida Holm', 'Painting', 'I have painted benches in our courtyard.', 'Rollers and brushes', 'Tuesday evenings', 'Skibhus'),
    ];
    const tasks = [
      task('shelf', 'clara', 'Dalum Have', 'Mount a shelf in my living room', 'Home repairs', 'I have the shelf and brackets. I’m new to drilling and would like someone to help me fit it level.', 'Saturday morning or Tuesday after 17:00', 'Inside my home'),
      task('rail', 'sofie', 'Dalum Have', 'Put up a curtain rail', 'Home repairs', 'I could use a second pair of hands measuring and fitting a rail above the window.', 'Weekday evenings', 'Inside my home'),
      task('planter', 'anna', 'Dalum Have', 'Assemble two courtyard planters', 'Garden', 'The wooden kits have arrived. Could someone help line up the panels and fasten them?', 'Sunday, 10:00–13:00', 'Shared outdoor space'),
      task('stool', 'mikkel', 'Dalum Have', 'Steady a wobbly kitchen stool', 'Assembly', 'One joint comes loose. I would like to look at it together before replacing the stool.', 'Wednesday after 18:00', 'Shared indoor space'),
      task('bike', 'clara', 'Dalum Have', 'Adjust my bicycle saddle', 'Bicycle care', 'The saddle keeps tipping forward. Can someone show me how to adjust it?', 'Thursday after 17:00', 'Shared outdoor space'),
      task('bench', 'ida', 'Skibhus', 'Repaint a courtyard bench', 'Garden', 'I have the paint. I would love some help preparing the seat and painting it together.', 'Sunday afternoon', 'Shared outdoor space'),
    ];
    tasks[0].offers.push({ id: 'mikkel-shelf', helper: 'mikkel', time: 'Saturday at 10:00', place: 'Meet by the common-room entrance', scope: 'I can bring my drill and level and help you fit the shelf.', messages: [], status: 'pending' });
    return { residents, tasks };
  }
  const settings = ['Inside my home', 'Shared indoor space', 'Shared outdoor space', 'Decide together'];
  function requireThat(ok, message) { if (!ok) throw new Error(message); }
  function text(value, label, max = 600) {
    const clean = String(value ?? '').trim();
    requireThat(clean && clean.length <= max, 'Enter ' + label + ' (up to ' + max + ' characters).');
    return clean;
  }
  function findResident(state, id) { return state.residents.find(item => item.id === id); }
  function board(state, actor) {
    const person = findResident(state, actor);
    return person?.verified ? state.tasks.filter(item => item.area === person.area) : [];
  }
  function status(item) {
    if (!item.assigned) return 'Open';
    if (item.confirmed.length === 2) return 'Completed';
    return item.confirmed.length ? 'Awaiting confirmation' : 'Arranged';
  }
  function threads(item, actor) {
    return item.offers.filter(offer => item.owner === actor || offer.helper === actor);
  }
  function apply(state, actor, action, input, createId) {
    const person = findResident(state, actor);
    requireThat(person, 'Choose a demo resident.');
    if (action === 'verify') {
      requireThat(String(input.code).trim().toUpperCase() === invite[person.area], 'Enter the invitation for your association.');
      person.verified = true;
      return;
    }
    requireThat(person.verified, 'Verify your residency first.');
    if (action === 'profile') {
      const fields = ['skills', 'experience', 'equipment', 'availability'];
      for (const key of fields) person[key] = String(input[key] ?? '').trim().slice(0, 600);
      return;
    }
    if (action === 'request') {
      requireThat(categories.includes(input.category) && settings.includes(input.setting), 'Choose a task category and setting.');
      const item = task(createId(), actor, person.area, text(input.title, 'a task title', 90), input.category,
        text(input.description, 'a description'), text(input.availability, 'your availability', 160), input.setting);
      state.tasks.unshift(item);
      return item.id;
    }
    const item = board(state, actor).find(row => row.id === input.taskId);
    requireThat(item, 'This request is outside your association or unavailable.');
    if (action === 'offer') {
      requireThat(item.owner !== actor && !item.assigned, 'You can offer help on another resident’s open request.');
      requireThat(!item.offers.some(o => o.helper === actor && o.status === 'pending'), 'You already have an offer on this request.');
      item.offers.push({ id: createId(), helper: actor, time: text(input.time, 'a proposed time', 160), place: text(input.place, 'a meeting place', 200),
        scope: text(input.scope, 'what you can help with'), messages: [], status: 'pending' });
      return;
    }
    const offer = threads(item, actor).find(row => row.id === input.offerId);
    requireThat(offer, 'Only the two residents in this offer can access it.');
    if (action === 'message') {
      requireThat(['pending', 'accepted'].includes(offer.status) && status(item) !== 'Completed', 'This conversation is closed.');
      offer.messages.push({ from: actor, text: text(input.message, 'a message'), at: new Date().toISOString() });
    } else if (action === 'revise') {
      requireThat(offer.helper === actor && offer.status === 'pending' && !item.assigned, 'Only the helper can revise a pending offer.');
      Object.assign(offer, { time: text(input.time, 'a proposed time', 160), place: text(input.place, 'a meeting place', 200), scope: text(input.scope, 'what you can help with') });
    } else if (action === 'accept' || action === 'decline') {
      requireThat(item.owner === actor && !item.assigned && offer.status === 'pending', 'Only the requester can decide a pending offer.');
      if (action === 'decline') { offer.status = 'declined'; return; }
      item.assigned = offer.id;
      for (const other of item.offers) {
        if (other.status === 'pending') other.status = other.id === offer.id ? 'accepted' : 'closed';
      }
    } else if (action === 'confirm') {
      requireThat(item.assigned === offer.id && offer.status === 'accepted', 'Agree an offer before confirming completion.');
      if (!item.confirmed.includes(actor)) item.confirmed.push(actor);
    } else throw new Error('Unknown action.');
  }
  return { invite, categories, settings, seed, board, threads, status, findResident, apply };
})();
if (typeof module !== 'undefined') module.exports = NeighbourHelp;
