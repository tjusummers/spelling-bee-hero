import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { stopSpeaking } from '../lib/speech.js';

export default function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    stopSpeaking();
  }, [pathname]);

  return (
    <div className="app">
      <header className="site-header">
        <NavLink to="/" className="brand">
          <span aria-hidden="true">🐝</span> Spelling Bee Hero
        </NavLink>
        <nav className="site-nav" aria-label="Main">
          <NavLink to="/" end>Levels</NavLink>
          <NavLink to="/practice">Practice</NavLink>
          <NavLink to="/bee">Spelling bee</NavLink>
          <NavLink to="/review">Review</NavLink>
          <NavLink to="/progress">My progress</NavLink>
        </nav>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">Built for young spellers on the road to the big bee. 🐝</footer>
    </div>
  );
}
