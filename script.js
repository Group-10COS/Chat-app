// ── Storage key ──
const STORAGE_KEY = 'chatbox_messages';

// ── Current active user (A or B) ──
let currentUser = 'A';

// ── User info lookup ──
const users = {
  A: { name: 'User A', initial: 'A', colorClass: 'a' },
  B: { name: 'User B', initial: 'B', colorClass: 'b' }
};

// ── Get all messages from localStorage ──
function getMessages() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

// ── Save messages array to localStorage ──
function saveMessages(msgs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs));
}

// ── Format a timestamp into HH:MM ──
function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ── Format a timestamp into a readable date label ──
function formatDate(ts) {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

// ── Render all messages to the screen ──
function renderMessages() {
  const container = document.getElementById('messages');
  const emptyState = document.getElementById('emptyState');
  const msgs = getMessages();

  // Show or hide empty state
  if (msgs.length === 0) {
    // Remove all message elements but keep the emptyState in the DOM
    Array.from(container.children).forEach(function(child) {
      if (child.id !== 'emptyState') child.remove();
    });
    emptyState.style.display = 'flex';
    return;
  }

  // Hide empty state and clear old message elements
  emptyState.style.display = 'none';
  Array.from(container.children).forEach(function(child) {
    if (child.id !== 'emptyState') child.remove();
  });

  var lastDate = null;
  var lastSender = null;

  msgs.forEach(function(msg) {
    var msgDate = formatDate(msg.timestamp);

    // Insert a date divider if the date changed
    if (msgDate !== lastDate) {
      var divider = document.createElement('div');
      divider.className = 'date-divider';
      divider.textContent = msgDate;
      container.appendChild(divider);
      lastDate = msgDate;
      lastSender = null; // reset grouping on new date
    }

    var isSent = (msg.sender === currentUser);
    var sameSender = (msg.sender === lastSender);
    var user = users[msg.sender];

    // Row
    var row = document.createElement('div');
    row.className = 'msg-row ' + (isSent ? 'sent' : 'received') + (sameSender ? ' same-sender' : '');

    // Avatar
    var avatarDiv = document.createElement('div');
    avatarDiv.className = 'msg-avatar ' + user.colorClass + (sameSender ? ' hidden' : '');
    avatarDiv.textContent = user.initial;

    // Bubble wrapper
    var bubbleWrap = document.createElement('div');
    bubbleWrap.className = 'bubble-wrap';

    // Bubble text
    var bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = msg.text;

    // Timestamp
    var time = document.createElement('div');
    time.className = 'time';
    time.textContent = formatTime(msg.timestamp);

    bubbleWrap.appendChild(bubble);
    bubbleWrap.appendChild(time);
    row.appendChild(avatarDiv);
    row.appendChild(bubbleWrap);
    container.appendChild(row);

    lastSender = msg.sender;
  });

  // Scroll to the latest message
  container.scrollTop = container.scrollHeight;
}

// ── Send a message ──
function sendMessage() {
  var input = document.getElementById('msgInput');
  var text = input.value.trim();

  if (!text) return; // do nothing if input is empty

  var msgs = getMessages();
  msgs.push({
    sender: currentUser,
    text: text,
    timestamp: Date.now()
  });
  saveMessages(msgs);

  input.value = '';
  input.style.height = 'auto';
  renderMessages();
}

// ── Send on Enter key (Shift+Enter = new line) ──
function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

// ── Auto-resize the textarea as user types ──
function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 100) + 'px';
}

// ── Switch between User A and User B ──
function switchUser() {
  currentUser = (currentUser === 'A') ? 'B' : 'A';

  var user = users[currentUser];
  var otherName = users[currentUser === 'A' ? 'B' : 'A'].name;

  document.getElementById('headerAvatar').textContent = user.initial;
  document.getElementById('headerAvatar').className = 'avatar ' + user.colorClass;
  document.getElementById('headerName').textContent = user.name;
  document.getElementById('headerSub').textContent = 'Chatting as ' + user.name;
  document.getElementById('switchBtn').textContent = 'Switch to ' + otherName;

  renderMessages();
}

// ── Clear all messages ──
function clearChat() {
  if (confirm('Clear all messages? This cannot be undone.')) {
    localStorage.removeItem(STORAGE_KEY);
    renderMessages();
  }
}

// ── Run on page load ──
renderMessages();
