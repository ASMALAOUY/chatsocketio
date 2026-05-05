const socket = io();

// ── Éléments DOM ─────────────────────────────────────────────
const chatForm          = document.getElementById('chat-form');
const chatMessages      = document.getElementById('chat-messages');
const roomName          = document.getElementById('room-name');
const userList          = document.getElementById('users');
const joinForm          = document.getElementById('join-form');
const joinContainer     = document.getElementById('join-container');
const chatContainer     = document.querySelector('.chat-container');
const leaveBtn          = document.getElementById('leave-btn');
const roomSelect        = document.getElementById('room');
const customRoomContainer = document.getElementById('custom-room-container');
const customRoomInput   = document.getElementById('customRoom');
const msgInput          = document.getElementById('msg');
const typingIndicator   = document.getElementById('typing-indicator');

let username = '';
let room = '';

// ── Salon personnalisé ───────────────────────────────────────
roomSelect.addEventListener('change', () => {
  if (roomSelect.value === 'custom') {
    customRoomContainer.style.display = 'block';
    customRoomInput.focus();
  } else {
    customRoomContainer.style.display = 'none';
  }
});

// ── Connexion ────────────────────────────────────────────────
joinForm.addEventListener('submit', (e) => {
  e.preventDefault();
  username = e.target.elements.username.value.trim();
  if (!username) return;

  if (roomSelect.value === 'custom') {
    room = customRoomInput.value.trim();
    if (!room) { alert('Veuillez entrer un nom de salon'); return; }
  } else {
    room = roomSelect.value;
  }

  joinContainer.style.display = 'none';
  chatContainer.style.display = 'block';
  socket.emit('joinRoom', { username, room });
});

// ── Déconnexion ──────────────────────────────────────────────
leaveBtn.addEventListener('click', () => {
  socket.emit('leaveRoom');
  chatContainer.style.display = 'none';
  joinContainer.style.display = 'block';
  chatMessages.innerHTML = '';
  typingIndicator.textContent = '';
});

// ── Envoi de message ─────────────────────────────────────────
chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const msg = msgInput.value.trim();
  if (!msg) return;
  socket.emit('chatMessage', msg);
  msgInput.value = '';
  msgInput.focus();
});

// ── Indicateur de frappe ─────────────────────────────────────
let typingTimer;

msgInput.addEventListener('input', () => {
  socket.emit('typing');
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => socket.emit('stopTyping'), 1000);
});

// ── Fonctions d'affichage ────────────────────────────────────
function outputMessage(message) {
  const div = document.createElement('div');
  div.classList.add('message');
  if (message.isPrivate) {
    div.classList.add('private-message');
  } else if (message.username === 'Système') {
    div.classList.add('system-message');
  }
  div.innerHTML = `
    <p class="meta">${message.username} <span>${message.time}</span></p>
    <p class="text">${message.text}</p>
  `;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function updateRoomName(r) { roomName.innerText = r; }

function updateUserList(users) {
  userList.innerHTML = users.map(u => `<li>👤 ${u.username}</li>`).join('');
}

// ── Écouteurs Socket.IO ──────────────────────────────────────
socket.on('message', (message) => outputMessage(message));

socket.on('roomUsers', ({ room, users }) => {
  updateRoomName(room);
  updateUserList(users);
});

socket.on('userTyping', (user) => {
  typingIndicator.textContent = `✏️ ${user} est en train d'écrire...`;
});

socket.on('userStopTyping', () => {
  typingIndicator.textContent = '';
});

socket.on('connect_error', () => {
  alert('Erreur de connexion au serveur. Veuillez réessayer.');
});