import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';

export function PageShell({ children, transparentHeader = false, className = '' }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#14231B] text-[#FAF6EC]">
      <Navbar transparentOverHero={transparentHeader} />
      <main id="main-content" className={`flex-1 ${className}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
