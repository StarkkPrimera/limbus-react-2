import api from './apiClient';

export async function getProducts(signal) {
  const response = await api.get('/products', { signal });
  return response.data;
}

export async function getProduct(id, signal) {
  const response = await api.get('/products/' + encodeURIComponent(id), { signal });
  return response.data;
}

export async function createProduct(product) {
  const response = await api.post('/products', product);
  return response.data;
}

export async function updateProduct(id, product) {
  const response = await api.put('/products/' + encodeURIComponent(id), product);
  return response.data;
}

export async function deleteProduct(id) {
  await api.delete('/products/' + encodeURIComponent(id));
}
