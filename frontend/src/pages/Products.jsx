import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Alert, Button } from 'react-bootstrap';
import ProductGrid from '../components/products/ProductGrid';

export default function Products() {
  const { addToCart, cartCount, products, productsLoading, productsError, reloadProducts } = useApp();
  const [lastAdded, setLastAdded] = useState('');

  function handleAdd(id) {
    addToCart(id);
    setLastAdded(products.find(product => product.id === id).name);
  }

  return <>
    <h1>Tienda de peluches</h1>
    <p className="muted">Catálogo de demostración de Limbus Company. Precios en CLP.</p>
    <p role="status" className="shop-status muted">
      {lastAdded && `${lastAdded} agregado al carrito. Unidades en el carrito: ${cartCount}.`}
    </p>
    {productsLoading ? <p role="status">Cargando catálogo desde la API…</p> : productsError
      ? <Alert variant="danger">{productsError}{' '}
          <Button variant="outline-secondary" onClick={reloadProducts}>Reintentar</Button>
        </Alert>
      : products.length === 0 ? <p>El catálogo está vacío.</p>
        : <ProductGrid items={products} onAdd={handleAdd} />}
  </>;
}
