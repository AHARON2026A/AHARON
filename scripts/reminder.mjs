// Daily check: opens/updates a GitHub issue listing overdue backups.
// GitHub then emails the repo owner and sends a push via the GitHub mobile app.
import { readFileSync } from 'node:fs';

const { GITHUB_TOKEN, GITHUB_REPOSITORY, OWNER, SITE_URL } = process.env;
const api = (p, o = {}) => fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/${p}`, {
  ...o, headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }
}).then(async r => { if (!r.ok) throw new Error(`${p} ${r.status} ${await r.text()}`); return r.json(); });

// today in Israel
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date());
const parse = s => Date.UTC(...s.split('-').map((n, i) => i === 1 ? n - 1 : +n));
const ago = s => Math.round((parse(today) - parse(s)) / 864e5);
const fmt = s => s.split('-').reverse().join('/');
const ok = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));

const data = JSON.parse(readFileSync('data.json', 'utf8'));
const late = [], soon = [];
for (const c of data.computers || []) {
  for (const t of ['cloud', 'local']) {
    const every = Number(c[t + 'Days']) || 0;
    if (!every) continue;
    const last = c[t]?.last, kind = t === 'cloud' ? 'ענן' : 'מקומי';
    const who = `**${c.client}**${c.name ? ' – ' + c.name : ''} – ${kind}`;
    if (!ok(last)) { late.push(`- ${who} – אין גיבוי רשום`); continue; }
    const left = every - ago(last);
    if (left < 0) late.push(`- ${who} – גיבוי אחרון ${fmt(last)} – באיחור ${-left} ימים`);
    else if (left <= Math.max(1, Math.round(every * 0.2))) soon.push(`- ${who} – גיבוי אחרון ${fmt(last)} – נשארו ${left} ימים`);
  }
}

const open = await api('issues?state=open&labels=backup-reminder&per_page=10');
if (!late.length && !soon.length) {
  for (const i of open) await api(`issues/${i.number}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed' }) });
  console.log('nothing due'); process.exit(0);
}
const body = [
  `@${OWNER} תזכורת גיבויים ל-${fmt(today)}`,
  late.length ? `\n### באיחור (${late.length})\n${late.join('\n')}` : '',
  soon.length ? `\n### מתקרבים למועד (${soon.length})\n${soon.join('\n')}` : '',
  SITE_URL ? `\n[פתיחת המעקב](${SITE_URL})` : ''
].join('\n');
const title = `תזכורת גיבויים: ${late.length} באיחור, ${soon.length} מתקרבים`;
if (open.length) {
  await api(`issues/${open[0].number}`, { method: 'PATCH', body: JSON.stringify({ title }) });
  await api(`issues/${open[0].number}/comments`, { method: 'POST', body: JSON.stringify({ body }) });
} else {
  await api('issues', { method: 'POST', body: JSON.stringify({ title, body, labels: ['backup-reminder'], assignees: [OWNER] }) });
}
console.log(title);
