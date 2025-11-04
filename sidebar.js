async function fetchRoomsWithNames() {
  const res = await fetch('https://matrix.org/_matrix/client/r0/joined_rooms', {
    headers: { 'Authorization': `Bearer ${this.accessToken}` }
  });
  const data = await res.json();
  if (data.joined_rooms) {
    const roomsData = await Promise.all(
      data.joined_rooms.map(async id => {
        const nameRes = await fetch(`https://matrix.org/_matrix/client/r0/rooms/${id}/state/m.room.name`, {
          headers: { 'Authorization': `Bearer ${this.accessToken}` }
        });
        const nameData = await nameRes.json();
        return { roomId: id, name: nameData.name || id };
      })
    );
    this.rooms = roomsData;
    if (!this.roomId && this.rooms.length) this.roomId = this.rooms[0].roomId;
  }
}

async function createRoom() {
  if (!this.newRoomName.trim()) return;
  const res = await fetch('https://matrix.org/_matrix/client/r0/createRoom', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name: this.newRoomName.trim(), preset: 'public_chat' })
  });
  const data = await res.json();
  if (data.room_id) {
    this.newRoomName = '';
    await this.fetchRoomsWithNames();
  }
}

function switchRoom(id) {
  this.roomId = id;
  this.fetchMessages();
}
