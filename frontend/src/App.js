import { AppProvider } from './context/AppContext';
import { SessionProvider } from './context/SessionContext';
import AppRoutes from './app/routes';

export default function App() {
  return <AppProvider><SessionProvider><AppRoutes /></SessionProvider></AppProvider>;
}
