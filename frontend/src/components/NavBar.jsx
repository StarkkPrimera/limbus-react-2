import { Container, Nav, Navbar, Button, Badge } from 'react-bootstrap';
import { NavLink, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useSession } from '../context/SessionContext';
import { site } from '../data/site';

export default function NavBar() {
  const { admin, signOut } = useSession();
  const { dark, setDark, favorites, cartCount } = useApp();
  return <Navbar collapseOnSelect expand="xxl" className="site-nav" sticky="top">
    <Container>
      <Navbar.Brand as={Link} to="/" className="brand">{site.brand}<span>{' // '}</span>GUÍA</Navbar.Brand>
      <Navbar.Toggle aria-controls="main-nav" label="Abrir menú" />
      <Navbar.Collapse id="main-nav">
        <Nav className="ms-auto align-items-xxl-center gap-xxl-1">
          <Nav.Link as={NavLink} eventKey="/" to="/" end>Inicio</Nav.Link>
          <Nav.Link as={NavLink} eventKey="/personajes" to="/personajes">Personajes</Nav.Link>
          <Nav.Link as={NavLink} eventKey="/curiosidades" to="/curiosidades">Curiosidades</Nav.Link>
          <Nav.Link as={NavLink} eventKey="/favoritos" to="/favoritos">Favoritos
            {favorites.length > 0 && <>{' '}<Badge pill bg="secondary">{favorites.length}</Badge></>}
          </Nav.Link>
          <Nav.Link as={NavLink} eventKey="/contacto" to="/contacto">Contacto</Nav.Link>
          <Nav.Link as={NavLink} eventKey="/tienda" to="/tienda">Tienda</Nav.Link>
          <Nav.Link as={NavLink} eventKey="/carrito" to="/carrito">Carrito{' '}
            <Badge pill bg="secondary">{cartCount}</Badge>
          </Nav.Link>
          <Nav.Link as={NavLink} eventKey="/gestion/productos" to="/gestion/productos">Gestionar</Nav.Link>
          {admin && <Button variant="outline-danger" size="sm" onClick={signOut}>Salir</Button>}
          <Button variant="outline-secondary" size="sm" onClick={() => setDark(!dark)}>
            {dark ? 'Modo claro' : 'Modo oscuro'}
          </Button>
        </Nav>
      </Navbar.Collapse>
    </Container>
  </Navbar>;
}
