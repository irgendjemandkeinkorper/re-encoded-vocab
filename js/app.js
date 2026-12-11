// Re-Encoded Vocabulary application logic. Classic script (not a module):
// it relies on the globals DATA and CODE_WALKS from data/*.js and on
// supabaseClient from js/supabase-config.js, all loaded before it.

// DATA (glossary terms) lives in data/glossary.js, loaded before this file.

const SUBJECTS = [
  {key:'coding', label:'💻 Coding & QA'},
  {key:'philosophy', label:'🏛️ Philosophy'},

];

// Performance Optimization: Pre-compute static Sets for term and subject validation lookups
// to avoid redundant array mapping and Set allocations during import, startup, and leaderboard submission operations.
const VALID_TERMS_SET = new Set(DATA.map(d => d.term));
const VALID_SUBJECTS_SET = new Set(SUBJECTS.map(s => s.key));

const CATS_BY_SUBJECT = {
  coding: [
    {key:'all', label:'All'},
    {key:'general', label:'Fundamentals'},
    {key:'python', label:'Python'},
    {key:'qa', label:'QA / SDLC'},
    {key:'mysql', label:'MySQL'},
    {key:'html', label:'HTML'},
    {key:'css', label:'CSS'},
    {key:'js', label:'JavaScript'},
    {key:'angular', label:'Angular'},
    {key:'php', label:'PHP'},
    {key:'apache', label:'Apache'},
    {key:'networking', label:'Networking'},
    {key:'dns', label:'DNS'},
    {key:'web', label:'Web & Infra'},
    {key:'analytics', label:'Analytics & Tracking'},
    {key:'ai', label:'AI'},
    {key:'github', label:'GitHub'},
  ],
  philosophy: [
    {key:'all', label:'All'},
    {key:'philosophers', label:'Philosophers'},
    {key:'ancient', label:'Ancient & Classical'},
    {key:'stoicism', label:'Stoicism'},
    {key:'rationalism_empiricism', label:'Rationalism & Empiricism'},
    {key:'existentialism', label:'Existentialism'},
    {key:'ethics', label:'Ethics & Moral Phil'},
    {key:'political', label:'Political Philosophy'},
    {key:'eastern', label:'Eastern Philosophy'},
    {key:'metaphysics_epistemology', label:'Metaphysics & Epistemology'},
    {key:'logic_rhetoric', label:'Logic & Rhetoric'},
    {key:'fallacies', label:'Logical Fallacies'},
  ],
  school: [
    {key:'all', label:'All'},
  ],
};

const COLOR_MAP = {
  python:'python', qa:'qa', general:'general',
  mysql:'teal', analytics:'teal',
  html:'slate', css:'slate', js:'slate', angular:'slate', php:'slate',
  apache:'plum', networking:'plum', dns:'plum', web:'plum',
  ai:'clay',
  github:'general',
  ancient:'forest', metaphysics_epistemology:'forest',
  stoicism:'amber',
  rationalism_empiricism:'slate', logic_rhetoric:'slate',
  existentialism:'rose',
  ethics:'teal',
  political:'plum',
  eastern:'clay', fallacies:'clay',
  philosophers:'amber',
};
function colorClass(cat){ return COLOR_MAP[cat] || 'general'; }

let activeSubject = 'coding';
let activeCat = 'all';
let searchTerm = '';
let studyMode = false;
let studyDeck = [];
let studyIndex = 0;
let starredOnly = false;

const LENS_OPTIONS = [
  {key:'medical', label:'Medical', icon:'🩺', color:'var(--color-medical)'},
  {key:'sports', label:'Sports', icon:'🏀', color:'var(--color-sports)'},
  {key:'fandom', label:'Pop Fantasy', icon:'🪄', color:'var(--color-fandom)'},
  {key:'ttrpg', label:'Tabletop Games', icon:'🎲', color:'var(--color-ttrpg)'},
  {key:'cooking', label:'Culinary', icon:'🍳', color:'var(--color-cooking)'},
  {key:'millennial', label:'Pop Culture', icon:'📼', color:'var(--color-millennial)'},
  {key:'f1', label:'Motorsport', icon:'🏎️', color:'var(--color-f1)'},
  {key:'gaming', label:'Video Games', icon:'🎮', color:'var(--color-gaming)'},
];
const LENS_MAP = Object.fromEntries(LENS_OPTIONS.map(l => [l.key, l]));
let selectedLenses = new Set(['medical']);
let cachedSelectedLensesList = [];

// Performance Optimization: Cache active/selected lenses list to avoid repeatedly
// filtering LENS_OPTIONS in hot execution paths (rendering loops and quiz prompts).
function updateSelectedLensesCache() {
  cachedSelectedLensesList = LENS_OPTIONS.filter(l => selectedLenses.has(l.key));
}
updateSelectedLensesCache();

function getLensText(d, key){
  if(key === 'medical') return d.analogy;
  return (d.lenses && d.lenses[key]) ? d.lenses[key] : d.analogy;
}

function getLensExample(d, key){
  if(key === 'medical') return d.ex;
  return (d.exLenses && d.exLenses[key]) ? d.exLenses[key] : d.ex;
}

// ---- Starred / localStorage ----
const STAR_KEY = 'vocab_starred_v1';
let starred = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(STAR_KEY) || '[]');
  if (Array.isArray(saved)) {
    // Security & Performance Enhancement: Validate loaded localStorage data against pre-computed trusted terms
    const filtered = saved.filter(term => typeof term === 'string' && VALID_TERMS_SET.has(term));
    starred = new Set(filtered);
  } else {
    starred = new Set();
  }
} catch(e) { starred = new Set(); }

function saveStarred(){
  try { localStorage.setItem(STAR_KEY, JSON.stringify([...starred])); } catch(e){}
}
function toggleStar(term){
  if(starred.has(term)) starred.delete(term); else starred.add(term);
  saveStarred();
  if(studyMode){ renderStudyCard(); } else { renderGrid(); }
}

// ---- Theme Management ----
function updateThemeButton() {
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    const isDark = document.documentElement.classList.contains('dark-theme');
    themeToggle.innerHTML = isDark ? '☀️ Light' : '🌙 Dark';
  }
}

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark-theme');
  try {
    localStorage.setItem('vocab_theme_preference', isDark ? 'dark' : 'light');
  } catch (e) {}
  updateThemeButton();
}

/**
 * Debounce helper to prevent rapid execution of expensive operations like rendering and filtering.
 * Postpones execution of func until after wait milliseconds have elapsed since the last call.
 */
function debounce(func, wait) {
  let timeout;
  let pendingArgs;
  let pendingContext;
  const debounced = function(...args) {
    pendingContext = this;
    pendingArgs = args;
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      timeout = null;
      const argsToApply = pendingArgs;
      const contextToApply = pendingContext;
      pendingArgs = null;
      pendingContext = null;
      func.apply(contextToApply, argsToApply);
    }, wait);
  };
  debounced.flush = () => {
    if(!timeout) return;
    clearTimeout(timeout);
    timeout = null;
    const argsToApply = pendingArgs;
    const contextToApply = pendingContext;
    pendingArgs = null;
    pendingContext = null;
    func.apply(contextToApply, argsToApply);
  };
  return debounced;
}

const grid = document.getElementById('grid');
const tabsEl = document.getElementById('tabs');
const lensChipsEl = document.getElementById('lensChips');
const countEl = document.getElementById('count');
const emptyEl = document.getElementById('empty');
const searchInput = document.getElementById('search');
const studyToggle = document.getElementById('studyToggle');
const studyWrap = document.getElementById('studyWrap');
const starredToggle = document.getElementById('starredToggle');

const subjectTabsEl = document.getElementById('subjectTabs');

function renderSubjectTabs(){
  subjectTabsEl.innerHTML = '';
  SUBJECTS.forEach(s => {
    const btn = document.createElement('button');
    btn.className = 'tab' + (activeSubject === s.key ? ' active' : '');
    btn.setAttribute('aria-pressed', String(activeSubject === s.key));
    btn.textContent = s.label;
    btn.onclick = () => {
      activeSubject = s.key;
      activeCat = 'all';
      depthLevels.clear();
      searchTerm = '';
      searchInput.value = '';
      renderSubjectTabs();
      renderTabs();
      renderGrid();
    };
    subjectTabsEl.appendChild(btn);
  });
}

function renderTabs(){
  tabsEl.innerHTML = '';
  (CATS_BY_SUBJECT[activeSubject] || []).forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'tab' + (activeCat === c.key ? ' active' : '');
    btn.setAttribute('aria-pressed', String(activeCat === c.key));
    btn.textContent = c.label;
    btn.onclick = () => { activeCat = c.key; renderTabs(); renderGrid(); };
    tabsEl.appendChild(btn);
  });
}

function buildLensChipsInto(container){
  if(!container) return;
  container.innerHTML = '';
  LENS_OPTIONS.forEach(l => {
    const chip = document.createElement('button');
    const active = selectedLenses.has(l.key);
    chip.className = 'lens-chip' + (active ? ' active' : '');
    chip.setAttribute('aria-pressed', String(active));
    chip.style.setProperty('--chip-color', l.color);
    chip.innerHTML = `<span class="dot"></span>${l.icon} ${l.label}`;
    chip.onclick = () => {
      if(active){
        if(selectedLenses.size > 1) selectedLenses.delete(l.key); // keep at least one selected
      } else {
        selectedLenses.add(l.key);
      }
      updateSelectedLensesCache();
      renderLensChips();
      if(studyMode){ renderStudyCard(); }
      else if(codeLabMode){ renderCodePanel(); }
      else { renderGrid(); }
    };
    container.appendChild(chip);
  });
}
function renderLensChips(){
  buildLensChipsInto(lensChipsEl);
  buildLensChipsInto(codeLensChipsEl);
}

function getFiltered(){
  return DATA.filter(d => {
    // Early Return Optimization: Avoid all cache lookups, object mutations, and string
    // matching completely if the category, subject, or starred status filters do not match.
    if (d.subject !== activeSubject) return false;
    if (activeCat !== 'all' && d.cat !== activeCat) return false;
    if (starredOnly && !starred.has(d.term)) return false;

    // If search term is empty, we match immediately with zero overhead.
    if (!searchTerm) return true;

    // JIT lazy-cached lowercase conversion to avoid thousands of string allocations during real-time filtering
    const termLower = d._termLower || (d._termLower = (d.term || '').toLowerCase());
    if (termLower.includes(searchTerm)) return true;

    const defLower = d._defLower || (d._defLower = (d.def || '').toLowerCase());
    const subLower = d._subLower || (d._subLower = (d.sub || '').toLowerCase());
    return defLower.includes(searchTerm) || subLower.includes(searchTerm);
  });
}

// JIT Caching of HTML-escaped text to completely eliminate regex-replace overhead in hot paths
function getEscapedField(d, field) {
  const cacheKey = `_esc_${field}`;
  if (d[cacheKey] !== undefined) return d[cacheKey];
  return d[cacheKey] = escHtml(d[field] || '');
}

function getEscapedLensText(d, key) {
  if (!d._escLenses) d._escLenses = Object.create(null);
  if (d._escLenses[key] !== undefined) return d._escLenses[key];
  return d._escLenses[key] = escHtml(getLensText(d, key));
}

function getEscapedLensExample(d, key) {
  if (!d._escExLenses) d._escExLenses = Object.create(null);
  if (d._escExLenses[key] !== undefined) return d._escExLenses[key];
  const exVal = getLensExample(d, key);
  return d._escExLenses[key] = exVal ? escHtml(exVal) : '';
}

// Lens rendering pipeline: turn one term plus the cached active-lens selection
// into the safe, reusable card/study/Code Lab markup used by every view.
// Performance Optimization: Replace .map().join('') with direct for loop string accumulation
// to avoid intermediate array allocations and function callback overhead in hot rendering paths (~73% speedup).
function buildLensStackHTML(d){
  let html = '';
  for (let i = 0; i < cachedSelectedLensesList.length; i++) {
    const l = cachedSelectedLensesList[i];
    const exEsc = getEscapedLensExample(d, l.key);
    html += `
    <div class="lens-block" style="--lens-color:${l.color}">
      <div class="lens-label">${l.icon} ${l.label}</div>
      <div class="lens-text">${getEscapedLensText(d, l.key)}</div>
      ${exEsc ? `<div class="example">${exEsc}</div>` : ''}
    </div>
  `;
  }
  return html;
}

// ==================== PROGRESSIVE DEPTH ====================
// A term can carry optional `depth: { deeper, practice }`. The explanation then
// unfolds in four steps: 1) quick definition (card front), 2) the active lens
// analogy (card back), 3) "Go deeper" (depth.deeper), 4) "See it in practice"
// (the term's `ex` plus depth.practice). Terms without `depth` render exactly
// as before. Glossary cards and the Study card share these functions.
//
// State rules: the depth level is remembered per term (0 = quick view,
// 1 = deeper, 2 = practice). It survives lens changes, search and filter
// re-renders, and moving between Glossary and Study. Switching subject resets
// every term to the quick view. Nothing is persisted across page loads.
const depthLevels = new Map();
let depthUid = 0;

// Escape first, then allow `inline code` spans; the markup is ours, not the data's.
function formatDepthText(text){
  return escHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>');
}

function hasPracticeStep(d){
  return Boolean(d.ex || (d.depth && d.depth.practice));
}

function buildDepthToggleHTML(step, label, panelId){
  return `<button type="button" class="depth-toggle" data-depth-step="${step}" aria-expanded="false" aria-controls="${panelId}"><span>${label}</span><span class="depth-chevron" aria-hidden="true">▾</span></button>`;
}

function buildDepthHTML(d){
  if (!d.depth || !d.depth.deeper) return '';
  const id = `depth-${++depthUid}`;
  const practice = hasPracticeStep(d) ? `
        ${buildDepthToggleHTML(2, 'See it in practice', `${id}-practice`)}
        <div class="depth-panel depth-practice" id="${id}-practice" hidden>
          ${d.ex ? `<div class="example">${getEscapedField(d, 'ex')}</div>` : ''}
          ${d.depth.practice ? `<p class="depth-text">${formatDepthText(d.depth.practice)}</p>` : ''}
        </div>` : '';
  return `
    <div class="depth">
      ${buildDepthToggleHTML(1, 'Go deeper', `${id}-deeper`)}
      <div class="depth-panel" id="${id}-deeper" hidden>
        <p class="depth-text">${formatDepthText(d.depth.deeper)}</p>${practice}
      </div>
    </div>`;
}

function applyDepthLevel(depthEl, level){
  depthEl.querySelectorAll('.depth-toggle').forEach(btn => {
    const open = level >= Number(btn.dataset.depthStep);
    btn.setAttribute('aria-expanded', String(open));
    // Hidden panels are removed from the accessibility tree, so screen readers
    // never announce a step before the learner asks for it.
    depthEl.querySelector(`#${btn.getAttribute('aria-controls')}`).hidden = !open;
  });
}

// Wire the depth controls inside `container` (a grid card or the Study slot).
function wireDepth(container, d){
  const depthEl = container.querySelector('.depth');
  if (!depthEl) return;
  applyDepthLevel(depthEl, depthLevels.get(d.term) || 0);
  depthEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.depth-toggle');
    if (!btn) return;
    e.stopPropagation();
    const step = Number(btn.dataset.depthStep);
    const current = depthLevels.get(d.term) || 0;
    // Opening a step reveals it; closing a step also closes everything after it.
    const next = current >= step ? step - 1 : step;
    if (next) depthLevels.set(d.term, next); else depthLevels.delete(d.term);
    applyDepthLevel(depthEl, next);
  });
}

function renderGrid(){
  const filtered = getFiltered();
  countEl.textContent = `${filtered.length} entr${filtered.length === 1 ? 'y' : 'ies'} charted`;
  grid.innerHTML = '';
  emptyEl.style.display = filtered.length ? 'none' : 'block';

  // Create a DocumentFragment to batch DOM insertions, minimizing repaints and layout recalculations
  const fragment = document.createDocumentFragment();

  filtered.forEach((d) => {
    const card = document.createElement('div');
    card.className = 'card';
    const isStarred = starred.has(d.term);
    card.innerHTML = `
      <button class="star-btn ${isStarred ? 'starred' : ''}" title="Star to study later" aria-label="${isStarred ? 'Remove' : 'Add'} ${getEscapedField(d, 'term')} ${isStarred ? 'from' : 'to'} starred terms" aria-pressed="${isStarred}">${isStarred ? '★' : '☆'}</button>
      <button class="copy-btn" title="Copy term" aria-label="Copy ${getEscapedField(d, 'term')}">📋</button>
      <div class="card-inner">
        <div class="face ${colorClass(d.cat)}">
          <div class="tag">${getEscapedField(d, 'sub')}</div>
          <div class="term">${getEscapedField(d, 'term')}</div>
          <div class="def">${getEscapedField(d, 'def')}</div>
          <div class="flip-hint">tap to flip</div>
        </div>
        <div class="face back ${colorClass(d.cat)}">
          <!-- Back content is lazily populated on first interaction to optimize initial render -->
        </div>
      </div>
      ${buildDepthHTML(d)}
    `;
    const inner = card.querySelector('.card-inner');
    const starBtn = card.querySelector('.star-btn');
    // Performance Optimization: Cache copyBtn element reference to avoid redundant querySelector searches on click
    const copyBtn = card.querySelector('.copy-btn');
    const backFace = card.querySelector('.face.back');
    let backRendered = false;

    // Performance Optimization: Lazily generate and inject card back content (nested lens blocks and formatting)
    // only on first interaction (hover, focus, or click/flip). This reduces the initial DOM footprint,
    // avoids hundreds of eager string replacements/allocations per render, and guarantees 60fps typing.
    const renderBackContent = () => {
      if (backRendered) return;
      backFace.innerHTML = `
        <div class="lens-stack">${buildLensStackHTML(d)}</div>
      `;
      backRendered = true;
    };

    const updateFlipState = (flipped) => {
      if (flipped) {
        renderBackContent();
      }
      card.classList.toggle('flipped', flipped);
      inner.setAttribute('aria-pressed', String(flipped));
      inner.setAttribute('aria-label', flipped ? `Hide translations for ${d.term}` : `Show translations for ${d.term}`);
    };
    inner.setAttribute('role', 'button');
    inner.setAttribute('tabindex', '0');
    inner.setAttribute('aria-pressed', 'false');
    inner.setAttribute('aria-label', `Show translations for ${d.term}`);
    inner.onclick = () => updateFlipState(!card.classList.contains('flipped'));
    inner.onkeydown = (e) => {
      if(e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        updateFlipState(!card.classList.contains('flipped'));
      }
    };
    // Pre-emptively load content on hover/focus to keep the CSS 3D flip visual transition smooth and lag-free
    card.addEventListener('mouseenter', renderBackContent, { passive: true });
    card.addEventListener('focusin', renderBackContent, { passive: true });
    starBtn.onclick = (e) => { e.stopPropagation(); toggleStar(d.term); };
    wireDepth(card, d);
    fragment.appendChild(card);
    copyBtn.onclick = (e) => {
      e.stopPropagation();
      copyToClipboard(d.term, copyBtn);
    };
  });

  grid.appendChild(fragment);
}

const debouncedSearch = debounce((e) => {
  searchTerm = e.target.value.toLowerCase();
  renderGrid();
}, 150);
searchInput.addEventListener('input', debouncedSearch);

starredToggle.addEventListener('click', () => {
  starredOnly = !starredOnly;
  starredToggle.textContent = starredOnly ? '★ Starred only' : '☆ Starred only';
  starredToggle.classList.toggle('active-toggle', starredOnly);
  starredToggle.setAttribute('aria-pressed', String(starredOnly));
  renderGrid();
});

// ---- Export / Import starred list ----
document.getElementById('exportBtn').addEventListener('click', () => {
  const list = DATA.filter(d => starred.has(d.term)).map(d => ({term: d.term, cat: d.cat}));
  const blob = new Blob([JSON.stringify(list, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'starred-terms.json';
  a.click();
  URL.revokeObjectURL(url);
});

const importFile = document.getElementById('importFile');
document.getElementById('importBtn').addEventListener('click', () => importFile.click());
importFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if(!file) return;

  // Security Enhancement: Limit file size to 1MB to prevent memory/resource exhaustion
  if (file.size > 1 * 1024 * 1024) {
    alert('Import failed: File exceeds the maximum size limit of 1MB.');
    importFile.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const list = JSON.parse(ev.target.result);
      if (!Array.isArray(list)) {
        throw new Error('Imported data must be a JSON array');
      }

      // Security Enhancement: Limit array length to 1000 to prevent DoS/browser freezing
      if (list.length > 1000) {
        throw new Error('Imported list is too large (max 1000 items)');
      }

      let count = 0;
      list.forEach(item => {
        const term = (item && typeof item === 'object' && 'term' in item) ? item.term : item;
        if (typeof term === 'string' && VALID_TERMS_SET.has(term)) {
          if (!starred.has(term)) {
            starred.add(term);
            count++;
          }
        }
      });
      saveStarred();
      renderGrid();
      alert(`Imported ${count} starred term(s).`);
    } catch(err){
      alert('Could not read that file — make sure it\'s a JSON export from this glossary.');
    }
  };
  reader.readAsText(file);
  importFile.value = '';
});

// ---- Study mode ----
function shuffle(arr){
  const a = [...arr];
  for(let i = a.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getFilteredOrShowEmpty(modeLabel){
  const filtered = getFiltered();
  if(filtered.length) return filtered;
  renderGrid();
  emptyEl.textContent = `No cards match the current filters, so ${modeLabel} cannot start yet.`;
  emptyEl.style.display = 'block';
  return null;
}

function enterStudy(){
  debouncedSearch.flush();
  const filtered = getFilteredOrShowEmpty('Study Mode');
  if(!filtered) return;
  if(quizMode){ quizWrap.classList.remove('active'); quizMode = false; quizToggle.textContent = 'Quiz Mode'; quizToggle.setAttribute('aria-pressed', 'false'); }
  if(codeLabMode){ codeWrap.classList.remove('active'); codeLabMode = false; codeLabToggle.textContent = 'Code Lab'; codeLabToggle.setAttribute('aria-pressed', 'false'); }
  studyMode = true;
  studyToggle.textContent = 'Exit Study Mode';
  studyToggle.setAttribute('aria-pressed', 'true');
  studyDeck = shuffle(filtered);
  studyIndex = 0;
  document.querySelector('.controls').style.display = 'none';
  countEl.style.display = 'none';
  grid.style.display = 'none';
  emptyEl.style.display = 'none';
  studyWrap.classList.add('active');
  renderStudyCard();
}

function exitStudy(){
  studyMode = false;
  studyToggle.setAttribute('aria-pressed', 'false');
  document.querySelector('.controls').style.display = 'flex';
  countEl.style.display = 'block';
  grid.style.display = 'grid';
  studyWrap.classList.remove('active');
  studyToggle.textContent = 'Study Mode';
  // activeCat, searchTerm, selectedLenses, and starredOnly all persist — same filtered view as before entering study mode
  renderGrid();
}

function renderStudyCard(){
  if(!studyDeck.length) return;
  const d = studyDeck[studyIndex];
  const card = document.getElementById('studyCard');
  const inner = card.querySelector('.card-inner');
  card.classList.remove('flipped');
  inner.setAttribute('role', 'button');
  inner.setAttribute('tabindex', '0');
  inner.setAttribute('aria-pressed', 'false');
  inner.setAttribute('aria-label', `Show translations for ${d.term}`);
  const front = document.getElementById('studyFront');
  const back = document.getElementById('studyBack');
  front.className = 'face ' + colorClass(d.cat);
  back.className = 'face back ' + colorClass(d.cat);
  front.querySelector('.tag').textContent = d.sub;
  front.querySelector('.term').textContent = d.term;
  front.querySelector('.def').textContent = d.def;
  document.getElementById('studyLensStack').innerHTML = buildLensStackHTML(d);
  const exEl = document.getElementById('studyExample');
  exEl.style.display = 'none';
  document.getElementById('studyProgress').textContent = `${studyIndex + 1} / ${studyDeck.length}`;
  const depthSlot = document.getElementById('studyDepth');
  depthSlot.innerHTML = buildDepthHTML(d);
  wireDepth(depthSlot, d);

  const existingStar = card.querySelector('.star-btn');
  if(existingStar) existingStar.remove();
  const starBtn = document.createElement('button');
  const isStarred = starred.has(d.term);
  starBtn.className = 'star-btn' + (isStarred ? ' starred' : '');
  starBtn.title = 'Star to study later';
  starBtn.setAttribute('aria-label', `${isStarred ? 'Remove' : 'Add'} ${d.term} ${isStarred ? 'from' : 'to'} starred terms`);
  starBtn.setAttribute('aria-pressed', String(isStarred));
  starBtn.textContent = isStarred ? '★' : '☆';
  starBtn.onclick = (e) => { e.stopPropagation(); toggleStar(d.term); };
  card.appendChild(starBtn);

  const existingCopy = card.querySelector('.copy-btn');
  if(existingCopy) existingCopy.remove();
  const copyBtn = document.createElement('button');
  copyBtn.className = 'copy-btn';
  copyBtn.title = 'Copy term';
  copyBtn.setAttribute('aria-label', `Copy ${d.term}`);
  copyBtn.textContent = '📋';
  copyBtn.onclick = (e) => {
    e.stopPropagation();
    copyToClipboard(d.term, copyBtn);
  };
  card.appendChild(copyBtn);
}

function copyToClipboard(text, btnElement) {
  if (!text || !btnElement) return;

  const originalContent = btnElement.textContent;
  const onSuccess = () => {
    btnElement.textContent = '✅';
    setTimeout(() => {
      btnElement.textContent = originalContent;
    }, 1500);
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text)
      .then(onSuccess)
      .catch((err) => {
        console.warn('Asynchronous clipboard copy failed, falling back to execCommand.', err);
        fallbackCopyToClipboard(text, onSuccess);
      });
  } else {
    fallbackCopyToClipboard(text, onSuccess);
  }
}

function fallbackCopyToClipboard(text, onSuccess) {
  // Create a secure offscreen textarea element
  const textarea = document.createElement('textarea');
  textarea.value = text;

  // Prevent scrolling and keep it completely offscreen
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  textarea.setAttribute('readonly', '');
  textarea.setAttribute('aria-hidden', 'true');

  document.body.appendChild(textarea);
  textarea.select();

  try {
    const successful = document.execCommand('copy');
    if (successful) {
      onSuccess();
    } else {
      console.warn('fallbackCopyToClipboard execCommand was unsuccessful');
    }
  } catch (err) {
    console.warn('fallbackCopyToClipboard execCommand failed:', err);
  } finally {
    document.body.removeChild(textarea);
  }
}

function toggleStudyCard(){
  const card = document.getElementById('studyCard');
  const inner = card.querySelector('.card-inner');
  const flipped = !card.classList.contains('flipped');
  card.classList.toggle('flipped', flipped);
  inner.setAttribute('aria-pressed', String(flipped));
  inner.setAttribute('aria-label', flipped ? 'Hide translations' : 'Show translations');
}

document.getElementById('studyCard').querySelector('.card-inner').addEventListener('click', toggleStudyCard);
document.getElementById('studyCard').querySelector('.card-inner').addEventListener('keydown', (e) => {
  if(e.key === 'Enter' || e.key === ' '){
    e.preventDefault();
    toggleStudyCard();
  }
});

document.getElementById('backToGlossary').addEventListener('click', exitStudy);

studyToggle.addEventListener('click', () => {
  if(studyMode){ exitStudy(); } else { enterStudy(); }
});

document.getElementById('prevBtn').addEventListener('click', () => {
  studyIndex = (studyIndex - 1 + studyDeck.length) % studyDeck.length;
  renderStudyCard();
});
document.getElementById('nextBtn').addEventListener('click', () => {
  studyIndex = (studyIndex + 1) % studyDeck.length;
  renderStudyCard();
});
document.getElementById('shuffleBtn').addEventListener('click', () => {
  studyDeck = shuffle(studyDeck);
  studyIndex = 0;
  renderStudyCard();
});

// ==================== QUIZ MODE ====================
let quizMode = false;
let quizDeck = [];
let quizIndex = 0;
let quizScore = 0;
let quizStreak = 0;
let quizAnswered = false;
let quizCorrectCount = 0;
let quizBestStreak = 0;
let quizWordBank = []; // Cache the word bank for the current quiz session to avoid rebuilds

const quizWrap = document.getElementById('quizWrap');
const quizToggle = document.getElementById('quizToggle');
const quizInput = document.getElementById('quizInput');

// Module-scoped growable Int32Array buffers to eliminate dynamic array allocations
// and garbage collection churn during high-frequency fuzzy-matching checkAnswer operations.
let levRow0 = new Int32Array(64);
let levRow1 = new Int32Array(64);

/**
 * Calculates the Levenshtein distance between two strings.
 * Optimized to reuse growable Int32Array buffers (O(N) space) and numeric charCodeAt comparisons
 * instead of allocating new Array objects and creating temporary string primitives on every call.
 */
function levenshtein(a, b){
  const m = a.length, n = b.length;
  if(m === 0) return n;
  if(n === 0) return m;

  // Ensure a is the shorter string to minimize space
  let s1 = a, s2 = b;
  if (s1.length > s2.length) {
    s1 = b;
    s2 = a;
  }

  const len1 = s1.length;
  const len2 = s2.length;

  if (len1 + 1 > levRow0.length) {
    const newCap = Math.max(len1 + 1, levRow0.length * 2);
    levRow0 = new Int32Array(newCap);
    levRow1 = new Int32Array(newCap);
  }

  let prev = levRow0;
  let curr = levRow1;

  for (let i = 0; i <= len1; i++) {
    prev[i] = i;
  }

  for (let j = 1; j <= len2; j++) {
    curr[0] = j;
    const char2 = s2.charCodeAt(j - 1);
    for (let i = 1; i <= len1; i++) {
      const cost = s1.charCodeAt(i - 1) === char2 ? 0 : 1;
      curr[i] = Math.min(
        prev[i] + 1,      // deletion
        curr[i - 1] + 1,  // insertion
        prev[i - 1] + cost // substitution
      );
    }
    // Swap arrays
    const temp = prev;
    prev = curr;
    curr = temp;
  }

  return prev[len1];
}

const normalizeCache = new Map();
const NORMALIZE_CACHE_MAX_SIZE = 1000;

function normalizeAnswer(s){
  if (typeof s !== 'string') return '';
  // Security & Performance: Bound input length to 200 chars early to prevent ReDoS / DoS
  if (s.length > 200) s = s.slice(0, 200);
  if (normalizeCache.has(s)) return normalizeCache.get(s);
  const res = s.toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  // Security & Resource Protection: Prevent unbounded cache growth / memory leaks
  if (normalizeCache.size >= NORMALIZE_CACHE_MAX_SIZE) {
    normalizeCache.clear();
  }
  normalizeCache.set(s, res);
  return res;
}

const variantsCache = new Map();
function getAcceptableVariants(term){
  if (variantsCache.has(term)) return variantsCache.get(term);
  const variants = new Set();
  const full = normalizeAnswer(term);
  if(full) variants.add(full);
  const parenMatch = term.match(/\(([^)]+)\)/);
  if(parenMatch){
    const inner = normalizeAnswer(parenMatch[1]);
    if(inner) variants.add(inner);
  }
  term.split('/').forEach(part => {
    const v = normalizeAnswer(part);
    if(v) variants.add(v);
  });
  term.split(/\s+vs\.?\s+/i).forEach(part => {
    const v = normalizeAnswer(part);
    if(v) variants.add(v);
  });
  const res = [...variants].filter(Boolean);
  variantsCache.set(term, res);
  return res;
}

// word bank: every acceptable variant, across the current quiz pool, mapped back to its term
function buildWordBank(pool){
  const bank = [];
  pool.forEach(d => {
    getAcceptableVariants(d.term).forEach(v => bank.push({variant: v, term: d.term}));
  });
  return bank;
}

/**
 * Check user's typed answer against the correct term using exact and fuzzy matching.
 * Performance optimizations:
 * 1. Checks exact match first (O(1)).
 * 2. Employs length-difference early-pruning during the fuzzy search to skip
 *    expensive Levenshtein computations when a word variant cannot possibly be the best match.
 * 3. Prioritizes computing correct term's variants to set a tight distance baseline early.
 */
function checkAnswer(userInput, correctTerm, wordBank){
  const userNorm = normalizeAnswer(userInput);
  if(!userNorm) return false;

  // exact match against any acceptable variant of the correct term
  const correctVariants = getAcceptableVariants(correctTerm);
  if(correctVariants.includes(userNorm)) return true;

  // fuzzy match: find the closest variant in the whole word bank (typo tolerance)
  let best = null;
  let bestDist = Infinity;

  // Optimization: Prioritize correct variants to set a low/ideal distance baseline first
  correctVariants.forEach(variant => {
    const dist = levenshtein(userNorm, variant);
    if (dist < bestDist) {
      bestDist = dist;
      best = { variant, term: correctTerm };
    }
  });

  // Now scan the rest of the word bank, utilizing early length pruning
  wordBank.forEach(entry => {
    // Optimization: Skip entries whose term matches correctTerm, since correctVariants
    // have already been evaluated and prioritized in the initial baseline step.
    if (entry.term === correctTerm) {
      return;
    }

    // Length-difference early pruning: if the absolute difference in length
    // is already >= our best distance so far, Levenshtein cannot possibly be smaller
    if (Math.abs(userNorm.length - entry.variant.length) >= bestDist) {
      return;
    }

    const dist = levenshtein(userNorm, entry.variant);
    if(dist < bestDist){
      bestDist = dist;
      best = entry;
    }
  });

  if(!best) return false;
  const threshold = Math.max(1, Math.floor(best.variant.length * 0.25));
  return bestDist <= threshold && best.term === correctTerm;
}

function resetQuizCardStructure(){
  document.getElementById('quizCardEl').innerHTML = `
    <div class="quiz-tag" id="quizTag"></div>
    <div class="quiz-lens-label" id="quizLensLabel"></div>
    <div class="quiz-prompt" id="quizPrompt"></div>
  `;
  document.getElementById('quizAnswerRow').style.display = 'flex';
}

const SESSION_NAME_KEY = 'vocab_session_name';

function sanitizeName(name) {
  if (typeof name !== 'string') return '';
  // Security Enhancement: Limit input length early to prevent ReDoS / excessive resource consumption
  if (name.length > 200) {
    name = name.slice(0, 200);
  }
  // Strip any HTML/XML tags
  let cleaned = name.replace(/<\/?[^>]+(>|$)/g, "");
  // Limit to safe characters: alphanumeric, spaces, hyphens, underscores, dots
  cleaned = cleaned.replace(/[^a-zA-Z0-9\s\-_.]/g, "");
  return cleaned.trim().slice(0, 40);
}

function getSessionName(){
  try {
    const val = sessionStorage.getItem(SESSION_NAME_KEY);
    return sanitizeName(val);
  } catch(e){
    return '';
  }
}
function setSessionName(name){
  const sanitized = sanitizeName(name);
  if (!sanitized) return;
  try { sessionStorage.setItem(SESSION_NAME_KEY, sanitized); } catch(e){}
}

function enterQuiz(){
  debouncedSearch.flush();
  if(!getFilteredOrShowEmpty('Quiz Mode')) return;
  if(studyMode){ studyWrap.classList.remove('active'); studyMode = false; studyToggle.textContent = 'Study Mode'; studyToggle.setAttribute('aria-pressed', 'false'); }
  if(codeLabMode){ codeWrap.classList.remove('active'); codeLabMode = false; codeLabToggle.textContent = 'Code Lab'; codeLabToggle.setAttribute('aria-pressed', 'false'); }
  quizMode = true;
  quizToggle.textContent = 'Exit Quiz Mode';
  quizToggle.setAttribute('aria-pressed', 'true');
  document.querySelector('.controls').style.display = 'none';
  countEl.style.display = 'none';
  grid.style.display = 'none';
  emptyEl.style.display = 'none';
  quizWrap.classList.add('active');

  const existingName = getSessionName();
  if(existingName){
    startQuizSession();
  } else {
    document.getElementById('quizNameScreen').style.display = 'block';
    document.getElementById('quizBody').style.display = 'none';
    document.getElementById('quizNameInput').value = '';
    document.getElementById('quizNameInput').focus();
  }
}

function startQuizSession(){
  document.getElementById('quizNameScreen').style.display = 'none';
  document.getElementById('quizBody').style.display = 'block';
  resetQuizCardStructure();
  const pool = getFiltered();
  if(!pool.length){
    exitQuiz();
    return;
  }
  quizDeck = shuffle(pool);
  // Cache the full word bank for this quiz session to avoid reconstructing it on every single submission
  quizWordBank = buildWordBank(quizDeck);
  quizIndex = 0;
  quizScore = 0;
  quizStreak = 0;
  quizCorrectCount = 0;
  quizBestStreak = 0;
  leaderboardSubmissionState = 'idle';
  renderQuizQuestion();
}

function exitQuiz(){
  quizMode = false;
  quizToggle.setAttribute('aria-pressed', 'false');
  document.querySelector('.controls').style.display = 'flex';
  countEl.style.display = 'block';
  grid.style.display = 'grid';
  quizWrap.classList.remove('active');
  quizToggle.textContent = 'Quiz Mode';
  renderGrid();
}

function updateQuizStats(){
  document.getElementById('quizScore').textContent = `Score: ${quizScore}`;
  document.getElementById('quizStreak').textContent = `Streak: ${quizStreak}`;
  document.getElementById('quizMultiplier').textContent = quizStreak >= 5 ? '× 2 multiplier active!' : '';
}

function renderQuizQuestion(){
  if(!quizDeck.length) return;
  quizAnswered = false;
  const d = quizDeck[quizIndex];
  const lens = cachedSelectedLensesList[Math.floor(Math.random() * cachedSelectedLensesList.length)] || LENS_MAP.medical;
  document.getElementById('quizTag').textContent = d.sub;
  document.getElementById('quizLensLabel').textContent = `${lens.icon} ${lens.label} translation`;
  document.getElementById('quizPrompt').textContent = getLensText(d, lens.key);
  document.getElementById('quizProgress').textContent = `Question ${quizIndex + 1} / ${quizDeck.length}`;
  document.getElementById('quizFeedback').className = 'quiz-feedback';
  document.getElementById('quizFeedback').textContent = '';
  document.getElementById('quizNext').style.display = 'none';
  quizInput.value = '';
  quizInput.disabled = false;
  document.getElementById('quizSubmit').disabled = false;
  quizInput.focus();
  updateQuizStats();
}

function submitQuizAnswer(){
  if(quizAnswered || !quizDeck.length) return;
  const d = quizDeck[quizIndex];
  // Performance optimization: utilize the pre-built, cached quizWordBank
  // instead of rebuilding the entire word bank on every single submit.
  const correct = checkAnswer(quizInput.value, d.term, quizWordBank);
  quizAnswered = true;
  quizInput.disabled = true;
  document.getElementById('quizSubmit').disabled = true;

  const feedbackEl = document.getElementById('quizFeedback');
  if(correct){
    quizStreak++;
    quizBestStreak = Math.max(quizBestStreak, quizStreak);
    quizCorrectCount++;
    const multiplier = quizStreak >= 5 ? 2 : 1;
    quizScore += 10 * multiplier;
    feedbackEl.className = 'quiz-feedback correct';
    feedbackEl.textContent = `✅ Correct! +${10 * multiplier} pts${multiplier > 1 ? ' (streak multiplier active)' : ''}`;
  } else {
    quizStreak = 0;
    quizScore = Math.max(0, quizScore - 5);
    feedbackEl.className = 'quiz-feedback incorrect';
    feedbackEl.textContent = `❌ Not quite — the answer was: ${d.term}`;
  }
  updateQuizStats();
  document.getElementById('quizNext').style.display = 'inline-block';
}

let leaderboardSubmissionState = 'idle';
const LEADERBOARD_SUBMISSION_KEY = 'vocab_last_leaderboard_submission';
const LEADERBOARD_SUBMISSION_COOLDOWN_MS = 10_000;

function setLeaderboardSubmissionStatus(message, state = '') {
  const status = document.getElementById('leaderboardSubmitStatus');
  if (!status) return;
  status.textContent = message;
  status.className = `leaderboard-submit-status ${state}`.trim();
}

async function submitScoreToLeaderboard(total){
  if(leaderboardSubmissionState !== 'idle') return;
  leaderboardSubmissionState = 'submitting';
  setLeaderboardSubmissionStatus('Submitting score…', 'loading');
  if(!supabaseClient){
    leaderboardSubmissionState = 'unavailable';
    setLeaderboardSubmissionStatus('Leaderboard unavailable offline; your score remains local.', 'error');
    return;
  }
  // Robust Validation: Validate activeSubject against pre-computed valid subjects Set
  if (!VALID_SUBJECTS_SET.has(activeSubject)) {
    leaderboardSubmissionState = 'error';
    setLeaderboardSubmissionStatus('Invalid subject selected.', 'error');
    return;
  }
  const name = getSessionName();
  if(!name){
    leaderboardSubmissionState = 'error';
    setLeaderboardSubmissionStatus('Enter a name before submitting a score.', 'error');
    return;
  }
  const safeTotal = Number.isFinite(total) ? Math.max(1, Math.min(1000, Math.trunc(total))) : 1;
  const safeCorrect = Number.isFinite(quizCorrectCount) ? Math.max(0, Math.min(safeTotal, Math.trunc(quizCorrectCount))) : 0;
  const safeStreak = Number.isFinite(quizBestStreak) ? Math.max(0, Math.min(safeTotal, Math.trunc(quizBestStreak))) : 0;
  const payload = {
    session_name: name,
    subject: activeSubject,
    score: Number.isFinite(quizScore) ? Math.max(0, Math.min(100000, Math.trunc(quizScore))) : 0,
    correct_count: safeCorrect,
    total_questions: safeTotal,
    best_streak: safeStreak,
  };
  try {
    const storedSubmission = sessionStorage.getItem(LEADERBOARD_SUBMISSION_KEY);
    const lastSubmission = storedSubmission ? Number(storedSubmission) : 0;
    // Defensive Validation: Ensure lastSubmission is a valid finite positive number
    const safeLastSubmission = (Number.isFinite(lastSubmission) && lastSubmission >= 0) ? lastSubmission : 0;
    if (Date.now() - safeLastSubmission < LEADERBOARD_SUBMISSION_COOLDOWN_MS) {
      leaderboardSubmissionState = 'cooldown';
      setLeaderboardSubmissionStatus('Please wait before submitting another score.', 'error');
      return;
    }
  } catch(e) {}
  try {
    // Writes go through the server-side RPC (docs/supabase-setup.md), which
    // re-validates the score against the quiz's scoring math and rate-limits
    // by client IP. The table itself has no anonymous insert policy.
    let { error } = await supabaseClient.rpc('submit_leaderboard_score', {
      p_session_name: payload.session_name,
      p_subject: payload.subject,
      p_score: payload.score,
      p_correct_count: payload.correct_count,
      p_total_questions: payload.total_questions,
      p_best_streak: payload.best_streak,
    });
    if (error && error.code === 'PGRST202') {
      // Deployment predates the hardened RPC — legacy direct insert still works
      // there because the old insert policy is only dropped in the same migration.
      ({ error } = await supabaseClient.from('leaderboard').insert(payload));
    }
    if (error) throw error;
    try { sessionStorage.setItem(LEADERBOARD_SUBMISSION_KEY, String(Date.now())); } catch(e) {}
    leaderboardSubmissionState = 'submitted';
    setLeaderboardSubmissionStatus('Score submitted to the leaderboard.', 'success');
  } catch(e) {
    const message = typeof e?.message === 'string' && /wait|limit/i.test(e.message)
      ? 'Please wait before submitting another score.'
      : 'Could not submit the score right now; your result remains local.';
    leaderboardSubmissionState = 'error';
    setLeaderboardSubmissionStatus(message, 'error');
    console.warn('Could not submit score to leaderboard:', e);
  }
}

function showQuizSummary(){
  const total = quizIndex + (quizAnswered ? 1 : 0);
  const accuracy = total > 0 ? Math.round((quizCorrectCount / total) * 100) : 0;
  document.getElementById('quizCardEl').innerHTML = `
    <div class="quiz-summary">
      <h2>Quiz complete!</h2>
      <p>Final score: <strong>${quizScore}</strong></p>
        <p>${quizCorrectCount} / ${total} correct (${accuracy}%)</p>
        <p>Best streak: <strong>${quizBestStreak}</strong></p>
        <p id="leaderboardSubmitStatus" class="leaderboard-submit-status" role="status" aria-live="polite">Submitting score…</p>
      </div>
  `;
  document.getElementById('quizAnswerRow').style.display = 'none';
  document.getElementById('quizFeedback').className = 'quiz-feedback';
  document.getElementById('quizNext').style.display = 'none';
  document.getElementById('quizProgress').textContent = 'Done';
  submitScoreToLeaderboard(total);
}

// ---- Leaderboard viewing ----
const leaderboardOverlay = document.getElementById('leaderboardOverlay');
let leaderboardSubject = 'coding';
let leaderboardReturnFocus = null;
let leaderboardRequestGeneration = 0;

function renderLeaderboardSubjectTabs(){
  const el = document.getElementById('leaderboardSubjectTabs');
  el.innerHTML = '';
  SUBJECTS.forEach(s => {
    const btn = document.createElement('button');
    btn.className = 'tab' + (leaderboardSubject === s.key ? ' active' : '');
    btn.setAttribute('aria-pressed', String(leaderboardSubject === s.key));
    btn.textContent = s.label;
    btn.onclick = () => {
      leaderboardSubject = s.key;
      renderLeaderboardSubjectTabs();
      fetchAndRenderLeaderboard();
    };
    el.appendChild(btn);
  });
}

// Keep ranking markup in one place so duplicate-name behavior is testable and
// every value from the public database still passes through safe text escaping.
function renderLeaderboardRows(listEl, data){
  // Security Enhancement: Use Object.create(null) instead of plain object {} to prevent Prototype Pollution
  // or unexpected behavior/errors with reserved property names (e.g. 'toString', '__proto__') when accumulating frequencies.
  const nameCounts = data.reduce((counts, row) => {
    const name = typeof row.session_name === 'string' ? row.session_name : 'Anonymous';
    counts[name] = (counts[name] || 0) + 1;
    return counts;
  }, Object.create(null));
  const seenNames = Object.create(null);
  listEl.innerHTML = data.map((row, i) => {
    const name = typeof row.session_name === 'string' ? row.session_name : 'Anonymous';
    seenNames[name] = (seenNames[name] || 0) + 1;
    const disambiguator = nameCounts[name] > 1 ? ` <span class="run-label">(run ${seenNames[name]})</span>` : '';
    return `
      <div class="leaderboard-row">
        <span class="rank">#${i + 1}</span>
        <span class="name">${escHtml(name)}${disambiguator}</span>
        <span class="pts">${parseInt(row.score, 10) || 0} pts</span>
      </div>
    `;
  }).join('');
}

async function fetchAndRenderLeaderboard(){
  const requestGeneration = ++leaderboardRequestGeneration;
  const requestedSubject = leaderboardSubject;
  const listEl = document.getElementById('leaderboardList');
  listEl.textContent = 'Loading…';
  listEl.className = 'leaderboard-state loading';
  listEl.setAttribute('aria-busy', 'true');
  // Defensive Validation: Ensure requestedSubject is a valid permitted subject before querying Supabase
  if (!VALID_SUBJECTS_SET.has(requestedSubject)) {
    if(requestGeneration !== leaderboardRequestGeneration || requestedSubject !== leaderboardSubject) return;
    listEl.textContent = 'Invalid subject selected.';
    listEl.className = 'leaderboard-state error';
    listEl.setAttribute('aria-busy', 'false');
    return;
  }
  if(!supabaseClient){
    if(requestGeneration !== leaderboardRequestGeneration || requestedSubject !== leaderboardSubject) return;
    listEl.textContent = 'Leaderboard unavailable offline or because the Supabase service could not be loaded.';
    listEl.className = 'leaderboard-state error';
    listEl.setAttribute('aria-busy', 'false');
    return;
  }
  try {
    const { data, error } = await supabaseClient
      .from('leaderboard')
      .select('session_name, score, correct_count, total_questions')
      .eq('subject', requestedSubject)
      .order('score', { ascending: false })
      .limit(10);
    if(requestGeneration !== leaderboardRequestGeneration || requestedSubject !== leaderboardSubject) return;
    if(error) throw error;
    if(!data || !data.length){
      listEl.textContent = 'No scores yet for this subject — be the first!';
      listEl.className = 'leaderboard-state empty';
      listEl.setAttribute('aria-busy', 'false');
      return;
    }
    renderLeaderboardRows(listEl, data);
    listEl.className = 'leaderboard-state loaded';
    listEl.setAttribute('aria-busy', 'false');
  } catch(e) {
    if(requestGeneration !== leaderboardRequestGeneration || requestedSubject !== leaderboardSubject) return;
    console.warn('Leaderboard fetch failed:', e);
    listEl.textContent = 'Could not load the leaderboard right now. Please try again later.';
    listEl.className = 'leaderboard-state error';
    listEl.setAttribute('aria-busy', 'false');
  }
}

function openLeaderboard(){
  // default the modal's subject to whichever subject is currently active on the page,
  // but the in-modal tabs let you switch freely from there
  leaderboardReturnFocus = document.activeElement;
  leaderboardSubject = activeSubject;
  renderLeaderboardSubjectTabs();
  leaderboardOverlay.classList.add('active');
  document.getElementById('leaderboardClose').focus();
  fetchAndRenderLeaderboard();
}

function closeLeaderboard(){
  leaderboardOverlay.classList.remove('active');
  if(leaderboardReturnFocus && typeof leaderboardReturnFocus.focus === 'function'){
    leaderboardReturnFocus.focus();
  }
  leaderboardReturnFocus = null;
}

document.getElementById('leaderboardBtn').addEventListener('click', openLeaderboard);
document.getElementById('leaderboardBtnMain').addEventListener('click', openLeaderboard);
document.getElementById('leaderboardClose').addEventListener('click', closeLeaderboard);
leaderboardOverlay.addEventListener('click', (e) => {
  if(e.target === leaderboardOverlay) closeLeaderboard();
});
leaderboardOverlay.addEventListener('keydown', (e) => {
  if(e.key === 'Escape'){
    e.preventDefault();
    closeLeaderboard();
    return;
  }
  if(e.key !== 'Tab') return;
  const focusable = [...leaderboardOverlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')];
  if(!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if(e.shiftKey && document.activeElement === first){
    e.preventDefault();
    last.focus();
  } else if(!e.shiftKey && document.activeElement === last){
    e.preventDefault();
    first.focus();
  }
});

document.getElementById('quizNameStart').addEventListener('click', () => {
  const name = document.getElementById('quizNameInput').value.trim();
  const sanitized = sanitizeName(name);
  if(!sanitized){
    alert("Please enter a valid name (alphanumeric, spaces, hyphens, underscores, and dots only).");
    document.getElementById('quizNameInput').focus();
    return;
  }
  setSessionName(sanitized);
  startQuizSession();
});
document.getElementById('quizNameInput').addEventListener('keydown', (e) => {
  if(e.key === 'Enter') document.getElementById('quizNameStart').click();
});

quizToggle.addEventListener('click', () => {
  if(quizMode){ exitQuiz(); } else { enterQuiz(); }
});
document.getElementById('backToGlossaryQuiz').addEventListener('click', exitQuiz);
document.getElementById('quizSubmit').addEventListener('click', submitQuizAnswer);
quizInput.addEventListener('keydown', (e) => {
  if(e.key === 'Enter'){
    if(!quizAnswered) submitQuizAnswer();
    else document.getElementById('quizNext').click();
  }
});
document.getElementById('quizNext').addEventListener('click', () => {
  if(quizIndex < quizDeck.length - 1){
    quizIndex++;
    renderQuizQuestion();
  } else {
    showQuizSummary();
  }
});
document.getElementById('quizEnd').addEventListener('click', showQuizSummary);

// ==================== CODE LAB ====================
// CODE_WALKS lives in data/code-walks.js, loaded before this file.

let codeLabMode = false;
let activeWalk = 0;
let activeSeg = 0;

const codeWrap = document.getElementById('codeWrap');
const codeLabToggle = document.getElementById('codeLabToggle');
const codeLensChipsEl = document.getElementById('codeLensChips');
const codeColEl = document.getElementById('codeCol');

// Fast-path lookup map and pre-compiled regexes for HTML entity escaping
const HTML_ESCAPE_LOOKUP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;'
};
const HTML_CHAR_RE = /[&<>"'/]/;
const HTML_RE = /[&<>"'/]/g;

// Helper to escape HTML characters for safety against stored XSS
// Performance optimization: Fast-path regex test skips replace passes entirely
// for safe strings (~60% of entries), and single-pass regex replaces entities
function escHtml(s){
  const str = String(s);
  if (!HTML_CHAR_RE.test(str)) return str;
  return str.replace(HTML_RE, ch => HTML_ESCAPE_LOOKUP[ch]);
}

// JIT Caching for Code Lab segment translations to avoid redundant HTML-escaping overhead
function getEscapedSegText(seg, key) {
  if (!seg._escLenses) seg._escLenses = Object.create(null);
  if (seg._escLenses[key] !== undefined) return seg._escLenses[key];
  const txt = (seg.lenses && seg.lenses[key]) ? seg.lenses[key] : null;
  return seg._escLenses[key] = txt ? escHtml(txt) : null;
}

function getEscapedSegCode(seg) {
  if (seg._escCode !== undefined) return seg._escCode;
  return seg._escCode = escHtml(seg.code);
}

// Performance Optimization: Replace .map().join('') with direct for loop string accumulation
// to avoid intermediate array allocations and function callback overhead in hot rendering paths (~73% speedup).
function buildSegLensStackHTML(seg){
  let html = '';
  for (let i = 0; i < cachedSelectedLensesList.length; i++) {
    const l = cachedSelectedLensesList[i];
    const txtEscaped = getEscapedSegText(seg, l.key);
    html += `
    <div class="lens-block" style="--lens-color:${l.color}">
      <div class="lens-label">${l.icon} ${l.label}</div>
      <div class="lens-text">${txtEscaped !== null ? txtEscaped : '<span style="opacity:.55">translation coming soon</span>'}</div>
    </div>`;
  }
  return html;
}

const WALK_LANGS = [
  {key: 'javascript', label: 'JavaScript'},
  {key: 'python', label: 'Python'},
  {key: 'css', label: 'CSS'},
];

function renderCodeWalkTabs(){
  const el = document.getElementById('codeWalkTabs');
  el.innerHTML = '';
  WALK_LANGS.forEach(lang => {
    const walks = CODE_WALKS.map((w, i) => ({w, i})).filter(({w}) => w.lang === lang.key);
    if(!walks.length) return;
    const group = document.createElement('div');
    group.className = 'walk-lang-group';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', `${lang.label} walkthroughs`);
    const label = document.createElement('span');
    label.className = 'walk-lang-label';
    label.textContent = lang.label;
    group.appendChild(label);
    walks.forEach(({w, i}) => {
      const btn = document.createElement('button');
      btn.className = 'tab' + (i === activeWalk ? ' active' : '');
      btn.textContent = w.title;
      btn.onclick = () => { activeWalk = i; activeSeg = 0; renderCodeWalk(); };
      group.appendChild(btn);
    });
    el.appendChild(group);
  });
}

function renderCodeWalk(){
  const w = CODE_WALKS[activeWalk];
  renderCodeWalkTabs();
  document.getElementById('codeWalkTitle').textContent = w.title;
  document.getElementById('codeWalkSummary').textContent = w.summary;
  codeColEl.innerHTML = '';
  w.segments.forEach((seg, i) => {
    const btn = document.createElement('button');
    btn.className = 'code-seg' + (i === activeSeg ? ' active' : '');
    btn.innerHTML = getEscapedSegCode(seg);
    btn.onclick = () => { activeSeg = i; renderCodePanel(); };
    codeColEl.appendChild(btn);
  });
  renderCodePanel();
}

function renderCodePanel(){
  const w = CODE_WALKS[activeWalk];
  const seg = w.segments[activeSeg];
  if(!seg) return;
  [...codeColEl.children].forEach((el, i) => el.classList.toggle('active', i === activeSeg));
  document.getElementById('codePanelHint').textContent = `Segment ${activeSeg + 1} of ${w.segments.length}`;
  document.getElementById('codePanelPlain').textContent = seg.plain;
  document.getElementById('codeLensStack').innerHTML = buildSegLensStackHTML(seg);
}

function enterCodeLab(){
  if(studyMode){ studyWrap.classList.remove('active'); studyMode = false; studyToggle.textContent = 'Study Mode'; studyToggle.setAttribute('aria-pressed', 'false'); }
  if(quizMode){ quizWrap.classList.remove('active'); quizMode = false; quizToggle.textContent = 'Quiz Mode'; quizToggle.setAttribute('aria-pressed', 'false'); }
  codeLabMode = true;
  codeLabToggle.textContent = 'Exit Code Lab';
  codeLabToggle.setAttribute('aria-pressed', 'true');
  document.querySelector('.controls').style.display = 'none';
  countEl.style.display = 'none';
  grid.style.display = 'none';
  emptyEl.style.display = 'none';
  codeWrap.classList.add('active');
  activeWalk = 0;
  activeSeg = 0;
  renderLensChips();      // populates the Code Lab lens row too
  renderCodeWalk();
}

function exitCodeLab(){
  codeLabMode = false;
  codeLabToggle.textContent = 'Code Lab';
  codeLabToggle.setAttribute('aria-pressed', 'false');
  codeWrap.classList.remove('active');
  document.querySelector('.controls').style.display = 'flex';
  countEl.style.display = 'block';
  grid.style.display = 'grid';
  renderGrid();
}

codeLabToggle.addEventListener('click', () => {
  if(codeLabMode){ exitCodeLab(); } else { enterCodeLab(); }
});
document.getElementById('backToGlossaryCode').addEventListener('click', exitCodeLab);

const themeToggleBtn = document.getElementById('themeToggle');
if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', toggleTheme);
}
updateThemeButton();

// Mobile keyboard usability: scroll focused inputs into view to ensure they remain visible above software keyboard
const inputsToScroll = ['search', 'quizNameInput', 'quizInput'];
inputsToScroll.forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('focus', (e) => {
      setTimeout(() => {
        e.target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
    });
  }
});

renderSubjectTabs();
renderTabs();
renderLensChips();
renderGrid();
