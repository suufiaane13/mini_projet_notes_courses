let notes = [];
let shopping = [];
let noteFilter = 'all';
let shoppingFilter = 'all';

// Charger les donnees au demarrage
window.addEventListener('DOMContentLoaded', () => {
  loadData();
  loadTheme();
  updateAllCounts();
});

// Gestion du theme
document.getElementById('themeBtn').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

function loadTheme() {
  const theme = localStorage.getItem('theme');
  if (theme === 'dark') {
    document.body.classList.add('dark');
  }
}

// Ajouter une note
document.getElementById('addNoteBtn').addEventListener('click', () => {
  const input = document.getElementById('noteInput');
  const text = input.value.trim();
  if (text === '') return;

  const priority = document.getElementById('notePriority').value;
  const category = document.getElementById('noteCategory').value;
  const date = document.getElementById('noteDate').value;

  const note = {
    id: Date.now(),
    text: text,
    priority: priority,
    category: category,
    date: date,
    done: false
  };

  notes.push(note);
  input.value = '';
  document.getElementById('noteDate').value = '';
  saveData();
  renderNotes();
  updateNotesCount();
});

// Ajouter un article
document.getElementById('addShoppingBtn').addEventListener('click', () => {
  const input = document.getElementById('shoppingInput');
  const text = input.value.trim();
  if (text === '') return;

  const item = {
    id: Date.now(),
    text: text,
    done: false
  };

  shopping.push(item);
  input.value = '';
  saveData();
  renderShopping();
  updateShoppingCount();
});

// Recherche notes
document.getElementById('noteSearch').addEventListener('input', (e) => {
  renderNotes(e.target.value.toLowerCase());
});

// Recherche courses
document.getElementById('shoppingSearch').addEventListener('input', (e) => {
  renderShopping(e.target.value.toLowerCase());
});

// Supprimer les notes terminees
document.getElementById('deleteDoneNotesBtn').addEventListener('click', () => {
  notes = notes.filter(note => !note.done);
  saveData();
  renderNotes();
  updateNotesCount();
});

// Supprimer les articles achetes
document.getElementById('deleteDoneShoppingBtn').addEventListener('click', () => {
  shopping = shopping.filter(item => !item.done);
  saveData();
  renderShopping();
  updateShoppingCount();
});

// Filtrer les notes
function filterNotes(filter) {
  noteFilter = filter;
  renderNotes();
}

// Filtrer les courses
function filterShopping(filter) {
  shoppingFilter = filter;
  renderShopping();
}

// Afficher les notes
function renderNotes(search = '') {
  const container = document.getElementById('notesContainer');
  container.innerHTML = '';

  let filteredNotes = notes;

  if (noteFilter === 'active') {
    filteredNotes = notes.filter(n => !n.done);
  } else if (noteFilter === 'done') {
    filteredNotes = notes.filter(n => n.done);
  }

  if (search) {
    filteredNotes = filteredNotes.filter(n => n.text.toLowerCase().includes(search));
  }

  filteredNotes.forEach((note, index) => {
    const li = document.createElement('li');
    if (note.done) li.classList.add('done');

    const content = document.createElement('div');
    content.className = 'item-content';
    content.innerHTML = note.text;

    if (note.priority) {
      const badge = document.createElement('span');
      badge.className = `badge ${note.priority}`;
      badge.textContent = note.priority;
      content.appendChild(badge);
    }

    if (note.category) {
      const badge = document.createElement('span');
      badge.className = 'badge category';
      badge.textContent = note.category;
      content.appendChild(badge);
    }

    if (note.date) {
      const badge = document.createElement('span');
      badge.className = 'badge date';
      const today = new Date();
      const noteDate = new Date(note.date);
      if (noteDate < today) {
        badge.classList.add('expired');
      }
      badge.textContent = note.date;
      content.appendChild(badge);
    }

    content.addEventListener('click', () => {
      note.done = !note.done;
      saveData();
      renderNotes(search);
      updateNotesCount();
    });

    const moveButtons = document.createElement('div');
    moveButtons.className = 'move-buttons';

    const upBtn = document.createElement('button');
    upBtn.textContent = 'Haut';
    upBtn.className = 'move-btn';
    upBtn.addEventListener('click', () => {
      if (index > 0) {
        [notes[index], notes[index - 1]] = [notes[index - 1], notes[index]];
        saveData();
        renderNotes(search);
      }
    });

    const downBtn = document.createElement('button');
    downBtn.textContent = 'Bas';
    downBtn.className = 'move-btn';
    downBtn.addEventListener('click', () => {
      if (index < notes.length - 1) {
        [notes[index], notes[index + 1]] = [notes[index + 1], notes[index]];
        saveData();
        renderNotes(search);
      }
    });

    moveButtons.appendChild(upBtn);
    moveButtons.appendChild(downBtn);

    const buttons = document.createElement('div');
    buttons.className = 'item-buttons';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Modifier';
    editBtn.className = 'edit-btn';
    editBtn.addEventListener('click', () => {
      const newText = prompt('Modifier la note:', note.text);
      if (newText && newText.trim()) {
        note.text = newText.trim();
        saveData();
        renderNotes(search);
      }
    });

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Supprimer';
    delBtn.className = 'delete-btn';
    delBtn.addEventListener('click', () => {
      notes = notes.filter(n => n.id !== note.id);
      saveData();
      renderNotes(search);
      updateNotesCount();
    });

    buttons.appendChild(editBtn);
    buttons.appendChild(delBtn);

    li.appendChild(moveButtons);
    li.appendChild(content);
    li.appendChild(buttons);
    container.appendChild(li);
  });
}

// Afficher les courses
function renderShopping(search = '') {
  const container = document.getElementById('shoppingContainer');
  container.innerHTML = '';

  let filteredShopping = shopping;

  if (shoppingFilter === 'active') {
    filteredShopping = shopping.filter(s => !s.done);
  } else if (shoppingFilter === 'done') {
    filteredShopping = shopping.filter(s => s.done);
  }

  if (search) {
    filteredShopping = filteredShopping.filter(s => s.text.toLowerCase().includes(search));
  }

  filteredShopping.forEach((item, index) => {
    const li = document.createElement('li');
    if (item.done) li.classList.add('done');

    const content = document.createElement('div');
    content.className = 'item-content';
    content.textContent = item.text;
    content.addEventListener('click', () => {
      item.done = !item.done;
      saveData();
      renderShopping(search);
      updateShoppingCount();
    });

    const moveButtons = document.createElement('div');
    moveButtons.className = 'move-buttons';

    const upBtn = document.createElement('button');
    upBtn.textContent = 'Haut';
    upBtn.className = 'move-btn';
    upBtn.addEventListener('click', () => {
      if (index > 0) {
        [shopping[index], shopping[index - 1]] = [shopping[index - 1], shopping[index]];
        saveData();
        renderShopping(search);
      }
    });

    const downBtn = document.createElement('button');
    downBtn.textContent = 'Bas';
    downBtn.className = 'move-btn';
    downBtn.addEventListener('click', () => {
      if (index < shopping.length - 1) {
        [shopping[index], shopping[index + 1]] = [shopping[index + 1], shopping[index]];
        saveData();
        renderShopping(search);
      }
    });

    moveButtons.appendChild(upBtn);
    moveButtons.appendChild(downBtn);

    const buttons = document.createElement('div');
    buttons.className = 'item-buttons';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Modifier';
    editBtn.className = 'edit-btn';
    editBtn.addEventListener('click', () => {
      const newText = prompt('Modifier l\'article:', item.text);
      if (newText && newText.trim()) {
        item.text = newText.trim();
        saveData();
        renderShopping(search);
      }
    });

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Supprimer';
    delBtn.className = 'delete-btn';
    delBtn.addEventListener('click', () => {
      shopping = shopping.filter(s => s.id !== item.id);
      saveData();
      renderShopping(search);
      updateShoppingCount();
    });

    buttons.appendChild(editBtn);
    buttons.appendChild(delBtn);

    li.appendChild(moveButtons);
    li.appendChild(content);
    li.appendChild(buttons);
    container.appendChild(li);
  });
}

// Mettre a jour le compteur des notes
function updateNotesCount() {
  const total = notes.length;
  const done = notes.filter(n => n.done).length;
  const active = total - done;
  document.getElementById('notesCount').textContent = 
    `Total: ${total} | Terminees: ${done} | En cours: ${active}`;
}

// Mettre a jour le compteur des courses
function updateShoppingCount() {
  const total = shopping.length;
  const done = shopping.filter(s => s.done).length;
  const active = total - done;
  document.getElementById('shoppingCount').textContent = 
    `Total: ${total} | Achetes: ${done} | A acheter: ${active}`;
}

// Mettre a jour tous les compteurs
function updateAllCounts() {
  updateNotesCount();
  updateShoppingCount();
}

// Sauvegarder dans localStorage
function saveData() {
  localStorage.setItem('notes', JSON.stringify(notes));
  localStorage.setItem('shopping', JSON.stringify(shopping));
}

// Charger depuis localStorage
function loadData() {
  const savedNotes = localStorage.getItem('notes');
  const savedShopping = localStorage.getItem('shopping');

  if (savedNotes) {
    notes = JSON.parse(savedNotes);
  }

  if (savedShopping) {
    shopping = JSON.parse(savedShopping);
  }

  renderNotes();
  renderShopping();
}