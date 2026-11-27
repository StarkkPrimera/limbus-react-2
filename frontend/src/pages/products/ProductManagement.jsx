import { useState } from 'react';
import { Alert, Button, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { deleteProduct } from '../../services/productsApi';
import { formatPrice } from '../../data/plushies.mock';

export default function ProductManagement() {
  const { products, productsLoading, productsError, reloadProducts } = useApp();
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleDelete() {
    setDeleting(true);
    setError('');
    try {
      await deleteProduct(selected.id);
      setMessage(selected.name + ' eliminado.');
      setSelected(null);
      reloadProducts();
    } catch (failure) {
      setError(failure.userMessage || 'No se pudo eliminar el producto.');
    } finally {
      setDeleting(false);
    }
  }

  return <>
    <div className="section-heading">
      <h1>Gestionar productos</h1>
      <Button as={Link} role="link" to="/gestion/productos/nuevo">Crear producto</Button>
    </div>
    {message && <Alert variant="success" role="status">{message}</Alert>}
    {error && <Alert variant="danger">{error}</Alert>}
    {selected && <div className="panel mb-3" role="region" aria-label="Confirmación de eliminación">
      <p>¿Eliminar {selected.name} del catálogo?</p>
      <div className="d-flex gap-2">
        <Button variant="danger" disabled={deleting} onClick={handleDelete}>
          {deleting ? 'Eliminando…' : 'Confirmar eliminación'}
        </Button>
        <Button variant="outline-secondary" disabled={deleting} onClick={() => setSelected(null)}>Cancelar</Button>
      </div>
    </div>}
    {productsLoading ? <p role="status">Cargando productos…</p>
      : productsError ? <Alert variant="danger">{productsError}{' '}
          <Button variant="outline-secondary" onClick={reloadProducts}>Reintentar</Button>
        </Alert>
      : products.length === 0 ? <p>El catálogo está vacío. Puedes crear un producto.</p>
        : <Table responsive className="management-table">
          <thead><tr><th>Producto</th><th>Precio</th><th>Acciones</th></tr></thead>
          <tbody>{products.map(product => <tr key={product.id}>
            <td>{product.name}</td>
            <td>{formatPrice(product.price)}</td>
            <td><div className="d-flex flex-wrap gap-2">
              <Button as={Link} role="link" variant="outline-secondary"
                to={'/gestion/productos/' + encodeURIComponent(product.id) + '/editar'}
                aria-label={'Editar ' + product.name}>Editar</Button>
              <Button variant="outline-danger" disabled={deleting}
                onClick={() => { setSelected(product); setError(''); setMessage(''); }}
                aria-label={'Eliminar ' + product.name}>Eliminar</Button>
            </div></td>
          </tr>)}</tbody>
        </Table>}
  </>;
}
