import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Menu, X } from 'lucide-react';
import Logo from './logo';

export default function Header() {
  const [scrolled, setScrolled] = useState(false),
    [open, setOpen] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner">
        <Logo />
        <nav className={open ? 'nav-links open' : 'nav-links'}>
          <a href="#system" onClick={() => setOpen(false)}>
            The system
          </a>
          <a href="#controls" onClick={() => setOpen(false)}>
            Controls
          </a>
          <a href="#transcribe" onClick={() => setOpen(false)}>
            Transcribe
          </a>
          <a href="#simulation" onClick={() => setOpen(false)}>
            Simulation
          </a>
        </nav>
        <div className="nav-actions">
          <a
            className="nav-github"
            href="https://github.com/dne-labs/filler"
            target="_blank"
            rel="noreferrer"
          >
            View on GitHub <ArrowUpRight size={14} />
          </a>
          <a className="nav-cta" href="#simulation">
            Explore the demo <ArrowRight size={15} />
          </a>
        </div>
        <button
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
