import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js?v=10';
import { templateRows } from './template.js?v=10';

// Екі жүзеге асыру бірдей интерфейспен: Supabase (нақты) және localStorage (демо).
// Әр адам тек өз деректерін көреді.
export async function createStore() {
  // ?demo — тіркелусіз байқап көру (деректер тек осы браузерде)
  const demo = new URLSearchParams(location.search).has('demo');
  if (!demo && SUPABASE_URL && SUPABASE_ANON_KEY) return createSupabaseStore();
  return createLocalStore();
}

const ERRORS = {
  already_advanced: 'Ай әлдеқашан ауысқан — бет жаңартылды',
  has_progress: 'Жаңа айда белгілер қойылып қойған — қайтаруға болмайды',
  has_new_tasks: 'Жаңа айда тапсырма қосылған — алдымен соны өшіріңіз',
  cannot_undo: 'Қайтаруға болмайды',
  'Invalid login credentials': 'Email немесе құпиясөз қате',
  'User already registered': 'Бұл email бұрын тіркелген — «Кіру» арқылы кіріңіз',
  'email_address_invalid': 'Email дұрыс емес',
  'Email address': 'Email дұрыс емес',
};

export function errorText(err) {
  const msg = err?.message || String(err);
  for (const [key, text] of Object.entries(ERRORS)) if (msg.includes(key)) return text;
  if (/password/i.test(msg) && /6/.test(msg)) return 'Құпиясөз кемінде 6 таңба болуы керек';
  if (/fetch|network/i.test(msg)) {
    // Интернет бар, бірақ сервер жауап бермесе — мәселе біз жақта
    return navigator.onLine === false
      ? 'Интернет байланысын тексеріңіз'
      : 'Сервер уақытша жауап бермей тұр. Біраздан кейін қайталап көріңіз';
  }
  return msg;
}

const normEmail = (email) => email.trim().toLowerCase();

export function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// ---------------------------------------------------------------- Supabase

async function createSupabaseStore() {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true },
  });
  const check = ({ data, error }) => {
    if (error) throw error;
    return data;
  };

  async function getUser() {
    const { data } = await sb.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    const rows = check(await sb.from('profiles').select('login, display_name').eq('user_id', user.id));
    const p = rows[0];
    return { id: user.id, login: user.email, name: p?.display_name || '', ready: !!p };
  }

  return {
    demo: false,
    getUser,
    async signIn(login, password) {
      check(await sb.auth.signInWithPassword({ email: normEmail(login), password }));
      return getUser();
    },
    async signUp(login, name, password) {
      const data = check(await sb.auth.signUp({ email: normEmail(login), password }));
      if (!data.session) throw new Error('Supabase-те "Confirm email" өшірілмеген (README қараңыз)');
      const user = await getUser();
      return { ...user, name };
    },
    async initAccount(login, name, label, template, offset) {
      check(await sb.rpc('init_account', { p_login: login, p_name: name, p_label: label, p_template: false, p_offset: offset }));
      if (template) {
        const rows = templateRows().map((r) => ({ ...r, base_month: Math.max(1, r.base_month + offset), start_period: 1 }));
        check(await sb.from('tasks').insert(rows));
      }
      return getUser();
    },
    async signOut() {
      await sb.auth.signOut();
    },
    async loadMeta() {
      const [periods, state, tasks] = await Promise.all([
        sb.from('periods').select('id, label').order('id'),
        sb.from('app_state').select('current_period').maybeSingle(),
        sb.from('tasks').select('*').order('sort_order').order('id'),
      ]);
      return { periods: check(periods), current: check(state)?.current_period, tasks: check(tasks) };
    },
    async loadProgress(periodId) {
      return check(await sb.from('progress').select('*').eq('period_id', periodId));
    },
    async setProgress(taskId, periodId, patch) {
      check(await sb.from('progress').upsert({ task_id: taskId, period_id: periodId, ...patch }));
    },
    async addTasks(rows) {
      return check(await sb.from('tasks').insert(rows).select());
    },
    async updateTasks(ids, patch) {
      check(await sb.from('tasks').update(patch).in('id', ids));
    },
    async removeTask(taskId, periodId) {
      check(await sb.rpc('remove_task', { p_task: taskId, p_period: periodId }));
    },
    async renamePeriod(id, label) {
      check(await sb.from('periods').update({ label }).eq('id', id));
    },
    async advance(fromId, label) {
      return check(await sb.rpc('advance_period', { p_from: fromId, p_label: label }));
    },
    async undoAdvance(fromId) {
      return check(await sb.rpc('undo_advance', { p_from: fromId }));
    },
    subscribe(userId, onChange) {
      const ch = sb.channel('my-changes');
      for (const table of ['progress', 'tasks', 'app_state', 'periods']) {
        ch.on('postgres_changes', { event: '*', schema: 'public', table, filter: `user_id=eq.${userId}` }, onChange);
      }
      ch.subscribe();
    },
  };
}

// ---------------------------------------------------------------- Демо (localStorage)

function createLocalStore() {
  const USER_KEY = 'metodika-demo-user';
  const dbKey = (login) => `metodika-demo-v3:${login}`;
  const read = (k) => {
    try { return JSON.parse(localStorage.getItem(k)); } catch { return null; }
  };
  const write = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* жеке терезе */ }
  };

  let user = read(USER_KEY);
  let db = user ? read(dbKey(user.login)) : null;
  const save = () => write(dbKey(user.login), db);
  const fail = (code) => { throw new Error(code); };

  function login(l, name) {
    const key = l.trim().toLowerCase();
    db = read(dbKey(key));
    user = { id: 'demo-' + key, login: key, name: db?.profile?.name || name || l.trim(), ready: !!db };
    write(USER_KEY, user);
    return user;
  }

  return {
    demo: true,
    async getUser() { return user; },
    async signIn(l) { return login(l); },
    async signUp(l, name) { return login(l, name); },
    async initAccount(l, name, label, template, offset) {
      if (!db) {
        db = {
          profile: { name },
          periods: [{ id: 1, label }],
          current_period: 1,
          tasks: template
            ? templateRows().map((r, i) => ({ ...r, id: i + 1, base_month: Math.max(1, r.base_month + offset), start_period: 1, end_period: null }))
            : [],
          progress: [],
        };
        db.nextId = db.tasks.length + 1;
        save();
      }
      user = { ...user, name, ready: true };
      write(USER_KEY, user);
      return user;
    },
    async signOut() { user = null; db = null; write(USER_KEY, null); },
    async loadMeta() {
      return {
        periods: db.periods,
        current: db.current_period,
        tasks: [...db.tasks].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id),
      };
    },
    async loadProgress(periodId) {
      return db.progress.filter((p) => p.period_id === periodId);
    },
    async setProgress(taskId, periodId, patch) {
      let row = db.progress.find((p) => p.task_id === taskId && p.period_id === periodId);
      if (!row) {
        row = { task_id: taskId, period_id: periodId, done: 0, kzh: false, pf: false };
        db.progress.push(row);
      }
      Object.assign(row, patch, { updated_at: new Date().toISOString() });
      save();
    },
    async addTasks(rows) {
      const added = rows.map((r) => ({ id: db.nextId++, end_period: null, ...r }));
      db.tasks.push(...added);
      save();
      return added;
    },
    async updateTasks(ids, patch) {
      db.tasks.forEach((t) => { if (ids.includes(t.id)) Object.assign(t, patch); });
      save();
    },
    async removeTask(taskId, periodId) {
      const t = db.tasks.find((t) => t.id === taskId);
      if (!t) return;
      if (t.start_period >= periodId) {
        db.tasks = db.tasks.filter((x) => x.id !== taskId);
        db.progress = db.progress.filter((p) => p.task_id !== taskId);
      } else {
        db.progress = db.progress.filter((p) => !(p.task_id === taskId && p.period_id >= periodId));
        t.end_period = periodId;
      }
      save();
    },
    async renamePeriod(id, label) {
      const p = db.periods.find((p) => p.id === id);
      if (p) p.label = label;
      save();
    },
    async advance(fromId, label) {
      if (db.current_period !== fromId) fail('already_advanced');
      db.periods.push({ id: fromId + 1, label });
      db.current_period = fromId + 1;
      save();
      return fromId + 1;
    },
    async undoAdvance(fromId) {
      if (db.current_period !== fromId || fromId <= 1) fail('cannot_undo');
      if (db.progress.some((p) => p.period_id === fromId && (p.done > 0 || p.kzh || p.pf))) fail('has_progress');
      if (db.tasks.some((t) => t.start_period === fromId)) fail('has_new_tasks');
      db.progress = db.progress.filter((p) => p.period_id !== fromId);
      db.tasks.forEach((t) => { if (t.end_period === fromId) t.end_period = null; });
      db.periods = db.periods.filter((p) => p.id !== fromId);
      db.current_period = fromId - 1;
      save();
      return fromId - 1;
    },
    subscribe() {},
  };
}
