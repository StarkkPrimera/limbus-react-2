import { AxiosError } from 'axios';
import api from './apiClient';
import { getProducts, getProduct, createProduct, updateProduct, deleteProduct } from './productsApi';

beforeEach(() => {
  api.defaults.adapter = jest.fn(config => Promise.resolve({
    data: { id: 'test' }, status: 200, statusText: 'OK', headers: {}, config,
  }));
});

test('el servicio usa GET, POST, PUT y DELETE con la ruta correspondiente', async () => {
  const product = { name: 'Prueba', price: 2000, image: '/assets/plushies/faust.webp' };
  await getProducts();
  await getProduct('test');
  await createProduct(product);
  await updateProduct('test', product);
  await deleteProduct('test');
  const requests = api.defaults.adapter.mock.calls.map(([config]) => [config.method, config.url]);
  expect(requests).toEqual([
    ['get', '/products'], ['get', '/products/test'], ['post', '/products'],
    ['put', '/products/test'], ['delete', '/products/test'],
  ]);
  expect(JSON.parse(api.defaults.adapter.mock.calls[2][0].data)).toEqual(product);
});

test('el interceptor de solicitud declara que acepta JSON', async () => {
  await getProducts();
  expect(api.defaults.adapter.mock.calls[0][0].headers.Accept).toBe('application/json');
});

test('el interceptor conserva el rechazo y agrega los errores de validación', async () => {
  const error = new AxiosError('400', 'ERR_BAD_REQUEST', {}, null, {
    status: 400, data: { errors: { price: 'Precio inválido.' } },
  });
  api.defaults.adapter.mockRejectedValue(error);
  await expect(createProduct({})).rejects.toMatchObject({
    userMessage: 'Precio inválido.', response: { status: 400 },
  });
});

test('el interceptor explica cuando el backend está desconectado', async () => {
  api.defaults.adapter.mockRejectedValue(new AxiosError('Network Error', 'ERR_NETWORK'));
  await expect(getProducts()).rejects.toMatchObject({
    userMessage: 'No se pudo conectar con la API. Revisa que el backend esté iniciado.',
  });
});

test('el interceptor convierte un 404 en un mensaje para la interfaz', async () => {
  api.defaults.adapter.mockRejectedValue(new AxiosError('404', 'ERR_BAD_REQUEST', {}, null, { status: 404 }));
  await expect(getProduct('missing')).rejects.toMatchObject({
    userMessage: 'El producto solicitado ya no existe.',
  });
});
