/* Compass & Ink: advisor engine.
   Rule-based and fully offline: it reads data/models.json and never sends
   the visitor's text anywhere. Phase 2 can swap detectCategories() for a
   call to an AI model, without changing the rest of the site. */

let DATA = null;

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const TIER_RANK = { free: 0, low: 1, mid: 2, high: 3 };
const privClass = (level) => (level >= 4 ? 'good' : level === 3 ? 'mid' : 'warn');
const catById = (id) => DATA.categories.find(c => c.id === id);

/* ---------- start-up ---------- */

async function init() {
  try {
    const res = await fetch('data/models.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    DATA = await res.json();
  } catch (err) {
    document.body.insertAdjacentHTML('afterbegin',
      '<p class="fatal">Could not load data/models.json. If you opened index.html by double-clicking, run a local server instead (see README).</p>');
    console.error(err);
    return;
  }
  bindTabs();
  bindAdvisor();
  renderModels();
  renderLearn();
  renderPrivacy();
  renderNews();
}

/* ---------- tabs ---------- */

function bindTabs() {
  document.querySelectorAll('[data-tab]').forEach(btn =>
    btn.addEventListener('click', () => showTab(btn.dataset.tab)));
}

function showTab(name) {
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + name));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- advisor form ---------- */

function bindAdvisor() {
  document.querySelectorAll('[data-example]').forEach(chip =>
    chip.addEventListener('click', () => {
      $('#task').value = chip.dataset.example;
      $('#task').focus();
    }));
  $('#go').addEventListener('click', runAdvisor);
}

function readForm() {
  return {
    text: $('#task').value.trim(),
    budget: $('#budget').value,
    privacy: $('#privacy').value,
    recent: $('#recent').checked,
    files: {
      docs: $('#f-docs').checked,
      sheets: $('#f-sheets').checked,
      images: $('#f-images').checked
    }
  };
}

function runAdvisor() {
  const input = readForm();
  const out = $('#result');
  if (!input.text) {
    out.innerHTML = '<p class="hint">Describe the job in a sentence or two first. Even "I need help with my CV" is enough.</p>';
    return;
  }
  const plan = recommend(input);
  out.innerHTML = renderResult(input, plan);
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const copyBtn = $('#copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText($('#strong-prompt').textContent)
        .then(() => { copyBtn.textContent = 'Copied'; })
        .catch(() => { copyBtn.textContent = 'Select and copy manually'; });
    });
  }
}

/* ---------- understanding the request ---------- */

// Counts how many keywords of each category appear in the text.
function detectCategories(text) {
  const found = {};
  for (const cat of DATA.categories) {
    const hits = cat.keywords.filter(k =>
      new RegExp('\\b' + escapeRe(k), 'i').test(text)).length;
    if (hits) found[cat.id] = Math.min(hits, 3);
  }
  return found;
}

// Combines the text with the extra answers the visitor gave.
function recommend(input) {
  const cats = detectCategories(input.text);
  if (input.recent) cats.research = (cats.research || 0) + 2;
  if (input.files.docs) cats.documents = (cats.documents || 0) + 2;
  if (input.files.sheets) {
    cats.documents = (cats.documents || 0) + 1;
    cats.analysis = (cats.analysis || 0) + 1;
  }
  if (input.files.images) cats.images = (cats.images || 0) + 2;
  if (!Object.keys(cats).length) cats.conversation = 1;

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
      warnings.push('No strong-privacy option fits your budget, so the best privacy options are shown. For work data, a business plan is usually the safer route.');
    }
  }
  if (!pool.length) {
    warnings.push('No tool fits this budget. The full list is shown instead.');
    pool = DATA.models;
  }

  // 3) Score each tool by how well it covers the detected categories
  const total = Object.values(cats).reduce((a, b) => a + b, 0);
  const scored = pool.map(m => {
    let s = 0;
    for (const [c, w] of Object.entries(cats)) s += w * (m.scores[c] ?? 0);
    let score = (s / (total * 5)) * 100;
    if (input.privacy === 'personal' && m.privacy.level < 3) score -= 5;
    if (input.privacy === 'confidential' && m.privacy.level < 4) score -= 10;
    return { m, score };
  }).sort((a, b) => b.score - a.score);

  const top = scored[0];
  // cheapest tool that is nearly as good as the top pick, so the visitor saves money
  const value = scored
    .filter(x => x.score >= top.score - 6)
    .sort((a, b) => TIER_RANK[a.m.tier] - TIER_RANK[b.m.tier] || b.score - a.score)[0];

  const primary = Object.entries(cats).sort((a, b) => b[1] - a[1])[0][0];

  return {
    top,
    alternatives: scored.slice(1, 3),
    value,
    cats,
    primary,
    warnings
  };
}

/* ---------- rendering the advisor result ---------- */

function renderResult(input, plan) {
  const { top, alternatives, value, cats, primary, warnings } = plan;
  const m = top.m;
  const cat = catById(primary);
  const strongPrompt = cat.template.split('{task}').join(input.text);

  const labels = Object.keys(cats).map(id => `<span>${esc(catById(id).label)}</span>`).join('');
  const warn = warnings.map(w => `<p class="warnbox">${esc(w)}</p>`).join('');
  const placeholder = m.verified ? '' :
    '<p class="warnbox">This tool entry is still being checked. Confirm its name, price and privacy terms before relying on it.</p>';

  const budgetLine = value && value.m.id !== m.id
    ? `You can probably do this on <strong>${esc(value.m.name)}</strong> (${esc(DATA.tiers[value.m.tier])}). It scores close to the top pick for this job, so you save money without a big drop in quality.`
    : `For this job, <strong>${esc(m.name)}</strong> is also the best value among the options that fit your budget. ${esc(m.price_note)}`;

  const alts = alternatives.map(a => `
    <div class="alt">
      <strong>${esc(a.m.name)}</strong>
      <span>${esc(DATA.tiers[a.m.tier])}</span>
      <p>${esc(a.m.best_for)}</p>
    </div>`).join('');

  return `
  <article class="result">
    <p class="kicker">Your match</p>
    <h2>${esc(m.name)} <span class="by">by ${esc(m.provider)}</span></h2>
    <p class="lede">${esc(m.why_pick)}</p>
    <p class="tags">${labels}</p>
    ${warn}
    ${placeholder}

    <div class="grid3">
      <div>
        <h4>Good at</h4>
        <ul>${m.strengths.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      </div>
      <div>
        <h4>Watch out for</h4>
        <ul>${m.watch_out.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      </div>
      <div>
        <h4>Money</h4>
        <p>${budgetLine}</p>
      </div>
    </div>

    <div class="privacy-box ${privClass(m.privacy.level)}">
      <strong>Privacy: ${esc(DATA.privacy_levels[m.privacy.level])}</strong>
      <p>${esc(m.privacy.notes)}</p>
    </div>

    <div class="coach">
      <h3>Upgrade your prompt</h3>
      <p class="why">${esc(cat.why)}</p>
      <div class="pair">
        <div>
          <h5>What you wrote</h5>
          <pre>${esc(input.text)}</pre>
        </div>
        <div>
          <h5>A stronger version</h5>
          <pre id="strong-prompt">${esc(strongPrompt)}</pre>
          <button id="copy" class="btn ghost" type="button">Copy the prompt</button>
        </div>
      </div>
      <p class="hint">Replace the [brackets] with your own details. The more specific the details, the better the result.</p>
    </div>

    ${alternatives.length ? `<h3 style="margin-top:28px">Other good options</h3><div class="alts">${alts}</div>` : ''}
  </article>`;
}

/* ---------- other tabs ---------- */

function renderModels() {
  $('#models-list').innerHTML = DATA.models.map(m => `
    <article class="model-card ${m.verified ? '' : 'draft'}">
      <header>
        <h3>${esc(m.name)}</h3>
        <span class="tier">${esc(DATA.tiers[m.tier])}</span>
      </header>
      <p class="by">${esc(m.provider)}${m.verified ? '' : ' · <em>to be verified</em>'}</p>
      <p>${esc(m.best_for)}</p>
      <dl>
        ${Object.entries(m.scores).map(([k, v]) => `
          <div>
            <dt>${esc(catById(k).short)}</dt>
            <dd><i style="width:${v * 20}%"></i></dd>
          </div>`).join('')}
      </dl>
      <p class="privacy-line ${privClass(m.privacy.level)}">Privacy: ${esc(DATA.privacy_levels[m.privacy.level])}</p>
      ${m.url ? `<p><a href="${esc(m.url)}" target="_blank" rel="noopener">Official site</a></p>` : ''}
    </article>`).join('');
}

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

function renderPrivacy() {
  $('#privacy-intro').textContent = DATA.privacy_intro;
  $('#privacy-rules').innerHTML = DATA.privacy_rules.map(r => `
    <div class="rule"><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></div>`).join('');
  $('#privacy-list').innerHTML = DATA.models.map(m => `
    <div class="model-card">
      <h3>${esc(m.name)}</h3>
      <p class="privacy-line ${privClass(m.privacy.level)}"><strong>${esc(DATA.privacy_levels[m.privacy.level])}</strong></p>
      <p>${esc(m.privacy.notes)}</p>
    </div>`).join('');
}

function renderNews() {
  $('#news-list').innerHTML = DATA.news.map(n => `
    <article class="news-card ${n.example ? 'example' : ''}">
      <time>${esc(n.date)}</time>
      <span class="tag">${esc(n.tag)}</span>
      <h3>${esc(n.title)}</h3>
      <p>${esc(n.text)}</p>
      ${n.example ? '<p class="example-flag">Placeholder example</p>' : ''}
    </article>`).join('') + `
    <div class="addbox">
      <strong>Adding news:</strong> open <code>data/models.json</code> on GitHub, click the pencil icon, and copy one news block. Change the date, tag, title and text, then commit. Remove the example items once you have real ones.
    </div>`;
}

document.addEventListener('DOMContentLoaded', init);
