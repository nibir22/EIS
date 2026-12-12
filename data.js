'use strict';

const naboskabData = (() => {
  const mockPeople = {
    sofie: 'Sofie Andersen', jonas: 'Jonas Larsen', mikkel: 'Mikkel Sørensen',
    anna: 'Anna Nielsen', freja: 'Freja Madsen',
    emil: 'Emil Kristensen',
    ida: 'Ida Rasmussen',
    noah: 'Noah Jensen',
    astrid: 'Astrid Pedersen',
    oskar: 'Oskar Holm',
    liv: 'Liv Poulsen',
    alma: 'Alma Jørgensen',
    theo: 'Theo Møller',
    karla: 'Karla Thomsen',
    viggo: 'Viggo Hansen',
    liva: 'Liva Mortensen',
    hugo: 'Hugo Eriksen',
  };
  const mockTools = [
    { id: 'drill', name: 'Cordless drill', owner: 'mikkel', category: 'DIY', area: 'Skibhus', icon: '🔧', summary: '18 V drill with a charger and a set of bits.' },
    { id: 'mower', name: 'Lawn mower', owner: 'anna', category: 'Garden', area: 'Dalum', icon: '🌱', summary: 'Compact electric mower for small lawns.' },
    { id: 'washer', name: 'Pressure washer', owner: 'jonas', category: 'Cleaning', area: 'Bolbro', icon: '💦', summary: 'Includes a patio attachment and a 6 m hose.', unavailable: true },
    { id: 'ladder', name: 'Step ladder', owner: 'sofie', category: 'DIY', area: 'Odense C', icon: '🪜', summary: 'Folding four-step ladder for indoor jobs.' },
    { id: 'shears', name: 'Hedge shears', owner: 'freja', category: 'Garden', area: 'Hjallese', icon: '✂️', summary: 'Manual shears for trimming small hedges.' },
    { id: 'vacuum', name: 'Wet and dry vacuum', owner: 'jonas', category: 'Cleaning', area: 'Bolbro', icon: '🧹', summary: 'Workshop vacuum with a 15-litre canister.' },
    { id: 'sander', name: 'Orbital sander', owner: 'mikkel', category: 'DIY', area: 'Tarup', icon: '🪵', summary: 'Corded sander with a dust bag and spare sanding discs.' },
    { id: 'jigsaw', name: 'Jigsaw', owner: 'sofie', category: 'DIY', area: 'Odense C', icon: '🪚', summary: 'Variable-speed saw with blades for wood and plastic.' },
    { id: 'trimmer', name: 'Grass trimmer', owner: 'freja', category: 'Garden', area: 'Hjallese', icon: '🌿', summary: 'Battery-powered trimmer with a charger and spare line.' },
    { id: 'wheelbarrow', name: 'Wheelbarrow', owner: 'anna', category: 'Garden', area: 'Dalum', icon: '🛞', summary: 'Steel wheelbarrow for moving soil, compost and garden waste.' },
    { id: 'carpet-cleaner', name: 'Carpet cleaner', owner: 'sofie', category: 'Cleaning', area: 'Odense C', icon: '🧼', summary: 'Upright carpet washer with a handheld upholstery attachment.' },
    { id: 'steam-cleaner', name: 'Steam cleaner', owner: 'freja', category: 'Cleaning', area: 'Hjallese', icon: '♨️', summary: 'Handheld steamer with brushes for tiles and grout.' },
    { id: 'bike-pump', name: 'Bicycle floor pump', owner: 'jonas', category: 'Bicycle', area: 'Bolbro', icon: '🚲', summary: 'Pressure gauge and a head for Presta and Schrader valves.' },
    { id: 'bike-stand', name: 'Bicycle repair stand', owner: 'mikkel', category: 'Bicycle', area: 'Skibhus', icon: '⚙️', summary: 'Folding work stand with an adjustable frame clamp.', unavailable: true },
    { id: 'dolly', name: 'Folding hand truck', owner: 'anna', category: 'Moving', area: 'Tarup', icon: '📦', summary: 'Collapsible trolley rated for up to 60 kg.' },
    { id: 'moving-blankets', name: 'Moving blankets', owner: 'sofie', category: 'Moving', area: 'Odense C', icon: '🧺', summary: 'Four padded blankets for protecting furniture in transit.' },

    // Odense C
    { id: 'odense-c-laser-level', name: 'Laser level', owner: 'emil', category: 'DIY', area: 'Odense C', icon: '🔧', summary: 'Self-levelling cross-line laser with tripod.' },
    { id: 'odense-c-balcony-planter-kit', name: 'Balcony planter kit', owner: 'ida', category: 'Garden', area: 'Odense C', icon: '🌿', summary: 'Hand trowel, plant ties and a narrow watering can.' },
    { id: 'odense-c-window-vacuum', name: 'Window vacuum', owner: 'emil', category: 'Cleaning', area: 'Odense C', icon: '🧽', summary: 'Rechargeable window vacuum with two suction heads.', unavailable: true },
    { id: 'odense-c-chain-tool-kit', name: 'Chain tool kit', owner: 'ida', category: 'Bicycle', area: 'Odense C', icon: '🚲', summary: 'Includes a chain breaker and master-link pliers.' },
    { id: 'odense-c-furniture-sliders', name: 'Furniture sliders', owner: 'sofie', category: 'Moving', area: 'Odense C', icon: '📦', summary: 'Eight reusable sliders for carpet and hard floors.' },
    { id: 'odense-c-stud-finder', name: 'Stud finder', owner: 'emil', category: 'DIY', area: 'Odense C', icon: '🔧', summary: 'Detects studs and metal behind plasterboard.' },
    { id: 'odense-c-torque-wrench', name: 'Torque wrench', owner: 'ida', category: 'Bicycle', area: 'Odense C', icon: '🚲', summary: 'Small 2–14 Nm wrench for bicycle bolts.' },
    { id: 'odense-c-upholstery-brush-set', name: 'Upholstery brush set', owner: 'ida', category: 'Cleaning', area: 'Odense C', icon: '🧽', summary: 'Soft brushes for fabric chairs and sofas.' },

    // Skibhus
    { id: 'skibhus-hand-cultivator', name: 'Hand cultivator', owner: 'noah', category: 'Garden', area: 'Skibhus', icon: '🌿', summary: 'Three-tine cultivator for vegetable beds.' },
    { id: 'skibhus-tile-scrubber', name: 'Tile scrubber', owner: 'astrid', category: 'Cleaning', area: 'Skibhus', icon: '🧽', summary: 'Long-handled brush with stiff replaceable bristles.' },
    { id: 'skibhus-mitre-box-and-saw', name: 'Mitre box and saw', owner: 'mikkel', category: 'DIY', area: 'Skibhus', icon: '🔧', summary: 'Hand saw with a guide for straight and angled cuts.' },
    { id: 'skibhus-moving-crates', name: 'Moving crates', owner: 'noah', category: 'Moving', area: 'Skibhus', icon: '📦', summary: 'Six stackable crates with folding lids.', unavailable: true },
    { id: 'skibhus-seedling-trays', name: 'Seedling trays', owner: 'astrid', category: 'Garden', area: 'Skibhus', icon: '🌿', summary: 'Four reusable trays with clear propagation covers.' },
    { id: 'skibhus-pedal-spanner', name: 'Pedal spanner', owner: 'noah', category: 'Bicycle', area: 'Skibhus', icon: '🚲', summary: 'Long 15 mm spanner for bicycle pedals.' },
    { id: 'skibhus-heat-gun', name: 'Heat gun', owner: 'astrid', category: 'DIY', area: 'Skibhus', icon: '🔧', summary: 'Two temperature settings and a scraper nozzle.' },
    { id: 'skibhus-telescopic-duster', name: 'Telescopic duster', owner: 'mikkel', category: 'Cleaning', area: 'Skibhus', icon: '🧽', summary: 'Extends for high shelves and ceiling corners.' },
    { id: 'skibhus-ratchet-straps', name: 'Ratchet straps', owner: 'noah', category: 'Moving', area: 'Skibhus', icon: '📦', summary: 'Four padded straps for securing boxes in a vehicle.' },
    { id: 'skibhus-bulb-planter', name: 'Bulb planter', owner: 'astrid', category: 'Garden', area: 'Skibhus', icon: '🌿', summary: 'Hand planter with depth marks and a spring handle.', unavailable: true },

    // Bolbro
    { id: 'bolbro-leaf-rake', name: 'Leaf rake', owner: 'oskar', category: 'Garden', area: 'Bolbro', icon: '🌿', summary: 'Wide flexible rake for collecting dry leaves.' },
    { id: 'bolbro-random-orbit-polisher', name: 'Random-orbit polisher', owner: 'liv', category: 'DIY', area: 'Bolbro', icon: '🔧', summary: 'Compact polisher with three foam pads.' },
    { id: 'bolbro-appliance-trolley', name: 'Appliance trolley', owner: 'oskar', category: 'Moving', area: 'Bolbro', icon: '📦', summary: 'Two-wheel trolley with a retaining strap.', unavailable: true },
    { id: 'bolbro-wheel-truing-stand', name: 'Wheel truing stand', owner: 'liv', category: 'Bicycle', area: 'Bolbro', icon: '🚲', summary: 'Adjustable stand with rim guides for common wheel sizes.' },
    { id: 'bolbro-garden-hose-reel', name: 'Garden hose reel', owner: 'oskar', category: 'Garden', area: 'Bolbro', icon: '🌿', summary: 'Twenty metres of hose with a spray nozzle.' },
    { id: 'bolbro-patio-scrubber', name: 'Patio scrubber', owner: 'liv', category: 'Cleaning', area: 'Bolbro', icon: '🧽', summary: 'Manual deck brush with a threaded handle.' },
    { id: 'bolbro-masonry-bit-set', name: 'Masonry bit set', owner: 'jonas', category: 'DIY', area: 'Bolbro', icon: '🔧', summary: 'Carbide bits from 4 to 12 mm for brick and concrete.' },
    { id: 'bolbro-furniture-lifting-kit', name: 'Furniture lifting kit', owner: 'oskar', category: 'Moving', area: 'Bolbro', icon: '📦', summary: 'Lifting lever with four low-profile rollers.' },
    { id: 'bolbro-grafting-pruners', name: 'Grafting pruners', owner: 'liv', category: 'Garden', area: 'Bolbro', icon: '🌿', summary: 'Hand pruners with interchangeable cutting heads.' },

    // Dalum
    { id: 'dalum-circular-saw', name: 'Circular saw', owner: 'alma', category: 'DIY', area: 'Dalum', icon: '🔧', summary: 'Corded saw with a guide fence for cutting sheet material.' },
    { id: 'dalum-garden-fork', name: 'Garden fork', owner: 'theo', category: 'Garden', area: 'Dalum', icon: '🌿', summary: 'Four-tine digging fork with an ash handle.' },
    { id: 'dalum-floor-scrubber', name: 'Floor scrubber', owner: 'alma', category: 'Cleaning', area: 'Dalum', icon: '🧽', summary: 'Compact electric scrubber with two washable heads.', unavailable: true },
    { id: 'dalum-patch-and-tyre-lever-kit', name: 'Patch and tyre lever kit', owner: 'theo', category: 'Bicycle', area: 'Dalum', icon: '🚲', summary: 'Includes tyre levers, patches and a portable pump.' },
    { id: 'dalum-platform-dolly', name: 'Platform dolly', owner: 'anna', category: 'Moving', area: 'Dalum', icon: '📦', summary: 'Low four-wheel platform for boxes and small furniture.' },
    { id: 'dalum-long-handled-loppers', name: 'Long-handled loppers', owner: 'alma', category: 'Garden', area: 'Dalum', icon: '🌿', summary: 'Bypass loppers for branches up to 35 mm.' },
    { id: 'dalum-socket-set', name: 'Socket set', owner: 'theo', category: 'DIY', area: 'Dalum', icon: '🔧', summary: 'Metric sockets and extensions in a hard case.' },
    { id: 'dalum-grout-brush-kit', name: 'Grout brush kit', owner: 'anna', category: 'Cleaning', area: 'Dalum', icon: '🧽', summary: 'Three brushes for narrow grout lines and tile corners.' },
    { id: 'dalum-protective-corner-pads', name: 'Protective corner pads', owner: 'alma', category: 'Moving', area: 'Dalum', icon: '📦', summary: 'Set of twelve reusable pads for furniture edges.' },
    { id: 'dalum-seed-spreader', name: 'Seed spreader', owner: 'theo', category: 'Garden', area: 'Dalum', icon: '🌿', summary: 'Hand-pushed spreader for grass seed on small lawns.', unavailable: true },

    // Hjallese
    { id: 'hjallese-detail-sander', name: 'Detail sander', owner: 'karla', category: 'DIY', area: 'Hjallese', icon: '🔧', summary: 'Triangular pad for corners and narrow edges.' },
    { id: 'hjallese-bottom-bracket-tool-set', name: 'Bottom bracket tool set', owner: 'viggo', category: 'Bicycle', area: 'Hjallese', icon: '🚲', summary: 'Adapters for several common cartridge fittings.' },
    { id: 'hjallese-adjustable-carrying-straps', name: 'Adjustable carrying straps', owner: 'karla', category: 'Moving', area: 'Hjallese', icon: '📦', summary: 'Pair of padded straps for lifting bulky furniture.' },
    { id: 'hjallese-garden-sieve', name: 'Garden sieve', owner: 'viggo', category: 'Garden', area: 'Hjallese', icon: '🌿', summary: 'Metal sieve for removing stones from potting soil.' },
    { id: 'hjallese-bar-clamps', name: 'Bar clamps', owner: 'freja', category: 'DIY', area: 'Hjallese', icon: '🔧', summary: 'Four clamps for holding small woodworking projects.', unavailable: true },
    { id: 'hjallese-microfibre-mop', name: 'Microfibre mop', owner: 'karla', category: 'Cleaning', area: 'Hjallese', icon: '🧽', summary: 'Flat swivel mop with three washable pads.' },
    { id: 'hjallese-collapsible-utility-wagon', name: 'Collapsible utility wagon', owner: 'viggo', category: 'Moving', area: 'Hjallese', icon: '📦', summary: 'Folding wagon with large wheels for paths.' },
    { id: 'hjallese-bike-work-mat', name: 'Bike work mat', owner: 'freja', category: 'Bicycle', area: 'Hjallese', icon: '🚲', summary: 'Roll-up mat for catching oil and loose parts.' },
    { id: 'hjallese-soil-aerator', name: 'Soil aerator', owner: 'karla', category: 'Garden', area: 'Hjallese', icon: '🌿', summary: 'Manual hollow-tine aerator for compacted lawns.' },

    // Tarup
    { id: 'tarup-pole-pruner', name: 'Pole pruner', owner: 'liva', category: 'Garden', area: 'Tarup', icon: '🌿', summary: 'Telescoping manual pruner for high branches.' },
    { id: 'tarup-gutter-scoop-kit', name: 'Gutter scoop kit', owner: 'hugo', category: 'Cleaning', area: 'Tarup', icon: '🧽', summary: 'Flexible scoop and extendable handle for clearing leaves.' },
    { id: 'tarup-track-pump-with-gauge', name: 'Track pump with gauge', owner: 'liva', category: 'Bicycle', area: 'Tarup', icon: '🚲', summary: 'High-volume pump with a readable dial.' },
    { id: 'tarup-oscillating-multitool', name: 'Oscillating multitool', owner: 'hugo', category: 'DIY', area: 'Tarup', icon: '🔧', summary: 'Includes scraping and flush-cut blades.', unavailable: true },
    { id: 'tarup-stair-climbing-trolley', name: 'Stair-climbing trolley', owner: 'liva', category: 'Moving', area: 'Tarup', icon: '📦', summary: 'Three-wheel hubs help move boxes up steps.' },
    { id: 'tarup-garden-roller', name: 'Garden roller', owner: 'hugo', category: 'Garden', area: 'Tarup', icon: '🌿', summary: 'Fillable roller for levelling freshly seeded ground.', unavailable: true },
    { id: 'tarup-squeegee-set', name: 'Squeegee set', owner: 'liva', category: 'Cleaning', area: 'Tarup', icon: '🧽', summary: 'Two rubber blades and an extendable pole for windows.' },
    { id: 'tarup-cable-cutters', name: 'Cable cutters', owner: 'hugo', category: 'Bicycle', area: 'Tarup', icon: '🚲', summary: 'Cleanly cuts bicycle brake and gear cables.' },
    { id: 'tarup-rivet-gun', name: 'Rivet gun', owner: 'liva', category: 'DIY', area: 'Tarup', icon: '🔧', summary: 'Hand riveter with four interchangeable nozzles.' },
    { id: 'tarup-stackable-storage-tubs', name: 'Stackable storage tubs', owner: 'hugo', category: 'Moving', area: 'Tarup', icon: '📦', summary: 'Four lidded tubs for packing smaller items.' },
  ];

  const storageKey = 'naboskab-demo-v1';
  function dateIn(days, base = new Date()) {
    const date = new Date(base);
    date.setDate(date.getDate() + days);
    return date;
  }
  function seed() {
    return {
      loans: { ladder: dateIn(1).toISOString() },
      conversations: {
        sofie: [
          { mine: false, text: 'Hi Clara! How did you get on with the step ladder?' },
          { mine: true, text: 'It worked great. Can I drop it off after work tomorrow?' },
          { mine: false, text: 'Of course! Anytime after 17:00 works for me.' },
        ],
        jonas: [{ mine: false, text: 'The pressure washer is out this week. I’ll let you know when it’s back.' }],
      },
    };
  }


  function localData() {
    const sessionKey = 'naboskab-demo-resident';
    let cached;
    let actor = demoLoans.residentId;
    let memoryOnly = false;
    try {
      actor = sessionStorage.getItem(sessionKey) || actor;
    } catch { /* The selected resident can also live in this tab's memory. */ }

    function readStore() {
      let raw;
      if (!memoryOnly) {
        try {
          raw = localStorage.getItem(storageKey);
        } catch {
          memoryOnly = true;
        }
      }
      const source = raw ? JSON.parse(raw) : cached ? JSON.parse(JSON.stringify(cached)) : seed();
      return demoLoans.prepare(source, mockPeople, mockTools);
    }
    function writeStore(store) {
      if (!memoryOnly) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(store));
        } catch (error) {
          if (error.name !== 'SecurityError') throw error;
          memoryOnly = true;
        }
      }
      cached = store;
    }
    function selectActor(key) {
      actor = key;
      try { sessionStorage.setItem(sessionKey, key); } catch { /* In-memory session. */ }
    }
    function snapshot(store) {
      if (!Object.hasOwn(store.residents, actor)) selectActor(demoLoans.residentId);
      const resident = store.residents[actor];
      const people = Object.fromEntries(Object.entries(store.residents).map(([id, profile]) => [id, profile.name]));
      const tools = [...mockTools, ...store.listings];
      const ownIds = new Set(tools.filter((item) => item.owner === actor).map((item) => item.id));
      const bookings = store.bookings.filter((booking) => booking.borrower === actor);
      const conversations = {};
      for (const { from, to, text } of store.messages) {
        if (from !== actor && to !== actor) continue;
        const mine = from === actor;
        (conversations[mine ? to : from] ??= []).push({ mine, text });
      }
      const areaToolIds = new Set(tools.filter((tool) => tool.area === resident.area).map((tool) => tool.id));
      const state = {
        resident, residents: store.residents, bookings, conversations, calendarBookings: store.bookings,
        loans: Object.fromEntries(bookings.filter((item) => item.status === 'active').map((item) => [item.toolId, item.end + 'T23:59:59'])),
        lending: store.bookings.filter((item) => ownIds.has(item.toolId)),
        history: store.history.filter((item) => item.borrower === actor || ownIds.has(item.toolId)),
        claims: store.history.filter((item) => item.damage && areaToolIds.has(item.toolId)),
        fundBalance: demoLoans.fundBalance(store, resident.area, tools),
        listings: store.listings.filter((item) => item.owner === actor),
        demoBusyUntil: store.demoBusyUntil, memoryOnly,
      };
      return { people, tools, state, viewer: { id: actor, name: resident.name } };
    }
    // Serialize writes from two resident tabs and run conflict checks against the latest bookings.
    function locked(task) {
      return navigator.locks?.request ? navigator.locks.request(storageKey, task) : Promise.resolve().then(task);
    }
    function change(action, input) {
      return locked(() => {
        const store = readStore();
        const newActor = demoLoans.apply(store, [...mockTools, ...store.listings], actor, action, input);
        writeStore(store);
        if (newActor) selectActor(newActor);
        return snapshot(store);
      });
    }
    return {
      async load() {
        return locked(() => {
          const store = readStore();
          if (!cached) writeStore(store);
          return snapshot(store);
        });
      },
      async switchResident(key) {
        const store = readStore();
        if (!Object.hasOwn(store.residents, key)) throw new Error('Choose an existing demo resident.');
        selectActor(key);
        return snapshot(store);
      },
      updateDemo: change,
      sendMessage: (to, text) => change('message', { to, text }),
    };
  }

  function serverData(baseUrl) {
    const base = baseUrl.replace(/\/+$/, '');
    async function request(path, body) {
      const options = { headers: { Accept: 'application/json' } };
      if (body !== undefined) {
        options.method = 'POST';
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
      }
      const response = await fetch(base + path, options);
      if (!response.ok) throw new Error('Server request failed (' + response.status + ').');
      return response.json();
    }
    return {
      load: () => request('/bootstrap'),
      borrow: (toolId) => request('/loans/borrow', { toolId }),
      returnLoan: (toolId) => request('/loans/return', { toolId }),
      sendMessage: (owner, text) => request('/messages', { owner, text }),
    };
  }

  const baseUrl = document.querySelector('meta[name="naboskab-api"]').content.trim();
  return naboskabConfig.supabaseUrl || naboskabConfig.supabasePublishableKey
    ? supabaseData(naboskabConfig)
    : baseUrl ? serverData(baseUrl) : localData();
})();
