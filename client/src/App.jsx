import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast.jsx';
import { HomePreviewPage } from './pages/HomePreviewPage.jsx';
import { DesignSystemPage } from './pages/DesignSystemPage.jsx';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<HomePreviewPage />} />
          <Route path="/design-system" element={<DesignSystemPage />} />
          <Route path="*" element={<HomePreviewPage />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
