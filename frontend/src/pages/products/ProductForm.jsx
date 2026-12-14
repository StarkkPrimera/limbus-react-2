import { useEffect, useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { createProduct, getProduct, updateProduct } from '../../services/productsApi';

const emptyForm = { name: '', price: '', image: '/assets/plushies/faust.webp' };

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { reloadProducts } = useApp();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(Boolean(id));
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setLoadFailed(false);
    setForm(emptyForm);
    setLoading(Boolean(id));
    if (id) {
      getProduct(id, controller.signal)
        .then(product => {
          if (!controller.signal.aborted) {
            setForm({ name: product.name, price: String(product.price), image: product.image });
          }
        })
        .catch(failure => {
          if (!controller.signal.aborted) {
            setLoadFailed(true);
            setError(failure.userMessage || 'No se pudo cargar el producto.');
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }
    return () => controller.abort();
  }, [id]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = { name: form.name.trim(), price: Number(form.price), image: form.image.trim() };
    if (!payload.name || !payload.image || !Number.isFinite(payload.price) || payload.price <= 0) {
      setError('Completa nombre e imagen e ingresa un precio mayor que cero.');
      return;
    }
    if (payload.name.length > 120 || payload.image.length > 500 ||
        !/^\d{1,10}(\.\d{1,2})?$/.test(form.price)) {
      setError('Revisa los largos y usa hasta 10 enteros y dos decimales en el precio.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (id) await updateProduct(id, payload);
      else await createProduct(payload);
      reloadProducts();
      navigate('/gestion/productos');
    } catch (failure) {
      setError(failure.userMessage || 'No se pudo guardar el producto.');
    } finally {
      setSaving(false);
    }
  }

  return <section className="product-form-page">
    <Link to="/gestion/productos">Volver a productos</Link>
    <h1 className="mt-3">{id ? 'Editar producto' : 'Crear producto'}</h1>
    {error && <Alert variant="danger">{error}</Alert>}
    {loading ? <p role="status">Cargando producto…</p>
      : loadFailed ? null : <Form className="panel" onSubmit={handleSubmit}>
          <fieldset disabled={saving}>
            <Form.Group className="mb-3" controlId="product-name">
              <Form.Label>Nombre</Form.Label>
              <Form.Control name="name" autoComplete="off" placeholder="Peluche de Faust" value={form.name} onChange={handleChange} required maxLength={120} />
            </Form.Group>
            <Form.Group className="mb-3" controlId="product-price">
              <Form.Label>Precio en CLP</Form.Label>
              <Form.Control type="number" name="price" autoComplete="off" placeholder="19990" value={form.price} onChange={handleChange}
                required min="0.01" max="9999999999.99" step="0.01" />
            </Form.Group>
            <Form.Group className="mb-3" controlId="product-image">
              <Form.Label>Ruta de imagen</Form.Label>
              <Form.Control name="image" autoComplete="off" placeholder="/assets/plushies/faust.webp" value={form.image} onChange={handleChange} required maxLength={500} />
              <Form.Text>Ejemplo /assets/plushies/faust.webp</Form.Text>
            </Form.Group>
            <Button type="submit">{saving ? 'Guardando…' : 'Guardar producto'}</Button>
          </fieldset>
        </Form>}
  </section>;
}
