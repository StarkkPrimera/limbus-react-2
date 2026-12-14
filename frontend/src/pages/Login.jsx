import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Alert, Button, Form } from 'react-bootstrap';
import { useSession } from '../context/SessionContext';

export default function Login() {
  const { admin, signIn } = useSession();
  const { state } = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (admin) return <Navigate replace to={state?.from?.startsWith('/gestion/') ? state.from : '/gestion/productos'} />;
  async function submit(event) {
    event.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Completa el usuario y la contraseña.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await signIn(username.trim(), password);
    } catch (failure) {
      setError(failure.response?.status === 401 ? 'Usuario o contraseña incorrectos.' :
        'No se pudo iniciar sesión. Verifica la conexión y las cookies.');
      setPassword('');
    } finally {
      setBusy(false);
    }
  }

  return <section className="product-form-page">
    <p className="eyebrow">ADMINISTRACIÓN / CATÁLOGO</p>
    <h1>Iniciar sesión</h1>
    <p>Solo el administrador puede crear, editar o eliminar productos.</p>
    <Form className="panel" noValidate onSubmit={submit}>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form.Group controlId="username" className="mb-3">
        <Form.Label>Usuario</Form.Label>
        <Form.Control autoComplete="username" placeholder="Nombre de usuario" required
          value={username} onChange={e => setUsername(e.target.value)} />
      </Form.Group>
      <Form.Group controlId="password" className="mb-3">
        <Form.Label>Contraseña</Form.Label>
        <Form.Control type="password" autoComplete="current-password" placeholder="Tu contraseña" required
          value={password} onChange={e => setPassword(e.target.value)} />
      </Form.Group>
      <Button type="submit" disabled={busy || admin === null}>{busy ? 'Comprobando…' : 'Ingresar'}</Button>
    </Form>
  </section>;
}
