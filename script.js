document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    lucide.createIcons();

    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const filters = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clear-completed');

    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function renderTodos() {
        todoList.innerHTML = '';
        
        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(t => t.completed);
        }

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;

            li.innerHTML = `
                <div class="checkbox" aria-label="Toggle Completion">
                    <i data-lucide="check"></i>
                </div>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
                <button class="delete-btn" aria-label="Delete Task">
                    <i data-lucide="trash-2" width="18" height="18"></i>
                </button>
            `;

            todoList.appendChild(li);
        });

        lucide.createIcons();
        updateItemsLeft();
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag])
        );
    }

    function addTodo(text) {
        const newTodo = {
            id: Date.now().toString(),
            text,
            completed: false
        };
        todos.unshift(newTodo);
        saveTodos();
        renderTodos();
    }

    function toggleTodo(id) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveTodos();
            renderTodos();
        }
    }

    function deleteTodo(id, element) {
        // Add fade out animation
        element.classList.add('fadeOut');
        // Wait for animation to finish before removing from state
        element.addEventListener('animationend', () => {
            todos = todos.filter(t => t.id !== id);
            saveTodos();
            renderTodos();
        });
    }

    function updateItemsLeft() {
        const activeCount = todos.filter(t => !t.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
    }

    // Event Listeners
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (text) {
            addTodo(text);
            input.value = '';
        }
    });

    todoList.addEventListener('click', (e) => {
        const li = e.target.closest('.todo-item');
        if (!li) return;
        
        const id = li.dataset.id;
        
        if (e.target.closest('.delete-btn')) {
            deleteTodo(id, li);
        } else if (e.target.closest('.checkbox') || e.target.closest('.todo-text')) {
            toggleTodo(id);
        }
    });

    filters.forEach(btn => {
        btn.addEventListener('click', () => {
            filters.forEach(f => f.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    clearCompletedBtn.addEventListener('click', () => {
        todos = todos.filter(t => !t.completed);
        saveTodos();
        renderTodos();
    });

    // Initial render
    renderTodos();
});
