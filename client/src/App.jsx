import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { GameLibraryPage } from './pages/GameLibraryPage.jsx';
import { GameDetailPage } from './pages/GameDetailPage.jsx';
import { HardwarePage } from './pages/HardwarePage.jsx';
import { LaptopOverviewPage } from './pages/LaptopOverviewPage.jsx';
import { CommunityBenchmarksPage } from './pages/CommunityBenchmarksPage.jsx';
import { AccountPage } from './pages/AccountPage.jsx';
import { CompatibilityResultPage } from './pages/CompatibilityResultPage.jsx';
import { DesignSystemPage } from './pages/DesignSystemPage.jsx';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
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
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
