import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { attachGlobalSakugaDelegation } from './components/ui/sakugaFXBridge.js';
import { ToastProvider } from './components/ui/Toast.jsx';
import { ErrorBoundary } from './components/ui/ErrorBoundary.jsx';
import { AnimePageTransitionProvider } from './components/fx/AnimePageTransition.jsx';
import { ToriiShrineIntroProvider } from './components/fx/ToriiShrineIntro.jsx';
import { useToriiIntro } from './components/fx/toriiIntroContext.js';
import { InteractiveSiteBlossoms } from './components/fx/InteractiveSiteBlossoms.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { Loading } from './components/ui/Loading.jsx';

const ROUTE_IMPORTERS = {
  GameLibraryPage: () =>
    import('./pages/GameLibraryPage.jsx').then((m) => ({ default: m.GameLibraryPage })),
  GameDetailPage: () =>
    import('./pages/GameDetailPage.jsx').then((m) => ({ default: m.GameDetailPage })),
  HardwarePage: () => import('./pages/HardwarePage.jsx').then((m) => ({ default: m.HardwarePage })),
  LaptopOverviewPage: () =>
    import('./pages/LaptopOverviewPage.jsx').then((m) => ({ default: m.LaptopOverviewPage })),
  CommunityBenchmarksPage: () =>
    import('./pages/CommunityBenchmarksPage.jsx').then((m) => ({
      default: m.CommunityBenchmarksPage,
    })),
  CompatibilityResultPage: () =>
    import('./pages/CompatibilityResultPage.jsx').then((m) => ({
      default: m.CompatibilityResultPage,
    })),
  AccountPage: () => import('./pages/AccountPage.jsx').then((m) => ({ default: m.AccountPage })),
  DesignSystemPage: () =>
    import('./pages/DesignSystemPage.jsx').then((m) => ({ default: m.DesignSystemPage })),
};

const GameLibraryPage = lazy(ROUTE_IMPORTERS.GameLibraryPage);
const GameDetailPage = lazy(ROUTE_IMPORTERS.GameDetailPage);
const HardwarePage = lazy(ROUTE_IMPORTERS.HardwarePage);
const LaptopOverviewPage = lazy(ROUTE_IMPORTERS.LaptopOverviewPage);
const CommunityBenchmarksPage = lazy(ROUTE_IMPORTERS.CommunityBenchmarksPage);
const CompatibilityResultPage = lazy(ROUTE_IMPORTERS.CompatibilityResultPage);
const AccountPage = lazy(ROUTE_IMPORTERS.AccountPage);
const DesignSystemPage = lazy(ROUTE_IMPORTERS.DesignSystemPage);

function AppBackgroundPreloader() {
  const { registerHostLifecycle, markComponentsReady } = useToriiIntro();

  useEffect(() => {
    const unregister = registerHostLifecycle();
    let active = true;

    Promise.allSettled(Object.values(ROUTE_IMPORTERS).map((loadRoute) => loadRoute())).then(() => {
      if (active) markComponentsReady();
    });

    return () => {
      active = false;
      unregister();
    };
  }, [registerHostLifecycle, markComponentsReady]);

  return null;
}

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#14231B] px-4">
      <Loading label="Loading page..." />
    </div>
  );
}

export function App() {
  useEffect(() => attachGlobalSakugaDelegation(), []);

  return (
    <BrowserRouter>
      <ToastProvider>
        <ErrorBoundary>
          <ToriiShrineIntroProvider>
            <AppBackgroundPreloader />
            <InteractiveSiteBlossoms />
            <AnimePageTransitionProvider>
              <Suspense fallback={<RouteLoadingFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/games" element={<GameLibraryPage />} />
                  <Route path="/games/:slug" element={<GameDetailPage />} />
                  <Route path="/hardware" element={<HardwarePage />} />
                  <Route path="/overview" element={<LaptopOverviewPage />} />
                  <Route path="/laptops/:configurationId" element={<LaptopOverviewPage />} />
                  <Route path="/contribute" element={<CommunityBenchmarksPage />} />
                  <Route path="/evaluations/:id" element={<CompatibilityResultPage />} />
                  <Route path="/account" element={<AccountPage />} />
                  <Route path="/design-system" element={<DesignSystemPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </Suspense>
            </AnimePageTransitionProvider>
          </ToriiShrineIntroProvider>
        </ErrorBoundary>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
