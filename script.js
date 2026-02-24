const confettiCanvas = document.getElementById('confettiCanvas');
const ctx = confettiCanvas.getContext('2d');
confettiCanvas.width = window.innerWidth;
confettiCanvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
});

function createConfetti(x, y) {
  const particles = [];
  const colors = ['#ff0a54','#ff477e','#ff7096','#ff85a1','#fbb1b1','#f9bec7'];

  for(let i=0;i<100;i++){
    particles.push({
      x: x,
      y: y,
      r: Math.random() * 6 + 4,
      dx: (Math.random() - 0.5) * 10,
      dy: Math.random() * -10 - 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      gravity: 0.5
    });
  }

  let animationFrame;
  function animate() {
    ctx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
    particles.forEach(p => {
      p.dy += p.gravity;
      p.x += p.dx;
      p.y += p.dy;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = p.color;
      ctx.fill();
    });
    // remove particles off screen
    if(particles.every(p => p.y > confettiCanvas.height)){
      cancelAnimationFrame(animationFrame);
      ctx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
    } else {
      animationFrame = requestAnimationFrame(animate);
    }
  }
  animate();
}

// Trigger confetti on task complete
document.querySelectorAll('#taskList li').forEach(li => {
  li.addEventListener('click', e => {
    if(e.target.tagName === 'BUTTON') return;
    if(!li.classList.contains('completed')){
      const rect = li.getBoundingClientRect();
      createConfetti(rect.left + rect.width/2, rect.top + rect.height/2);
    }
  });
});

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskCounter = document.getElementById('taskCounter');
const filters = document.querySelectorAll('.filters button');
const prioritySelect = document.getElementById('prioritySelect');
const dueDateInput = document.getElementById('dueDate');

// Rainbow gradients
const gradients = [
  'linear-gradient(135deg, #ff9a9e, #fad0c4)',
  'linear-gradient(135deg, #a1c4fd, #c2e9fb)',
  'linear-gradient(135deg, #fbc2eb, #a6c1ee)',
  'linear-gradient(135deg, #fddb92, #d1fdff)',
  'linear-gradient(135deg, #d4fc79, #96e6a1)',
  'linear-gradient(135deg, #84fab0, #8fd3f4)',
  'linear-gradient(135deg, #fccb90, #d57eeb)',
];

function getRandomGradient() {
  return gradients[Math.floor(Math.random() * gradients.length)];
}

// Local storage helpers
function saveTasks() {
  const tasks = [];
  document.querySelectorAll('#taskList li').forEach(li => {
    tasks.push({
      text: li.dataset.text,
      completed: li.classList.contains('completed'),
      priority: li.dataset.priority,
      due: li.dataset.due
    });
  });
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
  const saved = JSON.parse(localStorage.getItem('tasks')) || [];
  saved.forEach(task => addTask(task.text, task.priority, task.due, task.completed));
}

// Update task counter
function updateCounter() {
  const activeCount = document.querySelectorAll('#taskList li:not(.completed)').length;
  taskCounter.textContent = `${activeCount} tasks left`;
}

// Add task function
function addTask(text, priority = 'Medium', due = '', completed = false) {
  const li = document.createElement('li');
  li.dataset.text = text;
  li.dataset.priority = priority;
  li.dataset.due = due;

  li.innerHTML = `
    <span>${text}${due ? ' 📅 ' + due : ''} [${priority}]</span>
    <button>🗑️</button>
  `;

  li.style.background = completed ? 'linear-gradient(135deg, #d4fc79, #96e6a1)' : getRandomGradient();
  if (completed) li.classList.add('completed');

  // Toggle complete
  li.addEventListener('click', e => {
    if (e.target.tagName === 'BUTTON') return;
    li.classList.toggle('completed');
    li.style.background = li.classList.contains('completed') ? 
      'linear-gradient(135deg, #d4fc79, #96e6a1)' : getRandomGradient();
    saveTasks();
    updateCounter();
  });

  // Delete button
  li.querySelector('button').addEventListener('click', e => {
    li.remove();
    saveTasks();
    updateCounter();
  });

  taskList.appendChild(li);
  saveTasks();
  updateCounter();
}

// Add task from input
addBtn.addEventListener('click', () => {
  const text = taskInput.value.trim();
  if (!text) return alert("🌟 Enter a task!");
  addTask(text, prioritySelect.value, dueDateInput.value);
  taskInput.value = '';
  dueDateInput.value = '';
});

// Enter key
taskInput.addEventListener('keypress', e => {
  if (e.key === 'Enter') addBtn.click();
});

// Filters
filters.forEach(btn => {
  btn.addEventListener('click', () => {
    filters.forEach(f => f.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    document.querySelectorAll('#taskList li').forEach(li => {
      li.style.display = 
        filter === 'all' ? 'flex' :
        (filter === 'active' && !li.classList.contains('completed')) ? 'flex' :
        (filter === 'completed' && li.classList.contains('completed')) ? 'flex' : 'none';
    });
  });
});

// Load saved tasks on page load
loadTasks();
updateCounter();