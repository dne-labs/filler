import { AudioLines } from 'lucide-react';

export default function Logo() {
  return (
    <a className="brand" href="#top" aria-label="Filler home">
      <span className="brand-mark">
        <AudioLines size={18} />
      </span>
      <span>
        filler<span className="brand-dot">.</span>
      </span>
    </a>
  );
}
