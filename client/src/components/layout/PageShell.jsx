import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';

export function PageShell({ children, className = '' }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#12100e] text-[#f2e8d2]">
      <Navbar />
      <main id="main-content" className={`flex-1 ${className}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
