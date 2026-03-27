const area = document.getElementById('notes-area');
const statusEl = document.getElementById('save-status');
const toggleThemeBtn = document.getElementById('toggle-theme');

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

applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
toggleThemeBtn.addEventListener('click', () => {
  const isLight = document.documentElement.classList.toggle('light');
  const theme = isLight ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
});

const NOTES_KEY = 'my-notes-v1';
area.value = localStorage.getItem(NOTES_KEY) || '';

let t;
area.addEventListener('input', () => {
  statusEl.textContent = 'Saving…';
  clearTimeout(t);
  t = setTimeout(() => {
    localStorage.setItem(NOTES_KEY, area.value);
    statusEl.textContent = 'Autosaved';
  }, 300);
});



