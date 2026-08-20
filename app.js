// ---- Storage ----
const STORAGE_KEY = 'ideas-vault-entries';

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load entries', e);
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

let entries = loadEntries();
let activeFilter = 'all';
let searchTerm = '';
let editingId = null;

// ---- DOM refs ----
const cardGrid = document.getElementById('cardGrid');
const emptyState = document.getElementById('emptyState');
const countLine = document.getElementById('countLine');
const searchInput = document.getElementById('searchInput');
const filterTabs = document.getElementById('filterTabs');
const newEntryBtn = document.getElementById('newEntryBtn');
const exportBtn = document.getElementById('exportBtn');
const importInput = document.getElementById('importInput');

const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modalTitle');
const entryForm = document.getElementById('entryForm');
const fieldTitle = document.getElementById('fieldTitle');
const fieldCategory = document.getElementById('fieldCategory');
const fieldTags = document.getElementById('fieldTags');
const fieldSummary = document.getElementById('fieldSummary');
const modalClose = document.getElementById('modalClose');
const cancelBtn = document.getElementById('cancelBtn');
const deleteBtn = document.getElementById('deleteBtn');

const readOverlay = document.getElementById('readOverlay');
const readCategory = document.getElementById('readCategory');
const readTitle = document.getElementById('readTitle');
const readMeta = document.getElementById('readMeta');
const readBody = document.getElementById('readBody');
const readTags = document.getElementById('readTags');
const readClose = document.getElementById('readClose');
const editFromRead = document.getElementById('editFromRead');

// ---- Helpers ----
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---- Render ----
function getFilteredEntries() {
  return entries
    .filter(e => activeFilter === 'all' || e.category === activeFilter)
    .filter(e => {
      if (!searchTerm) return true;
      const hay = (e.title + ' ' + e.summary + ' ' + (e.tags || []).join(' ')).toLowerCase();
      return hay.includes(searchTerm.toLowerCase());
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function render() {
  const filtered = getFilteredEntries();
  cardGrid.innerHTML = '';

  countLine.textContent = `${filtered.length} ${filtered.length === 1 ? 'entry' : 'entries'} filed${activeFilter !== 'all' ? ' · ' + activeFilter : ''}${searchTerm ? ' · matching “' + searchTerm + '”' : ''}`;

  if (filtered.length === 0) {
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  filtered.forEach(entry => {
    const card = document.createElement('article');
    card.className = 'idea-card';
    card.tabIndex = 0;
    card.innerHTML = `
      <span class="stamp ${entry.category}">${entry.category}</span>
      <h3>${escapeHtml(entry.title)}</h3>
      <p class="snippet">${escapeHtml(entry.summary)}</p>
      <div class="card-meta">
        <span>${formatDate(entry.createdAt)}</span>
        <span>${(entry.tags || []).slice(0, 2).join(', ')}</span>
      </div>
    `;
    card.addEventListener('click', () => openReadView(entry.id));
    card.addEventListener('keypress', (ev) => { if (ev.key === 'Enter') openReadView(entry.id); });
    cardGrid.appendChild(card);
  });
}

// ---- Modal: create/edit ----
function openEditor(entry = null) {
  editingId = entry ? entry.id : null;
  modalTitle.textContent = entry ? 'Edit entry' : 'New entry';
  fieldTitle.value = entry ? entry.title : '';
  fieldCategory.value = entry ? entry.category : 'Tech';
  fieldTags.value = entry ? (entry.tags || []).join(', ') : '';
  fieldSummary.value = entry ? entry.summary : '';
  deleteBtn.hidden = !entry;
  modalOverlay.hidden = false;
  fieldTitle.focus();
}

function closeEditor() {
  modalOverlay.hidden = true;
  entryForm.reset();
  editingId = null;
}

entryForm.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const tags = fieldTags.value.split(',').map(t => t.trim()).filter(Boolean);

  if (editingId) {
    const idx = entries.findIndex(e => e.id === editingId);
    entries[idx] = {
      ...entries[idx],
      title: fieldTitle.value.trim(),
      category: fieldCategory.value,
      tags,
      summary: fieldSummary.value.trim(),
      updatedAt: new Date().toISOString(),
    };
  } else {
    entries.push({
      id: uid(),
      title: fieldTitle.value.trim(),
      category: fieldCategory.value,
      tags,
      summary: fieldSummary.value.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  saveEntries(entries);
  closeEditor();
  render();
});

deleteBtn.addEventListener('click', () => {
  if (!editingId) return;
  if (!confirm('Delete this entry permanently?')) return;
  entries = entries.filter(e => e.id !== editingId);
  saveEntries(entries);
  closeEditor();
  render();
});

newEntryBtn.addEventListener('click', () => openEditor());
modalClose.addEventListener('click', closeEditor);
cancelBtn.addEventListener('click', closeEditor);
modalOverlay.addEventListener('click', (ev) => { if (ev.target === modalOverlay) closeEditor(); });

// ---- Read view ----
function openReadView(id) {
  const entry = entries.find(e => e.id === id);
  if (!entry) return;
  readCategory.textContent = entry.category;
  readCategory.className = 'read-stamp stamp ' + entry.category;
  readTitle.textContent = entry.title;
  readMeta.textContent = `Filed ${formatDate(entry.createdAt)}${entry.updatedAt !== entry.createdAt ? ' · updated ' + formatDate(entry.updatedAt) : ''}`;
  readBody.textContent = entry.summary;
  readTags.innerHTML = (entry.tags || []).map(t => `<span>${escapeHtml(t)}</span>`).join('');
  editFromRead.dataset.id = entry.id;
  readOverlay.hidden = false;
}

function closeReadView() { readOverlay.hidden = true; }

readClose.addEventListener('click', closeReadView);
readOverlay.addEventListener('click', (ev) => { if (ev.target === readOverlay) closeReadView(); });
editFromRead.addEventListener('click', () => {
  const entry = entries.find(e => e.id === editFromRead.dataset.id);
  closeReadView();
  openEditor(entry);
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { closeEditor(); closeReadView(); }
});

// ---- Filters & search ----
filterTabs.addEventListener('click', (ev) => {
  const btn = ev.target.closest('.filter-tab');
  if (!btn) return;
  [...filterTabs.children].forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  activeFilter = btn.dataset.filter;
  render();
});

searchInput.addEventListener('input', (ev) => {
  searchTerm = ev.target.value;
  render();
});

// ---- Export / Import ----
exportBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ideas-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

importInput.addEventListener('change', (ev) => {
  const file = ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!Array.isArray(imported)) throw new Error('Invalid format');
      const merge = confirm(`Import ${imported.length} entries?\n\nOK = merge with existing\nCancel = replace everything`);
      if (merge) {
        const existingIds = new Set(entries.map(e => e.id));
        imported.forEach(e => { if (!existingIds.has(e.id)) entries.push(e); });
      } else {
        entries = imported;
      }
      saveEntries(entries);
      render();
    } catch (e) {
      alert('Could not read that file — make sure it\'s a JSON export from this vault.');
    }
  };
  reader.readAsText(file);
  ev.target.value = '';
});

// ---- Init ----
render();
