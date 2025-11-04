async function sendMessage() {
  if (!this.newMessage.trim()) return;
  const msg = this.newMessage.trim();
  this.newMessage = '';

  const res = await fetch(`https://matrix.org/_matrix/client/r0/rooms/${this.roomId}/send/m.room.message`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ msgtype: 'm.text', body: msg })
  });

  const data = await res.json();
  if (data.event_id) {
    this.messages.push({ id: data.event_id, sender: this.userId, body: msg });
  }
}

async function fetchMessages() {
  if (!this.roomId) return;
  const res = await fetch(`https://matrix.org/_matrix/client/r0/rooms/${this.roomId}/messages?dir=b`, {
    headers: { 'Authorization': `Bearer ${this.accessToken}` }
  });
  const data = await res.json();
  if (data.chunk) {
    this.messages = data.chunk
      .filter(m => m.type === 'm.room.message')
      .map(m => ({ id: m.event_id, sender: m.sender, body: m.content.body }))
      .reverse();
  }
}

function getRoomName(id) {
  const r = this.rooms.find(r => r.roomId === id);
  return r ? r.name : 'Room';
}

function chatApp() {
  return {
    username: '',
    password: '',
    accessToken: localStorage.getItem('matrix_token') || '',
    userId: localStorage.getItem('matrix_user') || '',
    roomId: '',
    rooms: [],
    messages: [],
    newRoomName: '',
    newMessage: '',
    error: '',
    login,
    logout,
    fetchRoomsWithNames,
    createRoom,
    sendMessage,
    fetchMessages,
    switchRoom,
    getRoomName,
    init() {
      if (this.accessToken) this.fetchRoomsWithNames();
    }
  };
}
