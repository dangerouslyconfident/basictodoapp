const input = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const prioritySelect = document.getElementById('prioritySelect');
const recordBtn = document.getElementById('recordBtn');
const list = document.getElementById('taskList');
const sound = new Audio('ding.mp3');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Speech Recognition Setup
window.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;
let isRecording = false;

if (window.SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        input.value = transcript;
        stopRecording();
    };

    recognition.onerror = (event) => {
        stopRecording();
    };

    recognition.onend = () => {
        stopRecording();
    };
} else {
    if (recordBtn) recordBtn.style.display = 'none';
}

function startRecording() {
    isRecording = true;
    recordBtn.textContent = '⏹';
    recordBtn.classList.add('recording');
    recognition.start();
}

function stopRecording() {
    isRecording = false;
    recordBtn.textContent = '🎤';
    recordBtn.classList.remove('recording');
    try { recognition.stop(); } catch (e) { }
}

if (recordBtn) {
    recordBtn.onclick = () => {
        if (!recognition) return;
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };
}

function save() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

const priorityOrder = { high: 1, med: 2, low: 3 };

function render() {
    list.innerHTML = '';

    // Sort tasks: Not done first, then by priority
    tasks.sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        const pA = priorityOrder[a.priority] || 2; // Default to med
        const pB = priorityOrder[b.priority] || 2;
        return pA - pB;
    });

    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        if (task.done) li.classList.add('completed');
        li.classList.add(`priority-${task.priority || 'med'}`);

        const span = document.createElement('span');
        span.textContent = task.text;

        const delBtn = document.createElement('button');
        delBtn.textContent = '×';
        delBtn.classList.add('delete-btn');
        delBtn.onclick = (e) => {
            e.stopPropagation();
            tasks.splice(index, 1);
            save();
            render();
        };

        li.onclick = () => {
            task.done = !task.done;
            if (task.done) {
                sound.currentTime = 0;
                sound.play().catch(() => { });
            }
            save();
            render();
        };

        li.appendChild(span);
        li.appendChild(delBtn);
        list.appendChild(li);
    });
}

addBtn.onclick = () => {
    const text = input.value.trim();
    if (text) {
        tasks.push({
            text,
            done: false,
            priority: prioritySelect.value
        });
        input.value = '';
        save();
        render();
    }
};

input.onkeypress = (e) => {
    if (e.key === 'Enter') addBtn.click();
};

render();
