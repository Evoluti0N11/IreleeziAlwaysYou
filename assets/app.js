/* Compass & Ink · advisor engine v2
   Fully in the browser: reads data/models.json, never sends what the visitor types.
   Quick Pick: one click on a task tile.
   Deep Pick: a described idea is classified into task types, scored, and shown as a comparison chart. */

let DATA = null;
let MODE = 'quick';
let GROUP = 'all';
const SRC_INDEX = {};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const TIER_RANK = { free: 0, low: 1, mid: 2, high: 3 };
const CHOICE_LABEL = { public: 'general', personal: 'personal', confidential: 'work or sensitive' };
const cat = (id) => DATA.categories.find(c => c.id === id);
const privLabel = (l) => DATA.privacy_levels[String(l)];
const privClass = (l) => (l === 0 ? 'unk' : l >= 4 ? 'good' : l === 3 ? 'mid' : 'warn');

/* ---------- start-up ---------- */

async function init() {
  try {
    const res = await fetch('data/models.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    DATA = await res.json();
  } catch (err) {
    $('#result').innerHTML = '<p class="warn">Could not load data/models.json. Open the site through GitHub Pages or a local server (see README).</p>';
    console.error(err);
    return;
  }
  Object.keys(DATA.sources).forEach((k, i) => { SRC_INDEX[k] = i + 1; });
  bindNav();
  bindModes();
  renderQuick();
  bindDeep();
  renderGroupFilter();
  renderModels();
  renderLearn();
  renderPrivacy();
  renderUpdates();
  renderNews();
}

/* ---------- navigation ---------- */

function bindNav() {
  $$('[data-tab]').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
}

function showTab(name) {
  $$('.tab[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
  $$('.panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + name));
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function bindModes() {
  $$('[data-mode]').forEach(b => b.addEventListener('click', () => {
    MODE = b.dataset.mode;
    $$('[data-mode]').forEach(x => x.classList.toggle('on', x === b));
    $$('.mode').forEach(m => m.classList.toggle('active', m.id === 'mode-' + MODE));
    $$('.tile').forEach(t => t.classList.remove('on'));
    $('#result').innerHTML = '';
  }));
}

/* ---------- understanding the request ---------- */

// Counts keyword hits per task category.
function detectCategories(text) {
  const found = {};
  for (const c of DATA.categories) {
    const hits = c.keywords.filter(k => new RegExp('\\b' + escapeRe(k), 'i').test(text)).length;
    if (hits) found[c.id] = Math.min(hits, 3);
  }
  return found;
}

/* ---------- scoring ---------- */

function recommend(input, cats) {
  const warnings = [];
  const maxTier = TIER_RANK[input.budget];

  // 1) Budget filter
  let pool = DATA.models.filter(m => TIER_RANK[m.tier] <= maxTier);

  // 2) Privacy filter for sensitive material
  if (input.privacy === 'confidential') {
    const strong = DATA.models.filter(m => m.privacy.level >= 4);
    const strongInBudget = strong.filter(m => TIER_RANK[m.tier] <= maxTier);
    if (strongInBudget.length) {
      pool = strongInBudget;
    } else {
      pool = strong;
      warnings.push('No strong-privacy tool fits this budget, so the strongest privacy options are shown. For company data, a business plan is usually the safer route.');
    }
  }
  if (!pool.length) {
    pool = DATA.models;
    warnings.push('No tool fits this budget, so the whole list was considered.');
  }

  // 3) Score
  const total = Object.values(cats).reduce((a, b) => a + b, 0);
  const ranked = pool.map(m => {
    let s = 0;
    for (const [c, w] of Object.entries(cats)) s += w * (m.scores[c] ?? 0);
    const raw = s / total;                       // average on a 0 to 5 scale
    let score = (raw / 5) * 100;
    if (input.privacy === 'personal' && m.privacy.level < 3) score -= 5;
    if (input.privacy === 'confidential' && m.privacy.level < 4) score -= 10;
    return { m, raw, score };
  }).sort((a, b) => b.score - a.score || TIER_RANK[a.m.tier] - TIER_RANK[b.m.tier]);

  const top = ranked[0];
  if (top.raw < 3) warnings.push('None of the tools in this budget is strong for this exact task. A higher budget or a specialist tool will do better.');

  const second = ranked[1] && ranked[1].raw >= 2.5 ? ranked[1] : null;

  // cheapest tool that is nearly as good as the top pick
  const value = ranked
    .filter(x => x.raw >= top.raw - 1 && x.raw >= 3)
    .sort((a, b) => TIER_RANK[a.m.tier] - TIER_RANK[b.m.tier] || b.score - a.score)[0];

  return { top, second, value, ranked, cats, warnings, input };
}

function reasonsTop(top, ranked, cats) {
  const out = [];
  for (const c of Object.keys(cats)) {
    const v = top.m.scores[c] ?? 0;
    const best = Math.max(...ranked.map(x => x.m.scores[c] ?? 0));
    const label = cat(c).label;
    if (v >= 4 && v >= best) out.push(`Top-rated for ${label}: ${v} out of 5`);
    else if (v >= 4) out.push(`Very strong at ${label}: ${v} out of 5`);
  }
  if (!out.length) out.push(`Best overall balance for your request, averaging ${top.raw.toFixed(1)} out of 5`);
  return out;
}

function reasonsSecond(s, t, cats) {
  const better = [];
  const behind = [];
  for (const c of Object.keys(cats)) {
    const a = s.m.scores[c] ?? 0;
    const b = t.m.scores[c] ?? 0;
    const label = cat(c).label;
    if (a > b) better.push(`Stronger than the top pick at ${label}: ${a} against ${b} out of 5`);
    if (a < b - 1) behind.push(`Behind at ${label}: ${a} against ${b} out of 5`);
  }
  if (TIER_RANK[s.m.tier] < TIER_RANK[t.m.tier]) better.push(`Cheaper: ${DATA.tiers[s.m.tier]} instead of ${DATA.tiers[t.m.tier]}`);
  if (s.m.privacy.level > t.m.privacy.level) better.push(`Stronger privacy controls: ${privLabel(s.m.privacy.level)}, against ${privLabel(t.m.privacy.level)}`);
  if (s.m.provider !== t.m.provider) better.push(`A different company (${s.m.provider}), so you are not dependent on one provider`);
  if (!better.length) better.push('A solid backup that handles the same work');
  return { better, behind };
}

/* ---------- small builders ---------- */

function citeList(keys = []) {
  return keys
    .filter(k => DATA.sources[k])
    .map(k => `<a href="${esc(DATA.sources[k].url)}" target="_blank" rel="noopener" title="${esc(DATA.sources[k].title)}">[${SRC_INDEX[k]}] ${esc(DATA.sources[k].title)}</a>`)
    .join(' · ');
}

function privacyBox(m, choice) {
  const ok = m.ok_for.includes(choice);
  const cls = privClass(m.privacy.level);
  const boxCls = cls === 'good' ? 'good' : cls === 'mid' ? 'mid' : cls === 'warn' ? 'warn-level' : '';
  return `
    <div class="privacy-box ${boxCls}">
      <strong>Privacy: ${esc(privLabel(m.privacy.level))}</strong>
      <p>${ok
        ? `<span class="badge ok">✓ OK for ${esc(CHOICE_LABEL[choice])} information</span>`
        : `<span class="badge no">✕ Not recommended for ${esc(CHOICE_LABEL[choice])} information</span>`}</p>
      <p>${esc(m.privacy.notes)}</p>
      <p class="hint"><strong>Trains on your data by default?</strong> ${esc(m.privacy.training)}</p>
      <p class="hint">${citeList(m.privacy.sources)}</p>
    </div>`;
}

function moneyLine(top, value) {
  if (value && value.m.id !== top.m.id) {
    return `You can probably do this on <strong>${esc(value.m.name)}</strong> (${esc(DATA.tiers[value.m.tier])}). It is close to the top pick for this job, so you spend less without losing much quality.`;
  }
  return `<strong>${esc(top.m.name)}</strong> is the best value for this job among the options that fit your budget. ${esc(top.m.price_note)}`;
}

/* ---------- result rendering ---------- */

function renderResult(input, plan, opt) {
  const { top, second, value, ranked, cats, warnings } = plan;
  const primary = Object.entries(cats).sort((a, b) => b[1] - a[1])[0][0];
  const c = cat(primary);
  const placeholder = opt.quick ? '[describe the job in one sentence]' : input.text;
  const strong = c.template.split('{task}').join(placeholder);
  const choice = input.privacy;

  const warn = warnings.map(w => `<div class="warn">${esc(w)}</div>`).join('');

  const r = reasonsTop(top, ranked, cats);
  const best = `
    <article class="card best">
      <p class="kicker">Best match for ${esc(c.label)}</p>
      <h2>${esc(top.m.name)}</h2>
      <p class="by">${esc(top.m.provider)} · ${esc(DATA.tiers[top.m.tier])}${top.m.verified ? '' : ' · <em>to be verified</em>'}</p>
      <p>${esc(top.m.why_pick)}</p>
      <ul class="reasons">${r.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="money">${moneyLine(top, value)}</p>
      ${privacyBox(top.m, choice)}
      <p class="open-link"><a class="btn open" href="${esc(top.m.url)}" target="_blank" rel="noopener">Open ${esc(top.m.name)} ↗</a></p>
    </article>`;

  let secondCard;
  if (second) {
    const sr = reasonsSecond(second, top, cats);
    secondCard = `
      <article class="card second">
        <p class="kicker">Second best</p>
        <h2>${esc(second.m.name)}</h2>
        <p class="by">${esc(second.m.provider)} · ${esc(DATA.tiers[second.m.tier])}</p>
        <p>${esc(second.m.best_for)}</p>
        <h3 style="margin-top:14px">Why it is a good second</h3>
        <ul class="reasons">${sr.better.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        ${sr.behind.length ? `<h3 style="margin-top:14px">Where it falls short</h3><ul class="reasons">${sr.behind.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <p class="open-link"><a class="btn ghost" href="${esc(second.m.url)}" target="_blank" rel="noopener">Open ${esc(second.m.name)} ↗</a></p>
      </article>`;
  } else {
    secondCard = `
      <article class="card second">
        <p class="kicker">Second best</p>
        <h2>No strong second option</h2>
        <p class="hint">Within this budget, only one tool covers this task well. Try a higher budget to see more choices.</p>
      </article>`;
  }

  const promptCard = `
    <article class="card prompt-block">
      <p class="kicker">Ready-to-use prompt</p>
      <h3>Written for ${esc(top.m.name)}</h3>
      <div class="pair">
        <div>
          <h5>What you typed</h5>
          <pre>${esc(input.text || '(quick pick: fill in the brackets)')}</pre>
        </div>
        <div>
          <h5>A stronger version</h5>
          <pre id="strong-prompt">${esc(strong)}</pre>
          <button class="btn ghost" id="copy" type="button">Copy prompt</button>
        </div>
      </div>
      <p class="tip"><strong>Why this wording works:</strong> ${esc(c.why)}</p>
      <p class="tip"><strong>Tip for ${esc(top.m.name)}:</strong> ${esc(top.m.prompt_tip)}</p>
    </article>`;

  return `${warn}<div class="verdict-grid">${best}${secondCard}${promptCard}</div>`;
}

function renderChart(plan, cats) {
  const keys = Object.keys(cats);
  const rows = plan.ranked.slice(0, 4);
  const heads = keys.map(k => `<th>${esc(cat(k).short)}</th>`).join('');
  const body = rows.map((r, i) => {
    const barCls = i === 0 ? '' : i === 1 ? 'second' : 'third';
    const cells = keys.map(k => {
      const v = r.m.scores[k] ?? 0;
      return `<td><div class="bar ${barCls}" title="${v} out of 5"><i style="width:${v * 20}%"></i></div><span class="score">${v}/5</span></td>`;
    }).join('');
    return `<tr><td class="name"><span class="rank">${i + 1}</span>${esc(r.m.name)}</td>${cells}</tr>`;
  }).join('');

  return `
    <section class="card chart" id="chart">
      <p class="kicker">The comparison</p>
      <h3>Which tool wins, and why</h3>
      <p class="hint">Each bar shows how strong a tool is for one part of your request, out of 5. Longer is better.</p>
      <div style="overflow-x:auto">
        <table class="chart-table">
          <thead><tr><th>Tool</th>${heads}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
    </section>`;
}

function show(html) {
  const out = $('#result');
  out.innerHTML = html;
  const copyBtn = $('#copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText($('#strong-prompt').textContent)
        .then(() => { copyBtn.textContent = 'Copied ✓'; })
        .catch(() => { copyBtn.textContent = 'Select the text and copy'; });
    });
  }
}

/* ---------- quick pick ---------- */

function renderQuick() {
  $('#quick-tiles').innerHTML = DATA.quick_tasks.map(t => `
    <button class="tile" data-task="${esc(t.id)}" type="button">
      <span class="ico" aria-hidden="true">${esc(t.icon)}</span>
      <span>${esc(t.label)}</span>
    </button>`).join('');
  $$('.tile').forEach(b => b.addEventListener('click', () => runQuick(b.dataset.task)));
}

function runQuick(id) {
  const t = DATA.quick_tasks.find(x => x.id === id);
  $$('.tile').forEach(b => b.classList.toggle('on', b.dataset.task === id));
  const input = {
    text: '',
    budget: $('#q-budget').value,
    privacy: $('#q-privacy').value,
    recent: false,
    files: {}
  };
  const cats = { [t.category]: 3 };
  const plan = recommend(input, cats);
  show(renderResult(input, plan, { quick: true }));
  $('#result').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- deep pick ---------- */

function bindDeep() {
  $$('[data-example]').forEach(c => c.addEventListener('click', () => {
    $('#task').value = c.dataset.example;
    $('#task').focus();
  }));
  $('#go').addEventListener('click', runDeep);
}

function runDeep() {
  const text = $('#task').value.trim();
  if (!text) {
    show('<p class="warn">Describe what you want to create first, for example: “a 12-slide deck for investors with charts”.</p>');
    return;
  }
  const input = {
    text,
    budget: $('#budget').value,
    privacy: $('#privacy').value,
    recent: $('#recent').checked,
    files: {
      docs: $('#f-docs').checked,
      sheets: $('#f-sheets').checked,
      images: $('#f-images').checked
    }
  };
  const cats = detectCategories(text);
  if (input.recent) cats.research = (cats.research || 0) + 2;
  if (input.files.docs) cats.documents = (cats.documents || 0) + 2;
  if (input.files.sheets) cats.spreadsheets = (cats.spreadsheets || 0) + 2;
  if (input.files.images) cats.images = (cats.images || 0) + 2;
  if (!Object.keys(cats).length) cats.advice = 1;

  const plan = recommend(input, cats);
  show(renderResult(input, plan, { quick: false }) + renderChart(plan, cats));
  $('#chart').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- directory ---------- */

function renderGroupFilter() {
  $('#group-filter').innerHTML = DATA.groups.map(g =>
    `<button class="filter ${g.id === GROUP ? 'on' : ''}" data-group="${esc(g.id)}" type="button">${esc(g.label)}</button>`).join('');
  $$('.filter').forEach(b => b.addEventListener('click', () => {
    GROUP = b.dataset.group;
    renderGroupFilter();
    renderModels();
  }));
}

function renderModels() {
  const list = DATA.models.filter(m => GROUP === 'all' || m.group === GROUP);
  const groupLabel = (id) => (DATA.groups.find(g => g.id === id) || {}).label || id;
  $('#models-list').innerHTML = list.map(m => {
    const bars = Object.entries(m.scores)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `<div><span>${esc(cat(k)?.short || k)}</span><span class="bar"><i style="width:${v * 20}%"></i></span></div>`)
      .join('');
    return `
      <article class="model-card ${m.verified ? '' : 'draft'}">
        <header>
          <div>
            <h3>${esc(m.name)}</h3>
            <p class="meta">${esc(m.provider)} · ${esc(groupLabel(m.group))}</p>
          </div>
          <span class="tier">${esc(DATA.tiers[m.tier])}</span>
        </header>
        <p>${esc(m.best_for)}</p>
        <div class="bars">${bars}</div>
        <span class="level ${privClass(m.privacy.level)}">Privacy: ${esc(privLabel(m.privacy.level))}</span>
        <p class="meta">Last checked ${esc(m.last_checked)}${m.verified ? '' : ' · to be verified'}</p>
        <p class="tip-line"><strong>How to ask it:</strong> ${esc(m.prompt_tip)}</p>
        <p class="cites">${citeList(m.privacy.sources)}</p>
        <p><a href="${esc(m.url)}" target="_blank" rel="noopener">Official site ↗</a></p>
      </article>`;
  }).join('') || '<p class="hint">No tools in this group yet.</p>';
}

/* ---------- learn ---------- */

function renderLearn() {
  $('#learn-list').innerHTML = DATA.lessons.map((l, i) => `
    <details class="lesson" ${i === 0 ? 'open' : ''}>
      <summary><span class="num">${String(i + 1).padStart(2, '0')}</span>${esc(l.title)}</summary>
      <div class="body">
        ${l.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}
        ${l.example ? `
          <div class="pair">
            <div><h5>Weak</h5><pre>${esc(l.example.weak)}</pre></div>
            <div><h5>Stronger</h5><pre>${esc(l.example.strong)}</pre></div>
          </div>` : ''}
        ${l.try ? `<p class="try"><strong>Try it:</strong> ${esc(l.try)}</p>` : ''}
      </div>
    </details>`).join('');
}

/* ---------- privacy ---------- */

function renderPrivacy() {
  $('#privacy-intro').textContent = DATA.privacy_intro;
  $('#privacy-rules').innerHTML = DATA.privacy_rules.map(r => `
    <article class="card rule"><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></article>`).join('');

  $('#privacy-list').innerHTML = DATA.models.map(m => {
    const oks = Object.entries(CHOICE_LABEL).map(([k, label]) =>
      `<span class="badge ${m.ok_for.includes(k) ? 'ok' : 'no'}">${m.ok_for.includes(k) ? '✓' : '✕'} ${esc(label)}</span>`).join('');
    return `
      <article class="model-card">
        <header>
          <div>
            <h3>${esc(m.name)}</h3>
            <p class="meta">${esc(m.provider)}</p>
          </div>
          <span class="level ${privClass(m.privacy.level)}">${esc(privLabel(m.privacy.level))}</span>
        </header>
        <p><strong>Trains on your data:</strong> ${esc(m.privacy.training)}</p>
        <p><strong>Where it is processed:</strong> ${esc(m.privacy.location)}</p>
        <p><strong>Kept for:</strong> ${esc(m.privacy.retention)}</p>
        <p>${oks}</p>
        <p class="meta">${esc(m.privacy.notes)}</p>
        <p class="cites">${citeList(m.privacy.sources)}</p>
      </article>`;
  }).join('');

  $('#sources-list').innerHTML = Object.entries(DATA.sources).map(([k, s]) => `
    <li><a href="${esc(s.url)}" target="_blank" rel="noopener">[${SRC_INDEX[k]}] ${esc(s.title)}</a><br><span>${esc(s.url)}</span></li>`).join('');
}

/* ---------- updates & news ---------- */

function renderUpdates() {
  $('#updates-list').innerHTML = DATA.models.map(m => {
    const todo = !m.verified;
    return `
      <div class="update-row">
        <div><strong>${esc(m.name)}</strong><br><span class="meta">${esc(m.provider)}</span></div>
        <div>${esc(m.latest_known)}</div>
        <div class="when ${todo ? 'todo' : ''}">${esc(m.last_checked)}${todo ? '<br>to verify' : ''}</div>
      </div>`;
  }).join('');
}

function renderNews() {
  $('#news-list').innerHTML = DATA.news.map(n => `
    <article class="news-card ${n.example ? 'example' : ''}">
      <div class="meta"><time>${esc(n.date)}</time><span>${esc(n.tag)}</span></div>
      <h3>${esc(n.title)}</h3>
      <p>${esc(n.text)}</p>
    </article>`).join('') + `
    <div class="addbox" style="grid-column:1/-1">
      <strong>Adding news:</strong> open <code>data/models.json</code> on GitHub, click the pencil icon, copy one news block, change the date, tag, title and text, and commit. Delete the examples once you have real stories.
    </div>`;
}

document.addEventListener('DOMContentLoaded', init);
