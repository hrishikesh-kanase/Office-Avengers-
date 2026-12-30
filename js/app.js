/* Office Avengers — application logic */
(() => {
  'use strict';

  /* ---------------------------------------------------------------- consts */
  const CATEGORIES = {
    ironman: { key: 'ironman', label: 'Iron Man', short: 'Iron Man', icon: '🦾', img: 'assets/heroes/ironman.jpg?v=2', desc: 'Saved, helped & educated you' },
    captain: { key: 'captain', label: 'Captain America', short: 'Cap', icon: '🛡️', img: 'assets/heroes/captain.jpg?v=3', desc: 'Your Guardian who protects you' },
    hulk: { key: 'hulk', label: 'Hulk', short: 'Hulk', icon: '💚', img: 'assets/heroes/hulk.jpg?v=2', desc: 'Your buddy for crucial fights' },
    spiderman: { key: 'spiderman', label: 'Spider-Man', short: 'Spidey', icon: '🕷️', img: 'assets/heroes/spiderman.jpg?v=2', desc: 'Your all-time Best Buddy' },
    strange: { key: 'strange', label: 'Doctor Strange', short: 'Strange', icon: '🌀', img: 'assets/heroes/strange.jpg?v=1', desc: 'Magical power to turn impossible into possible' },
    blackwidow: { key: 'blackwidow', label: 'Black Widow', short: 'Widow', icon: '🕸️', img: 'assets/heroes/black-widow.jpg?v=2', desc: 'Completes tasks in adverse conditions & always ready for any worst situation' },
    shuri: { key: 'shuri', label: 'Shuri', short: 'Shuri', icon: '🐆', img: 'assets/heroes/shuri.jpg?v=1', desc: 'Tech-savvy genius who suggests better ideas even to seniors' },
    gift: { key: 'gift', label: 'Secret Hero Gift', short: 'Secret Gift', icon: '🎁', desc: 'Anonymous · Scarlet Witch, Black Widow (boys) or Thor (girls)' },
  };
  const LEGACY_CATS = {
    team: { key: 'team', label: 'Your Team', short: 'Team', icon: '👥', desc: 'Legacy team nomination' },
    floor: { key: 'floor', label: 'Your Office Floor', short: 'Floor', icon: '🏢', desc: 'Legacy floor nomination' },
    guardian: { key: 'guardian', label: 'Your Guardian', short: 'Guardian', icon: '🛡️', desc: 'Legacy guardian nomination' },
    secret: { key: 'secret', label: 'Secret Santa', short: 'Secret', icon: '🤫', desc: 'Legacy private encrypted note' },
  };
  const CAT_KEYS = Object.keys(CATEGORIES);
  const catInfo = (k) => CATEGORIES[k] || LEGACY_CATS[k] || { key: k, label: k, short: k, icon: '⚡', desc: '' };

  const SECRET_GIFTS = {
    scarlet_witch: {
      key: 'scarlet_witch',
      label: 'Scarlet Witch',
      icon: '🔮',
      img: 'assets/heroes/scarlet-witch.jpg?v=2',
      audience: 'For Boys',
      audCls: 'boys',
      tagline: 'Life too peaceful? Sending chaos magic!',
      burstColors: ['#a855f7', '#e11d48'],
      reasons: [
        '😴 Life’s been too peaceful lately',
        '🎬 Needs a blockbuster plot twist',
        '💻 All work, zero drama in 2026',
        '🔮 Time to rewrite reality in 2027',
      ],
      autoMsg: "Hey [Recipient Name]! A Secret Avenger noticed your life needs a little more chaos magic and excitement in 2027—so they officially gifted you Scarlet Witch! 🔮✨ Side effects include zero boring weekends, dramatic plot twists, and finally someone who can rewrite your schedule. Happy New Year 2027—good luck guessing who sent this! 😂",
    },
    black_widow: {
      key: 'black_widow',
      label: 'Black Widow',
      icon: '🕸️',
      img: 'assets/heroes/black-widow.jpg?v=2',
      audience: 'For Boys',
      audCls: 'boys',
      tagline: 'Solo mission too long? Sending backup!',
      burstColors: ['#38bdf8', '#f43f5e'],
      reasons: [
        '🕶️ Running solo missions way too long',
        '🔥 Needs elite action & excitement',
        '🎯 Too quiet — activating undercover fun',
        '😎 Needs a cool partner-in-crime',
      ],
      autoMsg: "Mission Briefing, [Recipient Name]! A Secret Avenger saw you flying solo all year and decided 2027 needs serious action—you’ve been gifted Black Widow! 🕸️🔥 Classified sender, zero clues, 100% upgrade to your New Year excitement. Stay sharp, Agent! 😎🎆",
    },
    thor: {
      key: 'thor',
      label: 'Thor',
      icon: '🔨',
      img: 'assets/heroes/thor.jpg?v=2',
      audience: 'For Girls',
      audCls: 'girls',
      tagline: 'Skip Prince Charming — sent a God!',
      burstColors: ['#38bdf8', '#f5b942'],
      reasons: [
        '🔨 Sent a God instead of a Prince',
        '⚡ Deserves thunderous 2027 excitement',
        '👑 Too iconic for boring weekends',
        '🌈 Needs a dramatic Bifrost entrance',
      ],
      autoMsg: "By the power of Asgard, [Recipient Name]! A Secret Avenger decided your 2027 deserves royal sparks, epic adventures, and a little thunder—so they officially gifted you Thor! 🔨⚡ Warning: may arrive via Bifrost with dramatic hair flips and loud entrances. Happy New Year 2027—try guessing who summoned him! 😂🎆",
    },
  };
  const GIFT_KEYS = Object.keys(SECRET_GIFTS);
  const SHIELD_TRACE_HTML = `<div class="shield-trace">🕵️ S.H.I.E.L.D. Sender Trace: <b>0% clues found</b> · Classified Level 10 — even Admin can’t see who sent this! 🔒</div>`;
  const secretGiftMessageFor = (giftKey, recipientName) => {
    const g = SECRET_GIFTS[giftKey] || SECRET_GIFTS.scarlet_witch;
    return g.autoMsg.replace(/\[Recipient Name\]/g, recipientName || '[Recipient Name]');
  };

  const HERO_MESSAGES = {
    ironman: "Hey [Recipient Name], [Sender Name] nominates you as our Iron Man! Just like Tony Stark steps up when things get tough, you've been our shield and support throughout the year, always ready to lend a hand and guide us through challenges. Thank you for being our strength. Wishing you a powerful and successful New Year!",
    captain: "Hey [Recipient Name], [Sender Name] nominates you as our Captain America! Just like him, you are our steadfast guardian—always standing tall, protecting the team, and leading us through tough times. Thank you for your loyalty and courage. Wishing you a great New Year!",
    hulk: "Hey [Recipient Name], [Sender Name] nominates you as our Hulk! When the pressure is on and things get critical, you are the unstoppable force that keeps us going. Thank you for your strength and support. Wishing you a powerful and victorious New Year!",
    spiderman: "Hey [Recipient Name], [Sender Name] nominates you as our Spider-Man! Just like the friendly neighborhood hero, you are the best buddy we can always count on, ready to lend a hand, share a laugh, and brighten our days. Thank you for being our friend. Wishing you a fun and super New Year!",
    strange: "Hey [Recipient Name], [Sender Name] nominates you as our Doctor Strange! Whenever challenges arise, you bring your unique magic to turn problems into solutions and guide us forward. Thank you for your wisdom and support. Wishing you a magical and extraordinary New Year!",
    blackwidow: "Hey [Recipient Name], [Sender Name] nominates you as our Black Widow! With your sharp mind, unmatched skills, and calm strength, you always keep everything under control and guide us through any challenge. Thank you for being our stealthy protector. Wishing you a powerful and triumphant New Year!",
    shuri: "Hey [Recipient Name], [Sender Name] nominates you as our Shuri! With your brilliant mind, cutting-edge tech skills, and game-changing ideas that inspire even the seniors, you keep our whole team ahead of the curve. Thank you for your innovation and brilliance. Wishing you a smart and unstoppable New Year!",
  };
  const heroMessageFor = (category, recipientName, senderName) => {
    const tpl = HERO_MESSAGES[category];
    if (!tpl) return '';
    return tpl
      .replace(/\[Recipient Name\]/g, recipientName || '[Recipient Name]')
      .replace(/\[Sender Name\]/g, senderName || '[Sender Name]');
  };
  const nominationDisplay = (n) => {
    if (n.isSecret) {
      const info = secretInfo(n);
      return {
        primary: info?.text || nomMessage(n),
        extra: info?.extra || '',
        reason: info?.reason || '',
      };
    }
    if (!HERO_MESSAGES[n.category]) return { primary: nomMessage(n), extra: '', reason: '' };
    const heroMsg = heroMessageFor(n.category, empOrGhost(n.toEmail).name, empOrGhost(n.fromEmail).name);
    const raw = String(n.message || '').trim();
    return raw && raw !== heroMsg ? { primary: heroMsg, extra: raw, reason: '' } : { primary: heroMsg, extra: '', reason: '' };
  };

  const QUICK_NOTES_BY_CAT = {
    ironman: [
      'Happy New Year 2027! You saved the day & taught me so much this year — genius-level help! 🦾🎆',
      'Thanks for always having the smartest fix ready. Happy 2027, my Iron Man! ⚡',
      'Grateful for your patience and guidance all year — cheers to a brilliant 2027! ✨',
    ],
    captain: [
      'Happy New Year 2027! You’re my shield & Guardian — thanks for always having my back! 🛡️🎆',
      'I could do this all day thanks to your leadership. Happy 2027, Captain! 🫡',
      'Thank you for looking out for me every single time — wishing you an epic 2027! ⭐',
    ],
    hulk: [
      'Happy New Year 2027! Whenever deadlines went crazy, you smashed through with me! 💚🎆',
      'Best crisis buddy ever — glad you’re on my side in crucial battles! Happy 2027! 🔥',
      'Zero panic when you’re around — let’s crush 2027 together! 💪',
    ],
    spiderman: [
      'Happy New Year 2027! Friendly neighborhood best buddy — you made office life fun! 🕷️🎆',
      'Always one message away when I need a laugh or a hand. Happy 2027, Spidey! ⚡',
      'Best teammate & buddy I could ask for — swinging into 2027 with gratitude! 🥂',
    ],
    strange: [
      'Happy New Year 2027! You have the magical power to turn impossible tasks into possible — pure sorcery! 🌀🎆',
      '14,000,605 possibilities and you always find the winning one! Happy 2027, Doctor Strange! ✨',
      'Whenever a task feels impossible, you somehow make magic happen — cheers to an unstoppable 2027! ⚡',
    ],
    blackwidow: [
      'Happy New Year 2027! No matter how tough the situation gets, you stay calm, prepared & deliver every time! 🕸️🎆',
      'Always ready for the worst-case scenario and still crushing every deadline — Happy 2027, Black Widow! ⚡',
      'Unstoppable under pressure and always two steps ahead — wishing you a fearless 2027! 🔥',
    ],
    shuri: [
      'Happy New Year 2027! Brilliant mind, sharpest tech skills & always bringing game-changing ideas even for seniors! 🐆🎆',
      'Wakanda-level innovation every day — thanks for keeping our team ahead with the latest tech! Happy 2027, Shuri! ✨',
      'Smartest ideas in the room and always ready to upgrade how we work — cheers to an iconic 2027! ⚡',
    ],
    gift: [
      'Happy New Year 2027! Catch this secret hero drop — guess who?! 😂🎁',
      'A little anonymous multiverse chaos to kick off your 2027! ⚡🔮',
      'You’re worthy of this mystery drop — Happy New Year 2027 from a secret Avenger! 🎆',
    ],
  };

  const EMOJIS = ['⚡', '🔥', '🎆', '❤️', '😂', '🥂'];
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const SHOWN_KEY = 'officeAvengers.v1.shown';
  const SUPER_ADMIN_EMAILS = new Set(['hrishikesh.k@quickinsure.co.in']);
  const isSuperAdmin = () => !!(state.me && (state.me.isSuperAdmin || SUPER_ADMIN_EMAILS.has(norm(state.me.email))));
  const isAdmin = () => !!(state.me && (isSuperAdmin() || state.me.isAdmin || state.me.accessRole === 'admin'));
  const nominationScope = () => {
    const s = String(state.settings.nominationScope || state.company?.nominationScope || 'both').toLowerCase();
    return s === 'team' || s === 'all' || s === 'both' ? s : 'both';
  };
  const roleBadge = (emp) => {
    if (emp?.isSuperAdmin || SUPER_ADMIN_EMAILS.has(norm(emp?.email))) {
      return '<span class="role-badge role-super">👑 Super Admin</span>';
    }
    if (emp?.isAdmin || emp?.accessRole === 'admin') {
      return '<span class="role-badge role-admin">🛡️ Admin</span>';
    }
    return '<span class="role-badge role-teammate">👤 Teammate</span>';
  };

  const state = {
    me: null,
    company: null,
    companies: [],
    employees: [],
    nominations: [],
    replies: [],
    settings: {},
    adminCompanyId: null,
    adminCompany: null,
    adminEmployees: [],
    adminNominations: [],
    adminReplies: [],
    adminSettings: {},
    mode: 'single',
    category: 'ironman',
    giftHero: 'scarlet_witch',
    giftReason: SECRET_GIFTS.scarlet_witch.reasons[0],
    teamOnly: false,
    selected: null,
    multi: new Map(),
    search: '',
    drawerTab: 'received',
    mobileView: 'nominate',
    replyTarget: null,
    replyEmoji: EMOJIS[0],
    pendingImport: null,
    editingEmp: null,
  };
  let introTimers = [];
  let empIndex = new Map();
  const displayEmail = (e) => (String(e || '').startsWith('mobile:') ? '—' : String(e || ''));
  const normPhone = (v) => String(v || '').replace(/\D/g, '');
  const secretPlaintext = new Map();
  const SECRET_SALT = new TextEncoder().encode('Quickinsure-OfficeSanta-v2-SecretSalt');
  const bytesToB64 = (bytes) => {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  };
  const b64ToBytes = (b64) => {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  };
  async function deriveSecretKey(toEmail, nomId, usage) {
    const enc = new TextEncoder();
    const material = await crypto.subtle.importKey(
      'raw',
      enc.encode(`office-santa-secret::${norm(toEmail)}::${nomId}`),
      'PBKDF2',
      false,
      ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: SECRET_SALT, iterations: 100000, hash: 'SHA-256' },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      [usage]
    );
  }
  function xorBytes(bytes, keyStr) {
    const k = new TextEncoder().encode(keyStr);
    const out = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) out[i] = bytes[i] ^ k[i % k.length];
    return out;
  }
  async function encryptSecret(text, toEmail, nomId) {
    const data = new TextEncoder().encode(String(text || ''));
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const key = await deriveSecretKey(toEmail, nomId, 'encrypt');
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data));
      return { v: 1, alg: 'AES-GCM', iv: bytesToB64(iv), ct: bytesToB64(ct) };
    }
    const keyStr = `office-santa-secret::${norm(toEmail)}::${nomId}`;
    return { v: 1, alg: 'OBF', ct: bytesToB64(xorBytes(data, keyStr)) };
  }
  async function decryptSecret(payload, toEmail, nomId) {
    if (!payload || !payload.ct) return null;
    try {
      if (payload.alg === 'AES-GCM') {
        if (typeof crypto === 'undefined' || !crypto.subtle) return null;
        const key = await deriveSecretKey(toEmail, nomId, 'decrypt');
        const pt = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: b64ToBytes(payload.iv) },
          key,
          b64ToBytes(payload.ct)
        );
        return new TextDecoder().decode(pt);
      }
      if (payload.alg === 'OBF') {
        const keyStr = `office-santa-secret::${norm(toEmail)}::${nomId}`;
        return new TextDecoder().decode(xorBytes(b64ToBytes(payload.ct), keyStr));
      }
    } catch (_) {
      return null;
    }
    return null;
  }
  async function decryptMySecrets() {
    secretPlaintext.clear();
    if (!state.me) return;
    const mine = state.nominations.filter((n) => n.isSecret && isMe(n.toEmail) && n.encryptedMessage);
    for (const n of mine) {
      const plain = await decryptSecret(n.encryptedMessage, n.toEmail, n.id);
      if (plain == null) continue;
      let parsed = null;
      if (plain.startsWith('{')) {
        try {
          const obj = JSON.parse(plain);
          if (obj && obj.v === 2 && typeof obj.text === 'string') {
            parsed = {
              v: 2,
              giftHero: SECRET_GIFTS[obj.giftHero] ? obj.giftHero : null,
              reason: typeof obj.reason === 'string' ? obj.reason : '',
              text: obj.text,
              extra: typeof obj.extra === 'string' ? obj.extra : '',
            };
          }
        } catch (_) {
          parsed = null;
        }
      }
      secretPlaintext.set(n.id, parsed || { v: 1, giftHero: null, text: plain });
    }
  }
  const secretInfo = (n) => (n && n.isSecret && isMe(n.toEmail) ? secretPlaintext.get(n.id) || null : null);
  const nomMessage = (n) => {
    if (!n.isSecret) return n.message;
    if (!isMe(n.toEmail)) return '';
    return secretInfo(n)?.text || '🔒 Unable to decrypt secret message.';
  };
  const giftBadge = (n) => {
    const gKey = secretInfo(n)?.giftHero;
    const g = gKey && SECRET_GIFTS[gKey];
    return g ? `<span class="secret-badge">${g.icon} Gifted: ${esc(g.label)}</span>` : '';
  };

  /* --------------------------------------------------------------- helpers */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const norm = (e) => String(e || '').trim().toLowerCase();
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const byEmail = (e) => empIndex.get(norm(e));
  const isMe = (e) => state.me && norm(e) === norm(state.me.email);
  const firstName = (n) => String(n || '').split(/\s+/)[0];
  const ghost = (email) => ({ empId: '', name: email, email, team: '—', floor: '—', role: '', manager: '', doj: '' });
  const empOrGhost = (e) => byEmail(e) || ghost(e);

  function initials(name) {
    return String(name || '?').split(/[\s.]+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
  }
  function colorFor(str) {
    let h = 0;
    for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const hues = [350, 5, 20, 140, 160, 200, 260, 30, 330];
    return `hsl(${hues[h % hues.length]} 58% ${38 + (h % 10)}%)`;
  }
  function avatar(emp, cls = '') {
    return `<span class="avatar ${cls}" style="background:${colorFor(emp.email)}" aria-hidden="true">${esc(initials(emp.name))}</span>`;
  }
  function timeAgo(iso) {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 45) return 'just now';
    if (s < 3600) return `${Math.round(s / 60)}m ago`;
    if (s < 86400) return `${Math.round(s / 3600)}h ago`;
    if (s < 86400 * 7) return `${Math.round(s / 86400)}d ago`;
    return new Date(iso).toLocaleDateString();
  }
  const fullTime = (iso) => new Date(iso).toLocaleString();
  const catPill = (k) => {
    const c = catInfo(k);
    return `<span class="cat-pill ${esc(k)}">${c.icon} ${esc(c.label)}</span>`;
  };

  function toast(msg, type = 'success', ms = 3800) {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 320);
    }, ms);
  }

  function download(filename, content, mime = 'text/csv;charset=utf-8') {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function toCSV(rows) {
    const cell = (v) => {
      const s = String(v ?? '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    return '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
  }

  const shownSet = new Set(JSON.parse(sessionStorage.getItem(SHOWN_KEY) || '[]'));
  const saveShown = () => sessionStorage.setItem(SHOWN_KEY, JSON.stringify([...shownSet]));

  /* ----------------------------------------------------------------- data */
  async function refresh() {
    const viewer = state.me ? state.me.email : await DataStore.getSession();
    const res = await DataStore.loadAll(viewer || '');
    const employees = res.employees || [];
    const nominations = res.nominations || [];
    const replies = res.replies || [];
    const settings = res.settings || {};
    Object.assign(state, {
      employees,
      nominations,
      replies,
      settings,
      company: res.company || state.company,
      companies: Array.isArray(res.companies) ? res.companies : state.companies,
    });
    empIndex = new Map(employees.map((e) => [norm(e.email), e]));
    if (res.viewerEmployee) state.me = res.viewerEmployee;
    else if (state.me) state.me = byEmail(state.me.email) || null;
    if (isAdmin() && !state.adminCompanyId && state.company) {
      state.adminCompanyId = state.company.id;
    }
    if (isAdmin() && state.company && state.adminCompanyId === state.company.id) {
      state.adminCompany = state.company;
      state.adminEmployees = employees;
      state.adminNominations = nominations;
      state.adminReplies = replies;
      state.adminSettings = settings;
    }
    await decryptMySecrets();
  }

  async function loadAdminCompany(companyId) {
    if (!isAdmin() || !state.me) return;
    const targetId = companyId || state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
    const res = await DataStore.loadAll(state.me.email, targetId);
    state.adminCompanyId = res.company?.id || targetId;
    state.adminCompany = res.company || null;
    state.adminEmployees = res.employees || [];
    state.adminNominations = res.nominations || [];
    state.adminReplies = res.replies || [];
    state.adminSettings = res.settings || {};
    if (Array.isArray(res.companies)) state.companies = res.companies;
    if (state.company && state.adminCompanyId === state.company.id) {
      state.company = res.company;
      state.employees = state.adminEmployees;
      state.nominations = state.adminNominations;
      state.replies = state.adminReplies;
      state.settings = state.adminSettings;
      empIndex = new Map(state.employees.map((e) => [norm(e.email), e]));
      await decryptMySecrets();
    }
    renderAdminCompanyBar();
  }

  const adminByEmail = (e) => state.adminEmployees.find((x) => norm(x.email) === norm(e));
  const adminEmpOrGhost = (e) => adminByEmail(e) || ghost(e);
  function adminLeaderboard() {
    const counts = new Map();
    for (const n of state.adminNominations) counts.set(norm(n.toEmail), (counts.get(norm(n.toEmail)) || 0) + 1);
    return [...counts.entries()]
      .filter(([email]) => adminByEmail(email))
      .map(([email, count]) => ({ emp: adminByEmail(email), count }))
      .sort((a, b) => b.count - a.count || a.emp.name.localeCompare(b.emp.name));
  }

  const receivedNoms = () =>
    state.nominations.filter((n) => isMe(n.toEmail)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const sentNoms = () =>
    state.nominations.filter((n) => isMe(n.fromEmail)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const repliesToMe = () =>
    state.replies.filter((r) => isMe(r.toEmail)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const myReplyFor = (nomId) => state.replies.find((r) => r.nominationId === nomId && isMe(r.fromEmail));
  const replyFor = (nomId) => state.replies.find((r) => r.nominationId === nomId);
  const unreadCount = () => receivedNoms().filter((n) => !n.read).length + repliesToMe().filter((r) => !r.read).length;

  function leaderboard() {
    const counts = new Map();
    for (const n of state.nominations) counts.set(norm(n.toEmail), (counts.get(norm(n.toEmail)) || 0) + 1);
    return [...counts.entries()]
      .filter(([email]) => byEmail(email))
      .map(([email, count]) => ({ emp: byEmail(email), count }))
      .sort((a, b) => b.count - a.count || a.emp.name.localeCompare(b.emp.name));
  }

  /* ---------------------------------------------------------------- login */
  function syncMobileNavActive() {
    const nav = $('#mobile-nav');
    if (!nav) return;
    let active = state.mobileView || 'nominate';
    if ($('#notif-drawer')?.classList.contains('open')) active = 'inbox';
    else if ($('#admin-modal') && !$('#admin-modal').hidden) active = 'admin';
    $$('[data-mnav]', nav).forEach((btn) => {
      if (btn.dataset.mnav === active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  function setMobileView(view, { scroll = true } = {}) {
    const valid = view === 'stats' || view === 'sent' ? view : 'nominate';
    state.mobileView = valid;
    const dash = $('#dashboard');
    if (dash) dash.dataset.mview = valid;
    syncMobileNavActive();
    if (scroll && window.innerWidth <= 768) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function showLogin() {
    document.body.classList.remove('dash-open');
    $('#dashboard').hidden = true;
    $('#intro').hidden = true;
    $('#intro-sky').hidden = true;
    $('#login-screen').hidden = false;
    renderBranding();
  }

  async function login(identifier) {
    const err = $('#login-error');
    err.textContent = '';
    const raw = String(identifier || '').trim();
    if (!raw) return (err.textContent = 'Please enter your User ID.');
    if (raw.length < 2) return (err.textContent = 'Please enter a valid User ID.');
    try {
      const { employee, company } = await DataStore.login(raw);
      state.me = employee;
      state.company = company;
      state.adminCompanyId = company?.id || null;
      await DataStore.setSession(employee.email);
      await refresh();
      HolidayAudio.unlock();
      playIntro();
    } catch (e) {
      err.textContent = e.message || '⚡ Avengers HQ can’t find that User ID in the directory. Check with your Admin!';
    }
  }

  async function logout() {
    await DataStore.clearSession();
    state.me = null;
    state.company = null;
    state.companies = [];
    state.employees = [];
    state.nominations = [];
    state.replies = [];
    state.adminCompanyId = null;
    state.adminCompany = null;
    state.adminEmployees = [];
    state.adminNominations = [];
    state.adminReplies = [];
    state.adminSettings = {};
    secretPlaintext.clear();
    closeDrawer();
    closeModals();
    resetComposer();
    $('#login-email').value = '';
    showLogin();
  }

  /* ---------------------------------------------------------------- intro */
  function clearIntroTimers() {
    introTimers.forEach((id) => clearTimeout(id));
    introTimers = [];
  }

  function setActionBanner(text) {
    const ab = $('#action-banner');
    if (!ab) return;
    ab.textContent = text || '';
    ab.classList.toggle('show', !!text);
  }

  function pauseDemoVideo() {
    const dv = $('#login-demo-video');
    if (dv && !dv.paused) dv.pause();
  }

  function playIntro() {
    clearIntroTimers();
    pauseDemoVideo();
    closeDrawer();
    closeModals();
    Effects.stopShow();
    document.body.classList.remove('dash-open');
    $('#dashboard').hidden = true;
    $('#login-screen').hidden = true;
    const compLabel = state.company?.name ? `${state.company.name} · ` : '';
    $('#intro-welcome').textContent = `Welcome, ${firstName(state.me.name)} from ${compLabel}${state.me.team}! 🎆`;
    $('#intro-sky').hidden = false;
    const intro = $('#intro');
    intro.hidden = false;
    intro.classList.remove('play');
    setActionBanner('');
    void intro.offsetWidth;

    const selectors = {
      im: '.hero-ironman',
      cap: '.hero-captain',
      hulk: '.hero-hulk',
      spidey: '.hero-spiderman',
      strange: '.hero-strange',
      widow: '.hero-widow',
      shuri: '.hero-shuri',
    };
    const pos = {};
    for (const [key, sel] of Object.entries(selectors)) {
      const el = $(`${sel} .hero-body`, intro) || $(sel, intro);
      const r = el ? el.getBoundingClientRect() : null;
      const x = r && r.width ? Math.round(r.left + r.width / 2) : Math.round(window.innerWidth / 2);
      const y = r && r.height ? Math.round(r.top + r.height / 2) : Math.round(window.innerHeight * 0.4);
      pos[key] = { x, y };
      intro.style.setProperty(`--${key}-x`, `${x}px`);
      intro.style.setProperty(`--${key}-y`, `${y}px`);
    }

    intro.classList.add('play');
    Effects.startShow({ rate: 620 });
    introTimers = [
      setTimeout(() => { setActionBanner('🦾 IRON MAN · SUPERSONIC DROP!'); HolidayAudio.chime('hero'); }, 120),
      setTimeout(() => { Effects.burst(pos.im.x, pos.im.y, '#38bdf8'); Effects.burst(pos.im.x, pos.im.y, '#f5b942'); }, 640),

      setTimeout(() => { setActionBanner('🛡️ CAPTAIN AMERICA · SHIELD THROW!'); HolidayAudio.chime('hero'); }, 720),
      setTimeout(() => {
        const rx = window.innerWidth * 0.78;
        const ry = Math.max(80, pos.cap.y - 36);
        Effects.burst(rx, ry, '#f8fafc');
        Effects.burst(rx, ry, '#ef4444');
      }, 1210),

      setTimeout(() => { setActionBanner('💚 HULK · SMASHES THROUGH!'); HolidayAudio.chime('hero'); }, 1480),
      setTimeout(() => { Effects.burst(pos.hulk.x, pos.hulk.y, '#4ade80'); Effects.burst(pos.hulk.x, pos.hulk.y, '#e2e8f0'); }, 1540),

      setTimeout(() => { setActionBanner('🕷️ SPIDER-MAN · THWIP! WEB SWING!'); HolidayAudio.chime('hero'); }, 2100),
      setTimeout(() => { Effects.burst(pos.spidey.x, 36, '#f8fafc'); }, 2220),
      setTimeout(() => { Effects.burst(pos.spidey.x, pos.spidey.y, '#e11d48'); Effects.burst(pos.spidey.x, pos.spidey.y, '#f8fafc'); }, 2800),

      setTimeout(() => { setActionBanner('🌀 DOCTOR STRANGE · ELDRITCH PORTAL!'); HolidayAudio.chime('hero'); }, 2700),
      setTimeout(() => { Effects.burst(pos.strange.x, pos.strange.y, '#fb923c'); }, 2960),
      setTimeout(() => { Effects.burst(pos.strange.x, pos.strange.y, '#fde047'); }, 3280),

      setTimeout(() => { setActionBanner("🕸️ BLACK WIDOW · WIDOW'S BITE!"); HolidayAudio.chime('hero'); }, 3420),
      setTimeout(() => { Effects.burst(pos.widow.x, pos.widow.y, '#38bdf8'); Effects.burst(pos.widow.x, pos.widow.y, '#f43f5e'); }, 3780),

      setTimeout(() => { setActionBanner('🐆 SHURI · WAKANDA TECH SURGE!'); HolidayAudio.chime('hero'); }, 3920),
      setTimeout(() => { Effects.burst(pos.shuri.x, pos.shuri.y, '#a855f7'); Effects.burst(pos.shuri.x, pos.shuri.y, '#38bdf8'); }, 4240),

      setTimeout(() => { setActionBanner('⚡ FULL AVENGERS MEETUP!'); HolidayAudio.chime('assemble'); Effects.celebrate(); }, 4550),
      setTimeout(() => setActionBanner(''), 5250),
    ];
    $('#intro-skip').focus();
  }

  function finishIntro() {
    clearIntroTimers();
    setActionBanner('');
    Effects.stopShow();
    $('#intro').hidden = true;
    $('#intro-sky').hidden = true;
    enterDashboard();
  }

  /* ------------------------------------------------------------ dashboard */
  function enterDashboard() {
    pauseDemoVideo();
    $('#login-screen').hidden = true;
    $('#dashboard').hidden = false;
    document.body.classList.add('dash-open');
    setMobileView(state.mobileView || 'nominate', { scroll: false });
    renderAll();
    setTimeout(maybeShowSanta, 500);
  }

  function renderAll() {
    if (!state.me) return;
    renderBranding();
    renderHeader();
    renderBanner();
    renderCategories();
    renderQuickNotes();
    renderComposerMode();
    renderRecipients();
    renderAdminDashCard();
    renderStats();
    renderSent();
    renderLeaderboard();
  }

  function renderHeader() {
    const me = state.me;
    const roleLabel = isSuperAdmin() ? ' · Super Admin' : isAdmin() ? ' · Admin' : '';
    $('#me-chip').innerHTML = `${avatar(me, 'sm')}<div><div class="me-name">${esc(me.name)}</div><div class="me-meta">${esc(me.team)} · ${esc(me.floor)}${roleLabel}</div></div>`;
    const adminBtn = $('#admin-btn');
    adminBtn.hidden = !isAdmin();
    adminBtn.textContent = isSuperAdmin() ? '👑 Super Admin' : '⚙️ Admin';
    const n = unreadCount();
    const badge = $('#bell-badge');
    badge.hidden = n === 0;
    badge.textContent = n > 99 ? '99+' : n;
    $('#bell-btn').classList.toggle('has-unread', n > 0);
    $('#bell-btn').setAttribute('aria-label', `Notifications (${n} unread)`);
    const mBadge = $('#mnav-badge');
    if (mBadge) {
      mBadge.hidden = n === 0;
      mBadge.textContent = n > 99 ? '99+' : n;
    }
    const mAdmin = $('#mnav-admin');
    if (mAdmin) mAdmin.hidden = !isAdmin();
  }

  function renderBanner() {
    const rec = receivedNoms();
    const el = $('#santa-banner');
    if (!rec.length) {
      el.hidden = true;
      return;
    }
    const latest = rec[0];
    const sender = empOrGhost(latest.fromEmail);
    const unread = rec.filter((n) => !n.read).length;
    el.hidden = false;
    if (latest.isSecret) {
      const g = SECRET_GIFTS[secretInfo(latest)?.giftHero];
      const lead = g?.img
        ? `<img class="sb-thumb" src="${g.img}" alt="${esc(g.label)}" />`
        : `<span class="sb-icon">${g ? g.icon : '🎁'}</span>`;
      el.innerHTML = `
      ${lead}
      <div class="sb-text">
        <strong>${g ? `🤫 Shh! Someone secretly gifted you ${esc(g.label)} ${g.icon}!` : '🤫 Shh! You received a Secret Hero Gift!'}</strong>
        <div class="small">🔒 Private anonymous drop · ${esc(catInfo(latest.category).label)} · ${timeAgo(latest.createdAt)}
        — crowned hero <b>${rec.length}</b> time${rec.length > 1 ? 's' : ''}${unread ? ` (<b>${unread}</b> new)` : ''}.</div>
      </div>
      <button class="btn btn-sm btn-primary" data-open-drawer type="button">📬 Open Avengers Inbox</button>`;
    } else {
      const c = catInfo(latest.category);
      const isLegacy = !!LEGACY_CATS[latest.category];
      const lead = c.img
        ? `<img class="sb-thumb" src="${c.img}" alt="${esc(c.label)}" />`
        : `<span class="sb-icon">${c.icon}</span>`;
      const headline = isLegacy
        ? `⚡ Assemble! ${esc(sender.name)} nominated you in ${esc(c.label)} ${c.icon} for 2027!`
        : `⚡ Assemble! ${esc(sender.name)} crowned you their ${esc(c.label)} ${c.icon} for 2027!`;
      el.innerHTML = `
      ${lead}
      <div class="sb-text">
        <strong>${headline}</strong>
        <div class="small">${esc(sender.team)} · ${esc(c.label)} · ${timeAgo(latest.createdAt)}
        — crowned hero <b>${rec.length}</b> time${rec.length > 1 ? 's' : ''}${unread ? ` (<b>${unread}</b> new)` : ''}.</div>
      </div>
      <button class="btn btn-sm btn-primary" data-open-drawer type="button">📬 Open Avengers Inbox</button>`;
    }
  }

  /* ------------------------------------------------------------- composer */
  function renderGiftReasons() {
    const box = $('#gift-reasons');
    if (!box) return;
    const g = SECRET_GIFTS[state.giftHero] || SECRET_GIFTS.scarlet_witch;
    if (!g.reasons.includes(state.giftReason)) state.giftReason = g.reasons[0];
    box.innerHTML = g.reasons
      .map((r) => `<button type="button" class="gift-reason-chip" role="radio" aria-checked="${state.giftReason === r}" data-reason="${esc(r)}">${esc(r)}</button>`)
      .join('');
  }

  function renderGiftPicker() {
    const grid = $('#gift-grid');
    if (!grid) return;
    grid.innerHTML = GIFT_KEYS.map((k) => {
      const g = SECRET_GIFTS[k];
      const media = g.img
        ? `<img class="gift-thumb" src="${g.img}" alt="${esc(g.label)}" loading="lazy" decoding="async" />`
        : `<span class="g-icon">${g.icon}</span>`;
      return `<button type="button" class="gift-card" role="radio" aria-checked="${state.giftHero === k}" data-gift="${k}">
        ${media}
        <span class="g-name">${esc(g.label)}</span>
        <span class="g-aud ${g.audCls}">${esc(g.audience)}</span>
        <span class="g-tag">${esc(g.tagline)}</span>
      </button>`;
    }).join('');
    renderGiftReasons();
  }

  function updateSecretNotice() {
    const picker = $('#gift-picker');
    if (!picker) return;
    const show = state.category === 'gift' || (state.mode === 'multi' && [...state.multi.values()].includes('gift'));
    picker.hidden = !show;
    if (show) renderGiftPicker();
  }

  function renderQuickNotes() {
    const box = $('#quick-notes');
    if (!box) return;
    const notes = QUICK_NOTES_BY_CAT[state.category] || QUICK_NOTES_BY_CAT.ironman;
    box.innerHTML = notes.map((q) => `<button type="button">${esc(q)}</button>`).join('');
  }

  function renderCategories() {
    $('#category-grid').innerHTML = CAT_KEYS.map((k) => {
      const c = CATEGORIES[k];
      const media = c.img
        ? `<img class="cat-thumb" src="${c.img}" alt="${esc(c.label)}" loading="lazy" decoding="async" />`
        : `<span class="cat-icon">${c.icon}</span>`;
      return `<button type="button" class="cat-tile" role="radio" aria-checked="${state.category === k}" data-cat="${k}">
        ${media}<span class="cat-label">${esc(c.label)}</span><span class="cat-desc">${esc(c.desc)}</span></button>`;
    }).join('');
    updateSecretNotice();
  }

  function renderComposerMode() {
    const multi = state.mode === 'multi';
    const t = $('#multi-toggle');
    t.setAttribute('aria-pressed', multi);
    t.textContent = multi ? '↩︎ Back to single hero' : '✨ Nominate Multiple';
    $('#multi-bar').hidden = !multi;
    renderChips();
    updateSubmitLabel();
  }

  function allowedCategory(cat) {
    return CATEGORIES[cat] ? cat : 'ironman';
  }

  function eligible() {
    const allowSelf = state.settings.allowSelfNomination;
    const scope = nominationScope();
    const onlyMyTeam = scope === 'team' || (scope === 'both' && state.teamOnly);
    let list = state.employees.filter((e) => allowSelf || !isMe(e.email));
    if (onlyMyTeam) list = list.filter((e) => norm(e.team) === norm(state.me.team));
    const q = state.search.trim().toLowerCase();
    if (q) list = list.filter((e) => [e.empId, e.name, e.email, e.team, e.manager, e.floor, e.role].join(' ').toLowerCase().includes(q));
    const myTeam = state.me.team;
    const myFloor = state.me.floor;
    return list.sort((a, b) => {
      if (!onlyMyTeam) {
        const ta = a.team === myTeam ? 0 : 1;
        const tb = b.team === myTeam ? 0 : 1;
        if (ta !== tb) return ta - tb;
      }
      const fa = a.floor === myFloor ? 0 : 1;
      const fb = b.floor === myFloor ? 0 : 1;
      if (fa !== fb) return fa - fb;
      return a.name.localeCompare(b.name);
    });
  }

  function renderRecipients() {
    const scope = nominationScope();
    if (scope === 'team') {
      // Clear any selection outside the user's team if scope just tightened
      if (state.selected && norm(byEmail(state.selected)?.team) !== norm(state.me.team)) state.selected = null;
      for (const em of [...state.multi.keys()]) {
        if (norm(byEmail(em)?.team) !== norm(state.me.team)) state.multi.delete(em);
      }
    }
    const list = eligible();
    const multi = state.mode === 'multi';
    const teamBtn = $('#team-filter-btn');
    const lockBadge = $('#scope-lock-badge');
    if (teamBtn) {
      teamBtn.hidden = scope !== 'both';
      teamBtn.setAttribute('aria-pressed', String(state.teamOnly));
      teamBtn.textContent = state.teamOnly ? `👥 My Team (${state.me.team})` : '👥 My Team only';
    }
    if (lockBadge) {
      if (scope === 'team') {
        lockBadge.hidden = false;
        lockBadge.textContent = `🔒 Team-wise only (${state.me.team})`;
      } else if (scope === 'all') {
        lockBadge.hidden = false;
        lockBadge.textContent = '🌐 Open to all teammates';
      } else {
        lockBadge.hidden = true;
      }
    }
    const g = SECRET_GIFTS[state.giftHero];
    const hint = scope === 'team'
      ? `${list.length} teammate${list.length === 1 ? '' : 's'} in ${state.me.team}`
      : scope === 'both' && state.teamOnly
      ? `${list.length} teammate${list.length === 1 ? '' : 's'} in ${state.me.team}`
      : state.category === 'gift'
      ? `${list.length} employee${list.length === 1 ? '' : 's'} · pick who gets ${g ? g.label : 'your secret gift'} anonymously`
      : `${list.length} employee${list.length === 1 ? '' : 's'} · your team (${state.me.team}) first`;
    $('#recipient-hint').textContent = hint;
    const box = $('#recipient-list');
    box.setAttribute('aria-multiselectable', multi);
    if (!list.length) {
      box.innerHTML = `<div class="empty"><span class="big">⚡</span>${
        state.search
          ? 'No hero matches your search.'
          : state.teamOnly
          ? 'No teammates found. Turn off “My Team only” to see everyone.'
          : 'No employees found in the directory yet.'
      }</div>`;
      return;
    }
    box.innerHTML = list
      .map((e) => {
        const sel = multi ? state.multi.has(norm(e.email)) : state.selected === norm(e.email);
        return `<button type="button" class="recipient ${multi ? 'multi' : 'single'} ${sel ? 'selected' : ''}" role="option" aria-selected="${sel}" data-email="${esc(norm(e.email))}">
          ${avatar(e)}
          <span class="r-info"><span class="r-name">${esc(e.name)}${isMe(e.email) ? ' (you)' : ''}</span>
          <span class="r-meta">${esc(e.team)}${e.manager ? ' · Mgr: ' + esc(e.manager) : ''}${e.empId ? ' · ' + esc(e.empId) : e.role ? ' · ' + esc(e.role) : ' · ' + esc(e.floor)}</span></span>
          <span class="r-check">${sel ? '✓' : ''}</span></button>`;
      })
      .join('');
  }

  function renderChips() {
    const chips = $('#multi-chips');
    $('#multi-count').textContent = `(${state.multi.size})`;
    if (!state.multi.size) {
      chips.innerHTML = '<span class="muted small">Tap teammates below to add them. Pick an Avenger badge for each hero.</span>';
      return;
    }
    chips.innerHTML = [...state.multi.entries()]
      .map(([email, cat]) => {
        const e = empOrGhost(email);
        const opts = CAT_KEYS
          .map((k) => `<option value="${k}" ${k === cat ? 'selected' : ''}>${CATEGORIES[k].icon} ${CATEGORIES[k].label}</option>`)
          .join('');
        return `<span class="chip">${avatar(e, 'sm')}<span>${esc(e.name)}</span>
          <select data-chip-cat="${esc(email)}" aria-label="Hero badge for ${esc(e.name)}">${opts}</select>
          <button type="button" data-chip-remove="${esc(email)}" aria-label="Remove ${esc(e.name)}">✕</button></span>`;
      })
      .join('');
  }

  function renderHeroPreview() {
    const box = $('#hero-msg-preview');
    const lbl = $('#note-label');
    const ta = $('#thanks-message');
    if (!box || !state.me) return;
    let previewCat = state.category;
    let recName = '';
    if (state.mode === 'multi') {
      const entries = [...state.multi.entries()];
      const nonGift = entries.find(([, cat]) => HERO_MESSAGES[cat]);
      if (entries.length && !nonGift) {
        previewCat = 'gift';
      } else if (nonGift) {
        recName = empOrGhost(nonGift[0]).name;
        previewCat = nonGift[1];
      }
    } else if (state.selected) {
      recName = byEmail(state.selected)?.name || '';
    }
    const isGiftOnly = previewCat === 'gift' || !HERO_MESSAGES[previewCat];
    if (isGiftOnly) {
      const g = SECRET_GIFTS[state.giftHero] || SECRET_GIFTS.scarlet_witch;
      const whoLabel = recName ? firstName(recName) : 'your target';
      const giftMsg = secretGiftMessageFor(g.key, recName || '[Recipient Name]');
      box.hidden = false;
      box.innerHTML = `<div class="hero-msg-preview-head">🎁 Secret drop ${esc(whoLabel)} will unbox:</div>
        ${state.giftReason ? `<div class="reason-pill">${esc(state.giftReason)}</div>` : ''}
        <div>“${esc(giftMsg)}”</div>`;
      if (lbl) lbl.textContent = 'Add an optional funny PS note (encrypted · recipient only)';
      if (ta) ta.placeholder = 'Optional personal twist… (leave blank to send the hilarious secret message above!)';
      return;
    }
    const whoLabel = recName ? firstName(recName) : 'the nominee';
    const text = heroMessageFor(previewCat, recName || '[Recipient Name]', state.me.name);
    box.hidden = false;
    box.innerHTML = `<div class="hero-msg-preview-head">📨 Message ${esc(whoLabel)} will receive:</div><div>“${esc(text)}”</div>`;
    if (lbl) lbl.textContent = 'Add an optional personal note (or send the hero message as-is)';
    if (ta) ta.placeholder = 'Optional extra note… (leave blank to send the official hero message above)';
  }

  function updateSubmitLabel() {
    const btn = $('#submit-btn');
    const g = SECRET_GIFTS[state.giftHero];
    if (state.mode === 'multi') {
      const n = state.multi.size;
      const allGift = n > 0 && [...state.multi.values()].every((c) => c === 'gift');
      btn.textContent = allGift
        ? `${g.icon} Send Secret ${g.label} Gift to ${n} ${n > 1 ? 'people' : 'person'}`
        : n
        ? `⚡ Crown ${n} Office Avenger${n > 1 ? 's' : ''}`
        : '⚡ Send Nomination';
    } else {
      const e = state.selected && byEmail(state.selected);
      if (state.category === 'gift') {
        btn.textContent = e
          ? `${g.icon} Send Secret ${g.label} to ${firstName(e.name)}`
          : `${g.icon} Send Secret ${g.label} Gift`;
      } else {
        const c = CATEGORIES[state.category];
        btn.textContent = e ? `${c.icon} Crown ${firstName(e.name)} as ${c.label}` : `${c.icon} Crown as ${c.label}`;
      }
    }
    updateSecretNotice();
    renderHeroPreview();
  }

  function resetComposer() {
    state.selected = null;
    state.multi.clear();
    state.search = '';
    $('#recipient-search').value = '';
    $('#thanks-message').value = '';
    $('#char-count').textContent = '0/500';
  }

  async function submitThanks() {
    const msg = $('#thanks-message').value.trim();
    const targets =
      state.mode === 'single'
        ? state.selected
          ? [{ email: state.selected, category: state.category }]
          : []
        : [...state.multi.entries()].map(([email, category]) => ({ email, category }));
    if (!targets.length) return toast('Pick at least one teammate first ⚡', 'error');
    const needsManualMsg = targets.some((t) => t.category !== 'gift' && !HERO_MESSAGES[t.category]);
    if (needsManualMsg && msg.length < 3) {
      $('#thanks-message').focus();
      return toast('Write a short Happy New Year message ✍️', 'error');
    }
    const fresh = [];
    const dupes = [];
    for (const t of targets) {
      const exists = state.nominations.some(
        (n) => isMe(n.fromEmail) && norm(n.toEmail) === norm(t.email) && n.category === t.category
      );
      (exists ? dupes : fresh).push(t);
    }
    if (!fresh.length) {
      return toast(
        `You already nominated ${esc(dupes.map((d) => firstName(empOrGhost(d.email).name)).join(', '))} in that category. Try another Avenger badge! ⚡`,
        'error'
      );
    }
    const btn = $('#submit-btn');
    btn.disabled = true;
    try {
      const batchId = DataStore.uid();
      const records = [];
      const chosenGift = SECRET_GIFTS[state.giftHero] || SECRET_GIFTS.scarlet_witch;
      for (const t of fresh) {
        const id = DataStore.uid();
        if (t.category === 'gift') {
          const toEmp = empOrGhost(t.email);
          const autoGiftMsg = secretGiftMessageFor(chosenGift.key, toEmp.name);
          const payload = JSON.stringify({
            v: 2,
            giftHero: chosenGift.key,
            reason: state.giftReason || chosenGift.reasons[0] || '',
            text: autoGiftMsg,
            extra: msg,
          });
          const encryptedMessage = await encryptSecret(payload, t.email, id);
          records.push({
            id,
            fromEmail: state.me.email,
            toEmail: t.email,
            category: 'gift',
            isSecret: true,
            message: '',
            encryptedMessage,
            batchId,
          });
        } else {
          const toEmp = empOrGhost(t.email);
          const autoHeroMsg = heroMessageFor(t.category, toEmp.name, state.me.name);
          records.push({
            id,
            fromEmail: state.me.email,
            toEmail: t.email,
            category: t.category,
            isSecret: false,
            message: msg || autoHeroMsg,
            batchId,
          });
        }
      }
      await DataStore.addNominations(records);
      await refresh();
      const names = fresh.map((t) => firstName(empOrGhost(t.email).name));
      const allGift = fresh.every((t) => t.category === 'gift');
      resetComposer();
      renderAll();
      Effects.celebrate();
      HolidayAudio.chime('success');
      const skipNote = dupes.length
        ? ` <span class="small">(${dupes.length} skipped — already sent in that category)</span>`
        : '';
      if (allGift) {
        toast(
          `${chosenGift.icon} Secret <b>${esc(chosenGift.label)}</b> gift encrypted &amp; sent to <b>${esc(names.join(', '))}</b>! Only they can see the hero &amp; message.${skipNote}`
        );
      } else if (fresh.length === 1) {
        const c = catInfo(fresh[0].category);
        toast(
          `${c.icon} Happy New Year 2027! <b>${esc(names[0])}</b> has been crowned your <b>${esc(c.label)}</b>!${skipNote}`
        );
      } else {
        toast(
          `⚡ Happy New Year 2027! You crowned <b>${esc(names.join(', '))}</b> as your Office Avengers!${skipNote}`
        );
      }
    } catch (err) {
      console.error(err);
      toast('Something went wrong saving your nomination. Please try again.', 'error');
    } finally {
      btn.disabled = false;
    }
  }

  /* --------------------------------------------------------- side panels */
  function renderAdminDashCard() {
    const card = $('#admin-summary-card');
    if (!card) return;
    if (!isAdmin()) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    const heroes = new Set(state.nominations.map((n) => norm(n.toEmail))).size;
    const secretCount = state.nominations.filter((n) => n.isSecret || n.category === 'gift' || n.category === 'secret').length;
    const top = leaderboard().slice(0, 3);
    const medals = ['🥇', '🥈', '🥉'];
    card.innerHTML = `
      <h3><span>⚙️ Admin Summary</span><span class="muted small">${DataStore.mode === 'api' ? '🟢 Live DB' : '💾 Local'}</span></h3>
      <div class="admin-dash-grid">
        <div class="admin-dash-stat"><div class="num">${state.nominations.length}</div><div class="lbl">Total nominations</div></div>
        <div class="admin-dash-stat"><div class="num">${heroes}</div><div class="lbl">Heroes crowned</div></div>
        <div class="admin-dash-stat"><div class="num">${secretCount}</div><div class="lbl">Secret gifts</div></div>
        <div class="admin-dash-stat"><div class="num">${state.replies.length}</div><div class="lbl">Thank-you backs</div></div>
      </div>
      ${
        top.length
          ? `<ul class="admin-dash-top">${top
              .map((r, i) => `<li><span>${medals[i]} ${esc(r.emp.name)}</span><b>${r.count} ⚡</b></li>`)
              .join('')}</ul>`
          : '<p class="muted small" style="margin:0 0 12px">No nominations submitted yet.</p>'
      }
      <button class="btn btn-sm btn-primary" data-open-admin="summary" type="button">📊 Open Full Admin Summary</button>`;
  }

  function renderStats() {
    const rec = receivedNoms();
    const sent = sentNoms();
    const byCat = CAT_KEYS.map((k) => {
      const count =
        k === 'gift'
          ? rec.filter((n) => n.isSecret || n.category === 'gift' || n.category === 'secret').length
          : rec.filter((n) => n.category === k).length;
      return `<button type="button" data-open-drawer><span>${CATEGORIES[k].icon} ${esc(CATEGORIES[k].short)}</span><span>${count}</span></button>`;
    }).join('');
    const legacyCount = rec.filter((n) => !n.isSecret && LEGACY_CATS[n.category]).length;
    const preview = rec.slice(0, 3).map((n) => {
      const c = catInfo(n.category);
      const g = n.isSecret ? SECRET_GIFTS[secretInfo(n)?.giftHero] : null;
      const who = n.isSecret ? (g ? `${g.icon} Secret ${g.label}` : '🤫 Secret Avenger') : empOrGhost(n.fromEmail).name;
      const msg = nominationDisplay(n).primary;
      return `<button type="button" class="stats-preview-item" data-open-drawer>
        <div class="stats-preview-head"><span>${esc(who)}</span><span>${timeAgo(n.createdAt)}</span></div>
        <div class="stats-preview-msg">${c.icon} ${esc(c.label)} · ${esc(msg)}</div>
      </button>`;
    }).join('');
    $('#stats-card').innerHTML = `
      <h3>⚡ Your Avenger Stats</h3>
      <p class="small muted" style="margin:-8px 0 10px">${esc(state.me.name)} · ${esc(state.me.team)}${isSuperAdmin() ? ' · Super Admin' : isAdmin() ? ' · Admin' : ''}</p>
      <div class="stat-row">
        <div class="stat"><div class="num">${rec.length}</div><div class="lbl">Times crowned hero</div></div>
        <div class="stat"><div class="num">${sent.length}</div><div class="lbl">Nominations sent</div></div>
      </div>
      <div class="cat-breakdown" title="Received by hero badge — click to view details">${byCat}</div>
      ${legacyCount ? `<p class="muted small" style="margin:-4px 0 8px">+ ${legacyCount} earlier shoutout${legacyCount > 1 ? 's' : ''} preserved in your inbox.</p>` : ''}
      ${
        rec.length
          ? `<div class="stats-preview"><div class="stats-preview-title">Latest received</div>${preview}</div>`
          : '<p class="stats-preview-empty">No hero shoutouts received yet — tap below to check your Avengers Inbox anytime.</p>'
      }
      <button class="btn btn-sm btn-gold" data-open-drawer type="button">📬 View Avengers Inbox${rec.length ? ` (${rec.length})` : ''}</button>`;
  }

  function renderSent() {
    const sent = sentNoms();
    const box = $('#sent-list');
    if (!sent.length) {
      box.innerHTML = '<div class="empty"><span class="big">⚡</span>No nominations sent yet — crown your first Office Avenger!</div>';
      return;
    }
    box.innerHTML = sent
      .map((n) => {
        const to = empOrGhost(n.toEmail);
        const rep = replyFor(n.id);
        return `<div class="sent-item">${avatar(to, 'sm')}
          <div class="s-body">
            <div class="s-top"><b>${esc(to.name)}</b><span class="muted small" title="${esc(fullTime(n.createdAt))}">${timeAgo(n.createdAt)}</span></div>
            ${catPill(n.category)}
            <div class="s-msg">${
              n.isSecret
                ? `🔒 Secret Hero Gift — hero &amp; message hidden (only ${esc(firstName(to.name))} can see it)`
                : esc(n.message || heroMessageFor(n.category, to.name, state.me.name))
            }</div>
            ${rep ? `<div class="reply-pill">${esc(rep.emoji)} ${n.isSecret ? `${esc(firstName(to.name))} thanked their Secret Avenger back!` : `${esc(firstName(to.name))} thanked you back!`}</div>` : ''}
          </div></div>`;
      })
      .join('');
  }

  function renderLeaderboard() {
    const card = $('#leaderboard-card');
    if (!state.settings.showLeaderboard) {
      card.innerHTML = `<h3 class="card-title">🏆 Top Office Avengers</h3>
        <div class="lb-hidden"><span class="big">🤫</span>The leaderboard is hidden by Admin until the big reveal!</div>`;
      return;
    }
    const top = leaderboard().slice(0, 5);
    const medals = ['🥇', '🥈', '🥉'];
    card.innerHTML = `<h3 class="card-title">🏆 Top Office Avengers</h3>${
      top.length
        ? `<ol class="lb-list">${top
            .map(
              (r, i) => `<li class="${isMe(r.emp.email) ? 'me' : ''}"><span class="lb-rank">${medals[i] || i + 1}</span>${avatar(r.emp, 'sm')}
              <span class="lb-name">${esc(r.emp.name)}<small>${esc(r.emp.team)}</small></span><span class="lb-count">${r.count} ⚡</span></li>`
            )
            .join('')}</ol>`
        : '<div class="lb-hidden">No Avengers crowned yet. Be the first to assemble!</div>'
    }`;
  }

  /* ---------------------------------------------------------- hero modal */
  function maybeShowSanta() {
    if (!state.me || !$('#santa-modal').hidden || !$('#reply-modal').hidden) return;
    const fresh = receivedNoms().filter((n) => !n.read && !shownSet.has(n.id));
    if (!fresh.length) return;
    fresh.forEach((n) => shownSet.add(n.id));
    saveShown();
    showSantaModal(fresh);
  }

  function showSantaModal(freshList) {
    const latest = freshList[0];
    const sender = empOrGhost(latest.fromEmail);
    const total = receivedNoms().length;
    const iconEl = $('#modal-hero-icon');
    const c = catInfo(latest.category);
    const replyBtn = $('#santa-reply-btn');
    const viewAllBtn = $('#santa-view-all');
    const already = myReplyFor(latest.id);
    replyBtn.dataset.nom = latest.id;

    function revealSecretModal() {
      const g = SECRET_GIFTS[secretInfo(latest)?.giftHero];
      const disp = nominationDisplay(latest);
      if (iconEl) {
        iconEl.hidden = false;
        iconEl.innerHTML = g?.img
          ? `<img class="modal-hero-img unbox-reveal" src="${g.img}" alt="${esc(g.label)}" />`
          : `<span class="unbox-reveal">${g ? g.icon : '🎁'}</span>`;
      }
      $('#santa-modal-title').innerHTML = g
        ? `🎉 SURPRISE!<br/>Someone secretly gifted you <span class="who">${esc(g.label)}</span> ${g.icon}!`
        : `🎉 SURPRISE!<br/>You have a <span class="who">Secret Avenger</span>!`;
      $('#santa-modal-body').innerHTML = `
        <div class="unbox-reveal">
          <p class="santa-sub">🔒 Private &amp; anonymous · only you can see this · ${catPill(latest.category)} · ${timeAgo(latest.createdAt)}</p>
          ${disp.reason ? `<div class="reason-pill">${esc(disp.reason)}</div>` : ''}
          <blockquote class="santa-quote">“${esc(disp.primary)}”</blockquote>
          ${disp.extra ? `<p class="santa-extra">💬 Secret PS note: “${esc(disp.extra)}”</p>` : ''}
          ${SHIELD_TRACE_HTML}
          ${
            total > 1
              ? `<p class="santa-count">🎆 You’ve been crowned Office Avenger <b>${total}</b> times${
                  freshList.length > 1 ? ` — <b>${freshList.length}</b> new since your last visit!` : '!'
                }</p>`
              : ''
          }
        </div>`;
      replyBtn.hidden = false;
      viewAllBtn.hidden = false;
      replyBtn.disabled = !!already;
      replyBtn.textContent = already ? '✓ Thanked back' : '⚡ Say Thank You Back to Your Secret Avenger';
      const [c1, c2] = g?.burstColors || ['#a855f7', '#f5b942'];
      Effects.burst(window.innerWidth * 0.5, window.innerHeight * 0.4, c1);
      Effects.burst(window.innerWidth * 0.5, window.innerHeight * 0.4, c2);
      Effects.startShow({ duration: 4500, rate: 450 });
      Effects.confetti(160);
      HolidayAudio.chime('assemble');
    }

    if (latest.isSecret) {
      if (iconEl) {
        iconEl.hidden = true;
        iconEl.innerHTML = '';
      }
      $('#santa-modal-title').innerHTML = `🤫 MYSTERY HERO DROP!<br/>A <span class="who">Secret Avenger</span> sent you a gift!`;
      $('#santa-modal-body').innerHTML = `
        <div class="mystery-box-stage">
          <button type="button" class="mystery-box-btn" id="mystery-box-tap" aria-label="Tap to unbox your Secret Hero Gift">🎁</button>
          <p class="santa-sub" style="margin:0">Someone picked a funny Avenger just for your 2027… ready to find out who?</p>
          <button type="button" class="btn btn-gold btn-lg unbox-cta" id="unbox-secret-btn">✨ Tap to Unbox Your Secret Hero!</button>
        </div>`;
      replyBtn.hidden = true;
      viewAllBtn.hidden = true;
      openModal('#santa-modal');
      $('#mystery-box-tap')?.addEventListener('click', revealSecretModal, { once: true });
      $('#unbox-secret-btn')?.addEventListener('click', revealSecretModal, { once: true });
      HolidayAudio.chime('notify');
      return;
    }

    if (iconEl) {
      iconEl.hidden = false;
      iconEl.innerHTML = c.img
        ? `<img class="modal-hero-img" src="${c.img}" alt="${esc(c.label)}" />`
        : c.icon;
    }
    const disp = nominationDisplay(latest);
    $('#santa-modal-title').innerHTML = `⚡ AVENGERS ALERT!<br/>${esc(sender.name)} crowned you their <span class="who">${esc(c.label)}</span> for 2027!`;
    $('#santa-modal-body').innerHTML = `
      <p class="santa-sub">${esc(sender.team)} · ${catPill(latest.category)} · ${timeAgo(latest.createdAt)}</p>
      <blockquote class="santa-quote">“${esc(disp.primary)}”</blockquote>
      ${disp.extra ? `<p class="santa-extra">💬 Personal note from ${esc(firstName(sender.name))}: “${esc(disp.extra)}”</p>` : ''}
      ${
        total > 1
          ? `<p class="santa-count">🎆 You’ve been crowned Office Avenger <b>${total}</b> times${
              freshList.length > 1 ? ` — <b>${freshList.length}</b> new since your last visit!` : '!'
            }</p>`
          : ''
      }`;
    replyBtn.hidden = false;
    viewAllBtn.hidden = false;
    replyBtn.disabled = !!already;
    replyBtn.textContent = already
      ? '✓ Thanked back'
      : `⚡ Say Thank You Back to ${firstName(sender.name)}`;
    openModal('#santa-modal');
    Effects.startShow({ duration: 4500, rate: 450 });
    Effects.confetti(140);
    HolidayAudio.chime('assemble');
  }

  /* ---------------------------------------------------------- reply modal */
  function openReply(nomId) {
    const nom = state.nominations.find((n) => n.id === nomId);
    if (!nom) return;
    if (myReplyFor(nomId)) return toast('You already thanked them back 💌', 'info');
    const sender = empOrGhost(nom.fromEmail);
    const c = catInfo(nom.category);
    state.replyTarget = nom;
    state.replyEmoji = EMOJIS[0];
    $('#reply-title').textContent = nom.isSecret
      ? 'Say Thank You Back to Your Secret Avenger 🤫'
      : `Say Thank You Back to ${firstName(sender.name)}`;
    $('#reply-context').innerHTML = nom.isSecret
      ? `For your private ${catPill(nom.category)} drop`
      : `For crowning you ${catPill(nom.category)}`;
    $('#reply-emojis').innerHTML = EMOJIS.map(
      (e) => `<button type="button" role="radio" aria-checked="${e === state.replyEmoji}" data-emoji="${e}" aria-label="React ${e}">${e}</button>`
    ).join('');
    $('#reply-message').value = nom.isSecret
      ? `Haha thank you so much, my Secret Avenger! Happy New Year 2027! 🎆⚡`
      : `Thank you so much, ${firstName(sender.name)}! Honored to be your ${c.label} — Happy New Year 2027! 🎆⚡`;
    closeModals();
    openModal('#reply-modal');
    $('#reply-message').focus();
  }

  async function sendReply() {
    const nom = state.replyTarget;
    if (!nom) return;
    const message = $('#reply-message').value.trim();
    if (!message) return toast('Add a short message 💌', 'error');
    await DataStore.addReply({
      nominationId: nom.id,
      fromEmail: state.me.email,
      toEmail: nom.fromEmail,
      emoji: state.replyEmoji,
      message,
    });
    if (!nom.read) await DataStore.markNominationsRead([nom.id]);
    await refresh();
    closeModals();
    renderAll();
    if ($('#notif-drawer').classList.contains('open')) renderDrawer();
    Effects.confetti(90);
    HolidayAudio.chime('notify');
    toast(
      nom.isSecret
        ? `💌 ${esc(state.replyEmoji)} Thank-you sent to <b>your Secret Avenger</b>!`
        : `💌 ${esc(state.replyEmoji)} Thank-you sent to <b>${esc(empOrGhost(nom.fromEmail).name)}</b>!`
    );
  }

  /* --------------------------------------------------------------- drawer */
  async function openDrawer() {
    closeModals();
    renderDrawer();
    $('#drawer-backdrop').hidden = false;
    const d = $('#notif-drawer');
    d.classList.add('open');
    d.setAttribute('aria-hidden', 'false');
    syncMobileNavActive();
    Effects.startShow({ duration: 5000, rate: 500 });
    HolidayAudio.chime('notify');
    // mark everything visible as read
    const unreadNoms = receivedNoms().filter((n) => !n.read).map((n) => n.id);
    const unreadReps = repliesToMe().filter((r) => !r.read).map((r) => r.id);
    unreadNoms.forEach((id) => shownSet.add(id));
    saveShown();
    if (unreadNoms.length) await DataStore.markNominationsRead(unreadNoms);
    if (unreadReps.length) await DataStore.markRepliesRead(unreadReps);
    if (unreadNoms.length || unreadReps.length) {
      await refresh();
      renderHeader();
      renderBanner();
    }
  }

  function closeDrawer() {
    const d = $('#notif-drawer');
    d.classList.remove('open');
    d.setAttribute('aria-hidden', 'true');
    $('#drawer-backdrop').hidden = true;
    Effects.stopShow();
    renderDrawerMarksRead();
    syncMobileNavActive();
  }
  function renderDrawerMarksRead() {
    $$('.notif.unread', $('#drawer-body')).forEach((n) => n.classList.remove('unread'));
  }

  function renderDrawer() {
    const rec = receivedNoms();
    const reps = repliesToMe();
    $('#dtab-received-count').textContent = `(${rec.length})`;
    $('#dtab-replies-count').textContent = `(${reps.length})`;
    $$('[data-dtab]').forEach((t) => t.classList.toggle('active', t.dataset.dtab === state.drawerTab));
    const body = $('#drawer-body');

    if (state.drawerTab === 'received') {
      if (!rec.length) {
        body.innerHTML = '<div class="empty"><span class="big">🛸</span>Quinjet is still warming up — your Avengers shoutouts are on the way! Till then, nominate a teammate to summon some 2027 hero karma.</div>';
        return;
      }
      body.innerHTML = rec
        .map((n, i) => {
          const s = empOrGhost(n.fromEmail);
          const c = catInfo(n.category);
          const mine = myReplyFor(n.id);
          const g = n.isSecret ? SECRET_GIFTS[secretInfo(n)?.giftHero] : null;
          const disp = nominationDisplay(n);
          return `<article class="notif ${n.read ? '' : 'unread'}" style="animation-delay:${Math.min(i, 10) * 40}ms">
            <div class="notif-head">${
              n.isSecret ? `<span class="avatar secret-avatar" aria-hidden="true">${g ? g.icon : '🤫'}</span>` : avatar(s)
            }
              <div class="n-text">${
                n.isSecret
                  ? `<b>Secret Avenger</b> <span class="muted">(Identity hidden 🔒)</span> sent you a ${g ? `secret <b>${esc(g.label)}</b> gift` : 'private gift'}!`
                  : `<b>${esc(s.name)}</b> <span class="muted">(${esc(s.team)})</span> crowned you <b>${esc(c.label)}</b>!`
              }${n.read ? '' : '<span class="new-dot">NEW</span>'}
              <div class="n-time" title="${esc(fullTime(n.createdAt))}">${esc(fullTime(n.createdAt))} · ${timeAgo(n.createdAt)}</div></div>
            </div>
            ${n.isSecret && disp.reason ? `<div><span class="reason-pill">${esc(disp.reason)}</span></div>` : ''}
            <p class="notif-msg">${esc(disp.primary)}</p>
            ${disp.extra ? `<p class="notif-extra">💬 ${n.isSecret ? 'Secret PS note' : 'Personal note'}: “${esc(disp.extra)}”</p>` : ''}
            ${n.isSecret ? SHIELD_TRACE_HTML : ''}
            <div class="notif-foot">${catPill(n.category)}${giftBadge(n)}
              ${
                mine
                  ? `<span class="thanked">✓ You thanked back ${esc(mine.emoji)}</span>`
                  : `<button class="btn btn-sm btn-primary" data-reply="${esc(n.id)}" type="button">⚡ Say Thank You Back</button>`
              }
            </div></article>`;
        })
        .join('');
    } else {
      if (!reps.length) {
        body.innerHTML = '<div class="empty"><span class="big">💌</span>When heroes you nominated reply, their messages appear here.</div>';
        return;
      }
      body.innerHTML = reps
        .map((r, i) => {
          const s = empOrGhost(r.fromEmail);
          const nom = state.nominations.find((n) => n.id === r.nominationId);
          return `<article class="notif ${r.read ? '' : 'unread'}" style="animation-delay:${Math.min(i, 10) * 40}ms">
            <div class="notif-head">${avatar(s)}
              <div class="n-text"><b>${esc(s.name)}</b> thanked you back ${esc(r.emoji)}${r.read ? '' : '<span class="new-dot">NEW</span>'}
              <div class="n-time">${esc(fullTime(r.createdAt))} · ${timeAgo(r.createdAt)}</div></div>
            </div>
            <p class="notif-msg">${esc(r.message)}</p>
            ${nom ? `<div class="notif-foot"><span class="muted small">For your nomination in</span>${catPill(nom.category)}</div>` : ''}
          </article>`;
        })
        .join('');
    }
  }

  /* --------------------------------------------------------------- modals */
  function openModal(sel) {
    const m = $(sel);
    m.hidden = false;
    const focusable = m.querySelector('button:not([disabled]):not(.close-btn), input, textarea, select');
    if (focusable) setTimeout(() => focusable.focus(), 50);
  }
  function closeModals() {
    state.editingEmp = null;
    pauseDemoVideo();
    $$('.modal').forEach((m) => (m.hidden = true));
    syncMobileNavActive();
  }

  /* ---------------------------------------------------------------- admin */
  function renderAdminCompanyBar() {
    const superAdmin = isSuperAdmin();
    const titleEl = $('#admin-title');
    if (titleEl) titleEl.textContent = superAdmin ? '👑 Super Admin Console' : '⚙️ Company Admin Console';
    const sel = $('#admin-company-select');
    const badge = $('#admin-company-badge');
    const addBtn = $('#admin-add-company-btn');
    const delBtn = $('#admin-del-company-btn');
    const addForm = $('#add-company-form');
    const list = superAdmin ? (state.companies.length ? state.companies : state.company ? [state.company] : []) : (state.company ? [state.company] : []);
    if (!superAdmin && state.company) state.adminCompanyId = state.company.id;
    else if (!state.adminCompanyId && list.length) state.adminCompanyId = list[0].id;
    if (sel) {
      sel.hidden = !superAdmin;
      sel.innerHTML = list
        .map((c) => `<option value="${esc(c.id)}" ${c.id === state.adminCompanyId ? 'selected' : ''}>${esc(c.name)}</option>`)
        .join('');
    }
    const compName = state.adminCompany?.name || state.company?.name || 'Quickinsure';
    if (badge) {
      badge.hidden = superAdmin;
      badge.textContent = `🏢 ${compName} · Company Admin`;
    }
    if (addBtn) addBtn.hidden = !superAdmin;
    if (addForm && !superAdmin) addForm.hidden = true;
    if (delBtn) {
      const canDelete =
        superAdmin &&
        state.adminCompanyId &&
        state.adminCompanyId !== DataStore.DEFAULT_COMPANY_ID &&
        state.adminCompanyId !== state.company?.id;
      delBtn.hidden = !canDelete;
    }
    const upName = $('#upload-company-name');
    if (upName) upName.textContent = compName;
    const brName = $('#branding-company-name');
    if (brName) brName.textContent = compName;
    const scName = $('#scope-company-name');
    if (scName) scName.textContent = compName;
  }

  async function openAdmin(tab = 'upload') {
    if (!isAdmin()) return toast('Admin access is restricted to authorized admins only.', 'error');
    const target = state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
    openModal('#admin-modal');
    syncMobileNavActive();
    await loadAdminCompany(target);
    switchAdminTab(tab);
  }

  function renderBranding() {
    // Dashboard topbar logo shows ONLY the logged-in user's own company logo (never on login page)
    const dashLogo = (state.me && (state.company?.logo || state.settings.companyLogo)) || '';
    const hasDash = !!dashLogo;
    const topImg = $('#topbar-logo');
    if (topImg) {
      if (hasDash) topImg.src = dashLogo;
      else topImg.removeAttribute('src');
      topImg.hidden = !hasDash;
    }
    const sep = $('#topbar-logo-sep');
    if (sep) sep.hidden = !hasDash;
    const tag = $('.brand-tag');
    if (tag) {
      tag.textContent = state.me && state.company?.name
        ? `${state.company.name} · Happy New Year 2027`
        : 'Happy New Year 2027';
    }

    // Admin Branding panel shows the currently selected admin company's logo
    const adminLogo = state.adminCompany?.logo || state.adminSettings.companyLogo || '';
    const hasAdmin = !!adminLogo;
    const prevImg = $('#logo-preview-img');
    if (prevImg) {
      if (hasAdmin) prevImg.src = adminLogo;
      else prevImg.removeAttribute('src');
      prevImg.hidden = !hasAdmin;
    }
    const prevEmpty = $('#logo-preview-empty');
    if (prevEmpty) prevEmpty.hidden = hasAdmin;
    const remBtn = $('#logo-remove');
    if (remBtn) remBtn.hidden = !hasAdmin;
    const brName = $('#branding-company-name');
    if (brName) brName.textContent = state.adminCompany?.name || 'Quickinsure';
  }

  function processLogoFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      return Promise.reject(new Error('Please select a valid image file (PNG, JPG, SVG, or WebP).'));
    }
    if (file.type === 'image/svg+xml') {
      if (file.size > 200 * 1024) return Promise.reject(new Error('SVG file is too large (max 200 KB).'));
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read the SVG file.'));
        reader.readAsDataURL(file);
      });
    }
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const maxW = 480;
          const maxH = 160;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (!w || !h) throw new Error('Invalid image dimensions.');
          const scale = Math.min(1, maxW / w, maxH / h);
          w = Math.max(1, Math.round(w * scale));
          h = Math.max(1, Math.round(h * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/png'));
        } catch (err) {
          reject(err);
        } finally {
          URL.revokeObjectURL(url);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Could not load that image file.'));
      };
      img.src = url;
    });
  }

  function switchAdminTab(tab) {
    state.editingEmp = null;
    $$('[data-atab]').forEach((t) => t.classList.toggle('active', t.dataset.atab === tab));
    $$('[data-apanel]').forEach((p) => (p.hidden = p.dataset.apanel !== tab));
    if (tab === 'directory') renderDirectory();
    if (tab === 'summary') renderSummary();
    if (tab === 'branding') renderBranding();
  }

  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, '');
    const firstLine = text.split(/\r?\n/)[0] || '';
    const delim = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
    const rows = [];
    let row = [];
    let field = '';
    let q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else q = false;
        } else field += c;
      } else if (c === '"') q = true;
      else if (c === delim) {
        row.push(field);
        field = '';
      } else if (c === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else if (c !== '\r') field += c;
    }
    if (field || row.length) {
      row.push(field);
      rows.push(row);
    }
    return rows;
  }

  function mapRows(rows) {
    rows = rows.filter((r) => r && r.some((c) => String(c ?? '').trim()));
    if (rows.length < 2) throw new Error('No data rows found in the file.');
    const header = rows[0].map((h) => String(h ?? '').trim().toLowerCase());
    const find = (test) => header.findIndex(test);
    const iEmail = find((h) => /user.?id|login.?id|e-?mail/.test(h));
    const iPhone = find((h) => /mobile|phone|contact|cell|whatsapp|tel/.test(h));
    const iName = find((h) => /full.?name|name/.test(h) && !/team|floor|dept|department|manager/.test(h));
    const iEmpId = find((h) => /emp.*id|^id$|employee.*id/.test(h));
    const iTeam = find((h) => /team|department|dept/.test(h));
    const iManager = find((h) => /manager|reporting/.test(h));
    const iDoj = find((h) => /\bdoj\b|join/.test(h));
    const iFloor = find((h) => /floor|location/.test(h));
    const iRole = find((h) => /role|access|guardian|tag|title|designation/.test(h));
    if (iName < 0 || (iEmail < 0 && iPhone < 0)) {
      throw new Error('Missing required columns “Full Name” and “User ID” (Email ID, Mobile Number, or unique ID like FirstName@12).');
    }
    const cell = (r, i) => (i < 0 ? '' : String(r[i] ?? '').replace(/\s+/g, ' ').trim());
    const seen = new Map();
    const errors = [];
    let duplicates = 0;
    rows.slice(1).forEach((r, idx) => {
      const name = cell(r, iName);
      if (!name) return errors.push(`Row ${idx + 2}: missing Full Name`);
      const rawEmail = norm(cell(r, iEmail));
      const phoneRaw = cell(r, iPhone);
      const userDigits = normPhone(rawEmail);
      const digits = normPhone(phoneRaw) || (rawEmail && /^\d{7,15}$/.test(userDigits) && rawEmail === userDigits ? userDigits : '');
      let email = '';
      if (rawEmail) {
        if (rawEmail.length < 2 || /\s/.test(rawEmail)) return errors.push(`Row ${idx + 2}: invalid User ID “${cell(r, iEmail)}”`);
        email = rawEmail;
      } else if (digits.length >= 7) {
        email = `mobile:${digits}`;
      } else {
        return errors.push(`Row ${idx + 2}: provide User ID (Email / Mobile / Name@12)`);
      }
      const roleVal = cell(r, iRole);
      const lowerRole = roleVal.toLowerCase();
      let accessRole = '';
      if (/^(company\s*)?admin$/.test(lowerRole)) accessRole = 'admin';
      else if (/^(teammate|member|user|employee)$/.test(lowerRole)) accessRole = 'teammate';
      if (seen.has(email)) duplicates++;
      seen.set(email, {
        empId: cell(r, iEmpId),
        name,
        email,
        phone: phoneRaw || (rawEmail && /^\d{7,15}$/.test(rawEmail) ? rawEmail : ''),
        team: cell(r, iTeam) || 'General',
        manager: cell(r, iManager),
        doj: cell(r, iDoj),
        floor: cell(r, iFloor) || 'Main Floor',
        role: accessRole ? '' : roleVal,
        ...(accessRole ? { accessRole } : {}),
      });
    });
    return { employees: [...seen.values()], errors, duplicates };
  }

  async function parseFile(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    let rows;
    if (ext === 'csv' || ext === 'txt') rows = parseCSV(await file.text());
    else if (ext === 'xlsx' || ext === 'xls') {
      if (!window.XLSX) throw new Error('The Excel parser could not load (are you offline?). Please save the sheet as CSV and upload again.');
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '', raw: false });
    } else throw new Error('Unsupported file type. Please upload .xlsx, .xls or .csv.');
    return mapRows(rows);
  }

  async function handleFile(file) {
    const box = $('#import-preview');
    if (!file) return;
    try {
      const res = await parseFile(file);
      if (!res.employees.length) throw new Error('No valid employee rows found.');
      state.pendingImport = res;
      const teams = new Set(res.employees.map((e) => e.team));
      box.innerHTML = `<div class="import-result">
        <b>📄 ${esc(file.name)}</b> — ${res.employees.length} valid employees across ${teams.size} team${teams.size > 1 ? 's' : ''}.
        ${res.duplicates ? `<div class="small">♻️ ${res.duplicates} duplicate email${res.duplicates > 1 ? 's' : ''} merged.</div>` : ''}
        ${res.errors.length ? `<div class="small">⚠️ ${res.errors.length} row(s) skipped:</div><ul>${res.errors.slice(0, 30).map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
        <div class="table-wrap"><table><thead><tr><th>Full Name</th><th>User ID</th><th>Team</th><th>Role</th></tr></thead><tbody>
        ${res.employees.slice(0, 8).map((e) => `<tr><td>${esc(e.name)}</td><td>${esc(displayEmail(e.email))}</td><td>${esc(e.team)}</td><td>${e.accessRole === 'admin' ? 'Admin' : 'Teammate'}</td></tr>`).join('')}
        ${res.employees.length > 8 ? `<tr><td colspan="4" class="muted">…and ${res.employees.length - 8} more</td></tr>` : ''}
        </tbody></table></div>
        <button id="confirm-import" class="btn btn-primary" type="button">✅ Import ${res.employees.length} employees</button>
      </div>`;
    } catch (err) {
      state.pendingImport = null;
      box.innerHTML = `<div class="import-result"><b>❌ Couldn’t read that file.</b><div class="small">${esc(err.message)}</div></div>`;
    }
  }

  async function confirmImport() {
    const res = state.pendingImport;
    if (!res) return;
    const companyId = state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
    const compName = state.adminCompany?.name || companyId;
    const replace = $('input[name="import-mode"]:checked').value === 'replace';
    if (replace && !confirm(`Replace the entire employee directory for ${compName}? Existing nominations are kept.`)) return;
    const r = await DataStore.upsertEmployees(res.employees, { replace, companyId });
    state.pendingImport = null;
    $('#file-input').value = '';
    await loadAdminCompany(companyId);
    $('#import-preview').innerHTML = `<div class="import-result">🎉 Import complete for <b>${esc(compName)}</b>: <b>${r.added}</b> added, <b>${r.updated}</b> updated. Directory now has <b>${r.total}</b> employees.</div>`;
    toast(`📇 ${esc(compName)} updated — ${r.total} employees`);
    afterDirectoryChange();
  }

  function afterDirectoryChange() {
    if (state.me) renderAll();
    else if (sessionStorage.getItem(DataStore.PREFIX + 'session')) {
      toast('Your email is no longer in the directory — logging you out.', 'error');
      logout();
    }
  }

  function templateRows() {
    return [
      ['Full Name', 'User ID', 'Team'],
      ['Aarav Sharma', 'aarav.sharma@company.com', 'Engineering'],
      ['Priya Nair', '9876543210', 'Sales'],
      ['Karan Patel', 'Karan@12', 'Operations'],
      ['Meera Joshi', 'Meera@14', ''],
    ];
  }

  function renderDirectory() {
    const emps = state.adminEmployees;
    const teamOpts = $('#team-options');
    if (teamOpts) {
      const teams = [...new Set(emps.map((e) => e.team).filter(Boolean))].sort((a, b) => a.localeCompare(b));
      teamOpts.innerHTML = teams.map((t) => `<option value="${esc(t)}"></option>`).join('');
    }
    const mgrOpts = $('#manager-options');
    if (mgrOpts) {
      const managers = [
        ...new Set([
          ...emps.map((e) => e.manager).filter(Boolean),
          ...emps.map((e) => e.name).filter(Boolean),
        ]),
      ].sort((a, b) => a.localeCompare(b));
      mgrOpts.innerHTML = managers.map((m) => `<option value="${esc(m)}"></option>`).join('');
    }

    const q = ($('#dir-search').value || '').toLowerCase();
    const list = emps
      .filter((e) => !q || [e.empId, e.name, e.email, e.phone, e.team, e.manager, e.doj, e.floor, e.role].join(' ').toLowerCase().includes(q))
      .sort((a, b) => a.team.localeCompare(b.team) || a.name.localeCompare(b.name));
    $('#dir-table').innerHTML = `<table><thead><tr><th>Full Name</th><th>User ID</th><th>Team</th><th>Manager</th><th>Role</th><th>Mobile</th><th></th></tr></thead><tbody>
      ${list
        .map((e) => {
          const emailKey = norm(e.email);
          const isEmpSuper = e.isSuperAdmin || SUPER_ADMIN_EMAILS.has(emailKey);
          const isEditing = state.editingEmp === emailKey;
          if (isEditing) {
            return `<tr class="editing" data-row-email="${esc(emailKey)}">
              <td><input class="dir-edit-input" data-edit-field="name" value="${esc(e.name)}" aria-label="Full Name for ${esc(e.name)}" /></td>
              <td>${esc(displayEmail(e.email))}</td>
              <td><input class="dir-edit-input" data-edit-field="team" list="team-options" value="${esc(e.team)}" aria-label="Team for ${esc(e.name)}" /></td>
              <td><input class="dir-edit-input" data-edit-field="manager" list="manager-options" value="${esc(e.manager)}" placeholder="Manager name" aria-label="Manager for ${esc(e.name)}" /></td>
              <td>${
                isEmpSuper
                  ? roleBadge(e)
                  : `<select class="dir-edit-input" data-edit-field="accessRole" aria-label="Role for ${esc(e.name)}">
                      <option value="teammate" ${e.accessRole !== 'admin' ? 'selected' : ''}>Teammate</option>
                      <option value="admin" ${e.accessRole === 'admin' ? 'selected' : ''}>Admin</option>
                    </select>`
              }</td>
              <td><input class="dir-edit-input" data-edit-field="phone" type="tel" inputmode="tel" value="${esc(e.phone || '')}" placeholder="Mobile" aria-label="Mobile for ${esc(e.name)}" /></td>
              <td><span class="dir-actions">
                <button type="button" class="save-btn" data-save="${esc(emailKey)}">Save</button>
                <button type="button" class="cancel-btn" data-cancel-edit aria-label="Cancel edit">✕</button>
              </span></td>
            </tr>`;
          }
          return `<tr><td>${esc(e.name)}</td><td>${esc(displayEmail(e.email))}</td><td>${esc(e.team)}</td><td>${esc(e.manager || '—')}</td><td>${roleBadge(e)}</td><td>${esc(e.phone || '—')}</td>
          <td><span class="dir-actions">
            <button type="button" class="edit-btn" data-edit="${esc(emailKey)}" title="Edit name, team, role &amp; manager for ${esc(e.name)}" aria-label="Edit ${esc(e.name)}">✏️</button>
            ${isEmpSuper ? '' : `<button type="button" class="del-btn" data-del="${esc(emailKey)}" title="Remove ${esc(e.name)}" aria-label="Remove ${esc(e.name)}">🗑️</button>`}
          </span></td></tr>`;
        })
        .join('') || '<tr><td colspan="7" class="muted">No employees match.</td></tr>'}
      </tbody></table><div class="muted small" style="padding:8px 12px">${list.length} of ${emps.length} employees in ${esc(state.adminCompany?.name || 'company')}</div>`;
  }

  async function saveDirectoryEdit(email, tr) {
    if (!tr) return;
    const nameInput = tr.querySelector('[data-edit-field="name"]');
    const phoneInput = tr.querySelector('[data-edit-field="phone"]');
    const teamInput = tr.querySelector('[data-edit-field="team"]');
    const mgrInput = tr.querySelector('[data-edit-field="manager"]');
    const roleSelect = tr.querySelector('[data-edit-field="accessRole"]');
    const name = String(nameInput?.value || '').replace(/\s+/g, ' ').trim();
    const phone = String(phoneInput?.value || '').trim();
    const team = String(teamInput?.value || '').replace(/\s+/g, ' ').trim() || 'General';
    const manager = String(mgrInput?.value || '').replace(/\s+/g, ' ').trim();
    const existing = adminByEmail(email);
    if (!existing) return toast('Employee not found in directory.', 'error');
    if (!name) {
      toast('Full name cannot be empty.', 'error');
      nameInput?.focus();
      return;
    }
    const accessRole = existing.isSuperAdmin || SUPER_ADMIN_EMAILS.has(norm(email))
      ? undefined
      : (roleSelect?.value || existing.accessRole || 'teammate');
    const companyId = state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
    const patch = { ...existing, name, phone, team, manager };
    if (accessRole) patch.accessRole = accessRole;
    await DataStore.upsertEmployees([patch], { companyId });
    state.editingEmp = null;
    await loadAdminCompany(companyId);
    renderDirectory();
    afterDirectoryChange();
    toast(`✅ Updated <b>${esc(name)}</b> — Team: ${esc(team)}${accessRole ? ` · Role: ${accessRole === 'admin' ? 'Admin' : 'Teammate'}` : ''}`);
  }

  function summaryRows() {
    return state.adminEmployees
      .map((e) => {
        const sent = state.adminNominations.filter((n) => norm(n.fromEmail) === norm(e.email));
        const rec = state.adminNominations.filter((n) => norm(n.toEmail) === norm(e.email));
        const by = (k) => rec.filter((n) => n.category === k).length;
        const gift = rec.filter((n) => n.isSecret || n.category === 'gift' || n.category === 'secret').length;
        const legacy = rec.filter((n) => !n.isSecret && LEGACY_CATS[n.category]).length;
        const repliesSent = state.adminReplies.filter((r) => norm(r.fromEmail) === norm(e.email)).length;
        return {
          e,
          sent: sent.length,
          received: rec.length,
          ironman: by('ironman'),
          captain: by('captain'),
          hulk: by('hulk'),
          spiderman: by('spiderman'),
          strange: by('strange'),
          blackwidow: by('blackwidow'),
          shuri: by('shuri'),
          gift,
          legacy,
          repliesSent,
        };
      })
      .sort((a, b) => b.received - a.received || b.sent - a.sent || a.e.name.localeCompare(b.e.name));
  }

  function renderSummary() {
    const rows = summaryRows();
    const heroes = new Set(state.adminNominations.map((n) => norm(n.toEmail))).size;
    const givers = new Set(state.adminNominations.filter((n) => n.fromEmail && n.fromEmail !== '[secret]').map((n) => norm(n.fromEmail))).size;
    const hasLegacy = rows.some((r) => r.legacy > 0);
    $('#summary-stats').innerHTML = [
      [state.adminEmployees.length, 'Employees'],
      [state.adminNominations.length, 'Total nominations'],
      [`${heroes} / ${givers}`, 'Heroes crowned / public givers'],
      [state.adminReplies.length, 'Thank-you backs'],
    ]
      .map(([n, l]) => `<div class="stat"><div class="num">${n}</div><div class="lbl">${l}</div></div>`)
      .join('');
    $('#set-leaderboard').checked = !!state.adminSettings.showLeaderboard;
    $('#set-self').checked = !!state.adminSettings.allowSelfNomination;
    const curScope = state.adminSettings.nominationScope || state.adminCompany?.nominationScope || 'both';
    $$('input[name="nom-scope"]').forEach((r) => (r.checked = r.value === curScope));
    const scName = $('#scope-company-name');
    if (scName) scName.textContent = state.adminCompany?.name || state.company?.name || 'this company';

    const top = adminLeaderboard().slice(0, 10);
    $('#summary-top').innerHTML = top.length
      ? `<table><thead><tr><th>#</th><th>Office Avenger</th><th>Team</th><th class="num">Nominations received</th></tr></thead><tbody>${top
          .map((r, i) => `<tr><td>${['🥇', '🥈', '🥉'][i] || i + 1}</td><td>${esc(r.emp.name)}</td><td>${esc(r.emp.team)}</td><td class="num"><b>${r.count}</b></td></tr>`)
          .join('')}</tbody></table>`
      : '<div class="empty">No nominations yet.</div>';

    $('#summary-table').innerHTML = `<table><thead><tr><th>Name</th><th>Team</th><th>Floor</th><th class="num">Sent</th><th class="num">Received</th>
      <th class="num">🦾 Iron Man</th><th class="num">🛡️ Cap</th><th class="num">💚 Hulk</th><th class="num">🕷️ Spidey</th><th class="num">🌀 Strange</th><th class="num">🕸️ Widow</th><th class="num">🐆 Shuri</th>${hasLegacy ? '<th class="num">🏛️ Legacy</th>' : ''}<th class="num">🎁 Secret Gift</th><th class="num">Replies sent</th></tr></thead><tbody>
      ${rows
        .map(
          (r) => `<tr><td>${esc(r.e.name)}</td><td>${esc(r.e.team)}</td><td>${esc(r.e.floor)}</td><td class="num">${r.sent}</td><td class="num"><b>${r.received}</b></td>
          <td class="num">${r.ironman}</td><td class="num">${r.captain}</td><td class="num">${r.hulk}</td><td class="num">${r.spiderman}</td><td class="num">${r.strange}</td><td class="num">${r.blackwidow}</td><td class="num">${r.shuri}</td>${hasLegacy ? `<td class="num">${r.legacy}</td>` : ''}
          <td class="num">${r.gift ? `<span class="secret-badge">🎁 Yes (${r.gift})</span>` : '<span class="muted">—</span>'}</td><td class="num">${r.repliesSent}</td></tr>`
        )
        .join('')}</tbody></table>`;

    const recent = [...state.adminNominations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 50);
    $('#summary-activity').innerHTML = recent.length
      ? `<table><thead><tr><th>Date</th><th>From</th><th>To</th><th>Category</th><th>Message</th></tr></thead><tbody>
        ${recent
          .map((n) => {
            const isSec = n.isSecret || n.category === 'gift' || n.category === 'secret';
            const fromLabel = isSec ? '<span class="secret-badge">🤫 Secret Avenger</span>' : esc(adminEmpOrGhost(n.fromEmail).name);
            const toLabel = esc(adminEmpOrGhost(n.toEmail).name);
            const msgCell = isSec ? '<span class="muted">🔒 Private — Recipient Only</span>' : esc(n.message);
            return `<tr><td>${esc(timeAgo(n.createdAt))}</td><td>${fromLabel}</td><td>${toLabel}</td><td>${catPill(n.category)}</td><td style="white-space:normal;min-width:220px">${msgCell}</td></tr>`;
          })
          .join('')}</tbody></table>`
      : '<div class="empty">No nominations yet.</div>';
  }

  function exportNominations() {
    const header = ['Date', 'From Name', 'From Email', 'From Team', 'To Name', 'To Email', 'To Team', 'Category', 'Message', 'Read', 'Thanked Back', 'Reply Message'];
    const slug = state.adminCompanyId || 'company';
    const rows = [...state.adminNominations]
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((n) => {
        const isSec = n.isSecret || n.category === 'gift' || n.category === 'secret';
        const f = adminEmpOrGhost(n.fromEmail);
        const t = adminEmpOrGhost(n.toEmail);
        const r = state.adminReplies.find((x) => x.nominationId === n.id);
        return [
          fullTime(n.createdAt),
          isSec ? 'Secret Avenger' : f.name,
          isSec ? '[Hidden]' : displayEmail(n.fromEmail),
          isSec ? '[Hidden]' : f.team,
          t.name,
          displayEmail(n.toEmail),
          t.team,
          catInfo(n.category).label,
          isSec ? '[Private — Recipient Only]' : n.message,
          n.read ? 'Yes' : 'No',
          r ? `Yes ${r.emoji}` : 'No',
          r ? (isSec ? '[Private — Secret Avenger Reply]' : r.message) : '',
        ];
      });
    download(`office-avengers-${slug}-nominations-${new Date().toISOString().slice(0, 10)}.csv`, toCSV([header, ...rows]));
  }

  function exportSummary() {
    const slug = state.adminCompanyId || 'company';
    const header = ['Emp ID', 'Full Name', 'User ID', 'Mobile', 'Team', 'Manager', 'Floor', 'Access Role', 'Sent', 'Received', 'Iron Man', 'Captain America', 'Hulk', 'Spider-Man', 'Doctor Strange', 'Black Widow', 'Shuri', 'Legacy', 'Has Secret Hero Gift', 'Secret Gift Count', 'Replies Sent'];
    const rows = summaryRows().map((r) => [r.e.empId, r.e.name, displayEmail(r.e.email), r.e.phone || '', r.e.team, r.e.manager, r.e.floor, r.e.isSuperAdmin ? 'Super Admin' : r.e.accessRole === 'admin' ? 'Admin' : 'Teammate', r.sent, r.received, r.ironman, r.captain, r.hulk, r.spiderman, r.strange, r.blackwidow, r.shuri, r.legacy, r.gift > 0 ? 'Yes' : 'No', r.gift, r.repliesSent]);
    download(`office-avengers-${slug}-summary-${new Date().toISOString().slice(0, 10)}.csv`, toCSV([header, ...rows]));
  }

  /* --------------------------------------------------------------- events */
  function bindEvents() {
    $('#login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      login($('#login-email').value);
    });
    $('#demo-open-btn').addEventListener('click', () => {
      openModal('#demo-modal');
      const dv = $('#login-demo-video');
      if (dv) {
        try { dv.currentTime = 0; } catch (_) {}
        dv.play().catch(() => {});
      }
    });

    $('#intro-skip').addEventListener('click', finishIntro);
    $('#intro-enter').addEventListener('click', finishIntro);
    $('#intro-reassemble').addEventListener('click', () => { HolidayAudio.unlock(); playIntro(); });
    $('#reassemble-btn').addEventListener('click', () => { HolidayAudio.unlock(); playIntro(); });

    $('#logout-btn').addEventListener('click', logout);
    $('#admin-btn').addEventListener('click', () => openAdmin('summary'));
    $('#bell-btn').addEventListener('click', openDrawer);

    // Native mobile bottom nav & swipe-right-to-close drawer
    const mNav = $('#mobile-nav');
    if (mNav) {
      mNav.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mnav]');
        if (!btn) return;
        const target = btn.dataset.mnav;
        if (target === 'inbox') {
          closeModals();
          openDrawer();
        } else if (target === 'admin') {
          closeDrawer();
          openAdmin('summary');
        } else {
          closeDrawer();
          closeModals();
          setMobileView(target);
        }
      });
    }
    const drawerEl = $('#notif-drawer');
    if (drawerEl) {
      let touchStartX = 0;
      let touchStartY = 0;
      drawerEl.addEventListener('touchstart', (e) => {
        const t = e.changedTouches[0];
        if (!t) return;
        touchStartX = t.clientX;
        touchStartY = t.clientY;
      }, { passive: true });
      drawerEl.addEventListener('touchend', (e) => {
        if (!drawerEl.classList.contains('open')) return;
        const t = e.changedTouches[0];
        if (!t) return;
        const dx = t.clientX - touchStartX;
        const dy = Math.abs(t.clientY - touchStartY);
        if (dx > 75 && dy < 55) closeDrawer();
      }, { passive: true });
    }

    const audioBtn = $('#audio-toggle');
    audioBtn.addEventListener('click', () => HolidayAudio.toggle());
    HolidayAudio.onChange((muted) => {
      audioBtn.classList.toggle('muted', muted);
      $('.audio-icon', audioBtn).textContent = muted ? '🔇' : '🔊';
      $('.audio-label', audioBtn).textContent = muted ? 'Theme off' : 'Theme on';
      audioBtn.setAttribute('aria-pressed', String(!muted));
    });

    // Composer
    $('#category-grid').addEventListener('click', (e) => {
      const tile = e.target.closest('[data-cat]');
      if (!tile) return;
      state.category = tile.dataset.cat;
      renderCategories();
      renderQuickNotes();
      renderRecipients();
      updateSubmitLabel();
      $(`[data-cat="${state.category}"]`).focus();
    });
    $('#category-grid').addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const i = CAT_KEYS.indexOf(state.category);
      const next = CAT_KEYS[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : CAT_KEYS.length - 1)) % CAT_KEYS.length];
      $(`[data-cat="${next}"]`).click();
    });

    $('#gift-grid').addEventListener('click', (e) => {
      const card = e.target.closest('[data-gift]');
      if (!card) return;
      state.giftHero = card.dataset.gift;
      state.giftReason = SECRET_GIFTS[state.giftHero]?.reasons[0] || '';
      renderGiftPicker();
      renderRecipients();
      updateSubmitLabel();
      $(`[data-gift="${state.giftHero}"]`)?.focus();
    });
    $('#gift-reasons').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-reason]');
      if (!chip) return;
      state.giftReason = chip.dataset.reason;
      renderGiftReasons();
      renderHeroPreview();
      chip.focus();
    });

    $('#team-filter-btn').addEventListener('click', () => {
      state.teamOnly = !state.teamOnly;
      renderRecipients();
    });

    $('#multi-toggle').addEventListener('click', () => {
      if (state.mode === 'single') {
        state.mode = 'multi';
        if (state.selected) state.multi.set(state.selected, allowedCategory(state.category, byEmail(state.selected)));
      } else {
        state.mode = 'single';
        state.selected = state.multi.size === 1 ? [...state.multi.keys()][0] : null;
        state.multi.clear();
      }
      renderComposerMode();
      renderRecipients();
    });

    $('#recipient-list').addEventListener('click', (e) => {
      const row = e.target.closest('[data-email]');
      if (!row) return;
      const email = row.dataset.email;
      if (state.mode === 'single') {
        state.selected = state.selected === email ? null : email;
      } else if (state.multi.has(email)) state.multi.delete(email);
      else state.multi.set(email, allowedCategory(state.category, byEmail(email)));
      renderRecipients();
      renderChips();
      updateSubmitLabel();
      const again = $(`#recipient-list [data-email="${CSS.escape(email)}"]`);
      if (again) again.focus();
    });

    $('#multi-chips').addEventListener('change', (e) => {
      const sel = e.target.closest('[data-chip-cat]');
      if (sel) {
        state.multi.set(sel.dataset.chipCat, sel.value);
        updateSubmitLabel();
      }
    });
    $('#multi-chips').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-chip-remove]');
      if (!btn) return;
      state.multi.delete(btn.dataset.chipRemove);
      renderChips();
      renderRecipients();
      updateSubmitLabel();
    });
    $('#apply-batch').addEventListener('click', () => {
      for (const email of state.multi.keys()) {
        state.multi.set(email, allowedCategory(state.category));
      }
      renderChips();
      updateSubmitLabel();
      toast(`Applied ${CATEGORIES[state.category].label} to all selected heroes.`, 'info');
    });

    $('#recipient-search').addEventListener('input', (e) => {
      state.search = e.target.value;
      renderRecipients();
    });
    $('#thanks-message').addEventListener('input', (e) => {
      $('#char-count').textContent = `${e.target.value.length}/500`;
    });
    $('#quick-notes').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const ta = $('#thanks-message');
      ta.value = b.textContent;
      ta.dispatchEvent(new Event('input'));
      ta.focus();
    });
    $('#submit-btn').addEventListener('click', submitThanks);

    // Delegated: open drawer / reply
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-drawer]')) openDrawer();
      const adm = e.target.closest('[data-open-admin]');
      if (adm) openAdmin(adm.dataset.openAdmin || 'summary');
      const r = e.target.closest('[data-reply]');
      if (r) openReply(r.dataset.reply);
      if (e.target.closest('[data-close-modal]')) closeModals();
      if (e.target.closest('[data-close-drawer]')) closeDrawer();
      if (e.target.classList.contains('modal')) closeModals();
    });
    $('#drawer-backdrop').addEventListener('click', closeDrawer);
    $$('[data-dtab]').forEach((t) =>
      t.addEventListener('click', () => {
        state.drawerTab = t.dataset.dtab;
        renderDrawer();
      })
    );
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if ($$('.modal').some((m) => !m.hidden)) closeModals();
      else if ($('#notif-drawer').classList.contains('open')) closeDrawer();
      else if (!$('#intro').hidden) finishIntro();
    });

    // Santa modal
    $('#santa-reply-btn').addEventListener('click', (e) => openReply(e.currentTarget.dataset.nom));
    $('#santa-view-all').addEventListener('click', () => {
      state.drawerTab = 'received';
      openDrawer();
    });

    // Reply modal
    $('#reply-emojis').addEventListener('click', (e) => {
      const b = e.target.closest('[data-emoji]');
      if (!b) return;
      state.replyEmoji = b.dataset.emoji;
      $$('[data-emoji]').forEach((x) => x.setAttribute('aria-checked', x === b));
    });
    $('#reply-send').addEventListener('click', sendReply);

    // Admin
    $$('[data-atab]').forEach((t) => t.addEventListener('click', () => switchAdminTab(t.dataset.atab)));
    $('#tpl-csv').addEventListener('click', () => download('office-avengers-employee-template.csv', toCSV(templateRows())));
    $('#tpl-xlsx').addEventListener('click', () => {
      if (!window.XLSX) {
        toast('Excel library unavailable offline — downloading CSV template instead.', 'info');
        return download('office-avengers-employee-template.csv', toCSV(templateRows()));
      }
      const ws = XLSX.utils.aoa_to_sheet(templateRows());
      ws['!cols'] = [{ wch: 24 }, { wch: 30 }, { wch: 18 }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Employees');
      XLSX.writeFile(wb, 'office-avengers-employee-template.xlsx');
    });
    $('#file-input').addEventListener('change', (e) => handleFile(e.target.files[0]));
    const dz = $('#dropzone');
    ['dragenter', 'dragover'].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.add('drag');
      })
    );
    ['dragleave', 'drop'].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.remove('drag');
      })
    );
    dz.addEventListener('drop', (e) => handleFile(e.dataTransfer.files[0]));
    $('#import-preview').addEventListener('click', (e) => {
      if (e.target.id === 'confirm-import') confirmImport();
    });

    $('#dir-search').addEventListener('input', renderDirectory);
    $('#dir-table').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit]');
      if (editBtn) {
        state.editingEmp = norm(editBtn.dataset.edit);
        renderDirectory();
        const teamInput = $('#dir-table [data-edit-field="team"]');
        if (teamInput) {
          teamInput.focus();
          teamInput.select();
        }
        return;
      }
      if (e.target.closest('[data-cancel-edit]')) {
        state.editingEmp = null;
        renderDirectory();
        return;
      }
      const saveBtn = e.target.closest('[data-save]');
      if (saveBtn) {
        saveBtn.disabled = true;
        try {
          await saveDirectoryEdit(saveBtn.dataset.save, saveBtn.closest('tr'));
        } catch (err) {
          toast(esc(err.message || 'Could not update employee.'), 'error');
        } finally {
          saveBtn.disabled = false;
        }
        return;
      }
      const b = e.target.closest('[data-del]');
      if (!b) return;
      const emp = adminByEmail(b.dataset.del);
      if (!confirm(`Remove ${emp ? emp.name : displayEmail(b.dataset.del)} from ${state.adminCompany?.name || 'the directory'}? Their past thanks are kept.`)) return;
      const companyId = state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
      await DataStore.deleteEmployee(b.dataset.del, companyId);
      await loadAdminCompany(companyId);
      renderDirectory();
      afterDirectoryChange();
    });
    $('#dir-table').addEventListener('keydown', async (e) => {
      if (!e.target.classList?.contains('dir-edit-input')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        state.editingEmp = null;
        renderDirectory();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const tr = e.target.closest('tr');
        const email = tr?.dataset.rowEmail;
        if (email) {
          try {
            await saveDirectoryEdit(email, tr);
          } catch (err) {
            toast(esc(err.message || 'Could not update employee.'), 'error');
          }
        }
      }
    });
    $('#add-emp-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const rawEmail = norm(fd.email);
      const digits = normPhone(fd.phone) || (/^\d{7,15}$/.test(rawEmail) ? rawEmail : '');
      if (!rawEmail && digits.length < 7) return toast('Enter a User ID (Email / Mobile / Name@12).', 'error');
      if (rawEmail && (rawEmail.length < 2 || /\s/.test(rawEmail))) return toast('Please enter a valid User ID (no spaces).', 'error');
      const keyEmail = rawEmail || `mobile:${digits}`;
      const team = String(fd.team || '').replace(/\s+/g, ' ').trim() || 'General';
      const accessRole = fd.accessRole === 'admin' ? 'admin' : 'teammate';
      const existing = adminByEmail(keyEmail);
      const payload = {
        ...(existing || {}),
        name: String(fd.name || '').replace(/\s+/g, ' ').trim(),
        email: keyEmail,
        phone: existing?.phone || (/^\d{7,15}$/.test(keyEmail) ? keyEmail : ''),
        team,
        manager: String(fd.manager || '').replace(/\s+/g, ' ').trim() || existing?.manager || '',
        accessRole,
      };
      const companyId = state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
      try {
        await DataStore.upsertEmployees([payload], { companyId });
        await loadAdminCompany(companyId);
        e.target.reset();
        renderDirectory();
        afterDirectoryChange();
        toast(existing ? `Updated ${esc(payload.name)} (${accessRole === 'admin' ? 'Admin' : 'Teammate'}).` : `Added ${esc(payload.name)} as ${accessRole === 'admin' ? 'Admin' : 'Teammate'} in ${esc(state.adminCompany?.name || 'directory')}.`);
      } catch (err) {
        toast(esc(err.message || 'Could not save employee.'), 'error');
      }
    });

    // Multi-company admin selector & CRUD
    $('#admin-company-select').addEventListener('change', async (e) => {
      state.editingEmp = null;
      await loadAdminCompany(e.target.value);
      const active = $('[data-atab].active')?.dataset.atab || 'summary';
      switchAdminTab(active);
      toast(`🏢 Switched to <b>${esc(state.adminCompany?.name || e.target.value)}</b>`, 'info');
    });
    $('#admin-add-company-btn').addEventListener('click', () => {
      const f = $('#add-company-form');
      f.hidden = !f.hidden;
      if (!f.hidden) f.querySelector('input')?.focus();
    });
    $('#cancel-add-company').addEventListener('click', () => {
      $('#add-company-form').reset();
      $('#add-company-form').hidden = true;
    });
    $('#add-company-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const name = String(fd.get('name') || '').trim();
      const nominationScope = String(fd.get('nominationScope') || 'both');
      if (!name) return;
      try {
        const comp = await DataStore.createCompany({ name, nominationScope });
        e.target.reset();
        e.target.hidden = true;
        await loadAdminCompany(comp.id);
        switchAdminTab('directory');
        toast(`🏢 Created company <b>${esc(comp.name)}</b>! Now add admins/employees or upload Excel.`);
      } catch (err) {
        toast(esc(err.message || 'Could not create company.'), 'error');
      }
    });
    $('#admin-del-company-btn').addEventListener('click', async () => {
      const cid = state.adminCompanyId;
      const cname = state.adminCompany?.name || cid;
      if (!cid || cid === DataStore.DEFAULT_COMPANY_ID || cid === state.company?.id) return;
      if (!confirm(`Delete company "${cname}" along with ALL its employees, nominations, and replies?`)) return;
      try {
        await DataStore.deleteCompany(cid);
        await loadAdminCompany(state.company?.id || DataStore.DEFAULT_COMPANY_ID);
        switchAdminTab('summary');
        toast(`🗑️ Deleted company ${esc(cname)}.`, 'info');
      } catch (err) {
        toast(esc(err.message || 'Could not delete company.'), 'error');
      }
    });

    $('#set-leaderboard').addEventListener('change', async (e) => {
      const cid = state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
      state.adminSettings = await DataStore.updateSettings({ showLeaderboard: e.target.checked }, cid);
      if (cid === state.company?.id) {
        state.settings = state.adminSettings;
        if (state.me) renderLeaderboard();
      }
      toast(e.target.checked ? '🏆 Leaderboard is now visible to employees' : '🤫 Leaderboard hidden from employees', 'info');
    });
    $('#set-self').addEventListener('change', async (e) => {
      const cid = state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
      state.adminSettings = await DataStore.updateSettings({ allowSelfNomination: e.target.checked }, cid);
      if (cid === state.company?.id) {
        state.settings = state.adminSettings;
        if (state.me) renderRecipients();
      }
    });
    $$('input[name="nom-scope"]').forEach((radio) =>
      radio.addEventListener('change', async (e) => {
        if (!e.target.checked) return;
        const val = e.target.value;
        const cid = state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
        try {
          state.adminSettings = await DataStore.updateSettings({ nominationScope: val }, cid);
          if (state.adminCompany) state.adminCompany.nominationScope = val;
          if (cid === state.company?.id) {
            state.settings = { ...state.settings, nominationScope: val };
            if (state.company) state.company.nominationScope = val;
            if (state.me) renderRecipients();
          }
          const labels = { team: 'Only Team Wise', all: 'To All', both: 'Both (Team & All)' };
          toast(`🎯 Nomination scope updated to <b>${labels[val] || val}</b>`, 'info');
        } catch (err) {
          toast(esc(err.message || 'Could not update nomination scope.'), 'error');
        }
      })
    );
    $('#logo-input').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const cid = state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
      try {
        const dataUrl = await processLogoFile(file);
        state.adminSettings = await DataStore.updateSettings({ companyLogo: dataUrl }, cid);
        await loadAdminCompany(cid);
        renderBranding();
        toast(`🎨 Logo updated for <b>${esc(state.adminCompany?.name || cid)}</b>!`);
      } catch (err) {
        toast(esc(err.message || 'Could not save company logo.'), 'error');
      } finally {
        e.target.value = '';
      }
    });
    $('#logo-remove').addEventListener('click', async () => {
      const cid = state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
      state.adminSettings = await DataStore.updateSettings({ companyLogo: '' }, cid);
      await loadAdminCompany(cid);
      renderBranding();
      toast('Company logo removed.', 'info');
    });
    $('#export-noms').addEventListener('click', exportNominations);
    $('#export-summary').addEventListener('click', exportSummary);
    $('#reset-demo').addEventListener('click', async () => {
      const cid = state.adminCompanyId || state.company?.id || DataStore.DEFAULT_COMPANY_ID;
      const cname = state.adminCompany?.name || cid;
      if (!confirm(`Reset nominations, replies, and settings for ${cname}?`)) return;
      await DataStore.resetAll(window.SEED, cid);
      shownSet.clear();
      saveShown();
      await loadAdminCompany(cid);
      renderBranding();
      renderSummary();
      afterDirectoryChange();
      toast(`♻️ ${esc(cname)} data reset`);
    });

    // Live updates across tabs (another employee sends thanks)
    addEventListener('storage', async (e) => {
      if (!e.key || !e.key.startsWith(DataStore.PREFIX)) return;
      const before = state.me ? unreadCount() : 0;
      await refresh();
      renderBranding();
      if (!$('#login-screen').hidden) return;
      if (!state.me) return logout();
      if ($('#dashboard').hidden) return;
      renderAll();
      if ($('#notif-drawer').classList.contains('open')) renderDrawer();
      if (!$('#admin-modal').hidden) {
        if (!isAdmin()) closeModals();
        else {
          const active = $('[data-atab].active').dataset.atab;
          if (active === 'summary') renderSummary();
          else if (active === 'directory' && !state.editingEmp) renderDirectory();
          else if (active === 'branding') renderBranding();
        }
      }
      if (unreadCount() > before) {
        HolidayAudio.chime('notify');
        maybeShowSanta();
        if (!receivedNoms().some((n) => !n.read && !shownSet.has(n.id))) toast('⚡ New shoutout in your Avengers Inbox!', 'info');
      }
    });

    // Live multi-device sync from Neon Postgres
    let syncing = false;
    async function syncFromServer() {
      if (syncing || DataStore.mode !== 'api' || !state.me || $('#dashboard').hidden) return;
      if (document.visibilityState !== 'visible') return;
      syncing = true;
      try {
        const before = unreadCount();
        await refresh();
        if (!state.me) return logout();
        renderAll();
        if ($('#notif-drawer').classList.contains('open')) renderDrawer();
        if (!$('#admin-modal').hidden && isAdmin() && state.adminCompanyId === state.company?.id) {
          const active = $('[data-atab].active')?.dataset.atab;
          if (active === 'summary') renderSummary();
          else if (active === 'directory' && !state.editingEmp) renderDirectory();
        }
        if (unreadCount() > before) {
          HolidayAudio.chime('notify');
          maybeShowSanta();
          if (!receivedNoms().some((n) => !n.read && !shownSet.has(n.id))) {
            toast('⚡ New shoutout in your Avengers Inbox!', 'info');
          }
        }
      } catch (err) {
        console.warn('[sync]', err.message);
      } finally {
        syncing = false;
      }
    }
    setInterval(syncFromServer, 15000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') syncFromServer();
    });

    // keep relative times fresh
    setInterval(() => {
      if (state.me && !$('#dashboard').hidden) {
        renderBanner();
        renderStats();
        renderSent();
      }
    }, 60000);
  }

  /* ----------------------------------------------------------------- boot */
  async function boot() {
    Effects.init({ snowCanvas: $('#snow-canvas'), fxCanvas: $('#fx-canvas') });
    await DataStore.init(window.SEED);
    await refresh();
    bindEvents();
    if (DataStore.lastSync && (DataStore.lastSync.nominations > 0 || DataStore.lastSync.replies > 0)) {
      const n = DataStore.lastSync.nominations;
      toast(`☁️ Synced <b>${n}</b> earlier nomination${n === 1 ? '' : 's'} from this device!`, 'info', 5000);
    }
    const sessionEmail = await DataStore.getSession();
    if (sessionEmail && byEmail(sessionEmail)) {
      state.me = byEmail(sessionEmail);
      await decryptMySecrets();
      // audio needs a user gesture; resume on first interaction
      addEventListener('pointerdown', () => HolidayAudio.unlock(), { once: true });
      enterDashboard();
    } else {
      if (sessionEmail) await DataStore.clearSession();
      showLogin();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
