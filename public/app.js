const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#task-title');
const taskList = document.querySelector('#task-list');
const taskCount = document.querySelector('#task-count');
const emptyState = document.querySelector('#empty-state');
const message = document.querySelector('#message');

async function request(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.errors?.[0] || body.error || 'Request failed. Please try again.');
  }
  return response.status === 204 ? null : response.json();
}

function renderTasks(tasks) {
  taskList.replaceChildren();
  emptyState.hidden = tasks.length > 0;
  taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;

  tasks.forEach((task) => {
    const item = document.createElement('li');
    item.className = `task-item${task.done ? ' is-done' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', `Mark "${task.title}" ${task.done ? 'not done' : 'done'}`);
    checkbox.addEventListener('change', async () => {
      try {
        await request(`/api/tasks/${task.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ done: checkbox.checked })
        });
        await loadTasks();
      } catch (error) {
        checkbox.checked = task.done;
        showMessage(error.message);
      }
    });

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;

    const removeButton = document.createElement('button');
    removeButton.className = 'delete-button';
    removeButton.type = 'button';
    removeButton.textContent = 'Remove';
    removeButton.setAttribute('aria-label', `Remove "${task.title}"`);
    removeButton.addEventListener('click', async () => {
      try {
        await request(`/api/tasks/${task.id}`, { method: 'DELETE' });
        await loadTasks();
      } catch (error) {
        showMessage(error.message);
      }
    });

    item.append(checkbox, title, removeButton);
    taskList.append(item);
  });
}

function showMessage(text) {
  message.textContent = text;
}

async function loadTasks() {
  renderTasks(await request('/api/tasks'));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  showMessage('');

  try {
    await request('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: titleInput.value })
    });
    titleInput.value = '';
    titleInput.focus();
    await loadTasks();
  } catch (error) {
    showMessage(error.message);
  }
});

loadTasks().catch((error) => showMessage(error.message));
