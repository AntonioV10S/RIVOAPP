import { ViteReactSSG } from 'vite-react-ssg';
import { routes } from './routes';
import './styles/globals.css';

export const createRoot = ViteReactSSG(
  { routes, basename: '/' },
  ({ router, isClient }) => {
    // Punto de extensión por si más adelante se necesita algo al
    // montar (analytics, etc). Se deja vacío a propósito.
  }
);
