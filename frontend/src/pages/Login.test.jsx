import { render, fireEvent, screen } from '@testing-library/react';
import App from '../App';
import { login, readSession, logout } from '../services/session';

jest.mock('../services/session', () => ({
  login: jest.fn(), readSession: jest.fn(), logout: jest.fn(),
}));
jest.mock('../services/productsApi', () => ({ getProducts: async () => [] }));

beforeEach(() => {
  window.scrollTo = jest.fn();
  window.history.replaceState({}, '', '/gestion/productos');
  readSession.mockResolvedValue(false);
});

test.each(['/gestion/productos', '/gestion/productos/nuevo', '/gestion/productos/faust/editar'])(
  'bloquea %s sin sesión', async path => {
    window.history.replaceState({}, '', path);
    render(<App />);
    expect(await screen.findByLabelText('Contraseña')).toHaveAttribute('type', 'password');
    expect(window.location.pathname).toBe('/login');
    expect(screen.queryByText('Guardar producto')).not.toBeInTheDocument();
  }
);

test('bloquea el envío vacío', async () => {
  render(<App />);
  fireEvent.click(await screen.findByText('Ingresar'));
  expect(screen.getByRole('alert')).toHaveTextContent('Completa');
  expect(login).not.toHaveBeenCalled();
});

async function submit() {
  fireEvent.change(await screen.findByLabelText('Usuario'), { target: { value: 'admin' } });
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'prueba' } });
  fireEvent.click(screen.getByText('Ingresar'));
}

test('un 401 limpia la contraseña', async () => {
  login.mockRejectedValue({ response: { status: 401 } });
  render(<App />);
  await submit();
  expect(await screen.findByRole('alert')).toHaveTextContent('incorrectos');
  expect(screen.getByLabelText('Contraseña')).toHaveValue('');
});

test('iniciar y cerrar la sesión cambia el acceso a gestión', async () => {
  login.mockResolvedValue(true);
  logout.mockResolvedValue();
  render(<App />);
  await submit();
  expect(await screen.findByText('Gestionar productos')).toBeInTheDocument();
  fireEvent.click(screen.getByText('Salir'));
  expect(await screen.findByText('Ingresar')).toBeInTheDocument();
  expect(logout).toHaveBeenCalled();
});
