import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Cpu, Layers, Sparkles } from 'lucide-react';
import { MJ_MOVES } from '../data/mjMoves';
import { ReferenceDancer } from '../components/ReferenceDancer';

export function Landing() {
  const featured = MJ_MOVES[0];
  return (
    <div className="landing">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <Sparkles size={12} /> The MJ motion capture atelier
          </span>
          <h1>
            Decode the <em>King of Pop</em>'s body language —
            <span> down to the angle, beat, and breath.</span>
          </h1>
          <p>
            Step into a real-time motion-capture studio. Eight signature moves are reduced
            to canonical keyframes you can actually train against. We render the AR skeleton,
            extract every joint angle, and grade your camera feed against the King's silhouette.
          </p>
          <div className="hero-actions">
            <Link to="/library" className="btn-primary">
              Open the catalog <ArrowRight size={18} />
            </Link>
            <Link to="/studio" className="btn-outline">
              <Camera size={18} /> Enter live studio
            </Link>
          </div>
          <div className="hero-stats">
            <div>
              <strong>{MJ_MOVES.length}</strong>
              <span>signature moves</span>
            </div>
            <div>
              <strong>33</strong>
              <span>tracked landmarks</span>
            </div>
            <div>
              <strong>9</strong>
              <span>scored joints</span>
            </div>
            <div>
              <strong>60 fps</strong>
              <span>real-time analysis</span>
            </div>
          </div>
        </div>
        <div className="hero-stage">
          <div className="hero-stage-frame">
            <ReferenceDancer move={featured} playing showAngles />
            <div className="hero-stage-meta">
              <div>
                <span className="hero-stage-track">Now playing</span>
                <strong>{featured.name}</strong>
              </div>
              <span className="hero-stage-bpm">{featured.bpm} BPM</span>
            </div>
          </div>
          <div className="hero-stage-rail">
            {MJ_MOVES.slice(1, 5).map(m => (
              <Link key={m.id} to={`/move/${m.id}`} className="hero-stage-thumb" style={{ ['--accent' as any]: m.accent }}>
                <ReferenceDancer move={m} playing showAngles={false} />
                <span>{m.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="pillars">
        <h2 className="section-title">The technology behind every move</h2>
        <div className="pillars-grid">
          <article>
            <div className="pillar-icon"><Cpu size={20} /></div>
            <h3>MediaPipe BlazePose</h3>
            <p>33 anatomical landmarks tracked at 60 fps directly in the browser. WebGL accelerated, fully on-device.</p>
          </article>
          <article>
            <div className="pillar-icon"><Layers size={20} /></div>
            <h3>Canonical keyframes</h3>
            <p>Every move is encoded as a sequence of hand-tuned poses. Easing-interpolated to match BPM and create a true reference dancer.</p>
          </article>
          <article>
            <div className="pillar-icon"><Sparkles size={20} /></div>
            <h3>Joint-weighted scoring</h3>
            <p>Each move weights different joints — Smooth Criminal grades torso line, the Robot grades elbows. Your score reflects the move, not a generic average.</p>
          </article>
          <article>
            <div className="pillar-icon"><Camera size={20} /></div>
            <h3>Bring your own reference</h3>
            <p>Pin a YouTube performance to any move. Stack the king's silhouette beside your live feed and chase it.</p>
          </article>
        </div>
      </section>

      <section className="cta-band">
        <div>
          <h2>Pose. Compare. Iterate.</h2>
          <p>Sit at the mirror with the world's most studied dancer. Then turn your camera on.</p>
        </div>
        <Link to="/studio" className="btn-primary">
          Open Live Studio <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}
