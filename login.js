async function login() {
  try {
    const res = await fetch('https://matrix.org/_matrix/client/r0/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'm.login.password',
        user: this.username,
        password: this.password
      })
    });

    const data = await res.json();
    if (data.access_token) {
      this.accessToken = data.access_token;
      this.userId = data.user_id;
      localStorage.setItem('matrix_token', data.access_token);
      localStorage.setItem('matrix_user', data.user_id);
      await this.fetchRoomsWithNames();
      await this.fetchMessages();
    } else {
      this.error = 'Login failed';
    }
  } catch (e) {
    this.error = 'Network error';
  }
}

function logout() {
  localStorage.clear();
  this.accessToken = '';
  this.userId = '';
  this.rooms = [];
  this.messages = [];
}
