import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from '../../App';
import { getProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../../services/productsApi';
import { plushies } from '../../data/plushies.mock';

jest.mock("../../services/session", () => ({ readSession: async () => true }));

jest.mock('../../services/productsApi', () => ({
  getProducts: jest.fn(), getProduct: jest.fn(), createProduct: jest.fn(),
  updateProduct: jest.fn(), deleteProduct: jest.fn(),
}));

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = jest.fn();
  window.history.replaceState({}, '', '/gestion/productos');
  getProducts.mockResolvedValue(plushies);
});

function fillForm(name = 'Peluche de prueba', price = '19990') {
  fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('Precio en CLP'), { target: { value: price } });
}

test('crea desde la ruta nueva y vuelve a gestionar después del POST', async () => {
  createProduct.mockResolvedValue({ id: 'nuevo' });
  render(<App />);
  fireEvent.click(await screen.findByRole('link', { name: 'Crear producto' }));
  await screen.findByLabelText('Nombre');
  fillForm();
  fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }));
  expect(await screen.findByRole('heading', { name: 'Gestionar productos' })).toBeInTheDocument();
  expect(createProduct).toHaveBeenCalledWith({
    name: 'Peluche de prueba', price: 19990, image: '/assets/plushies/faust.webp',
  });
});

test('la ruta de edición carga el ID y envía el precio actualizado con PUT', async () => {
  getProduct.mockResolvedValue(plushies[0]);
  updateProduct.mockResolvedValue({ ...plushies[0], price: 20000 });
  render(<App />);
  fireEvent.click(await screen.findByRole('link', { name: 'Editar Peluche de Faust' }));
  expect(await screen.findByDisplayValue('Peluche de Faust')).toBeInTheDocument();
  fillForm('Peluche de Faust', '20000');
  fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }));
  await screen.findByRole('heading', { name: 'Gestionar productos' });
  expect(updateProduct).toHaveBeenCalledWith('faust', expect.objectContaining({ price: 20000 }));
});

test('elimina solo después de la confirmación y vuelve a solicitar el catálogo', async () => {
  deleteProduct.mockResolvedValue();
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Eliminar Peluche de Faust' }));
  expect(deleteProduct).not.toHaveBeenCalled();
  const confirmation = screen.getByRole('region', { name: 'Confirmación de eliminación' });
  getProducts.mockResolvedValue(plushies.filter(product => product.id !== 'faust'));
  fireEvent.click(within(confirmation).getByRole('button', { name: 'Confirmar eliminación' }));
  expect(await screen.findByText('Peluche de Faust eliminado.')).toBeInTheDocument();
  expect(deleteProduct).toHaveBeenCalledWith('faust');
  await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(3));
});

test('muestra el error HTTP y permite corregir el formulario sin perder los valores', async () => {
  createProduct.mockRejectedValue({ userMessage: 'El precio debe ser mayor que cero.' });
  window.history.replaceState({}, '', '/gestion/productos/nuevo');
  render(<App />);
  await screen.findByLabelText('Nombre');
  fillForm();
  fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('El precio debe ser mayor que cero.');
  expect(screen.getByLabelText('Nombre')).toHaveValue('Peluche de prueba');
  expect(screen.getByRole('button', { name: 'Guardar producto' })).toBeEnabled();
});

test('un ID inexistente muestra el error y evita editar un formulario vacío', async () => {
  getProduct.mockRejectedValue({ userMessage: 'El producto solicitado ya no existe.' });
  window.history.replaceState({}, '', '/gestion/productos/missing/editar');
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent('El producto solicitado ya no existe.');
  expect(screen.queryByRole('button', { name: 'Guardar producto' })).not.toBeInTheDocument();
});
