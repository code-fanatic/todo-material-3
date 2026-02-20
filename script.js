
// State Management
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

const todoInput = document.getElementById('todo-input');
const dateInput = document.getElementById('date-input');
const todoList = document.getElementById('todo-list');
const expandBtn = document.getElementById('expand-btn');
const inputWrapper = document.getElementById('input-wrapper');
const cancelBtn = document.getElementById('cancel-btn');
const themeToggle = document.getElementById('theme-toggle');
const editModal = document.getElementById('edit-modal');
const editInput = document.getElementById('edit-input');
const editDateInput = document.getElementById('edit-date-input');
const modalTitle = document.getElementById('modal-title');
let currentEditId = null;
let sortable = null;

// Initialize SortableJS
sortable = new Sortable(todoList, {
    animation: 150,
    ghostClass: 'sortable-ghost',
    onEnd: function () {
        const newOrderIds = Array.from(todoList.children).map(li => li.dataset.id);
        todos = newOrderIds.map(id => todos.find(t => t.id == id));
        localStorage.setItem('todos', JSON.stringify(todos));
    }
});

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
    render();
}

function addTodo() {
    const text = todoInput.value.trim();
    const dueDate = dateInput.value;
    if (!text) return;
    todos.push({ id: Date.now(), text, dueDate, completed: false });
    resetInput();
    saveTodos();
}

function deleteAll() {
    if (confirm("Are you sure you want to delete all tasks?")) {
        todos = [];
        saveTodos();
    }
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id != id);
    showSnackbar('Task deleted');
    saveTodos();
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id == id);
    if (todo && !todo.completed) showSnackbar('Task completed');
    todos = todos.map(t => t.id == id ? { ...t, completed: !t.completed } : t);
    saveTodos();
}

function resetInput() {
    todoInput.value = '';
    dateInput.value = '';
    // Keep today's date as default if preferred, or clear it
    dateInput.value = new Date().toISOString().split('T')[0];
    
    inputWrapper.style.display = 'none';
    expandBtn.style.display = 'flex';
}

function closeModal() {
    editModal.classList.remove('open');
    currentEditId = null;
}

function saveTaskModal() {
    const newText = editInput.value.trim();
    const newDate = editDateInput.value;
    if (newText) {
        if (currentEditId) {
            todos = todos.map(t => t.id == currentEditId ? { ...t, text: newText, dueDate: newDate } : t);
        } else {
            todos.push({ id: Date.now(), text: newText, dueDate: newDate, completed: false });
        }
        saveTodos();
    }
    closeModal();
}

function editTodo(id) {
    const todo = todos.find(t => t.id == id);
    if (!todo) return;
    currentEditId = id;
    modalTitle.textContent = 'Edit Task';
    editInput.value = todo.text;
    editDateInput.value = todo.dueDate || '';
    editModal.classList.add('open');
    editInput.focus();
}

function openAddModal() {
    currentEditId = null;
    modalTitle.textContent = 'Add Task';
    editInput.value = '';
    editDateInput.value = '';
    editModal.classList.add('open');
    editInput.focus();
}

function showSnackbar(message) {
    const snackbar = document.getElementById('snackbar');
    snackbar.textContent = message;
    snackbar.className = 'show';
    setTimeout(() => { snackbar.className = snackbar.className.replace('show', ''); }, 3000);
}

function setFilter(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.textContent.toLowerCase() === filter);
    });
    // Mobile nav
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    // Disable drag and drop if filter is not 'all'
    if (sortable) sortable.option("disabled", filter !== 'all');
    render();
}

function clearCompleted() {
    todos = todos.filter(t => !t.completed);
    saveTodos();
}

themeToggle.addEventListener('change', () => {
    document.body.classList.toggle('dark-mode', themeToggle.checked);
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// Event Delegation for Todo List
todoList.addEventListener('click', (e) => {
    const target = e.target;
    const li = target.closest('li');
    
    if (!li) return;
    
    const id = Number(li.dataset.id);
    
    if (target.closest('.delete-btn')) {
        deleteTodo(id);
    } else if (target.closest('.edit-btn')) {
        editTodo(id);
    } else if (target.type === 'checkbox' || target.classList.contains('todo-text')) {
        toggleTodo(id);
    }
});

function render() {
    todoList.innerHTML = '';
    const filtered = todos.filter(todo => {
        if (currentFilter === 'active') return !todo.completed;
        if (currentFilter === 'completed') return todo.completed;
        return true;
    });

    filtered.forEach(todo => {
        const li = document.createElement('li');
        li.className = todo.completed ? 'completed' : '';
        li.dataset.id = todo.id;

        // Use innerHTML for structure but textContent for user input to prevent XSS
        li.innerHTML = `
            <div class="todo-content">
                <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                <div style="display: flex; flex-direction: column; justify-content: center;">
                    <span class="todo-text"></span>
                    ${todo.dueDate ? `<span class="todo-date">📅 ${todo.dueDate}</span>` : ''}
                </div>
            </div>
            <div class="actions">
                <button class="action-btn edit-btn" aria-label="Edit">
                    <span class="material-symbols-rounded">edit</span>
                </button>
                <button class="action-btn delete-btn" aria-label="Delete">
                    <span class="material-symbols-rounded">delete</span>
                </button>
            </div>
        `;

        const span = li.querySelector('.todo-text');
        span.textContent = todo.text;

        todoList.appendChild(li);
    });

    // Update Stats
    const activeCount = todos.filter(t => !t.completed).length;
    const allCompleted = todos.length > 0 && activeCount === 0;
    document.getElementById('items-left').textContent = allCompleted ? "All tasks completed" : `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
    
    // Toggle Clear Button
    const hasCompleted = todos.some(t => t.completed);
    document.getElementById('clear-btn').style.display = hasCompleted ? 'block' : 'none';
}

// Event Listeners
document.getElementById('add-btn').addEventListener('click', addTodo);
document.getElementById('cancel-btn').addEventListener('click', resetInput);

expandBtn.addEventListener('click', () => {
    expandBtn.style.display = 'none';
    inputWrapper.style.display = 'flex';
    todoInput.focus();
});

document.getElementById('fab-btn').addEventListener('click', openAddModal);
todoInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTodo(); });
editInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') saveTaskModal(); });
dateInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTodo(); });

// Init Theme
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.checked = true;
}

// Initial Render
render();

// Pre-select today's date
dateInput.value = new Date().toISOString().split('T')[0];