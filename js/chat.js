const API_URL = 'https://backend-vsc1.onrender.com/api/support';

let currentScreenshot = null;
let sessionId = null;

// Générer ou récupérer un ID de session unique
function getSessionId() {
    let id = localStorage.getItem('chat_session_id');
    if (!id) {
        id = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('chat_session_id', id);
    }
    return id;
}

// Sauvegarder un message
async function saveMessage(sender, message) {
    try {
        await fetch(`${API_URL}/save-message`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sessionId: sessionId,
                sender: sender,
                message: message,
                userName: localStorage.getItem('user_name'),
                userEmail: localStorage.getItem('user_email')
            })
        });
    } catch (error) {
        console.error('Error saving message:', error);
    }
}

// Charger l'historique
async function loadChatHistory() {
    try {
        const response = await fetch(`${API_URL}/history/${sessionId}`);
        const data = await response.json();
        
        if (data.messages && data.messages.length > 0) {
            data.messages.forEach(msg => {
                addMessage(msg.message, msg.sender);
            });
            addMessage('Welcome back! How can I help you today?', 'bot');
        } else {
            addMessage('Hello! How can I help you today?', 'bot');
        }
    } catch (error) {
        addMessage('Hello! How can I help you today?', 'bot');
    }
}

// Demander le nom
function askUserName() {
    const userName = localStorage.getItem('user_name');
    if (!userName) {
        setTimeout(() => {
            const name = prompt('Please enter your name:');
            if (name && name.trim()) {
                localStorage.setItem('user_name', name.trim());
            }
        }, 1000);
    }
}

// DOM Elements
const supportButton = document.getElementById('supportButton');
const chatWindow = document.getElementById('chatWindow');
const closeChat = document.getElementById('closeChat');
const sendBtn = document.getElementById('sendBtn');
const userMessage = document.getElementById('userMessage');
const captureScreenshotBtn = document.getElementById('captureScreenshotBtn');
const uploadFileBtn = document.getElementById('uploadFileBtn');
const fileInput = document.getElementById('fileInput');
const chatMessages = document.getElementById('chatMessages');

// Event Listeners
supportButton.addEventListener('click', () => {
    chatWindow.style.display = 'flex';
    supportButton.style.display = 'none';
});

closeChat.addEventListener('click', () => {
    chatWindow.style.display = 'none';
    supportButton.style.display = 'flex';
});

sendBtn.addEventListener('click', sendMessage);
userMessage.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

captureScreenshotBtn.addEventListener('click', captureScreenshot);
uploadFileBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileUpload);

// ========== UPLOAD FICHIER ==========
function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    currentScreenshot = file;
    const reader = new FileReader();
    reader.onload = function(ev) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user';
        
        // Avatar
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        const userName = localStorage.getItem('user_name') || 'U';
        avatar.textContent = userName.charAt(0).toUpperCase();
        
        // Contenu avec image
        const content = document.createElement('div');
        content.className = 'message-content';
        const img = document.createElement('img');
        img.src = ev.target.result;
        img.style.maxWidth = '200px';
        img.style.maxHeight = '150px';
        img.style.borderRadius = '8px';
        img.style.cursor = 'pointer';
        img.onclick = () => window.open(ev.target.result);
        content.appendChild(img);
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        sendImageForAnalysis();
    };
    reader.readAsDataURL(file);
    fileInput.value = '';
}
// === COLLER UNE IMAGE (Ctrl+V) ===
chatWindow.addEventListener('paste', async (e) => {
    const items = e.clipboardData.items;
    
    for (const item of items) {
        if (item.type.indexOf('image') !== -1) {
            const blob = item.getAsFile();
            if (blob) {
                currentScreenshot = new File([blob], 'paste_image.png', { type: 'image/png' });
                
                // Afficher l'image collée
                const reader = new FileReader();
                reader.onload = function(ev) {
                    const messageDiv = document.createElement('div');
                    messageDiv.className = 'message user';
                    
                    // Avatar
                    const avatar = document.createElement('div');
                    avatar.className = 'message-avatar';
                    const userName = localStorage.getItem('user_name') || 'U';
                    avatar.textContent = userName.charAt(0).toUpperCase();
                    
                    // Contenu avec image
                    const content = document.createElement('div');
                    content.className = 'message-content';
                    const img = document.createElement('img');
                    img.src = ev.target.result;
                    img.style.maxWidth = '200px';
                    img.style.maxHeight = '150px';
                    img.style.borderRadius = '8px';
                    img.style.cursor = 'pointer';
                    img.onclick = () => window.open(ev.target.result);
                    content.appendChild(img);
                    
                    messageDiv.appendChild(avatar);
                    messageDiv.appendChild(content);
                    chatMessages.appendChild(messageDiv);
                    chatMessages.scrollTop = chatMessages.scrollHeight;
                    
                    // Analyse automatique
                    sendImageForAnalysis();
                };
                reader.readAsDataURL(blob);
                
                e.preventDefault();
                break;
            }
        }
    }
});

// ========== CAPTURE D'ECRAN ==========
async function captureScreenshot() {
    try {
        // Ouvre la sélection de capture (choix de la zone)
        const stream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: false
        });
        
        const track = stream.getVideoTracks()[0];
        const imageCapture = new ImageCapture(track);
        const bitmap = await imageCapture.grabFrame();
        track.stop();
        
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext('2d').drawImage(bitmap, 0, 0);
        
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        currentScreenshot = new File([blob], 'screenshot.png', { type: 'image/png' });
        
        // Afficher la capture
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user';
        
        // Avatar
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        const userName = localStorage.getItem('user_name') || 'U';
        avatar.textContent = userName.charAt(0).toUpperCase();
        
        // Contenu avec image
        const content = document.createElement('div');
        content.className = 'message-content';
        const img = document.createElement('img');
        img.src = canvas.toDataURL();
        img.style.maxWidth = '200px';
        img.style.maxHeight = '150px';
        img.style.borderRadius = '8px';
        img.style.cursor = 'pointer';
        img.onclick = () => window.open(canvas.toDataURL());
        content.appendChild(img);
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // ANALYSE AUTOMATIQUE
        await sendImageForAnalysis();
        
    } catch (error) {
        console.error('Screenshot error:', error);
        addMessage('Capture annulée ou échec.', 'bot');
    }
}

// ========== ANALYSE AUTOMATIQUE DE L'IMAGE ==========
async function sendImageForAnalysis() {
    if (!currentScreenshot) return;
    
    showTypingIndicator();
    
    try {
        const formData = new FormData();
        formData.append('screenshot', currentScreenshot);
        formData.append('message', 'Analyse de capture');
        
        const response = await fetch(API_URL, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        hideTypingIndicator();
        
        if (data.success && data.solution) {
            addMessage(data.solution, 'bot');
            await saveMessage('bot', data.solution);
        } else if (data.message) {
            addMessage(data.message, 'bot');
            await saveMessage('bot', data.message);
        } else {
            addMessage('Aucune solution trouvée. Ticket créé.', 'bot');
        }
        
    } catch (error) {
        hideTypingIndicator();
        addMessage('Erreur réseau. Vérifiez le backend.', 'bot');
    }
    
    currentScreenshot = null;
}

// ========== ENVOI DE MESSAGE TEXTE ==========
async function sendMessage() {
    const message = userMessage.value.trim();
    
    if (!message && !currentScreenshot) return;
    
    if (message) {
        addMessage(message, 'user');
        await saveMessage('user', message);
    }
    
    userMessage.value = '';
    showTypingIndicator();
    
    try {
        const formData = new FormData();
        if (message) formData.append('message', message);
        if (currentScreenshot) formData.append('screenshot', currentScreenshot);
        
        const response = await fetch(API_URL, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        hideTypingIndicator();
        
        if (data.success && data.solution) {
            addMessage(data.solution, 'bot');
            await saveMessage('bot', data.solution);
        } else if (data.message) {
            addMessage(data.message, 'bot');
            await saveMessage('bot', data.message);
        } else {
            addMessage('Aucune solution trouvée. Ticket créé.', 'bot');
        }
        
    } catch (error) {
        hideTypingIndicator();
        addMessage('Erreur réseau. Vérifiez le backend.', 'bot');
    }
    
    currentScreenshot = null;
}

// ========== AFFICHER UN MESSAGE ==========
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    // Avatar
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    
    if (sender === 'user') {
        // Avatar utilisateur - initiale du nom ou icône
        const userName = localStorage.getItem('user_name') || 'U';
        avatar.textContent = userName.charAt(0).toUpperCase();
    } else {
        // Avatar bot
        avatar.textContent = '🤖';
    }
    
    // Contenu du message
    const content = document.createElement('div');
    content.className = 'message-content';
    
    // URLs cliquables
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const formattedText = text.replace(urlRegex, function(url) {
        return `<a href="${url}" target="_blank" style="color: #007bff; text-decoration: underline;">${url}</a>`;
    });
    
    content.innerHTML = formattedText.replace(/\n/g, '<br>');
    
    // Assembler
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'message bot typing-indicator';
    indicator.id = 'typingIndicator';
    indicator.innerHTML = '...';
    chatMessages.appendChild(indicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

// Initialisation
sessionId = getSessionId();
loadChatHistory();
askUserName();