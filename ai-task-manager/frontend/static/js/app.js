// ─── State ────────────────────────────────────────────────────────────────────
const API = '';
let token = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');
let tasks = [];
let editingTaskId = null;
let filterStatus = 'all';
let filterPriority = 'all';
let searchQuery = '';

// ─── Utils ────────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);

function showToast(msg, type = 'info') {
  const container = $('toast-container');
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span> ${msg}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

async function apiCall(endpoint, method = 'GET', body = null, formData = false) {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!formData) headers['Content-Type'] = 'application/json';

  const opts = { method, headers };
  if (body) opts.body = formData ? body : JSON.stringify(body);

  const res = await fetch(API + endpoint, opts);
  const data = await res.json();

  if (!res.ok) throw new Error(data.detail || 'Something went wrong');
  return data;
}

// ─── Auth ────────────────────────────────────────────────────────────────────
function showAuth() {
  $('auth-page').style.display = 'flex';
  $('app-layout').style.display = 'none';
}

function showApp() {
  $('auth-page').style.display = 'none';
  $('app-layout').style.display = 'flex';
  $('user-name').textContent = currentUser?.full_name || currentUser?.username;
  $('user-email').textContent = currentUser?.email;
  $('user-avatar').textContent = (currentUser?.username || 'U')[0].toUpperCase();
  loadTasks();
}

function switchTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  event.target.classList.add('active');
  $('login-form').style.display = tab === 'login' ? 'block' : 'none';
  $('register-form').style.display = tab === 'register' ? 'block' : 'none';
}

async function handleLogin(e) {
  e.preventDefault();
  const btn = $('login-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Signing in...';

  const form = new FormData();
  form.append('username', $('login-username').value.trim());
  form.append('password', $('login-password').value);

  try {
    const data = await apiCall('/api/auth/login', 'POST', form, true);
    token = data.access_token;
    currentUser = data.user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(currentUser));
    showToast(`Welcome back, ${currentUser.username}! 👋`, 'success');
    showApp();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign In';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const btn = $('register-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Creating account...';

  try {
    const data = await apiCall('/api/auth/register', 'POST', {
      username: $('reg-username').value.trim(),
      email: $('reg-email').value.trim(),
      password: $('reg-password').value,
      full_name: $('reg-fullname').value.trim()
    });
    token = data.access_token;
    currentUser = data.user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(currentUser));
    showToast(`Welcome, ${currentUser.username}! 🎉`, 'success');
    showApp();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Create Account';
  }
}

function logout() {
  token = null;
  currentUser = null;
  tasks = [];
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  showToast('Logged out successfully', 'info');
  showAuth();
}

// ─── Tasks ────────────────────────────────────────────────────────────────────
async function loadTasks() {
  try {
    tasks = await apiCall('/api/tasks/');
    renderTasks();
    updateStats();
  } catch (err) {
    showToast('Failed to load tasks', 'error');
  }
}

function getFilteredTasks() {
  return tasks.filter(t => {
    const matchStatus = filterStatus === 'all' || t.status === filterStatus;
    const matchPriority = filterPriority === 'all' || t.priority === filterPriority;
    const matchSearch = !searchQuery ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchPriority && matchSearch;
  });
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'done').length;
  const inProgress = tasks.filter(t => t.status === 'in_progress').length;
  const high = tasks.filter(t => t.priority === 'high' && t.status !== 'done').length;

  $('stat-total').textContent = total;
  $('stat-done').textContent = done;
  $('stat-progress').textContent = inProgress;
  $('stat-high').textContent = high;
}

function renderTasks() {
  const filtered = getFilteredTasks();
  const grid = $('tasks-grid');

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-title">No tasks found</div>
        <div class="empty-sub">${tasks.length === 0 ? 'Create your first task to get started!' : 'Try adjusting your filters.'}</div>
        ${tasks.length === 0 ? '<button class="btn btn-primary" style="width:auto" onclick="openTaskModal()">+ Create Task</button>' : ''}
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(task => {
    const subtasks = task.ai_subtasks ? JSON.parse(task.ai_subtasks) : [];
    return `
    <div class="task-card" id="task-${task.id}">
      <div class="task-header">
        <div class="task-title">${escapeHtml(task.title)}</div>
        <div class="task-actions">
          <button class="btn btn-sm btn-secondary" onclick="editTask(${task.id})" title="Edit">✏️</button>
          <button class="btn btn-sm btn-danger" onclick="deleteTask(${task.id})" title="Delete">🗑️</button>
        </div>
      </div>
      ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
      <div class="task-meta">
        <span class="badge badge-${task.priority}">${task.priority}</span>
        <span class="badge badge-${task.status}">${task.status.replace('_', ' ')}</span>
        ${task.due_date ? `<span class="due-date ${isOverdue(task.due_date) && task.status !== 'done' ? 'overdue' : ''}">📅 ${formatDate(task.due_date)}</span>` : ''}
      </div>
      ${subtasks.length > 0 ? `
        <div class="ai-panel" style="margin-top:12px">
          <div class="ai-panel-header">🤖 AI Subtasks (${subtasks.length})</div>
          ${subtasks.slice(0, 3).map(s => `
            <div class="ai-subtask"><span class="ai-bullet">●</span><span>${escapeHtml(s)}</span></div>
          `).join('')}
          ${subtasks.length > 3 ? `<div style="font-size:12px;color:var(--muted);margin-top:8px">+${subtasks.length - 3} more subtasks</div>` : ''}
        </div>` : ''}
    </div>`;
  }).join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ─── Task Modal ───────────────────────────────────────────────────────────────
function openTaskModal(taskId = null) {
  editingTaskId = taskId;
  const modal = $('task-modal');
  const title = $('modal-title');

  if (taskId) {
    const task = tasks.find(t => t.id === taskId);
    title.textContent = 'Edit Task';
    $('task-title-input').value = task.title;
    $('task-desc-input').value = task.description || '';
    $('task-priority').value = task.priority;
    $('task-status').value = task.status;
    $('task-due').value = task.due_date ? task.due_date.slice(0, 16) : '';
  } else {
    title.textContent = 'New Task';
    $('task-form').reset();
  }

  $('ai-suggestions-panel').style.display = 'none';
  modal.style.display = 'flex';
}

function closeTaskModal() {
  $('task-modal').style.display = 'none';
  editingTaskId = null;
}

async function handleTaskSubmit(e) {
  e.preventDefault();
  const btn = $('save-task-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Saving...';

  const payload = {
    title: $('task-title-input').value.trim(),
    description: $('task-desc-input').value.trim() || null,
    priority: $('task-priority').value,
    status: $('task-status').value,
    due_date: $('task-due').value || null
  };

  try {
    if (editingTaskId) {
      const updated = await apiCall(`/api/tasks/${editingTaskId}`, 'PUT', payload);
      tasks = tasks.map(t => t.id === editingTaskId ? updated : t);
      showToast('Task updated!', 'success');
    } else {
      const created = await apiCall('/api/tasks/', 'POST', payload);
      tasks.unshift(created);
      showToast('Task created!', 'success');
    }
    renderTasks();
    updateStats();
    closeTaskModal();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Save Task';
  }
}

async function deleteTask(taskId) {
  if (!confirm('Delete this task?')) return;
  try {
    await apiCall(`/api/tasks/${taskId}`, 'DELETE');
    tasks = tasks.filter(t => t.id !== taskId);
    renderTasks();
    updateStats();
    showToast('Task deleted', 'info');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function editTask(taskId) { openTaskModal(taskId); }

// ─── AI Suggestions ───────────────────────────────────────────────────────────
async function getAISuggestions() {
  const titleVal = $('task-title-input').value.trim();
  if (!titleVal) { showToast('Enter a task title first!', 'error'); return; }

  const btn = $('ai-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Thinking...';
  $('ai-suggestions-panel').style.display = 'none';

  try {
    const data = await apiCall('/api/ai/suggest', 'POST', {
      task_title: titleVal,
      task_description: $('task-desc-input').value.trim()
    });

    if (!$('task-desc-input').value.trim() && data.enhanced_description) {
      $('task-desc-input').value = data.enhanced_description;
    }

    const panel = $('ai-suggestions-panel');
    panel.style.display = 'block';
    $('ai-subtasks-list').innerHTML = data.subtasks.map((s, i) => `
      <div class="ai-subtask">
        <span class="ai-bullet">●</span>
        <span>${escapeHtml(s)}</span>
      </div>`).join('');

    // Store for saving
    panel.dataset.subtasks = JSON.stringify(data.subtasks);
    showToast('AI suggestions ready! 🤖', 'success');
  } catch (err) {
    showToast('AI suggestion failed: ' + err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '🤖 AI Suggest';
  }
}

async function saveAISubtasks() {
  const panel = $('ai-suggestions-panel');
  const subtasks = JSON.parse(panel.dataset.subtasks || '[]');

  if (editingTaskId && subtasks.length) {
    try {
      await apiCall(`/api/ai/save-subtasks/${editingTaskId}`, 'POST', subtasks);
      const task = tasks.find(t => t.id === editingTaskId);
      if (task) task.ai_subtasks = JSON.stringify(subtasks);
      renderTasks();
      showToast('Subtasks saved to task!', 'success');
    } catch (err) {
      showToast('Could not save subtasks', 'error');
    }
  } else {
    showToast('Save the task first, then save subtasks', 'info');
  }
}

// ─── Filters ──────────────────────────────────────────────────────────────────
function setFilterStatus(status) {
  filterStatus = status;
  document.querySelectorAll('.filter-status-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  renderTasks();
}

function setFilterPriority(priority) {
  filterPriority = priority;
  document.querySelectorAll('.filter-priority-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  renderTasks();
}

function handleSearch(e) {
  searchQuery = e.target.value;
  renderTasks();
}

// ─── Init ────────────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  if (token && currentUser) {
    showApp();
  } else {
    showAuth();
  }

  // Close modal on overlay click
  $('task-modal').addEventListener('click', e => {
    if (e.target === $('task-modal')) closeTaskModal();
  });
});
