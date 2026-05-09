import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { Landing } from './pages/Landing';
import { Library } from './pages/Library';
import { MoveDetail } from './pages/MoveDetail';
import { Studio } from './pages/Studio';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/library" element={<Library />} />
            <Route path="/move/:id" element={<MoveDetail />} />
            <Route path="/studio" element={<Studio />} />
            <Route path="*" element={<Landing />} />
          </Routes>
        </main>
        <footer className="app-footer">
          <div>
            <strong>MJ STUDIO</strong>
            <span>Motion capture atelier · keyframe-grade reference dancer · in-browser BlazePose</span>
          </div>
          <span className="muted">All pose tracking happens locally. No video data leaves your machine.</span>
        </footer>
      </div>
    </BrowserRouter>
  );
}
