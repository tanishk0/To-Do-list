/* ========================================
   Kanban Board - Dark Mode Only
   ======================================== */

// ========================================
// State Management
// ========================================
const state = {
  columns: [],
  tasks: {},
  activeModal: null,
  draggedTask: null,
  draggedColumn: null,
  contextMenuTarget: null,
};

// Default columns
const defaultColumns = [
  { id: 'backlog', title: 'Backlog', color: '#6366f1', order: 0 },
  { id: 'todo', title: 'To Do', color: '#0ea5e9', order: 1 },
  { id: 'progress', title: 'In Progress', color: '#f59e0b', order: 2 },
  { id: 'review', title: 'Review', color: '#8b5cf6', order: 3 },
  { id: 'done', title: 'Done', color: '#10b981', order: 4 },
];

// Default tasks for demo
const defaultTasks = {
  backlog: [
    { id: 't1', title: 'Design system audit', description: 'Review all components for consistency', priority: 'high', tags: ['design', 'audit'], order: 0 },
    { id: 't2', title: 'Research competitor features', description: 'Analyze top 5 competitors', priority: 'medium', tags: ['research'], order: 1 },
    { id: 't3', title: 'Update documentation', description: 'API docs need version 2 updates', priority: 'low', tags: ['docs'], order: 2 },
  ],
  todo: [
    { id: 't4', title: 'Build authentication flow', description: 'Login, register, password reset', priority: 'high', tags: ['auth', 'backend'], order: 0 },
    { id: 't5', title: 'Create dashboard layout', description: 'Responsive grid with sidebar', priority: 'high', tags: ['frontend', 'ui'], order: 1 },
  ],
  progress: [
    { id: 't6', title: 'Implement drag & drop', description: 'Native HTML5 API for tasks', priority: 'high', tags: ['frontend', 'kanban'], order: 0 },
    { id: 't7', title: 'Add keyboard navigation', description: 'Full accessibility support', priority: 'medium', tags: ['a11y'], order: 1 },
  ],
  review: [
    { id: 't8', title: 'Code review: PR #234', description: 'New notification system', priority: 'high', tags: ['review'], order: 0 },
  ],
  done: [
    { id: 't9', title: 'Setup CI/CD pipeline', description: 'GitHub Actions with tests', priority: 'high', tags: ['devops', 'ci'], order: 0 },
    { id: 't10', title: 'Design landing page', description: 'Dark mode, modern aesthetic', priority: 'medium', tags: ['design', 'landing'], order: 1 },
  ],
};

// Color options for columns
const columnColors = [
  '#6366f1', '#0ea5e9', '#f59e0b', '#8b5cf6', '#10b981',
  '#ec4899', '#ef4444', '#f97316', '#84cc16', '#06b6d4',
  '#a855f7', '#eab308', '#22c55e', '#14b8a6', '#f43f5e',
];

// ========================================
// DOM Elements
// ========================================
const els = {
  landingHeader: document.getElementById('landingHeader'),
  boardContainer: document.getElementById('boardContainer'),
  enterBoard: document.getElementById('enterBoard'),
  columnsWrapper: document.getElementById('columnsWrapper'),
  addColumnBtn: document.getElementById('addColumnBtn'),
  settingsBtn: document.getElementById('settingsBtn'),
  columnModal: document.getElementById('columnModal'),
  taskModal: document.getElementById('taskModal'),
  columnName: document.getElementById('columnName'),
  colorPicker: document.getElementById('colorPicker'),
  cancelColumn: document.getElementById('cancelColumn'),
  confirmColumn: document.getElementById('confirmColumn'),
  taskModalTitle: document.getElementById('taskModalTitle'),
  taskColumnId: document.getElementById('taskColumnId'),
  taskId: document.getElementById('taskId'),
  taskTitle: document.getElementById('taskTitle'),
  taskDescription: document.getElementById('taskDescription'),
  taskPriority: document.getElementById('taskPriority'),
  taskTags: document.getElementById('taskTags'),
  cancelTask: document.getElementById('cancelTask'),
  confirmTask: document.getElementById('confirmTask'),
  statValues: document.querySelectorAll('.stat-value[data-count]'),
};

// ========================================
// Utility Functions
// ========================================
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const saveState = () => {
  localStorage.setItem('kanban-columns', JSON.stringify(state.columns));
  localStorage.setItem('kanban-tasks', JSON.stringify(state.tasks));
  updateLandingStats();
};

const loadState = () => {
  const savedColumns = localStorage.getItem('kanban-columns');
  const savedTasks = localStorage.getItem('kanban-tasks');

  if (savedColumns && savedTasks) {
    try {
      state.columns = JSON.parse(savedColumns);
      state.tasks = JSON.parse(savedTasks);
      // Ensure all columns have task arrays
      state.columns.forEach(col => {
        if (!state.tasks[col.id]) state.tasks[col.id] = [];
      });
    } catch (e) {
      console.error('Failed to parse saved state:', e);
      initializeDefaults();
    }
  } else {
    initializeDefaults();
  }
};

const initializeDefaults = () => {
  state.columns = [...defaultColumns];
  state.tasks = { ...defaultTasks };
  saveState();
};

const updateLandingStats = () => {
  const totalTasks = Object.values(state.tasks).flat().length;
  const completedTasks = (state.tasks.done || []).length;
  const columnCount = state.columns.length;

  els.statValues[0].textContent = totalTasks;
  els.statValues[1].textContent = columnCount;
  els.statValues[2].textContent = completedTasks;
  els.statValues[0].dataset.count = totalTasks;
  els.statValues[1].dataset.count = columnCount;
  els.statValues[2].dataset.count = completedTasks;
};

// ========================================
// Rendering
// ========================================
const renderBoard = () => {
  els.columnsWrapper.innerHTML = '';
  state.columns.forEach((column, index) => {
    els.columnsWrapper.appendChild(createColumnElement(column, index));
  });
};

const createColumnElement = (column, index) => {
  const colEl = document.createElement('div');
  colEl.className = 'column';
  colEl.dataset.columnId = column.id;
  colEl.style.setProperty('--column-color', column.color);

  const tasks = state.tasks[column.id] || [];

  colEl.innerHTML = `
    <div class="column-header">
      <div class="column-title-row">
        <span class="column-color-dot" style="background: ${column.color}"></span>
        <span class="column-title">${escapeHtml(column.title)}</span>
        <span class="column-count">${tasks.length}</span>
      </div>
      <div class="column-actions">
        <button class="column-action-btn add-task-col" aria-label="Add task to ${escapeHtml(column.title)}" title="Add task">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
        <button class="column-action-btn edit-col" aria-label="Edit column ${escapeHtml(column.title)}" title="Edit column">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <button class="column-action-btn delete delete-col" aria-label="Delete column ${escapeHtml(column.title)}" title="Delete column">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    </div>
    <div class="column-tasks" data-column-id="${column.id}" role="list" aria-label="${escapeHtml(column.title)} tasks">
      ${tasks.map((task, taskIndex) => createTaskElement(task, column.id, taskIndex)).join('') || ''}
      ${tasks.length === 0 ? '<div class="empty-state" style="padding: var(--space-6);"><p>No tasks yet. Click + to add.</p></div>' : ''}
    </div>
    <div class="column-footer">
      <button class="add-task-btn" data-column-id="${column.id}" aria-label="Add task to ${escapeHtml(column.title)}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        Add Task
      </button>
    </div>
  `;

  // Drag events for column
  colEl.addEventListener('dragover', handleColumnDragOver);
  colEl.addEventListener('dragleave', handleColumnDragLeave);
  colEl.addEventListener('drop', handleColumnDrop);

  // Add task buttons
  colEl.querySelectorAll('.add-task-btn, .add-task-col').forEach(btn => {
    btn.addEventListener('click', () => openTaskModal(column.id));
  });

  // Edit column
  colEl.querySelector('.edit-col').addEventListener('click', (e) => {
    e.stopPropagation();
    openColumnModal(column);
  });

  // Delete column
  colEl.querySelector('.delete-col').addEventListener('click', (e) => {
    e.stopPropagation();
    if (confirm(`Delete "${column.title}" column and all its tasks?`)) {
      deleteColumn(column.id);
    }
  });

  // Task events
  colEl.querySelectorAll('.task-card').forEach(taskEl => {
    setupTaskDragEvents(taskEl);
    setupTaskClickEvents(taskEl);
  });

  return colEl;
};

const createTaskElement = (task, columnId, index) => {
  const priorityClass = task.priority || 'medium';
  const tagsHtml = (task.tags || []).map(tag => `<span class="task-tag">${escapeHtml(tag)}</span>`).join('');

  return `
    <article class="task-card" draggable="true" data-task-id="${task.id}" data-column-id="${columnId}" data-index="${index}" role="listitem" tabindex="0">
      <div class="task-header">
        <h4 class="task-title">${escapeHtml(task.title)}</h4>
        <button class="task-menu-btn" aria-label="Task options" title="Options">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="1"></circle>
            <circle cx="19" cy="12" r="1"></circle>
            <circle cx="5" cy="12" r="1"></circle>
          </svg>
        </button>
      </div>
      ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
      <div class="task-meta">
        <span class="task-priority ${priorityClass}">${priorityClass}</span>
        <div class="task-tags">${tagsHtml}</div>
      </div>
    </article>
  `;
};

const escapeHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// ========================================
// Column Modal
// ========================================
const openColumnModal = (column = null) => {
  const isEdit = !!column;
  els.columnModal.querySelector('h3').textContent = isEdit ? 'Edit Column' : 'Add Column';
  els.columnName.value = column?.title || '';
  els.columnName.focus();

  // Render color picker
  els.colorPicker.innerHTML = '';
  columnColors.forEach(color => {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = `color-option ${column?.color === color ? 'selected' : ''}`;
    option.style.background = color;
    option.dataset.color = color;
    option.addEventListener('click', () => {
      els.colorPicker.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
      option.classList.add('selected');
    });
    els.colorPicker.appendChild(option);
  });

  // Store column id for edit
  els.columnModal.dataset.editId = column?.id || '';

  els.columnModal.showModal();
};

const closeColumnModal = () => {
  els.columnModal.close();
  els.columnName.value = '';
  delete els.columnModal.dataset.editId;
};

const handleColumnSubmit = (e) => {
  e.preventDefault();
  const title = els.columnName.value.trim();
  const selectedColor = els.colorPicker.querySelector('.color-option.selected')?.dataset.color || columnColors[0];
  const editId = els.columnModal.dataset.editId;

  if (!title) return;

  if (editId) {
    // Edit existing
    const column = state.columns.find(c => c.id === editId);
    if (column) {
      column.title = title;
      column.color = selectedColor;
    }
  } else {
    // Add new
    const newColumn = {
      id: generateId(),
      title,
      color: selectedColor,
      order: state.columns.length,
    };
    state.columns.push(newColumn);
    state.tasks[newColumn.id] = [];
  }

  saveState();
  renderBoard();
  closeColumnModal();
};

// ========================================
// Task Modal
// ========================================
const openTaskModal = (columnId, task = null) => {
  const isEdit = !!task;
  els.taskModalTitle.textContent = isEdit ? 'Edit Task' : 'Add Task';
  els.taskColumnId.value = columnId;
  els.taskId.value = task?.id || '';
  els.taskTitle.value = task?.title || '';
  els.taskDescription.value = task?.description || '';
  els.taskPriority.value = task?.priority || 'medium';
  els.taskTags.value = (task?.tags || []).join(', ');

  els.taskTitle.focus();
  els.taskModal.showModal();
};

const closeTaskModal = () => {
  els.taskModal.close();
  els.taskTitle.value = '';
  els.taskDescription.value = '';
  els.taskPriority.value = 'medium';
  els.taskTags.value = '';
  els.taskId.value = '';
};

const handleTaskSubmit = (e) => {
  e.preventDefault();
  const columnId = els.taskColumnId.value;
  const taskId = els.taskId.value;
  const title = els.taskTitle.value.trim();
  const description = els.taskDescription.value.trim();
  const priority = els.taskPriority.value;
  const tags = els.taskTags.value.split(',').map(t => t.trim()).filter(Boolean);

  if (!title) return;

  const columnTasks = state.tasks[columnId] || [];

  if (taskId) {
    // Edit existing
    const taskIndex = columnTasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
      columnTasks[taskIndex] = { ...columnTasks[taskIndex], title, description, priority, tags };
    }
  } else {
    // Add new
    const newTask = {
      id: generateId(),
      title,
      description,
      priority,
      tags,
      order: columnTasks.length,
      createdAt: Date.now(),
    };
    columnTasks.push(newTask);
  }

  saveState();
  renderBoard();
  closeTaskModal();
};

// ========================================
// Drag & Drop - Tasks
// ========================================
const setupTaskDragEvents = (taskEl) => {
  taskEl.addEventListener('dragstart', handleTaskDragStart);
  taskEl.addEventListener('dragend', handleTaskDragEnd);
  taskEl.addEventListener('dragover', handleTaskDragOver);
  taskEl.addEventListener('dragleave', handleTaskDragLeave);
  taskEl.addEventListener('drop', handleTaskDrop);
};

const handleTaskDragStart = (e) => {
  const taskEl = e.target.closest('.task-card');
  if (!taskEl) return;

  state.draggedTask = {
    id: taskEl.dataset.taskId,
    columnId: taskEl.dataset.columnId,
    index: parseInt(taskEl.dataset.index, 10),
  };

  taskEl.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', taskEl.dataset.taskId);

  // Hide other tasks slightly
  document.querySelectorAll('.task-card:not(.dragging)').forEach(el => {
    el.style.opacity = '0.4';
  });
};

const handleTaskDragEnd = (e) => {
  const taskEl = e.target.closest('.task-card');
  if (taskEl) taskEl.classList.remove('dragging');

  document.querySelectorAll('.task-card').forEach(el => {
    el.style.opacity = '';
    el.classList.remove('drag-over');
  });

  document.querySelectorAll('.column').forEach(el => {
    el.classList.remove('drag-over');
  });

  document.querySelectorAll('.drag-placeholder').forEach(el => el.remove());

  state.draggedTask = null;
};

const handleTaskDragOver = (e) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';

  const taskEl = e.target.closest('.task-card');
  if (taskEl && taskEl !== document.querySelector('.dragging')) {
    taskEl.classList.add('drag-over');

    // Show insertion indicator
    const rect = taskEl.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;

    // Remove existing placeholder
    document.querySelectorAll('.drag-placeholder').forEach(el => el.remove());

    const placeholder = document.createElement('div');
    placeholder.className = 'drag-placeholder';
    if (e.clientY < midY) {
      taskEl.parentNode.insertBefore(placeholder, taskEl);
    } else {
      taskEl.parentNode.insertBefore(placeholder, taskEl.nextSibling);
    }
  }
};

const handleTaskDragLeave = (e) => {
  const taskEl = e.target.closest('.task-card');
  if (taskEl && !taskEl.contains(e.relatedTarget)) {
    taskEl.classList.remove('drag-over');
  }
};

const handleTaskDrop = (e) => {
  e.preventDefault();

  const targetTaskEl = e.target.closest('.task-card');
  const targetColumnEl = e.target.closest('.column');

  if (!state.draggedTask) return;

  // Determine target column
  let targetColumnId = state.draggedTask.columnId;
  let targetIndex = -1;

  if (targetTaskEl) {
    targetColumnId = targetTaskEl.dataset.columnId;
    targetIndex = parseInt(targetTaskEl.dataset.index, 10);
    const rect = targetTaskEl.getBoundingClientRect();
    if (e.clientY > rect.top + rect.height / 2) targetIndex++;
  } else if (targetColumnEl) {
    targetColumnId = targetColumnEl.dataset.columnId;
    targetIndex = (state.tasks[targetColumnId] || []).length;
  }

  // Move task
  moveTask(state.draggedTask.columnId, state.draggedTask.index, targetColumnId, targetIndex);

  // Clean up
  document.querySelectorAll('.drag-placeholder').forEach(el => el.remove());
  document.querySelectorAll('.task-card').forEach(el => el.classList.remove('drag-over'));
};

const moveTask = (fromColumnId, fromIndex, toColumnId, toIndex) => {
  const fromTasks = state.tasks[fromColumnId] || [];
  const toTasks = state.tasks[toColumnId] || [];

  if (fromTasks.length === 0) return;

  const [task] = fromTasks.splice(fromIndex, 1);

  // Adjust index if moving within same column
  if (fromColumnId === toColumnId && fromIndex < toIndex) {
    toIndex--;
  }

  toTasks.splice(toIndex, 0, task);

  // Reorder
  fromTasks.forEach((t, i) => t.order = i);
  toTasks.forEach((t, i) => t.order = i);

  saveState();
  renderBoard();
};

// ========================================
// Drag & Drop - Columns
// ========================================
let draggedColumnEl = null;

const setupColumnDragEvents = () => {
  document.querySelectorAll('.column').forEach(colEl => {
    colEl.draggable = true;
    colEl.addEventListener('dragstart', handleColumnDragStart);
    colEl.addEventListener('dragend', handleColumnDragEnd);
    colEl.addEventListener('dragover', handleColumnDragOver);
    colEl.addEventListener('dragleave', handleColumnDragLeave);
    colEl.addEventListener('drop', handleColumnReorderDrop);
  });
};

const handleColumnDragStart = (e) => {
  draggedColumnEl = e.target.closest('.column');
  if (!draggedColumnEl) return;

  state.draggedColumn = draggedColumnEl.dataset.columnId;
  draggedColumnEl.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
};

const handleColumnDragEnd = (e) => {
  if (draggedColumnEl) {
    draggedColumnEl.classList.remove('dragging');
    draggedColumnEl = null;
  }
  document.querySelectorAll('.column').forEach(el => el.classList.remove('drag-over'));
  state.draggedColumn = null;
};

const handleColumnDragOver = (e) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';

  const colEl = e.target.closest('.column');
  if (colEl && colEl !== draggedColumnEl) {
    colEl.classList.add('drag-over');
  }
};

const handleColumnDragLeave = (e) => {
  const colEl = e.target.closest('.column');
  if (colEl && !colEl.contains(e.relatedTarget)) {
    colEl.classList.remove('drag-over');
  }
};

const handleColumnReorderDrop = (e) => {
  e.preventDefault();

  const targetColEl = e.target.closest('.column');
  if (!draggedColumnEl || !targetColEl || draggedColumnEl === targetColEl) return;

  const fromIndex = state.columns.findIndex(c => c.id === state.draggedColumn);
  const toIndex = state.columns.findIndex(c => c.id === targetColEl.dataset.columnId);

  if (fromIndex === -1 || toIndex === -1) return;

  const [column] = state.columns.splice(fromIndex, 1);
  state.columns.splice(toIndex, 0, column);

  // Update orders
  state.columns.forEach((c, i) => c.order = i);

  saveState();
  renderBoard();
};

// Column drop zone for tasks (when dropping on column header/footer)
const handleColumnDrop = (e) => {
  e.preventDefault();

  if (!state.draggedTask) return;

  const colEl = e.target.closest('.column');
  if (!colEl) return;

  const targetColumnId = colEl.dataset.columnId;
  const targetTasks = state.tasks[targetColumnId] || [];
  const targetIndex = targetTasks.length;

  moveTask(state.draggedTask.columnId, state.draggedTask.index, targetColumnId, targetIndex);

  colEl.classList.remove('drag-over');
  document.querySelectorAll('.drag-placeholder').forEach(el => el.remove());
};

// ========================================
// Column CRUD
// ========================================
const deleteColumn = (columnId) => {
  state.columns = state.columns.filter(c => c.id !== columnId);
  delete state.tasks[columnId];
  state.columns.forEach((c, i) => c.order = i);
  saveState();
  renderBoard();
};

// ========================================
// Task Context Menu
// ========================================
const setupTaskClickEvents = (taskEl) => {
  const menuBtn = taskEl.querySelector('.task-menu-btn');
  if (!menuBtn) return;

  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showContextMenu(e, taskEl);
  });

  // Double-click to edit
  taskEl.addEventListener('dblclick', () => {
    const taskId = taskEl.dataset.taskId;
    const columnId = taskEl.dataset.columnId;
    const task = (state.tasks[columnId] || []).find(t => t.id === taskId);
    if (task) openTaskModal(columnId, task);
  });

  // Keyboard support
  taskEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const taskId = taskEl.dataset.taskId;
      const columnId = taskEl.dataset.columnId;
      const task = (state.tasks[columnId] || []).find(t => t.id === taskId);
      if (task) openTaskModal(columnId, task);
    } else if (e.key === 'Delete') {
      deleteTask(taskEl.dataset.columnId, taskEl.dataset.taskId);
    }
  });
};

let contextMenu = null;

const showContextMenu = (e, taskEl) => {
  hideContextMenu();

  const taskId = taskEl.dataset.taskId;
  const columnId = taskEl.dataset.columnId;

  contextMenu = document.createElement('div');
  contextMenu.className = 'context-menu';
  contextMenu.innerHTML = `
    <button class="context-menu-item edit-task">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
      </svg>
      Edit
    </button>
    <div class="context-menu-divider"></div>
    <button class="context-menu-item duplicate-task">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
      </svg>
      Duplicate
    </button>
    <button class="context-menu-item move-task">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="5 9 2 12 5 15"></polyline>
        <polyline points="9 5 12 2 15 5"></polyline>
        <polyline points="15 19 12 22 9 19"></polyline>
        <polyline points="19 9 22 12 19 15"></polyline>
        <line x1="2" y1="12" x2="22" y2="12"></line>
        <line x1="12" y1="2" x2="12" y2="22"></line>
      </svg>
      Move to...
    </button>
    <div class="context-menu-divider"></div>
    <button class="context-menu-item danger delete-task">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      </svg>
      Delete
    </button>
  `;

  document.body.appendChild(contextMenu);

  const rect = taskEl.getBoundingClientRect();
  contextMenu.style.left = `${e.clientX}px`;
  contextMenu.style.top = `${e.clientY}px`;

  // Keep on screen
  requestAnimationFrame(() => {
    const menuRect = contextMenu.getBoundingClientRect();
    if (menuRect.right > window.innerWidth) {
      contextMenu.style.left = `${window.innerWidth - menuRect.width - 8}px`;
    }
    if (menuRect.bottom > window.innerHeight) {
      contextMenu.style.top = `${window.innerHeight - menuRect.height - 8}px`;
    }
  });

  // Event listeners
  contextMenu.querySelector('.edit-task').addEventListener('click', () => {
    const task = (state.tasks[columnId] || []).find(t => t.id === taskId);
    if (task) openTaskModal(columnId, task);
    hideContextMenu();
  });

  contextMenu.querySelector('.duplicate-task').addEventListener('click', () => {
    const task = (state.tasks[columnId] || []).find(t => t.id === taskId);
    if (task) {
      const newTask = { ...task, id: generateId(), title: `${task.title} (copy)`, order: task.order + 1 };
      state.tasks[columnId].splice(task.order + 1, 0, newTask);
      state.tasks[columnId].forEach((t, i) => t.order = i);
      saveState();
      renderBoard();
    }
    hideContextMenu();
  });

  contextMenu.querySelector('.move-task').addEventListener('click', () => {
    // Show column picker
    const columnsHtml = state.columns
      .filter(c => c.id !== columnId)
      .map(c => `<option value="${c.id}">${escapeHtml(c.title)}</option>`).join('');

    const moveModal = document.createElement('dialog');
    moveModal.className = 'modal';
    moveModal.innerHTML = `
      <form method="dialog" class="modal-content">
        <h3>Move Task</h3>
        <div class="form-group">
          <label>Move to column</label>
          <select id="moveTarget">${columnsHtml}</select>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" value="cancel">Cancel</button>
          <button type="submit" class="btn btn-primary" value="confirm">Move</button>
        </div>
      </form>
    `;
    document.body.appendChild(moveModal);
    moveModal.showModal();

    moveModal.addEventListener('close', () => {
      if (moveModal.returnValue === 'confirm') {
        const targetColumnId = moveModal.querySelector('#moveTarget').value;
        const taskIndex = state.tasks[columnId].findIndex(t => t.id === taskId);
        moveTask(columnId, taskIndex, targetColumnId, (state.tasks[targetColumnId] || []).length);
      }
      moveModal.remove();
    });
    hideContextMenu();
  });

  contextMenu.querySelector('.delete-task').addEventListener('click', () => {
    if (confirm('Delete this task?')) {
      deleteTask(columnId, taskId);
    }
    hideContextMenu();
  });

  // Close on outside click
  setTimeout(() => {
    document.addEventListener('click', hideContextMenu, { once: true });
  }, 0);
};

const hideContextMenu = () => {
  if (contextMenu) {
    contextMenu.remove();
    contextMenu = null;
  }
};

const deleteTask = (columnId, taskId) => {
  const tasks = state.tasks[columnId] || [];
  const index = tasks.findIndex(t => t.id === taskId);
  if (index !== -1) {
    tasks.splice(index, 1);
    tasks.forEach((t, i) => t.order = i);
    saveState();
    renderBoard();
  }
};

// ========================================
// Landing Page Transition
// ========================================
const enterBoard = () => {
  els.landingHeader.style.animation = 'fadeOut 0.4s ease-in forwards';
  setTimeout(() => {
    els.landingHeader.hidden = true;
    els.boardContainer.hidden = false;
    els.boardContainer.style.animation = 'fadeIn 0.4s ease-out forwards';
    renderBoard();
    setupColumnDragEvents();
  }, 200);
};

// Add fade animations
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; pointer-events: none; } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
`;
document.head.appendChild(style);

// ========================================
// Event Listeners
// ========================================
els.enterBoard.addEventListener('click', enterBoard);

els.addColumnBtn.addEventListener('click', () => openColumnModal());

els.settingsBtn.addEventListener('click', () => {
  // Could open settings modal
  console.log('Settings clicked');
});

els.columnModal.addEventListener('close', () => {
  if (els.columnModal.returnValue !== 'confirm') closeColumnModal();
});

els.cancelColumn.addEventListener('click', () => closeColumnModal());

els.confirmColumn.addEventListener('click', handleColumnSubmit);

els.taskModal.addEventListener('close', () => {
  if (els.taskModal.returnValue !== 'confirm') closeTaskModal();
});

els.cancelTask.addEventListener('click', () => closeTaskModal());

els.confirmTask.addEventListener('click', handleTaskSubmit);

// Close modals on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (els.columnModal.open) closeColumnModal();
    if (els.taskModal.open) closeTaskModal();
    hideContextMenu();
  }
});

// Click outside modal to close
[els.columnModal, els.taskModal].forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });
});

// ========================================
// Initialize
// ========================================
loadState();
updateLandingStats();