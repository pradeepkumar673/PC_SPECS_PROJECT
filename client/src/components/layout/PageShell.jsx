import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';
import { AmbientCloudLayer } from '../fx/AmbientCloudLayer.jsx';

export function PageShell({ children, transparentHeader = false, className = '' }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#14231B] text-[#FAF6EC]">
      <AmbientCloudLayer />
      <Navbar transparentOverHero={transparentHeader} />
      <main id="main-content" className={`relative z-[1] flex-1 ${className}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
