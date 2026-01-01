// Global state
let currentModule = null;
let chatContext = '';

// Navigation
function switchView(viewName) {
    // Update active nav button
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.view === viewName) {
            btn.classList.add('active');
        }
    });

    // Update active view
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(`${viewName}-view`).classList.add('active');
}

// Add event listeners to nav buttons
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            switchView(btn.dataset.view);
        });
    });

    // Load modules on page load
    loadModules();
});

// Load learning modules
async function loadModules() {
    try {
        const response = await fetch('/api/modules');
        const modules = await response.json();

        const container = document.getElementById('modules-container');
        container.innerHTML = '';

        const icons = {
            'beginner': '🌱',
            'intermediate': '🚀',
            'data_science': '📊',
            'advanced_ds': '🎓'
        };

        Object.entries(modules).forEach(([key, module]) => {
            const card = createModuleCard(key, module, icons[key] || '📚');
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading modules:', error);
    }
}

// Create module card
function createModuleCard(key, module, icon) {
    const card = document.createElement('div');
    card.className = 'module-card';
    card.onclick = () => selectModule(key, module);

    card.innerHTML = `
        <div class="module-header">
            <div class="module-icon">${icon}</div>
            <div>
                <h3>${module.title}</h3>
            </div>
        </div>
        <p>${module.description}</p>
        <ul class="module-topics">
            ${module.topics.map(topic => `<li>${topic}</li>`).join('')}
        </ul>
    `;

    return card;
}

// Select a module
function selectModule(key, module) {
    currentModule = module;
    chatContext = `Currently learning: ${module.title}`;
    switchView('chat');

    // Add a message to chat
    addMessage('ai', `Great choice! Let's dive into ${module.title}. What would you like to learn first? Here are the topics we'll cover:\n\n${module.topics.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\nFeel free to ask me about any of these topics!`);
}

// Chat functionality
async function sendMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();

    if (!message) return;

    // Add user message to chat
    addMessage('user', message);
    input.value = '';

    // Show loading indicator
    const loadingId = addMessage('ai', '<div class="loading"></div>');

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                context: chatContext
            })
        });

        const data = await response.json();

        // Remove loading message
        document.getElementById(loadingId).remove();

        if (data.success) {
            addMessage('ai', formatMessage(data.response));
        } else {
            addMessage('ai', '❌ Sorry, I encountered an error. Please try again.');
        }
    } catch (error) {
        document.getElementById(loadingId).remove();
        addMessage('ai', '❌ Connection error. Please check your internet connection.');
        console.error('Chat error:', error);
    }
}

// Handle Enter key in chat
function handleChatEnter(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// Add message to chat
function addMessage(type, content) {
    const messagesContainer = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    const messageId = `msg-${Date.now()}`;
    messageDiv.id = messageId;
    messageDiv.className = `message ${type}-message`;

    const avatar = type === 'ai' ? '🤖' : '👤';

    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            ${content}
        </div>
    `;

    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    return messageId;
}

// Format message with markdown-like syntax
function formatMessage(text) {
    // Convert code blocks
    text = text.replace(/```python\n([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
    text = text.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');

    // Convert inline code
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');

    // Convert bold
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    // Convert line breaks
    text = text.replace(/\n/g, '<br>');

    return text;
}

// Generate exercise
async function generateExercise() {
    const topic = document.getElementById('practice-topic').value.trim();
    const difficulty = document.getElementById('practice-difficulty').value;

    if (!topic) {
        alert('Please enter a topic!');
        return;
    }

    const container = document.getElementById('exercise-container');
    container.innerHTML = '<div class="loading"></div> Generating your exercise...';

    try {
        const response = await fetch('/api/generate-exercise', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                topic: topic,
                difficulty: difficulty
            })
        });

        const data = await response.json();

        if (data.success) {
            container.innerHTML = formatMessage(data.exercise);
        } else {
            container.innerHTML = '❌ Error generating exercise. Please try again.';
        }
    } catch (error) {
        container.innerHTML = '❌ Connection error. Please try again.';
        console.error('Exercise error:', error);
    }
}

// Explain code
async function explainCode() {
    const code = document.getElementById('code-input').value.trim();

    if (!code) {
        alert('Please enter some code to explain!');
        return;
    }

    const output = document.getElementById('explanation-output');
    output.innerHTML = '<div class="loading"></div> Analyzing your code...';
    output.style.display = 'block';

    try {
        const response = await fetch('/api/explain-code', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                code: code
            })
        });

        const data = await response.json();

        if (data.success) {
            output.innerHTML = formatMessage(data.explanation);
        } else {
            output.innerHTML = '❌ Error explaining code. Please try again.';
        }
    } catch (error) {
        output.innerHTML = '❌ Connection error. Please try again.';
        console.error('Explain error:', error);
    }
}

// Quick start tips
function showQuickTips() {
    const tips = [
        "💡 Start with Python Basics if you're new to programming",
        "💡 Use the AI Tutor anytime you're stuck",
        "💡 Practice regularly with the Exercise Generator",
        "💡 Don't hesitate to ask 'why' - understanding is key!"
    ];

    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    console.log(randomTip);
}

// Initialize
showQuickTips();
