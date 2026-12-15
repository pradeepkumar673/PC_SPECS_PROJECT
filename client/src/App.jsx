import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { attachGlobalSakugaDelegation } from './components/ui/sakugaFXBridge.js';
import { ToastProvider } from './components/ui/Toast.jsx';
import { ErrorBoundary } from './components/ui/ErrorBoundary.jsx';
import { AnimePageTransitionProvider } from './components/fx/AnimePageTransition.jsx';
import { ToriiShrineIntroProvider } from './components/fx/ToriiShrineIntro.jsx';
import { InteractiveSiteBlossoms } from './components/fx/InteractiveSiteBlossoms.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { Loading } from './components/ui/Loading.jsx';

const GameLibraryPage = lazy(() =>
  import('./pages/GameLibraryPage.jsx').then((m) => ({ default: m.GameLibraryPage }))
);
const GameDetailPage = lazy(() =>
  import('./pages/GameDetailPage.jsx').then((m) => ({ default: m.GameDetailPage }))
);
const HardwarePage = lazy(() =>
  import('./pages/HardwarePage.jsx').then((m) => ({ default: m.HardwarePage }))
);
const LaptopOverviewPage = lazy(() =>
  import('./pages/LaptopOverviewPage.jsx').then((m) => ({ default: m.LaptopOverviewPage }))
);
const CommunityBenchmarksPage = lazy(() =>
  import('./pages/CommunityBenchmarksPage.jsx').then((m) => ({
    default: m.CommunityBenchmarksPage,
  }))
);
const CompatibilityResultPage = lazy(() =>
  import('./pages/CompatibilityResultPage.jsx').then((m) => ({
    default: m.CompatibilityResultPage,
  }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage.jsx').then((m) => ({ default: m.AccountPage }))
);
const DesignSystemPage = lazy(() =>
  import('./pages/DesignSystemPage.jsx').then((m) => ({ default: m.DesignSystemPage }))
);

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
