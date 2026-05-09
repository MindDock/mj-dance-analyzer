import { NavLink } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export function Header() {
  return (
    <header className="app-header">
      <NavLink to="/" className="brand">
        <span className="brand-mark">
          <Sparkles size={16} />
        </span>
        <div className="brand-text">
          <span className="brand-title">MJ STUDIO</span>
          <span className="brand-sub">Motion Capture Atelier</span>
        </div>
      </NavLink>
      <nav className="app-nav">
        <NavLink to="/" end>Stage</NavLink>
        <NavLink to="/library">Catalog</NavLink>
        <NavLink to="/studio">Live Studio</NavLink>
      </nav>
      <div className="header-cta">
        <span className="kbd">SHIFT</span>
        <span>+</span>
        <span className="kbd">L</span>
        <span className="header-cta-label">to enter Live Studio</span>
      </div>
    </header>
  );
}
