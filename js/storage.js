/* =========================================================================
 * Office Santa — Multi-company Data layer
 * -------------------------------------------------------------------------
 * Uses the Vercel Serverless API (`/api/store`, backed by Neon Postgres)
 * whenever available so all companies, employees, nominations, replies, and
 * logos sync live across devices with strict tenant isolation. Automatically
 * falls back to localStorage when opened offline or via a static-only server.
 * ========================================================================= */
(function (global) {
  'use strict';

  const DEFAULT_COMPANY_ID = 'quickinsure';
  const PREFIX = 'officeSanta.v2.';
  const KEYS = {
    companies: PREFIX + 'companies',
    employees: PREFIX + 'employees',
    nominations: PREFIX + 'nominations',
    replies: PREFIX + 'replies',
    settings: PREFIX + 'settings',
    seeded: PREFIX + 'seeded',
    session: PREFIX + 'session',
  };
  const DEFAULT_SETTINGS = { allowSelfNomination: false, showLeaderboard: true, companyLogo: '', nominationScope: 'both' };
  const MIGRATED_KEY = PREFIX + 'migratedToDb';
  const API_URL = '/api/store';

  const uid = () =>
    global.crypto && crypto.randomUUID
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  const norm = (e) => String(e || '').trim().toLowerCase();
  const normPhone = (v) => String(v || '').replace(/\D/g, '');
  const clean = (v) => String(v || '').replace(/\s+/g, ' ').trim();
  const slugify = (v) =>
    String(v || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'company';

  class LocalStorageAdapter {
    async get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (_) {
        return fallback;
      }
    }
    async set(key, value) {
      localStorage.setItem(key, JSON.stringify(value));
    }
    async remove(key) {
      localStorage.removeItem(key);
    }
  }

  // Session is per-browser-tab so you can test two employees side by side.
  const session = {
    get: () => sessionStorage.getItem(KEYS.session),
    set: (v) => sessionStorage.setItem(KEYS.session, v),
    clear: () => sessionStorage.removeItem(KEYS.session),
  };

  async function apiGet(viewerEmail, companyId) {
    const params = new URLSearchParams();
    if (viewerEmail) params.set('viewer', norm(viewerEmail));
    if (companyId) params.set('companyId', norm(companyId));
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(API_URL + qs, { cache: 'no-store' });
    if (!res.ok) throw new Error(`API GET failed (${res.status})`);
    const data = await res.json();
    if (!data || !data.ok) throw new Error(data?.error || 'API GET failed');
    return data;
  }

  async function apiPost(payload) {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data?.error || `API POST failed (${res.status})`);
    return data;
  }

  function createStore(adapter) {
    const list = (key) => adapter.get(key, []);
    let mode = 'local'; // 'api' | 'local'
    let cached = null;
    let lastSync = { nominations: 0, replies: 0 };

    async function localCompanies() {
      const rows = await list(KEYS.companies);
      if (rows.length) return rows;
      const oldSettings = await adapter.get(KEYS.settings, {});
      return [
        {
          id: DEFAULT_COMPANY_ID,
          name: 'Quickinsure',
          logo: oldSettings.companyLogo || '',
          allowSelfNomination: !!oldSettings.allowSelfNomination,
          showLeaderboard: oldSettings.showLeaderboard !== false,
          nominationScope: oldSettings.nominationScope || 'both',
        },
      ];
    }

    async function localLoadAll(viewerEmail, companyId) {
      const [companies, allEmps, allNoms, allReps] = await Promise.all([
        localCompanies(),
        list(KEYS.employees),
        list(KEYS.nominations),
        list(KEYS.replies),
      ]);
      const viewer = norm(viewerEmail);
      const viewerEmp = allEmps.find((e) => norm(e.email) === viewer) || null;
      const activeId = companyId || viewerEmp?.companyId || DEFAULT_COMPANY_ID;
      const company = companies.find((c) => c.id === activeId) || companies[0];
      return {
        viewerEmployee: viewerEmp,
        company,
        companies,
        employees: allEmps.filter((e) => (e.companyId || DEFAULT_COMPANY_ID) === company.id),
        nominations: allNoms.filter((n) => (n.companyId || DEFAULT_COMPANY_ID) === company.id),
        replies: allReps.filter((r) => (r.companyId || DEFAULT_COMPANY_ID) === company.id),
        settings: {
          allowSelfNomination: !!company.allowSelfNomination,
          showLeaderboard: company.showLeaderboard !== false,
          companyLogo: company.logo || '',
          nominationScope: company.nominationScope || 'both',
        },
      };
    }

    return {
      PREFIX,
      DEFAULT_COMPANY_ID,
      uid,
      get mode() {
        return mode;
      },
      get lastSync() {
        return lastSync;
      },

      async init(seed) {
        if (location.protocol === 'http:' || location.protocol === 'https:') {
          try {
            const probe = await apiGet(session.get());
            mode = 'api';
            if (!probe.seeded && seed) {
              await apiPost({ action: 'initSeed', employees: seed.employees });
              cached = await apiGet(session.get());
            } else {
              cached = probe;
            }
            // One-time automatic migration of any earlier browser-local nominations/replies to Neon Postgres
            try {
              if (!localStorage.getItem(MIGRATED_KEY)) {
                const rawNoms = await adapter.get(KEYS.nominations, []);
                const rawReps = await adapter.get(KEYS.replies, []);
                const localNoms = Array.isArray(rawNoms)
                  ? rawNoms.filter((n) => norm(n?.fromEmail).includes('@') && norm(n?.toEmail).includes('@'))
                  : [];
                const localReps = Array.isArray(rawReps) ? rawReps : [];
                if (localNoms.length || localReps.length) {
                  const syncRes = await apiPost({
                    action: 'syncLocal',
                    nominations: localNoms,
                    replies: localReps,
                  });
                  lastSync = {
                    nominations: syncRes.syncedNominations || 0,
                    replies: syncRes.syncedReplies || 0,
                  };
                  localStorage.setItem(MIGRATED_KEY, new Date().toISOString());
                  cached = await apiGet(session.get());
                } else {
                  localStorage.setItem(MIGRATED_KEY, 'none');
                }
              }
            } catch (syncErr) {
              console.warn('[DataStore] Local-to-Neon migration deferred:', syncErr.message);
            }
            return;
          } catch (err) {
            console.warn('[DataStore] /api/store unavailable, falling back to localStorage:', err.message);
          }
        }
        mode = 'local';
        const seeded = await adapter.get(KEYS.seeded, false);
        if (!seeded && seed) await this.resetAll(seed, DEFAULT_COMPANY_ID);
      },

      async login(identifier) {
        if (mode === 'api') {
          const r = await apiPost({ action: 'login', identifier });
          cached = null;
          return { employee: r.employee, company: r.company };
        }
        const raw = String(identifier || '').trim();
        const lower = norm(raw);
        const digits = normPhone(raw);
        const allEmps = await list(KEYS.employees);
        const companies = await localCompanies();
        const emp =
          allEmps.find((e) => norm(e.email) === lower) ||
          allEmps.find((e) => {
            const p = normPhone(e.phone);
            return digits.length >= 7 && p && (p === digits || (p.length >= 10 && digits.length >= 10 && p.slice(-10) === digits.slice(-10)));
          });
        if (!emp) throw new Error('⚡ Avengers HQ can’t find that User ID in the directory. Check with your Admin!');
        const company = companies.find((c) => c.id === (emp.companyId || DEFAULT_COMPANY_ID)) || companies[0];
        return { employee: emp, company };
      },

      async loadAll(viewerEmail, companyId) {
        if (mode === 'api') {
          if (cached && viewerEmail === undefined && !companyId) {
            const c = cached;
            cached = null;
            return c;
          }
          cached = null;
          return apiGet(viewerEmail ?? session.get(), companyId);
        }
        return localLoadAll(viewerEmail ?? session.get(), companyId);
      },

      /* Companies */
      async createCompany({ name, logo = '', nominationScope = 'both' }) {
        if (mode === 'api') {
          const r = await apiPost({ action: 'createCompany', actorEmail: session.get(), name, logo, nominationScope });
          return r.company;
        }
        const companies = await localCompanies();
        const base = slugify(name);
        let id = base;
        let i = 2;
        while (companies.some((c) => c.id === id)) id = `${base}-${i++}`;
        const company = { id, name: clean(name), logo, allowSelfNomination: false, showLeaderboard: true, nominationScope: nominationScope || 'both' };
        companies.push(company);
        await adapter.set(KEYS.companies, companies);
        return company;
      },

      async updateCompany(companyId, patch) {
        if (mode === 'api') {
          const r = await apiPost({ action: 'updateCompany', actorEmail: session.get(), companyId, ...patch });
          return r.company;
        }
        const companies = await localCompanies();
        const idx = companies.findIndex((c) => c.id === companyId);
        if (idx === -1) throw new Error('Company not found.');
        companies[idx] = { ...companies[idx], ...patch };
        await adapter.set(KEYS.companies, companies);
        return companies[idx];
      },

      async deleteCompany(companyId) {
        if (mode === 'api') {
          await apiPost({ action: 'deleteCompany', actorEmail: session.get(), companyId });
          return;
        }
        const companies = (await localCompanies()).filter((c) => c.id !== companyId);
        await adapter.set(KEYS.companies, companies);
        await adapter.set(KEYS.employees, (await list(KEYS.employees)).filter((e) => (e.companyId || DEFAULT_COMPANY_ID) !== companyId));
        await adapter.set(KEYS.nominations, (await list(KEYS.nominations)).filter((n) => (n.companyId || DEFAULT_COMPANY_ID) !== companyId));
        await adapter.set(KEYS.replies, (await list(KEYS.replies)).filter((r) => (r.companyId || DEFAULT_COMPANY_ID) !== companyId));
      },

      async resetAll(seed, companyId = DEFAULT_COMPANY_ID) {
        if (mode === 'api') {
          await apiPost({
            action: 'resetAll',
            actorEmail: session.get(),
            companyId,
            employees: companyId === DEFAULT_COMPANY_ID ? seed.employees.map((e) => ({ ...e, email: norm(e.email) })) : [],
          });
          cached = null;
          return;
        }
        await adapter.set(KEYS.employees, seed.employees.map((e) => ({ ...e, email: norm(e.email), companyId: DEFAULT_COMPANY_ID })));
        await adapter.set(KEYS.nominations, seed.buildNominations(uid));
        await adapter.set(KEYS.replies, seed.buildReplies ? seed.buildReplies(uid) : []);
        await adapter.set(KEYS.settings, { ...DEFAULT_SETTINGS });
        await adapter.set(KEYS.companies, [
          { id: DEFAULT_COMPANY_ID, name: 'Quickinsure', logo: '', allowSelfNomination: false, showLeaderboard: true },
        ]);
        await adapter.set(KEYS.seeded, true);
      },

      /* Employees */
      async getEmployees(companyId) {
        if (mode === 'api') return (await apiGet(session.get(), companyId)).employees;
        return (await localLoadAll(session.get(), companyId)).employees;
      },

      async upsertEmployees(incoming, { replace = false, companyId = DEFAULT_COMPANY_ID } = {}) {
        if (mode === 'api') {
          const r = await apiPost({
            action: 'upsertEmployees',
            actorEmail: session.get(),
            companyId,
            employees: incoming,
            replace,
          });
          return { added: r.added, updated: r.updated, total: r.total };
        }
        const allCurrent = await list(KEYS.employees);
        const kept = replace ? allCurrent.filter((e) => (e.companyId || DEFAULT_COMPANY_ID) !== companyId) : allCurrent;
        const map = new Map(kept.map((e) => [norm(e.email), e]));
        let added = 0;
        let updated = 0;
        for (const raw of incoming) {
          const phoneDigits = normPhone(raw.phone);
          let email = norm(raw.email);
          if (!email && phoneDigits.length >= 7) email = `mobile:${phoneDigits}`;
          if (!email) continue;
          const prev = map.get(email);
          const emp = {
            empId: clean(raw.empId),
            name: clean(raw.name),
            email,
            phone: clean(raw.phone) || (/^\d{7,15}$/.test(email) ? email : ''),
            companyId,
            team: clean(raw.team) || 'General',
            floor: clean(raw.floor) || 'Main Floor',
            role: clean(raw.role),
            accessRole: raw.accessRole || prev?.accessRole || 'teammate',
            manager: clean(raw.manager),
            doj: clean(raw.doj),
          };
          if (map.has(email)) updated++;
          else added++;
          map.set(email, emp);
        }
        const all = [...map.values()];
        await adapter.set(KEYS.employees, all);
        return { added, updated, total: all.filter((e) => (e.companyId || DEFAULT_COMPANY_ID) === companyId).length };
      },

      async deleteEmployee(email, companyId = DEFAULT_COMPANY_ID) {
        if (mode === 'api') {
          await apiPost({ action: 'deleteEmployee', actorEmail: session.get(), email: norm(email), companyId });
          return;
        }
        const all = await list(KEYS.employees);
        await adapter.set(KEYS.employees, all.filter((e) => norm(e.email) !== norm(email)));
      },

      /* Nominations */
      async getNominations(companyId) {
        if (mode === 'api') return (await apiGet(session.get(), companyId)).nominations;
        return (await localLoadAll(session.get(), companyId)).nominations;
      },

      async addNominations(items) {
        if (mode === 'api') {
          const r = await apiPost({ action: 'addNominations', items });
          return r.created || [];
        }
        const all = await list(KEYS.nominations);
        const now = new Date().toISOString();
        const created = items.map((n) => ({
          id: uid(),
          createdAt: now,
          read: false,
          companyId: DEFAULT_COMPANY_ID,
          ...n,
          fromEmail: norm(n.fromEmail),
          toEmail: norm(n.toEmail),
        }));
        await adapter.set(KEYS.nominations, all.concat(created));
        return created;
      },

      async markNominationsRead(ids) {
        if (mode === 'api') {
          await apiPost({ action: 'markNominationsRead', viewerEmail: session.get(), ids });
          return;
        }
        const set = new Set(ids);
        const all = await list(KEYS.nominations);
        await adapter.set(KEYS.nominations, all.map((n) => (set.has(n.id) ? { ...n, read: true } : n)));
      },

      /* Thank-you-back replies */
      async getReplies(companyId) {
        if (mode === 'api') return (await apiGet(session.get(), companyId)).replies;
        return (await localLoadAll(session.get(), companyId)).replies;
      },

      async addReply(reply) {
        if (mode === 'api') {
          const r = await apiPost({ action: 'addReply', reply });
          return r.reply;
        }
        const all = await list(KEYS.replies);
        const created = {
          id: uid(),
          createdAt: new Date().toISOString(),
          read: false,
          companyId: DEFAULT_COMPANY_ID,
          ...reply,
          fromEmail: norm(reply.fromEmail),
          toEmail: norm(reply.toEmail),
        };
        all.push(created);
        await adapter.set(KEYS.replies, all);
        return created;
      },

      async markRepliesRead(ids) {
        if (mode === 'api') {
          await apiPost({ action: 'markRepliesRead', viewerEmail: session.get(), ids });
          return;
        }
        const set = new Set(ids);
        const all = await list(KEYS.replies);
        await adapter.set(KEYS.replies, all.map((r) => (set.has(r.id) ? { ...r, read: true } : r)));
      },

      /* Settings */
      async getSettings(companyId) {
        if (mode === 'api') return { ...DEFAULT_SETTINGS, ...(await apiGet(session.get(), companyId)).settings };
        return (await localLoadAll(session.get(), companyId)).settings;
      },
      async updateSettings(patch, companyId = DEFAULT_COMPANY_ID) {
        if (mode === 'api') {
          const r = await apiPost({ action: 'updateSettings', actorEmail: session.get(), companyId, patch });
          return { ...DEFAULT_SETTINGS, ...r.settings };
        }
        const companies = await localCompanies();
        const idx = companies.findIndex((c) => c.id === companyId);
        if (idx >= 0) {
          if (typeof patch.allowSelfNomination === 'boolean') companies[idx].allowSelfNomination = patch.allowSelfNomination;
          if (typeof patch.showLeaderboard === 'boolean') companies[idx].showLeaderboard = patch.showLeaderboard;
          if (typeof patch.companyLogo === 'string') companies[idx].logo = patch.companyLogo;
          if (typeof patch.nominationScope === 'string') companies[idx].nominationScope = patch.nominationScope;
          await adapter.set(KEYS.companies, companies);
          return {
            allowSelfNomination: !!companies[idx].allowSelfNomination,
            showLeaderboard: companies[idx].showLeaderboard !== false,
            companyLogo: companies[idx].logo || '',
            nominationScope: companies[idx].nominationScope || 'both',
          };
        }
        return { ...DEFAULT_SETTINGS, ...patch };
      },

      /* Session */
      async getSession() {
        return session.get();
      },
      async setSession(email) {
        session.set(norm(email));
      },
      async clearSession() {
        session.clear();
      },
    };
  }

  global.createStore = createStore;
  global.DataStore = createStore(new LocalStorageAdapter());
})(window);
