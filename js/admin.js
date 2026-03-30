const API_URL = 'http://localhost:3000/api';

let currentTab = 'problems';

// DOM Elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabs = document.querySelectorAll('.tab-content');
const addProblemBtn = document.getElementById('addProblemBtn');
const modal = document.getElementById('problemModal');
const closeModal = modal.querySelector('.close');
const problemForm = document.getElementById('problemForm');

// Event Listeners
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        switchTab(tab);
    });
});

addProblemBtn.addEventListener('click', () => {
    document.getElementById('modalTitle').textContent = 'Add New Problem';
    problemForm.reset();
    document.getElementById('problemId').value = '';
    modal.style.display = 'flex';
});

closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

problemForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const problemId = document.getElementById('problemId').value;
    const data = {
        title: document.getElementById('title').value,
        keywords: document.getElementById('keywords').value,
        error_code: document.getElementById('errorCode').value,
        description: document.getElementById('description').value,
        solution: document.getElementById('solution').value,
        category: document.getElementById('category').value
    };
    
    const url = problemId ? 
        `${API_URL}/admin/problems/${problemId}` : 
        `${API_URL}/admin/problems`;
    
    const method = problemId ? 'PUT' : 'POST';
    
    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            modal.style.display = 'none';
            loadProblems();
        } else {
            alert('Failed to save problem');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Network error');
    }
});

function switchTab(tab) {
    currentTab = tab;
    
    tabBtns.forEach(btn => {
        if (btn.dataset.tab === tab) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    tabs.forEach(tabContent => {
        tabContent.classList.remove('active');
    });
    
    document.getElementById(`${tab}-tab`).classList.add('active');
    
    // Load data based on tab
    switch(tab) {
        case 'problems':
            loadProblems();
            break;
        case 'tickets':
            loadTickets();
            break;
        case 'logs':
            loadLogs();
            break;
        case 'stats':
            loadStats();
            break;
    }
}

async function loadProblems() {
    try {
        const response = await fetch(`${API_URL}/admin/problems`);
        const problems = await response.json();
        
        const container = document.getElementById('problemsList');
        container.innerHTML = problems.map(problem => `
            <div class="problem-card">
                <h3>${problem.title}</h3>
                <p><strong>Error Code:</strong> ${problem.error_code || 'N/A'}</p>
                <p><strong>Keywords:</strong> ${problem.keywords}</p>
                <p><strong>Description:</strong> ${problem.description || 'N/A'}</p>
                <p><strong>Solution:</strong> ${problem.solution.substring(0, 100)}...</p>
                <div class="problem-actions">
                    <button class="edit-btn" onclick="editProblem(${problem.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteProblem(${problem.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading problems:', error);
    }
}

async function loadLogs() {
    try {
        const response = await fetch(`${API_URL}/admin/logs`);
        const logs = await response.json();
        
        const container = document.getElementById('logsList');
        container.innerHTML = logs.map(log => `
            <div class="ticket-card">
                <p><strong>User:</strong> ${log.user_message.substring(0, 100)}</p>
                <p><strong>Response:</strong> ${log.response ? log.response.substring(0, 100) : 'N/A'}</p>
                <p><strong>Matched Problem:</strong> ${log.matched_problem_title || 'None'}</p>
                <p><strong>Ticket:</strong> ${log.ticket_id ? `#${log.ticket_id}` : 'No ticket'}</p>
                <p><strong>Response Time:</strong> ${log.response_time_ms}ms</p>
                <p><strong>Created:</strong> ${new Date(log.created_at).toLocaleString()}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading logs:', error);
    }
}

async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/admin/stats`);
        const stats = await response.json();
        
        const container = document.getElementById('statsDisplay');
        container.innerHTML = `
            <div class="stat-card">
                <h3>Total Tickets</h3>
                <div class="stat-number">${stats.totalTickets}</div>
            </div>
            <div class="stat-card">
                <h3>Open Tickets</h3>
                <div class="stat-number">${stats.openTickets}</div>
            </div>
            <div class="stat-card">
                <h3>Knowledge Base</h3>
                <div class="stat-number">${stats.totalProblems}</div>
                <div>Solutions Available</div>
            </div>
            <div class="stat-card">
                <h3>Avg Response Time</h3>
                <div class="stat-number">${Math.round(stats.avgResponseTime)}ms</div>
            </div>
            <div class="stat-card">
                <h3>System Health</h3>
                <div class="stat-number" style="color: #28a745;">${stats.systemHealth}</div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

window.editProblem = async (id) => {
    try {
        const response = await fetch(`${API_URL}/admin/problems`);
        const problems = await response.json();
        const problem = problems.find(p => p.id === id);
        
        if (problem) {
            document.getElementById('modalTitle').textContent = 'Edit Problem';
            document.getElementById('problemId').value = problem.id;
            document.getElementById('title').value = problem.title;
            document.getElementById('keywords').value = problem.keywords;
            document.getElementById('errorCode').value = problem.error_code || '';
            document.getElementById('description').value = problem.description || '';
            document.getElementById('solution').value = problem.solution;
            document.getElementById('category').value = problem.category || '';
            modal.style.display = 'flex';
        }
    } catch (error) {
        console.error('Error loading problem:', error);
    }
};

window.deleteProblem = async (id) => {
    if (confirm('Are you sure you want to delete this problem?')) {
        try {
            const response = await fetch(`${API_URL}/admin/problems/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadProblems();
            } else {
                alert('Failed to delete problem');
            }
        } catch (error) {
            console.error('Error deleting problem:', error);
            alert('Network error');
        }
    }
};

async function loadSessions() {
    try {
        const response = await fetch(`${API_URL}/sessions`);
        const sessions = await response.json();
        
        const container = document.getElementById('sessionsList');
        if (!container) {
            // Créer le conteneur s'il n'existe pas
            const sessionsTab = document.getElementById('sessions-tab');
            if (sessionsTab) {
                sessionsTab.innerHTML = '<div id="sessionsList"></div>';
            }
        }
        
        const sessionsContainer = document.getElementById('sessionsList');
        sessionsContainer.innerHTML = sessions.map(session => `
            <div class="session-card" onclick="viewSessionMessages('${session.session_id}')">
                <h3>Session #${session.id}</h3>
                <p><strong>User:</strong> ${session.user_name || 'Anonymous'}</p>
                <p><strong>Email:</strong> ${session.user_email || 'N/A'}</p>
                <p><strong>First message:</strong> ${session.first_message ? session.first_message.substring(0, 50) : 'N/A'}</p>
                <p><strong>Messages:</strong> ${session.message_count}</p>
                <p><strong>Last activity:</strong> ${new Date(session.last_activity).toLocaleString()}</p>
                <p><strong>Created:</strong> ${new Date(session.created_at).toLocaleString()}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading sessions:', error);
    }
}

window.viewSessionMessages = async (sessionId) => {
    try {
        const response = await fetch(`${API_URL}/history/${sessionId}`);
        const data = await response.json();
        
        let messagesHtml = '<div class="messages-view">';
        messagesHtml += `<h3>Session Messages</h3>`;
        data.messages.forEach(msg => {
            messagesHtml += `
                <div class="message-item ${msg.sender}">
                    <strong>${msg.sender === 'user' ? '👤 User' : '🤖 Bot'}:</strong>
                    <p>${msg.message}</p>
                    <small>${new Date(msg.created_at).toLocaleString()}</small>
                </div>
            `;
        });
        messagesHtml += '</div>';
        
        // Afficher dans une modale
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="modal-content" style="width: 600px; max-height: 80vh; overflow-y: auto;">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                ${messagesHtml}
            </div>
        `;
        document.body.appendChild(modal);
    } catch (error) {
        console.error('Error loading messages:', error);
    }
};

// Initial load
loadProblems();