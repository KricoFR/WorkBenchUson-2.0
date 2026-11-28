import { Link } from "react-router-dom";
import { Terminal } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link
          to="/"
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-100 hover:text-indigo-400 transition"
        >
          <Terminal className="w-5 h-5 text-indigo-500" />
          <span>LCC-Chan</span>
        </Link>

        <Link
          to="/"
          className="text-sm font-medium text-slate-400 hover:text-slate-100 transition"
        >
          Subforos
        </Link>
      </div>
    </header>
  );
}