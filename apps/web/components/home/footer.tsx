import { ArrowUpRight } from 'lucide-react';
import Logo from './logo';

export default function Footer() {
  return (
    <footer className="site-footer">
      <Logo />
      <span>Voice inference, in flow.</span>
      <div>
        <a href="#system">System</a>
        <a href="#controls">Controls</a>
        <a href="#simulation">Simulator</a>
        <a href="https://github.com/dne-labs/filler" target="_blank" rel="noreferrer">
          GitHub <ArrowUpRight size={12} />
        </a>
      </div>
      <small>© 2026 DNE Labs · Scheduler simulation, not ASR inference.</small>
    </footer>
  );
}
