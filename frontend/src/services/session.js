import api from './apiClient';

export async function readSession() {
  const { data } = await api.get('/session');
  api.defaults.headers.common['X-CSRF-TOKEN'] = data.csrf;
  return data.admin;
}

export async function login(username, password) {
  await readSession();
  await api.post('/login', new URLSearchParams({ username, password }));
  // El servidor renueva el token al autenticar al usuario.
  return readSession();
}

export async function logout() {
  await readSession();
  await api.post('/logout');
  delete api.defaults.headers.common['X-CSRF-TOKEN'];
}
