// =============================================
//  TASKFLOW — script.js
//  Features: Add, Delete, Complete, Filter,
//            Priority Tags, Progress Bar,
//            LocalStorage persistence
// =============================================

// ---------- STATE ----------
let tasks = [];
let currentFilter   = 'all';
let currentPriority = 'medium';

// ---------- DOM REFS ----------
const taskInput         = document.getElementById('taskInput');
const addBtn            = document.getElementById('addBtn');
const taskList          = document.getElementById('taskList');
const emptyState        = document.getElementById('emptyState');
const taskCounter       = document.getElementById('taskCounter');
const appFooter         = document.getElementById('appFooter');
const completedCount    = document.getElementById('completedCount');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const filterBtns        = document.querySelectorAll('.filter-btn');
const priorityOpts      = document.querySelectorAll('.priority-opt');

// Progress bar elements
const progressSection = document.getElementById('progressSection');
const progressFill    = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
const progressSub     = document.getElementById('progressSub');

// ---------- LOCALSTORAGE ----------

function loadTasks() {
  const stored = localStorage.getItem('taskflow_tasks');
  tasks = stored ? JSON.parse(stored) : [];
}

function saveTasks() {
  localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
}

// ---------- TASK OPERATIONS ----------

function addTask() {
  const text = taskInput.value.trim();
  if (!text) { shakeInput(); return; }

  const newTask = {
    id: Date.now(),
    text: text,
    completed: false,
    priority: currentPriority,
    createdAt: new Date().toISOString()
  };

  tasks.unshift(newTask);
  saveTasks();
  taskInput.value = '';
  taskInput.focus();
  render();
}

function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  render();
}

function deleteTask(id, itemEl) {
  itemEl.classList.add('removing');
  itemEl.addEventListener('animationend', () => {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    render();
  }, { once: true });
}

function clearCompleted() {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  render();
}

// ---------- FILTER ----------

function getFilteredTasks() {
  switch (currentFilter) {
    case 'active':    return tasks.filter(t => !t.completed);
    case 'completed': return tasks.filter(t => t.completed);
    case 'high':      return tasks.filter(t => t.priority === 'high');
    default:          return tasks;
  }
}

// ---------- PROGRESS BAR ----------

function updateProgress() {
  const total     = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const percent   = total === 0 ? 0 : Math.round((completed / total) * 100);

  if (total === 0) {
    progressSection.style.display = 'none';
    return;
  }

  progressSection.style.display = 'block';
  progressFill.style.width      = percent + '%';
  progressPercent.textContent   = percent + '%';
  progressSub.textContent       = `${completed} of ${total} tasks completed`;

  if (percent === 100) {
    progressFill.classList.add('complete');
  } else {
    progressFill.classList.remove('complete');
  }
}

// ---------- RENDER ----------

function render() {
  const filtered       = getFilteredTasks();
  const totalCompleted = tasks.filter(t => t.completed).length;

  taskCounter.textContent        = `${tasks.length} task${tasks.length !== 1 ? 's' : ''}`;
  completedCount.textContent     = `${totalCompleted} completed`;
  appFooter.style.display        = tasks.length > 0 ? 'flex' : 'none';

  updateProgress();

  if (filtered.length === 0) {
    taskList.innerHTML = '';
    emptyState.style.display = 'block';
    emptyState.querySelector('p').textContent =
      tasks.length > 0 ? 'No tasks in this filter.' : 'No tasks here. Add one above!';
    return;
  }

  emptyState.style.display = 'none';
  taskList.innerHTML = filtered.map(task => createTaskHTML(task)).join('');
  attachTaskEvents();
}

// ---------- CREATE TASK HTML ----------

function createTaskHTML(task) {
  const completedClass = task.completed ? 'completed' : '';
  const checkedClass   = task.completed ? 'checked'   : '';
  const priority       = task.priority || 'medium';
  const priorityLabels = { low: '🟢 Low', medium: '🟡 Med', high: '🔴 High' };

  return `
    <li class="task-item ${completedClass}" data-id="${task.id}">
      <div class="custom-checkbox ${checkedClass}" data-id="${task.id}" role="checkbox" aria-checked="${task.completed}" tabindex="0"></div>
      <span class="task-text">${escapeHTML(task.text)}</span>
      <span class="priority-tag ${priority}">${priorityLabels[priority]}</span>
      <button class="delete-btn" data-id="${task.id}" aria-label="Delete task">✕</button>
    </li>
  `;
}

// ---------- ATTACH EVENTS ----------

function attachTaskEvents() {
  taskList.querySelectorAll('.custom-checkbox').forEach(checkbox => {
    checkbox.addEventListener('click', () => toggleTask(Number(checkbox.dataset.id)));
    checkbox.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleTask(Number(checkbox.dataset.id));
      }
    });
  });

  taskList.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      deleteTask(Number(btn.dataset.id), btn.closest('.task-item'));
    });
  });
}

// ---------- UI HELPERS ----------

function shakeInput() {
  taskInput.style.transition = 'transform 0.1s ease';
  taskInput.style.transform  = 'translateX(-6px)';
  setTimeout(() => { taskInput.style.transform = 'translateX(6px)';  }, 100);
  setTimeout(() => { taskInput.style.transform = 'translateX(-4px)'; }, 200);
  setTimeout(() => { taskInput.style.transform = 'translateX(0)';    }, 300);
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ---------- EVENT LISTENERS ----------

addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

priorityOpts.forEach(opt => {
  opt.addEventListener('click', () => {
    priorityOpts.forEach(o => o.classList.remove('active'));
    opt.classList.add('active');
    currentPriority = opt.dataset.priority;
  });
});

clearCompletedBtn.addEventListener('click', clearCompleted);

// ---------- INIT ----------
loadTasks();
render();

