const scheduleEl = document.getElementById('schedule');
const nowTimeEl = document.getElementById('now-time');
const nowAmPmEl = document.getElementById('now-ampm');
const toggleThemeBtn = document.getElementById('toggle-theme');
const quoteTextEl = document.getElementById('quote-text');
const quotePrevBtn = document.getElementById('quote-prev');
const quoteNextBtn = document.getElementById('quote-next');
const editModeBtn = document.getElementById('edit-mode');
const addBlockBtn = document.getElementById('add-block');

function parseTimeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function formatNow() {
  const d = new Date();
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12; if (h === 0) h = 12;
  nowTimeEl.textContent = `${h}:${m}`;
  nowAmPmEl.textContent = ampm;
}

function updateActiveBlock() {
  const now = new Date();
  const minutesNow = now.getHours() * 60 + now.getMinutes();

  const blocks = Array.from(scheduleEl.querySelectorAll('.block'));
  let activeFound = false;

  blocks.forEach(block => {
    const start = parseTimeToMinutes(block.dataset.start);
    const end = parseTimeToMinutes(block.dataset.end);
    const progressEl = block.querySelector('.progress span');

    // Handle overnight spans if ever needed (end < start)
    const inRange = end >= start
      ? minutesNow >= start && minutesNow < end
      : minutesNow >= start || minutesNow < end;

    if (inRange) {
      block.classList.add('active');
      const total = (end >= start ? end - start : (24*60 - start) + end);
      const elapsed = (minutesNow >= start ? minutesNow - start : (24*60 - start) + minutesNow);
      const pct = Math.max(0, Math.min(100, (elapsed / total) * 100));
      progressEl.style.width = `${pct}%`;
      activeFound = true;
    } else {
      block.classList.remove('active');
      progressEl.style.width = '0%';
    }
  });

  // Update page title to current activity
  if (activeFound) {
    const active = document.querySelector('.block.active .content');
    if (active) {
      document.title = `${active.textContent} · My Day`;
    }
  } else {
    document.title = 'My Day';
  }
}

function tick() {
  formatNow();
  updateActiveBlock();
}

// Theme toggle with persistence
const THEME_KEY = 'schedule-theme';
function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.classList.add('light');
    toggleThemeBtn.textContent = '🌙';
  } else {
    document.documentElement.classList.remove('light');
    toggleThemeBtn.textContent = '🌞';
  }
}

toggleThemeBtn.addEventListener('click', () => {
  const isLight = document.documentElement.classList.toggle('light');
  const theme = isLight ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
});

// Initialize
applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
tick();
setInterval(tick, 30 * 1000);

// ===================== Editable schedule (localStorage) =====================
const STORAGE_KEY = 'schedule-blocks-v1';

function readBlocksFromDOM() {
  return Array.from(document.querySelectorAll('.schedule .block')).map(el => ({
    start: el.dataset.start,
    end: el.dataset.end,
    timeText: el.querySelector('.time')?.textContent?.trim() || '',
    content: el.querySelector('.content')?.textContent?.trim() || ''
  }));
}

function loadBlocks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) { return null; }
}

function saveBlocks(blocks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(blocks));
}

function generateTimeOptions() {
  const options = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 15) {
      const time24 = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
      const ampm = h >= 12 ? 'PM' : 'AM';
      const time12 = `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
      options.push({ value: time24, text: time12 });
    }
  }
  return options;
}

function renderBlocks(blocks) {
  scheduleEl.innerHTML = '';
  const timeOptions = generateTimeOptions();
  
  blocks.forEach(b => {
    const section = document.createElement('section');
    section.className = 'block';
    section.dataset.start = b.start;
    section.dataset.end = b.end;
    section.innerHTML = `
      <div class="time editable" contenteditable="false">${b.timeText}</div>
      <div class="time-inputs" style="display:none;">
        <select class="start-time">
          ${timeOptions.map(opt => `<option value="${opt.value}" ${opt.value === b.start ? 'selected' : ''}>${opt.text}</option>`).join('')}
        </select>
        <span class="time-separator">–</span>
        <select class="end-time">
          ${timeOptions.map(opt => `<option value="${opt.value}" ${opt.value === b.end ? 'selected' : ''}>${opt.text}</option>`).join('')}
        </select>
      </div>
      <div class="content editable" contenteditable="false">${b.content}</div>
      <div class="progress"><span></span></div>
      <div class="controls">
        <button class="ctrl-btn" data-action="edit" title="Edit">✏️</button>
        <button class="ctrl-btn" data-action="save" title="Save" style="display:none">💾</button>
        <button class="ctrl-btn" data-action="delete" title="Delete">🗑️</button>
      </div>
    `;
    scheduleEl.appendChild(section);
  });
  tick();
}

function getCurrentBlocks() {
  return Array.from(scheduleEl.querySelectorAll('.block')).map(el => ({
    start: el.dataset.start,
    end: el.dataset.end,
    timeText: el.querySelector('.time').textContent.trim(),
    content: el.querySelector('.content').textContent.trim(),
  }));
}

function enableEditing(section, enable) {
  const timeEl = section.querySelector('.time');
  const timeInputs = section.querySelector('.time-inputs');
  const contentEl = section.querySelector('.content');
  const editBtn = section.querySelector('[data-action="edit"]');
  const saveBtn = section.querySelector('[data-action="save"]');

  section.classList.toggle('editing', enable);
  timeEl.style.display = enable ? 'none' : '';
  timeInputs.style.display = enable ? 'flex' : 'none';
  contentEl.setAttribute('contenteditable', String(enable));
  editBtn.style.display = enable ? 'none' : '';
  saveBtn.style.display = enable ? '' : 'none';
}

function parseTimeRange(text) {
  // Accept formats like "7:00–9:00 AM" or "07:00-09:00"
  // We only need start/end 24h values for data attributes; keep original text for display
  const m = text.match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})\s*(AM|PM)?/i);
  if (!m) return null;
  let [_, s, e, mer] = m;
  function to24(x) {
    let [h, mi] = x.split(':').map(Number);
    if (mer) {
      const up = mer.toUpperCase();
      if (up === 'PM' && h !== 12) h += 12;
      if (up === 'AM' && h === 12) h = 0;
    }
    return `${String(h).padStart(2,'0')}:${String(mi).padStart(2,'0')}`;
  }
  return { start: to24(s), end: to24(e) };
}

scheduleEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.ctrl-btn');
  if (!btn) return;
  const section = btn.closest('.block');
  const action = btn.dataset.action;
  if (action === 'edit') {
    enableEditing(section, true);
  } else if (action === 'save') {
    // Update data-start/end from dropdowns
    const startSelect = section.querySelector('.start-time');
    const endSelect = section.querySelector('.end-time');
    if (startSelect && endSelect) {
      section.dataset.start = startSelect.value;
      section.dataset.end = endSelect.value;
      
      // Update display text
      const timeEl = section.querySelector('.time');
      const startTime = startSelect.options[startSelect.selectedIndex].text;
      const endTime = endSelect.options[endSelect.selectedIndex].text;
      timeEl.textContent = `${startTime}–${endTime}`;
    }
    enableEditing(section, false);
    saveBlocks(getCurrentBlocks());
    tick();
  } else if (action === 'delete') {
    section.remove();
    saveBlocks(getCurrentBlocks());
    tick();
  }
});

if (editModeBtn) {
  editModeBtn.addEventListener('click', () => {
    const on = editModeBtn.getAttribute('aria-pressed') !== 'true';
    editModeBtn.setAttribute('aria-pressed', String(on));
    document.querySelectorAll('.block').forEach(sec => enableEditing(sec, on));
  });
}

if (addBlockBtn) {
  addBlockBtn.addEventListener('click', () => {
    const blocks = getCurrentBlocks();
    const last = blocks[blocks.length - 1];
    const newBlock = {
      start: last ? last.start : '09:00',
      end: last ? last.end : '10:00',
      timeText: last ? last.timeText : '9:00–10:00 AM',
      content: 'New task',
    };
    blocks.push(newBlock);
    renderBlocks(blocks);
    saveBlocks(blocks);
    editModeBtn?.setAttribute('aria-pressed', 'true');
    const lastEl = scheduleEl.lastElementChild;
    if (lastEl) enableEditing(lastEl, true);
  });
}

// Load saved blocks on start
const saved = loadBlocks();
if (saved && Array.isArray(saved) && saved.length) {
  renderBlocks(saved);
}

// Quotes slider
const quotes = [
  "You're doing amazing. Keep going. ✨",
  "I'm so proud of you. 🌟",
  "GOGOO is the best. ❤️",
  "I'm so lucky to have you. ❤️",
  "You've got this. One step at a time. 💪",
  "Small progress is still progress. Keep going. ✨",
  "Be kind to yourself. You're doing great. 🌿",
  "Focus on the next right thing. You can. 🎯",
  "Proud of you for showing up today. 🌟",
  "Breathe in confidence, breathe out doubt. 🌬️",
  "Consistency beats intensity. Keep steady. 🚶‍♀️",
];
let quoteIndex = 0;
function showQuote(i) {
  quoteIndex = (i + quotes.length) % quotes.length;
  if (!quoteTextEl) return;
  quoteTextEl.style.opacity = '0';
  setTimeout(() => {
    quoteTextEl.textContent = quotes[quoteIndex];
    quoteTextEl.style.opacity = '1';
  }, 150);
}

quotePrevBtn?.addEventListener('click', () => showQuote(quoteIndex - 1));
quoteNextBtn?.addEventListener('click', () => showQuote(quoteIndex + 1));

let quoteTimer = setInterval(() => showQuote(quoteIndex + 1), 6000);
// Pause on hover
document.getElementById('quote-slider')?.addEventListener('mouseenter', () => {
  clearInterval(quoteTimer);
});
document.getElementById('quote-slider')?.addEventListener('mouseleave', () => {
  clearInterval(quoteTimer);
  quoteTimer = setInterval(() => showQuote(quoteIndex + 1), 6000);
});

showQuote(0);


