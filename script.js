// Select DOM elements
const input = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const currentDateText = document.getElementById('current-date-text');
const datePicker = document.getElementById('date-picker');

// Initialize with Today's Date
let selectedDate = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
datePicker.value = selectedDate; // Set picker to today

// Update Header Text on load
updateHeaderDate(selectedDate);

// Load tasks for today
document.addEventListener('DOMContentLoaded', () => loadTasksForDate(selectedDate));

// --- EVENT LISTENERS ---

addBtn.addEventListener('click', addTask);
input.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') addTask();
});

// When user picks a new date on the calendar
datePicker.addEventListener('change', (e) => {
    selectedDate = e.target.value;
    updateHeaderDate(selectedDate);
    loadTasksForDate(selectedDate); // Reload list for new date
});

// --- CORE FUNCTIONS ---

function updateHeaderDate(dateString) {
    const dateObj = new Date(dateString);
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    currentDateText.innerText = dateObj.toLocaleDateString('en-US', options);
}

function addTask() {
    const taskText = input.value.trim();
    if (taskText === "") return;

    // Create the task object with the CURRENTLY SELECTED DATE
    const newTask = {
        id: Date.now(), // Unique ID
        text: taskText,
        isCompleted: false,
        date: selectedDate 
    };

    createTaskElement(newTask);
    saveTaskToLocal(newTask);

    input.value = ""; 
    checkEmptyState();
}

function createTaskElement(taskObj) {
    const li = document.createElement('li');
    li.setAttribute('data-id', taskObj.id); // Store ID in HTML
    if (taskObj.isCompleted) li.classList.add('completed');

    li.innerHTML = `
        <div class="task-content">
            <div class="check-circle">
                ${taskObj.isCompleted ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
            </div>
            <span>${taskObj.text}</span>
        </div>
        <button class="delete-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
    `;

    // Toggle Complete
    li.querySelector('.task-content').addEventListener('click', () => {
        li.classList.toggle('completed');
        const circle = li.querySelector('.check-circle');
        
        // Visual toggle
        if (li.classList.contains('completed')) {
            circle.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
            circle.style.borderColor = "#4CAF50"; 
        } else {
            circle.innerHTML = '';
            circle.style.borderColor = ""; 
        }
        
        toggleTaskStatusInLocal(taskObj.id);
    });

    // Delete Task
    li.querySelector('.delete-btn').addEventListener('click', (e) => {
        e.stopPropagation(); 
        li.style.opacity = '0';
        setTimeout(() => {
            li.remove();
            removeTaskFromLocal(taskObj.id);
            checkEmptyState();
        }, 200);
    });

    todoList.prepend(li);
}

function checkEmptyState() {
    if (todoList.children.length === 0) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
    }
}

// --- LOCAL STORAGE LOGIC ---

function saveTaskToLocal(taskObj) {
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.push(taskObj);
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasksForDate(date) {
    // Clear current list
    todoList.innerHTML = '';

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    
    // Filter tasks that match the selected date
    const dailyTasks = tasks.filter(task => task.date === date);

    dailyTasks.forEach(task => createTaskElement(task));
    checkEmptyState();
}

function removeTaskFromLocal(id) {
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks = tasks.filter(task => task.id !== id);
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function toggleTaskStatusInLocal(id) {
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.forEach(task => {
        if (task.id === id) {
            task.isCompleted = !task.isCompleted;
        }
    });
    localStorage.setItem('tasks', JSON.stringify(tasks));
}