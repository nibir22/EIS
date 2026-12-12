'use strict';

const pickupAreas = ['Odense C', 'Skibhus', 'Bolbro', 'Dalum', 'Hjallese', 'Tarup'];
const toolIcons = { DIY: '🔧', Garden: '🌱', Cleaning: '🧼', Bicycle: '🚲', Moving: '📦' };

function supabaseData({ supabaseUrl, supabasePublishableKey }) {
  let clientPromise;
  let current;
  async function client() {
    if (!supabaseUrl || !supabasePublishableKey.startsWith('sb_publishable_')) {
      throw new Error('Set the Supabase project URL and publishable key in config.js.');
    }
    clientPromise ??= import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm')
      .then(({ createClient }) => createClient(supabaseUrl, supabasePublishableKey))
      .catch((error) => {
        clientPromise = undefined;
        throw error;
      });
    return clientPromise;
  }
  async function read(request) {
    const { data, error } = await request;
    if (error) throw error;
    return data;
  }
  async function load() {
    const db = await client();
    const { session } = await read(db.auth.getSession());
    if (!session) {
      current = undefined;
      return null;
    }
    const { user } = await read(db.auth.getUser());
    const profiles = await read(db.from('naboskab_profiles').select('id,display_name').order('id'));
    let profile = profiles.find(({ id }) => id === user.id);
    if (!profile) {
      const metadataName = user.user_metadata?.display_name;
      const name = typeof metadataName === 'string' ? metadataName.trim().slice(0, 80) : '';
      const { error } = await db.from('naboskab_profiles').insert({ display_name: name || 'Neighbour' });
      if (error && error.code !== '23505') throw error;
      profile = await read(db.from('naboskab_profiles').select('id,display_name').eq('id', user.id).single());
    }
    const people = Object.fromEntries([...profiles, profile].map(({ id, display_name }) => [id, display_name]));
    const [catalog, loans, messages] = await Promise.all([
      read(db.rpc('naboskab_catalog')),
      read(db.from('naboskab_loans').select('tool_id,due_at')),
      read(db.from('naboskab_messages').select('sender_id,recipient_id,body').order('id')),
    ]);
    const conversations = {};
    for (const { sender_id, recipient_id, body } of messages) {
      const mine = sender_id === user.id;
      (conversations[mine ? recipient_id : sender_id] ??= []).push({ mine, text: body });
    }
    current = {
      viewer: { id: user.id, name: profile.display_name },
      people,
      tools: catalog.map(({ owner_id, ...tool }) => ({ ...tool, owner: owner_id, icon: toolIcons[tool.category] })),
      state: { loans: Object.fromEntries(loans.map(({ tool_id, due_at }) => [tool_id, due_at])), conversations },
    };
    return current;
  }
  return {
    load,
    async signIn(email, password) {
      const db = await client();
      await read(db.auth.signInWithPassword({ email, password }));
    },
    async signUp(email, password, name, emailRedirectTo) {
      const db = await client();
      const { session } = await read(db.auth.signUp({
        email, password, options: { data: { display_name: name }, emailRedirectTo },
      }));
      return Boolean(session);
    },
    async signOut() {
      const db = await client();
      await read(db.auth.signOut({ scope: 'local' }));
      current = undefined;
    },
    async borrow(toolId) {
      const db = await client();
      const { due_at } = await read(db.from('naboskab_loans').insert({ tool_id: toolId }).select('due_at').single());
      current.state.loans[toolId] = due_at;
      return current;
    },
    async returnLoan(toolId) {
      const db = await client();
      await read(db.from('naboskab_loans').delete().eq('tool_id', toolId));
      delete current.state.loans[toolId];
      const tool = current.tools.find(({ id }) => id === toolId);
      if (tool) tool.unavailable = false;
      return current;
    },
    async sendMessage(owner, text) {
      const db = await client();
      await read(db.from('naboskab_messages').insert({ recipient_id: owner, body: text }));
      (current.state.conversations[owner] ??= []).push({ mine: true, text });
      return current;
    },
    async listTool(tool) {
      const db = await client();
      const row = await read(db.from('naboskab_tools').insert(tool).select('id').single());
      current.tools.push({ ...tool, id: row.id, owner: current.viewer.id, icon: toolIcons[tool.category] });
      return current;
    },
  };
}
