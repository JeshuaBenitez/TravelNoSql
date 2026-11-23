import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AccessibleToast, DemoBanner, MockupFooter, TopNavbar } from './components/MockupChrome';
import { getCart } from './api/client';
import { ScreenId, ViewportMode } from './data/mockupsData';
import { AlojamientosScreen } from './screens/AlojamientosScreen';
import { CarritoScreen } from './screens/CarritoScreen';
import { DetalleAlojamientoScreen } from './screens/DetalleAlojamientoScreen';
import { InicioScreen } from './screens/InicioScreen';
import { RecomendacionesScreen } from './screens/RecomendacionesScreen';

const DEMO_USER_ID = 'user-001';

function useViewport(): ViewportMode {
  const [viewport, setViewport] = useState<ViewportMode>(() =>
    window.matchMedia('(max-width: 640px)').matches ? 'mobile' : 'desktop',
  );
  useEffect(() => {
    const media = window.matchMedia('(max-width: 640px)');
    const update = () => setViewport(media.matches ? 'mobile' : 'desktop');
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return viewport;
}

function screenFromPath(pathname: string): ScreenId {
  if (pathname.startsWith('/alojamientos/')) return 'detalle';
  if (pathname === '/alojamientos') return 'alojamientos';
  if (pathname === '/recomendaciones') return 'recomendaciones';
  if (pathname === '/carrito') return 'carrito';
  return 'inicio';
}

function DetailRoute({ viewport, onNavigate, onShowToast }: {
  viewport: ViewportMode;
  onNavigate: (screen: ScreenId, accommodationId?: string) => void;
  onShowToast: (message: string) => void;
}) {
  const { id = 'acc-001' } = useParams();
  return <DetalleAlojamientoScreen viewport={viewport} uiState="normal" accommodationId={id} onChangeUiState={() => undefined} onNavigate={onNavigate} onShowToast={onShowToast} />;
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const viewport = useViewport();
  const activeScreen = screenFromPath(location.pathname);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = useCallback(async () => {
    try {
      const response = await getCart(DEMO_USER_ID);
      setCartCount(response.cart.items.length);
    } catch {
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    void refreshCartCount();
    window.addEventListener('travelnosql:cart-changed', refreshCartCount);
    return () => window.removeEventListener('travelnosql:cart-changed', refreshCartCount);
  }, [refreshCartCount]);

  const handleNavigate = (screen: ScreenId, accommodationId?: string) => {
    const target: Partial<Record<ScreenId, string>> = {
      inicio: '/', alojamientos: '/alojamientos', detalle: accommodationId ? `/alojamientos/${accommodationId}` : '/alojamientos', recomendaciones: '/recomendaciones', carrito: '/carrito',
    };
    const path = target[screen];
    if (path) navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <DemoBanner viewport={viewport} />
      <TopNavbar activeScreen={activeScreen} onNavigate={handleNavigate} viewport={viewport} cartCount={cartCount} />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<InicioScreen viewport={viewport} onNavigate={handleNavigate} />} />
          <Route path="/alojamientos" element={<AlojamientosScreen viewport={viewport} uiState="normal" onChangeUiState={() => undefined} onNavigate={handleNavigate} />} />
          <Route path="/alojamientos/:id" element={<DetailRoute viewport={viewport} onNavigate={handleNavigate} onShowToast={setToastMessage} />} />
          <Route path="/recomendaciones" element={<RecomendacionesScreen viewport={viewport} uiState="normal" onChangeUiState={() => undefined} />} />
          <Route path="/carrito" element={<CarritoScreen viewport={viewport} uiState="normal" onChangeUiState={() => undefined} onNavigate={handleNavigate} onShowToast={setToastMessage} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <MockupFooter onNavigate={handleNavigate} viewport={viewport} />
      {toastMessage ? <AccessibleToast message={toastMessage} onClose={() => setToastMessage(null)} /> : null}
    </div>
  );
}
