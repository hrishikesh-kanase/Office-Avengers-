/* =========================================================================
 * Office Santa — Multi-company Vercel Serverless API (Neon Postgres)
 * -------------------------------------------------------------------------
 * Routes:
 *   GET  /api/store?viewer=<email>&companyId=<optional, admin only>
 *   POST /api/store  { action, ...payload }
 *
 * Security & Isolation:
 * - Reads DATABASE_URL (or POSTGRES_URL) strictly from server env vars.
 * - Schema migration is non-destructive (ALTER TABLE ... ADD COLUMN IF NOT EXISTS)
 *   so existing Quickinsure employees, nominations, replies, and logo persist.
 * - Strict tenant isolation: non-admin viewers ALWAYS receive ONLY their own
 *   company's employees, nominations, replies, logo, and settings.
 * - Unauthenticated GET (no viewer) returns zero employee/nomination rows.
 * - Secret Santa privacy is enforced server-side: sender identity is NEVER
 *   exposed to the recipient, Admin, or any other viewer.
 * ========================================================================= */
import { neon } from '@neondatabase/serverless';

const DEFAULT_COMPANY_ID = 'quickinsure';
const DEFAULT_COMPANY_NAME = 'Quickinsure';
const SUPER_ADMIN_EMAILS = new Set(['hrishikesh.k@quickinsure.co.in']);
const VALID_CATEGORIES = new Set(['ironman', 'captain', 'hulk', 'spiderman', 'strange', 'blackwidow', 'shuri', 'gift', 'team', 'floor', 'guardian', 'secret']);
const VALID_SCOPES = new Set(['team', 'all', 'both']);
const VALID_ACCESS_ROLES = new Set(['admin', 'teammate']);
const DEFAULT_SETTINGS = { allowSelfNomination: false, showLeaderboard: true, companyLogo: '', nominationScope: 'both' };

const norm = (v) => String(v || '').trim().toLowerCase();
const clean = (v) => String(v || '').replace(/\s+/g, ' ').trim();
const normPhone = (v) => String(v || '').replace(/\D/g, '');
const slugify = (v) =>
  String(v || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'company';
const uid = () =>
  globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

let _sql = null;
function getSql() {
  if (!_sql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error('DATABASE_URL / POSTGRES_URL is not configured.');
    _sql = neon(url);
  }
  return _sql;
}

let _schemaReady = null;
async function ensureSchema() {
  if (!_schemaReady) {
    _schemaReady = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS os_companies (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          logo TEXT NOT NULL DEFAULT '',
          allow_self_nomination BOOLEAN NOT NULL DEFAULT FALSE,
          show_leaderboard BOOLEAN NOT NULL DEFAULT TRUE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS os_employees (
          email TEXT PRIMARY KEY,
          emp_id TEXT NOT NULL DEFAULT '',
          name TEXT NOT NULL,
          team TEXT NOT NULL DEFAULT 'General',
          floor TEXT NOT NULL DEFAULT 'Main Floor',
          role TEXT NOT NULL DEFAULT '',
          manager TEXT NOT NULL DEFAULT '',
          doj TEXT NOT NULL DEFAULT '',
          phone TEXT NOT NULL DEFAULT '',
          company_id TEXT NOT NULL DEFAULT 'quickinsure',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS os_nominations (
          id TEXT PRIMARY KEY,
          from_email TEXT NOT NULL,
          to_email TEXT NOT NULL,
          category TEXT NOT NULL,
          is_secret BOOLEAN NOT NULL DEFAULT FALSE,
          message TEXT NOT NULL DEFAULT '',
          encrypted_message JSONB,
          batch_id TEXT NOT NULL,
          company_id TEXT NOT NULL DEFAULT 'quickinsure',
          read BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS os_replies (
          id TEXT PRIMARY KEY,
          nomination_id TEXT NOT NULL,
          from_email TEXT NOT NULL,
          to_email TEXT NOT NULL,
          emoji TEXT NOT NULL DEFAULT '🙏',
          message TEXT NOT NULL,
          company_id TEXT NOT NULL DEFAULT 'quickinsure',
          read BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS os_settings (
          id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
          allow_self_nomination BOOLEAN NOT NULL DEFAULT FALSE,
          show_leaderboard BOOLEAN NOT NULL DEFAULT TRUE,
          company_logo TEXT NOT NULL DEFAULT '',
          seeded BOOLEAN NOT NULL DEFAULT FALSE,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`INSERT INTO os_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING`;

      // Non-destructive column upgrades for existing databases
      await sql`ALTER TABLE os_employees ADD COLUMN IF NOT EXISTS company_id TEXT NOT NULL DEFAULT 'quickinsure'`;
      await sql`ALTER TABLE os_employees ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE os_employees ADD COLUMN IF NOT EXISTS access_role TEXT NOT NULL DEFAULT 'teammate'`;
      await sql`ALTER TABLE os_companies ADD COLUMN IF NOT EXISTS nomination_scope TEXT NOT NULL DEFAULT 'both'`;
      await sql`ALTER TABLE os_nominations ADD COLUMN IF NOT EXISTS company_id TEXT NOT NULL DEFAULT 'quickinsure'`;
      await sql`ALTER TABLE os_replies ADD COLUMN IF NOT EXISTS company_id TEXT NOT NULL DEFAULT 'quickinsure'`;

      // Migrate existing os_settings into default Quickinsure company row (idempotent)
      const [sRow] = await sql`
        SELECT allow_self_nomination, show_leaderboard, company_logo FROM os_settings WHERE id = 1
      `;
      await sql`
        INSERT INTO os_companies (id, name, logo, allow_self_nomination, show_leaderboard)
        VALUES (
          ${DEFAULT_COMPANY_ID},
          ${DEFAULT_COMPANY_NAME},
          ${sRow?.company_logo || ''},
          ${!!sRow?.allow_self_nomination},
          ${sRow?.show_leaderboard !== false}
        )
        ON CONFLICT (id) DO NOTHING
      `;
    })().catch((err) => {
      _schemaReady = null;
      throw err;
    });
  }
  return _schemaReady;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function isSuperAdminEmail(actorEmail) {
  return SUPER_ADMIN_EMAILS.has(norm(actorEmail));
}

function normScope(v, fallback = 'both') {
  const s = norm(v);
  return VALID_SCOPES.has(s) ? s : fallback;
}

function normAccessRole(v, fallback = '') {
  const r = norm(v);
  return VALID_ACCESS_ROLES.has(r) ? r : fallback;
}

async function resolveActor(sql, actorEmail) {
  const email = norm(actorEmail);
  if (!email) {
    return { isSuperAdmin: false, isCompanyAdmin: false, isAdmin: false, accessRole: 'teammate', companyId: '', email: '' };
  }
  const row = await findEmployeeByIdentifier(sql, email);
  const superAdmin = isSuperAdminEmail(email) || isSuperAdminEmail(row?.email);
  const companyAdmin = !!row && norm(row.access_role) === 'admin';
  return {
    isSuperAdmin: superAdmin,
    isCompanyAdmin: companyAdmin,
    isAdmin: superAdmin || companyAdmin,
    accessRole: superAdmin ? 'super_admin' : companyAdmin ? 'admin' : 'teammate',
    companyId: row?.company_id || (superAdmin ? DEFAULT_COMPANY_ID : ''),
    email: row ? norm(row.email) : email,
  };
}

function mapCompany(r) {
  if (!r) return null;
  return {
    id: r.id,
    name: r.name || r.id,
    logo: r.logo || '',
    allowSelfNomination: !!r.allow_self_nomination,
    showLeaderboard: r.show_leaderboard !== false,
    nominationScope: normScope(r.nomination_scope, 'both'),
  };
}

function mapEmployee(r) {
  const email = norm(r.email);
  const superAdmin = isSuperAdminEmail(email);
  const companyAdmin = norm(r.access_role) === 'admin';
  return {
    empId: r.emp_id || '',
    name: r.name || '',
    email,
    phone: r.phone || '',
    companyId: r.company_id || DEFAULT_COMPANY_ID,
    team: r.team || 'General',
    floor: r.floor || 'Main Floor',
    role: r.role || '',
    accessRole: superAdmin ? 'super_admin' : companyAdmin ? 'admin' : 'teammate',
    isSuperAdmin: superAdmin,
    isAdmin: superAdmin || companyAdmin,
    manager: r.manager || '',
    doj: r.doj || '',
  };
}

function settingsFromCompany(c) {
  if (!c) return { ...DEFAULT_SETTINGS };
  return {
    allowSelfNomination: !!c.allowSelfNomination,
    showLeaderboard: c.showLeaderboard !== false,
    companyLogo: c.logo || '',
    nominationScope: normScope(c.nominationScope, 'both'),
  };
}

async function findEmployeeByIdentifier(sql, rawIdentifier) {
  const raw = String(rawIdentifier || '').trim();
  if (!raw) return null;
  const lower = norm(raw);
  const directRows = await sql`
    SELECT email, emp_id, name, team, floor, role, access_role, manager, doj, phone, company_id
    FROM os_employees
    WHERE LOWER(email) = ${lower}
    LIMIT 1
  `;
  if (directRows[0]) return directRows[0];
  const digits = normPhone(raw);
  if (digits.length < 7) return null;
  const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
  const rows = await sql`
    SELECT email, emp_id, name, team, floor, role, access_role, manager, doj, phone, company_id
    FROM os_employees
    WHERE phone <> ''
      AND (
        REGEXP_REPLACE(phone, '[^0-9]', '', 'g') = ${digits}
        OR (
          LENGTH(REGEXP_REPLACE(phone, '[^0-9]', '', 'g')) >= 10
          AND RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = ${last10}
        )
      )
    LIMIT 1
  `;
  return rows[0] || null;
}

export async function GET(request) {
  try {
    await ensureSchema();
    const sql = getSql();
    const url = new URL(request.url);
    const viewer = norm(url.searchParams.get('viewer'));
    const requestedCompanyId = norm(url.searchParams.get('companyId'));

    const [sRow] = await sql`SELECT seeded FROM os_settings WHERE id = 1`;
    const seeded = !!sRow?.seeded;

    // Never expose any company's employee directory before login
    if (!viewer) {
      return json({
        ok: true,
        seeded,
        viewerEmployee: null,
        company: null,
        companies: [],
        employees: [],
        nominations: [],
        replies: [],
        settings: { ...DEFAULT_SETTINGS },
      });
    }

    const viewerRow = await findEmployeeByIdentifier(sql, viewer);
    if (!viewerRow) {
      return json({
        ok: true,
        seeded,
        viewerEmployee: null,
        company: null,
        companies: [],
        employees: [],
        nominations: [],
        replies: [],
        settings: { ...DEFAULT_SETTINGS },
      });
    }

    const viewerEmail = norm(viewerRow.email);
    const viewerIsSuperAdmin = isSuperAdminEmail(viewerEmail);
    const companyRows = await sql`
      SELECT id, name, logo, allow_self_nomination, show_leaderboard, nomination_scope
      FROM os_companies
      ORDER BY CASE WHEN id = 'quickinsure' THEN 0 ELSE 1 END, name
    `;
    const allCompanies = companyRows.map(mapCompany);
    const companyMap = new Map(allCompanies.map((c) => [c.id, c]));

    let activeCompanyId = viewerRow.company_id || DEFAULT_COMPANY_ID;
    if (viewerIsSuperAdmin && requestedCompanyId && companyMap.has(requestedCompanyId)) {
      activeCompanyId = requestedCompanyId;
    }
    const activeCompany = companyMap.get(activeCompanyId) || allCompanies[0] || null;
    if (activeCompany) activeCompanyId = activeCompany.id;

    const [empRows, nomRows, repRows] = await Promise.all([
      sql`
        SELECT email, emp_id, name, team, floor, role, access_role, manager, doj, phone, company_id
        FROM os_employees
        WHERE company_id = ${activeCompanyId}
        ORDER BY team, name
      `,
      sql`
        SELECT id, from_email, to_email, category, is_secret, message, encrypted_message, batch_id, read, created_at, company_id
        FROM os_nominations
        WHERE company_id = ${activeCompanyId}
        ORDER BY created_at DESC
      `,
      sql`
        SELECT id, nomination_id, from_email, to_email, emoji, message, read, created_at, company_id
        FROM os_replies
        WHERE company_id = ${activeCompanyId}
        ORDER BY created_at DESC
      `,
    ]);

    const secretNomIds = new Set();
    const nominations = nomRows.map((row) => {
      const fromEmail = norm(row.from_email);
      const toEmail = norm(row.to_email);
      const isSecret = !!row.is_secret || row.category === 'gift' || row.category === 'secret';
      if (isSecret) {
        secretNomIds.add(row.id);
        let exposedFrom = '[secret]';
        let encryptedMessage = null;
        if (viewerEmail === toEmail) {
          exposedFrom = '[secret]';
          encryptedMessage = row.encrypted_message || null;
        } else if (viewerEmail === fromEmail) {
          exposedFrom = fromEmail;
          encryptedMessage = null;
        }
        return {
          id: row.id,
          fromEmail: exposedFrom,
          toEmail,
          companyId: row.company_id || activeCompanyId,
          category: row.category === 'secret' ? 'secret' : 'gift',
          isSecret: true,
          message: '',
          encryptedMessage,
          batchId: row.batch_id,
          read: !!row.read,
          createdAt: new Date(row.created_at).toISOString(),
        };
      }
      return {
        id: row.id,
        fromEmail,
        toEmail,
        companyId: row.company_id || activeCompanyId,
        category: row.category,
        isSecret: false,
        message: row.message || '',
        encryptedMessage: null,
        batchId: row.batch_id,
        read: !!row.read,
        createdAt: new Date(row.created_at).toISOString(),
      };
    });

    const replies = repRows.map((row) => {
      const fromEmail = norm(row.from_email);
      const toEmail = norm(row.to_email);
      const isSecretReply = secretNomIds.has(row.nomination_id);
      if (isSecretReply) {
        const isSender = viewerEmail === fromEmail;
        const isRecipient = viewerEmail === toEmail;
        return {
          id: row.id,
          nominationId: row.nomination_id,
          fromEmail,
          toEmail: isRecipient ? toEmail : '[secret]',
          companyId: row.company_id || activeCompanyId,
          emoji: row.emoji || '🙏',
          message: isSender || isRecipient ? row.message || '' : '',
          read: !!row.read,
          createdAt: new Date(row.created_at).toISOString(),
        };
      }
      return {
        id: row.id,
        nominationId: row.nomination_id,
        fromEmail,
        toEmail,
        companyId: row.company_id || activeCompanyId,
        emoji: row.emoji || '🙏',
        message: row.message || '',
        read: !!row.read,
        createdAt: new Date(row.created_at).toISOString(),
      };
    });

    return json({
      ok: true,
      seeded,
      viewerEmployee: mapEmployee(viewerRow),
      company: activeCompany,
      companies: viewerIsSuperAdmin ? allCompanies : activeCompany ? [activeCompany] : [],
      employees: empRows.map(mapEmployee),
      nominations,
      replies,
      settings: settingsFromCompany(activeCompany),
    });
  } catch (err) {
    console.error('[api/store GET]', err);
    return json({ ok: false, error: err.message || 'Database error' }, 500);
  }
}

async function upsertEmployeeBatch(sql, incoming, companyId, { isSuperAdmin = false } = {}) {
  const cid = norm(companyId) || DEFAULT_COMPANY_ID;
  let added = 0;
  let updated = 0;
  let skipped = 0;
  const existing = await sql`SELECT email, company_id, access_role FROM os_employees`;
  const existingMap = new Map(existing.map((r) => [norm(r.email), { companyId: r.company_id, accessRole: r.access_role }]));

  for (const raw of incoming) {
    const phoneDigits = normPhone(raw.phone);
    let email = norm(raw.email);
    if (!email && phoneDigits.length >= 7) email = `mobile:${phoneDigits}`;
    if (!email) continue;
    const prev = existingMap.get(email);
    // Company Admins cannot steal/overwrite users belonging to another company or touch Super Admins
    if (!isSuperAdmin && ((prev && prev.companyId && prev.companyId !== cid) || isSuperAdminEmail(email))) {
      skipped++;
      continue;
    }
    const empId = clean(raw.empId);
    const name = clean(raw.name);
    const team = clean(raw.team) || 'General';
    const floor = clean(raw.floor) || 'Main Floor';
    const role = clean(raw.role);
    const manager = clean(raw.manager);
    const doj = clean(raw.doj);
    const phone = clean(raw.phone) || (/^\d{7,15}$/.test(email) ? email : '');
    const reqRole = normAccessRole(raw.accessRole, '');
    const accessRole = isSuperAdminEmail(email)
      ? 'admin'
      : reqRole || (prev?.accessRole === 'admin' ? 'admin' : 'teammate');
    if (prev) updated++;
    else added++;
    existingMap.set(email, { companyId: cid, accessRole });
    await sql`
      INSERT INTO os_employees (email, emp_id, name, team, floor, role, access_role, manager, doj, phone, company_id, updated_at)
      VALUES (${email}, ${empId}, ${name}, ${team}, ${floor}, ${role}, ${accessRole}, ${manager}, ${doj}, ${phone}, ${cid}, NOW())
      ON CONFLICT (email) DO UPDATE SET
        emp_id = EXCLUDED.emp_id,
        name = EXCLUDED.name,
        team = EXCLUDED.team,
        floor = EXCLUDED.floor,
        role = EXCLUDED.role,
        access_role = EXCLUDED.access_role,
        manager = EXCLUDED.manager,
        doj = EXCLUDED.doj,
        phone = EXCLUDED.phone,
        company_id = EXCLUDED.company_id,
        updated_at = NOW()
    `;
  }
  const [{ cnt }] = await sql`SELECT COUNT(*)::int AS cnt FROM os_employees WHERE company_id = ${cid}`;
  return { added, updated, skipped, total: cnt };
}

export async function POST(request) {
  try {
    await ensureSchema();
    const sql = getSql();
    const body = await request.json().catch(() => ({}));
    const action = body?.action;

    if (action === 'login') {
      const identifier = String(body.identifier || '').trim();
      if (!identifier) return json({ ok: false, error: 'Please enter your User ID.' }, 400);
      if (identifier.length < 2) {
        return json({ ok: false, error: 'Please enter a valid User ID.' }, 400);
      }
      const empRow = await findEmployeeByIdentifier(sql, identifier);
      if (!empRow) {
        return json(
          { ok: false, error: '⚡ Avengers HQ can’t find that User ID in the directory. Check with your Admin!' },
          404
        );
      }
      const cid = empRow.company_id || DEFAULT_COMPANY_ID;
      const [compRow] = await sql`
        SELECT id, name, logo, allow_self_nomination, show_leaderboard, nomination_scope
        FROM os_companies
        WHERE id = ${cid}
        LIMIT 1
      `;
      return json({
        ok: true,
        employee: mapEmployee(empRow),
        company: mapCompany(compRow) || { id: cid, name: cid, logo: '', allowSelfNomination: false, showLeaderboard: true, nominationScope: 'both' },
      });
    }

    if (action === 'createCompany') {
      const actor = await resolveActor(sql, body.actorEmail);
      if (!actor.isSuperAdmin) return json({ ok: false, error: 'Super Admin access required.' }, 403);
      const name = clean(body.name);
      if (!name) return json({ ok: false, error: 'Company name is required.' }, 400);
      const baseSlug = slugify(name);
      let id = baseSlug;
      let suffix = 2;
      while ((await sql`SELECT id FROM os_companies WHERE id = ${id} LIMIT 1`).length > 0) {
        id = `${baseSlug}-${suffix++}`;
      }
      const logo = typeof body.logo === 'string' ? body.logo : '';
      const nominationScope = normScope(body.nominationScope, 'both');
      const [row] = await sql`
        INSERT INTO os_companies (id, name, logo, allow_self_nomination, show_leaderboard, nomination_scope)
        VALUES (${id}, ${name}, ${logo}, FALSE, TRUE, ${nominationScope})
        RETURNING id, name, logo, allow_self_nomination, show_leaderboard, nomination_scope
      `;
      return json({ ok: true, company: mapCompany(row) });
    }

    if (action === 'updateCompany') {
      const actor = await resolveActor(sql, body.actorEmail);
      if (!actor.isAdmin) return json({ ok: false, error: 'Admin access required.' }, 403);
      const companyId = norm(body.companyId);
      if (!companyId) return json({ ok: false, error: 'Company ID required.' }, 400);
      if (!actor.isSuperAdmin && companyId !== actor.companyId) {
        return json({ ok: false, error: 'You can only manage your own company.' }, 403);
      }
      const [cur] = await sql`
        SELECT id, name, logo, allow_self_nomination, show_leaderboard, nomination_scope
        FROM os_companies WHERE id = ${companyId} LIMIT 1
      `;
      if (!cur) return json({ ok: false, error: 'Company not found.' }, 404);
      const name = actor.isSuperAdmin ? (clean(body.name) || cur.name) : cur.name;
      const logo = typeof body.logo === 'string' ? body.logo : cur.logo;
      const allowSelf = typeof body.allowSelfNomination === 'boolean' ? body.allowSelfNomination : !!cur.allow_self_nomination;
      const showLb = typeof body.showLeaderboard === 'boolean' ? body.showLeaderboard : cur.show_leaderboard !== false;
      const nominationScope = body.nominationScope ? normScope(body.nominationScope, normScope(cur.nomination_scope, 'both')) : normScope(cur.nomination_scope, 'both');
      const [updated] = await sql`
        UPDATE os_companies
        SET name = ${name},
            logo = ${logo},
            allow_self_nomination = ${allowSelf},
            show_leaderboard = ${showLb},
            nomination_scope = ${nominationScope},
            updated_at = NOW()
        WHERE id = ${companyId}
        RETURNING id, name, logo, allow_self_nomination, show_leaderboard, nomination_scope
      `;
      if (companyId === DEFAULT_COMPANY_ID) {
        await sql`
          UPDATE os_settings
          SET allow_self_nomination = ${allowSelf}, show_leaderboard = ${showLb}, company_logo = ${logo}, updated_at = NOW()
          WHERE id = 1
        `;
      }
      return json({ ok: true, company: mapCompany(updated) });
    }

    if (action === 'deleteCompany') {
      const actor = await resolveActor(sql, body.actorEmail);
      if (!actor.isSuperAdmin) return json({ ok: false, error: 'Super Admin access required.' }, 403);
      const companyId = norm(body.companyId);
      if (!companyId) return json({ ok: false, error: 'Company ID required.' }, 400);
      if (companyId === DEFAULT_COMPANY_ID) {
        return json({ ok: false, error: 'The default Quickinsure company cannot be deleted.' }, 400);
      }
      const adminEmp = await findEmployeeByIdentifier(sql, body.actorEmail);
      if (adminEmp && adminEmp.company_id === companyId) {
        return json({ ok: false, error: 'You cannot delete the company you are currently assigned to.' }, 400);
      }
      await sql`DELETE FROM os_replies WHERE company_id = ${companyId}`;
      await sql`DELETE FROM os_nominations WHERE company_id = ${companyId}`;
      await sql`DELETE FROM os_employees WHERE company_id = ${companyId}`;
      await sql`DELETE FROM os_companies WHERE id = ${companyId}`;
      return json({ ok: true });
    }

    if (action === 'initSeed') {
      const [sRow] = await sql`SELECT seeded FROM os_settings WHERE id = 1`;
      const [{ cnt }] = await sql`SELECT COUNT(*)::int AS cnt FROM os_employees WHERE company_id = ${DEFAULT_COMPANY_ID}`;
      if (!sRow?.seeded || cnt === 0) {
        const list = Array.isArray(body.employees) ? body.employees : [];
        if (list.length) {
          for (const raw of list) {
            const email = norm(raw.email);
            if (!email) continue;
            await sql`
              INSERT INTO os_employees (email, emp_id, name, team, floor, role, manager, doj, phone, company_id)
              VALUES (
                ${email},
                ${clean(raw.empId)},
                ${clean(raw.name)},
                ${clean(raw.team) || 'General'},
                ${clean(raw.floor) || 'Main Floor'},
                ${clean(raw.role)},
                ${clean(raw.manager)},
                ${clean(raw.doj)},
                ${clean(raw.phone)},
                ${DEFAULT_COMPANY_ID}
              )
              ON CONFLICT (email) DO NOTHING
            `;
          }
        }
        await sql`UPDATE os_settings SET seeded = TRUE, updated_at = NOW() WHERE id = 1`;
      }
      return json({ ok: true });
    }

    if (action === 'resetAll') {
      const actor = await resolveActor(sql, body.actorEmail);
      if (!actor.isAdmin) return json({ ok: false, error: 'Admin access required.' }, 403);
      const companyId = norm(body.companyId) || actor.companyId || DEFAULT_COMPANY_ID;
      if (!actor.isSuperAdmin && companyId !== actor.companyId) {
        return json({ ok: false, error: 'You can only manage your own company.' }, 403);
      }
      const list = Array.isArray(body.employees) ? body.employees : [];
      await sql`DELETE FROM os_replies WHERE company_id = ${companyId}`;
      await sql`DELETE FROM os_nominations WHERE company_id = ${companyId}`;
      if (companyId === DEFAULT_COMPANY_ID && list.length && actor.isSuperAdmin) {
        await sql`DELETE FROM os_employees WHERE company_id = ${companyId}`;
        await upsertEmployeeBatch(sql, list, companyId, { isSuperAdmin: true });
      }
      await sql`
        UPDATE os_companies
        SET allow_self_nomination = FALSE,
            show_leaderboard = TRUE,
            logo = '',
            updated_at = NOW()
        WHERE id = ${companyId}
      `;
      if (companyId === DEFAULT_COMPANY_ID) {
        await sql`
          UPDATE os_settings
          SET allow_self_nomination = FALSE,
              show_leaderboard = TRUE,
              company_logo = '',
              seeded = TRUE,
              updated_at = NOW()
          WHERE id = 1
        `;
      }
      return json({ ok: true });
    }

    if (action === 'upsertEmployees') {
      const actor = await resolveActor(sql, body.actorEmail);
      if (!actor.isAdmin) return json({ ok: false, error: 'Admin access required.' }, 403);
      const companyId = norm(body.companyId) || actor.companyId || DEFAULT_COMPANY_ID;
      if (!actor.isSuperAdmin && companyId !== actor.companyId) {
        return json({ ok: false, error: 'You can only manage employees in your own company.' }, 403);
      }
      const [comp] = await sql`SELECT id FROM os_companies WHERE id = ${companyId} LIMIT 1`;
      if (!comp) return json({ ok: false, error: 'Company not found.' }, 404);
      const incoming = Array.isArray(body.employees) ? body.employees : [];
      if (body.replace) {
        const superList = [...SUPER_ADMIN_EMAILS];
        await sql`DELETE FROM os_employees WHERE company_id = ${companyId} AND NOT (LOWER(email) = ANY(${superList}::text[]))`;
      }
      const result = await upsertEmployeeBatch(sql, incoming, companyId, { isSuperAdmin: actor.isSuperAdmin });
      return json({ ok: true, ...result });
    }

    if (action === 'deleteEmployee') {
      const actor = await resolveActor(sql, body.actorEmail);
      if (!actor.isAdmin) return json({ ok: false, error: 'Admin access required.' }, 403);
      const email = norm(body.email);
      const companyId = norm(body.companyId) || actor.companyId || DEFAULT_COMPANY_ID;
      if (!actor.isSuperAdmin && companyId !== actor.companyId) {
        return json({ ok: false, error: 'You can only remove employees from your own company.' }, 403);
      }
      if (!email) return json({ ok: false, error: 'Email required.' }, 400);
      if (isSuperAdminEmail(email)) {
        return json({ ok: false, error: 'The Super Admin account cannot be removed.' }, 400);
      }
      await sql`DELETE FROM os_employees WHERE email = ${email} AND company_id = ${companyId}`;
      return json({ ok: true });
    }

    if (action === 'addNominations') {
      const items = Array.isArray(body.items) ? body.items : [];
      const created = [];
      const validated = [];
      for (const n of items) {
        const fromEmail = norm(n.fromEmail);
        const toEmail = norm(n.toEmail);
        const category = VALID_CATEGORIES.has(n.category) ? n.category : 'floor';
        if (!fromEmail || !toEmail) continue;
        // Derive company_id from sender and ensure recipient belongs to the same company
        const [senderRow] = await sql`SELECT company_id, team FROM os_employees WHERE email = ${fromEmail} LIMIT 1`;
        const [recipRow] = await sql`SELECT company_id, team FROM os_employees WHERE email = ${toEmail} LIMIT 1`;
        if (!senderRow || !recipRow || senderRow.company_id !== recipRow.company_id) continue;
        const companyId = senderRow.company_id || DEFAULT_COMPANY_ID;
        const [compRow] = await sql`SELECT nomination_scope, allow_self_nomination FROM os_companies WHERE id = ${companyId} LIMIT 1`;
        if (!compRow?.allow_self_nomination && fromEmail === toEmail) continue;
        if (normScope(compRow?.nomination_scope, 'both') === 'team' && norm(senderRow.team) !== norm(recipRow.team)) {
          return json({ ok: false, error: 'Your company only allows team-wise nominations.' }, 400);
        }
        validated.push({ n, fromEmail, toEmail, category, companyId });
      }
      for (const { n, fromEmail, toEmail, category, companyId } of validated) {
        const isSecret = !!n.isSecret || category === 'gift' || category === 'secret';
        const id = n.id ? String(n.id) : uid();
        const batchId = n.batchId ? String(n.batchId) : id;
        const message = isSecret ? '' : String(n.message || '').slice(0, 500);
        const encMsg = isSecret && n.encryptedMessage ? JSON.stringify(n.encryptedMessage) : null;
        const inserted = await sql`
          INSERT INTO os_nominations (id, from_email, to_email, category, is_secret, message, encrypted_message, batch_id, company_id, read)
          SELECT ${id}, ${fromEmail}, ${toEmail}, ${category}, ${isSecret}, ${message}, ${encMsg}::jsonb, ${batchId}, ${companyId}, FALSE
          WHERE NOT EXISTS (
            SELECT 1 FROM os_nominations
            WHERE from_email = ${fromEmail} AND to_email = ${toEmail} AND category = ${category}
          )
          RETURNING id, created_at
        `;
        if (inserted.length) {
          created.push({
            id: inserted[0].id,
            fromEmail,
            toEmail,
            companyId,
            category,
            isSecret,
            message,
            batchId,
            read: false,
            createdAt: new Date(inserted[0].created_at).toISOString(),
          });
        }
      }
      return json({ ok: true, created });
    }

    if (action === 'markNominationsRead') {
      const viewerEmail = norm(body.viewerEmail);
      const ids = Array.isArray(body.ids) ? body.ids.map(String).filter(Boolean) : [];
      if (viewerEmail && ids.length) {
        await sql`
          UPDATE os_nominations
          SET read = TRUE
          WHERE to_email = ${viewerEmail} AND id = ANY(${ids}::text[])
        `;
      }
      return json({ ok: true });
    }

    if (action === 'addReply') {
      const r = body.reply || {};
      const nominationId = String(r.nominationId || '');
      const fromEmail = norm(r.fromEmail);
      const emoji = String(r.emoji || '🙏').slice(0, 12);
      const message = String(r.message || '').trim().slice(0, 300);
      if (!nominationId || !fromEmail || !message) {
        return json({ ok: false, error: 'Invalid reply payload.' }, 400);
      }
      const nomRows = await sql`
        SELECT id, from_email, to_email, company_id FROM os_nominations WHERE id = ${nominationId} LIMIT 1
      `;
      if (!nomRows.length) return json({ ok: false, error: 'Nomination not found.' }, 404);
      const nom = nomRows[0];
      const toEmail = norm(nom.from_email);
      const companyId = nom.company_id || DEFAULT_COMPANY_ID;
      const id = r.id ? String(r.id) : uid();
      const inserted = await sql`
        INSERT INTO os_replies (id, nomination_id, from_email, to_email, emoji, message, company_id, read)
        VALUES (${id}, ${nominationId}, ${fromEmail}, ${toEmail}, ${emoji}, ${message}, ${companyId}, FALSE)
        RETURNING id, created_at
      `;
      await sql`UPDATE os_nominations SET read = TRUE WHERE id = ${nominationId} AND to_email = ${fromEmail}`;
      return json({
        ok: true,
        reply: {
          id: inserted[0].id,
          nominationId,
          fromEmail,
          toEmail: '[secret]',
          companyId,
          emoji,
          message,
          read: false,
          createdAt: new Date(inserted[0].created_at).toISOString(),
        },
      });
    }

    if (action === 'markRepliesRead') {
      const viewerEmail = norm(body.viewerEmail);
      const ids = Array.isArray(body.ids) ? body.ids.map(String).filter(Boolean) : [];
      if (viewerEmail && ids.length) {
        await sql`
          UPDATE os_replies
          SET read = TRUE
          WHERE to_email = ${viewerEmail} AND id = ANY(${ids}::text[])
        `;
      }
      return json({ ok: true });
    }

    if (action === 'syncLocal') {
      const nominations = Array.isArray(body.nominations) ? body.nominations : [];
      const replies = Array.isArray(body.replies) ? body.replies : [];
      let syncedNominations = 0;
      let syncedReplies = 0;

      for (const n of nominations) {
        const fromEmail = norm(n?.fromEmail);
        const toEmail = norm(n?.toEmail);
        if ((!fromEmail.includes('@') && !fromEmail.startsWith('mobile:')) || (!toEmail.includes('@') && !toEmail.startsWith('mobile:'))) continue;
        const [senderRow] = await sql`SELECT company_id FROM os_employees WHERE email = ${fromEmail} LIMIT 1`;
        const companyId = senderRow?.company_id || DEFAULT_COMPANY_ID;
        const category = VALID_CATEGORIES.has(n?.category) ? n.category : 'floor';
        const isSecret = !!n?.isSecret || category === 'gift' || category === 'secret';
        const id = n?.id ? String(n.id) : uid();
        const batchId = n?.batchId ? String(n.batchId) : id;
        const message = isSecret ? '' : String(n?.message || '').slice(0, 500);
        const encMsg = isSecret && n?.encryptedMessage ? JSON.stringify(n.encryptedMessage) : null;
        const read = !!n?.read;
        const parsedTime = n?.createdAt ? Date.parse(n.createdAt) : NaN;
        const createdAt = Number.isNaN(parsedTime) ? new Date().toISOString() : new Date(parsedTime).toISOString();

        const inserted = await sql`
          INSERT INTO os_nominations (id, from_email, to_email, category, is_secret, message, encrypted_message, batch_id, company_id, read, created_at)
          SELECT ${id}, ${fromEmail}, ${toEmail}, ${category}, ${isSecret}, ${message}, ${encMsg}::jsonb, ${batchId}, ${companyId}, ${read}, ${createdAt}::timestamptz
          WHERE NOT EXISTS (
            SELECT 1 FROM os_nominations
            WHERE id = ${id} OR (from_email = ${fromEmail} AND to_email = ${toEmail} AND category = ${category})
          )
          RETURNING id
        `;
        if (inserted.length) syncedNominations++;
      }

      for (const r of replies) {
        const nominationId = String(r?.nominationId || '');
        const fromEmail = norm(r?.fromEmail);
        const emoji = String(r?.emoji || '🙏').slice(0, 12);
        const message = String(r?.message || '').trim().slice(0, 300);
        if (!nominationId || !fromEmail || !message) continue;
        const nomRows = await sql`
          SELECT from_email, company_id FROM os_nominations WHERE id = ${nominationId} LIMIT 1
        `;
        if (!nomRows.length) continue;
        const toEmail = norm(nomRows[0].from_email);
        const companyId = nomRows[0].company_id || DEFAULT_COMPANY_ID;
        const id = r?.id ? String(r.id) : uid();
        const read = !!r?.read;
        const parsedTime = r?.createdAt ? Date.parse(r.createdAt) : NaN;
        const createdAt = Number.isNaN(parsedTime) ? new Date().toISOString() : new Date(parsedTime).toISOString();

        const inserted = await sql`
          INSERT INTO os_replies (id, nomination_id, from_email, to_email, emoji, message, company_id, read, created_at)
          VALUES (${id}, ${nominationId}, ${fromEmail}, ${toEmail}, ${emoji}, ${message}, ${companyId}, ${read}, ${createdAt}::timestamptz)
          ON CONFLICT (id) DO NOTHING
          RETURNING id
        `;
        if (inserted.length) syncedReplies++;
      }

      return json({ ok: true, syncedNominations, syncedReplies });
    }

    if (action === 'updateSettings') {
      const actor = await resolveActor(sql, body.actorEmail);
      if (!actor.isAdmin) return json({ ok: false, error: 'Admin access required.' }, 403);
      const companyId = norm(body.companyId) || actor.companyId || DEFAULT_COMPANY_ID;
      if (!actor.isSuperAdmin && companyId !== actor.companyId) {
        return json({ ok: false, error: 'You can only manage your own company.' }, 403);
      }
      const patch = body.patch || {};
      const [cur] = await sql`
        SELECT allow_self_nomination, show_leaderboard, logo, nomination_scope FROM os_companies WHERE id = ${companyId} LIMIT 1
      `;
      if (!cur) return json({ ok: false, error: 'Company not found.' }, 404);
      const allowSelf = typeof patch.allowSelfNomination === 'boolean' ? patch.allowSelfNomination : !!cur.allow_self_nomination;
      const showLb = typeof patch.showLeaderboard === 'boolean' ? patch.showLeaderboard : cur.show_leaderboard !== false;
      const logo = typeof patch.companyLogo === 'string' ? patch.companyLogo : cur.logo || '';
      const nominationScope = patch.nominationScope
        ? normScope(patch.nominationScope, normScope(cur.nomination_scope, 'both'))
        : normScope(cur.nomination_scope, 'both');
      const [updated] = await sql`
        UPDATE os_companies
        SET allow_self_nomination = ${allowSelf},
            show_leaderboard = ${showLb},
            logo = ${logo},
            nomination_scope = ${nominationScope},
            updated_at = NOW()
        WHERE id = ${companyId}
        RETURNING id, name, logo, allow_self_nomination, show_leaderboard, nomination_scope
      `;
      if (companyId === DEFAULT_COMPANY_ID) {
        await sql`
          UPDATE os_settings
          SET allow_self_nomination = ${allowSelf},
              show_leaderboard = ${showLb},
              company_logo = ${logo},
              updated_at = NOW()
          WHERE id = 1
        `;
      }
      return json({ ok: true, company: mapCompany(updated), settings: settingsFromCompany(mapCompany(updated)) });
    }

    return json({ ok: false, error: `Unknown action: ${action}` }, 400);
  } catch (err) {
    console.error('[api/store POST]', err);
    return json({ ok: false, error: err.message || 'Database error' }, 500);
  }
}
