/**
 * DEV ONLY. Renders each 3D scene at a fixed size and POSTs a WebP poster to the dev server
 * (see posterWriter in vite.config.ts), which writes it into public/posters/.
 * Usage: npm run dev → open http://localhost:5173/papa-masala-kent/?capture=1
 */
import { useEffect, useRef, useState } from 'react';
import TruckScene from '../three/TruckScene';
import BurgerScene from '../three/BurgerScene';
import PedestalScene from '../three/PedestalScene';
import { business, type Favorite } from '../content/business';

type Job =
  | { kind: 'truck'; name: string; w: number; h: number; layer: 'full' | 'bg' | 'truck'; og?: boolean }
  | { kind: 'burger'; name: string; w: number; h: number; progress: number }
  | { kind: 'dish'; name: string; w: number; h: number; id: Favorite['id'] };

const JOBS: Job[] = [
  { kind: 'truck', name: 'hero-wide.webp', w: 1600, h: 900, layer: 'bg' },
  { kind: 'truck', name: 'hero-wide-truck.webp', w: 1600, h: 900, layer: 'truck' },
  { kind: 'truck', name: 'hero-tall.webp', w: 800, h: 960, layer: 'bg' },
  { kind: 'truck', name: 'hero-tall-truck.webp', w: 800, h: 960, layer: 'truck' },
  { kind: 'truck', name: 'og-image.jpg', w: 1200, h: 630, layer: 'full', og: true },
  { kind: 'burger', name: 'burger-exploded.webp', w: 720, h: 720, progress: 0 },
  { kind: 'burger', name: 'burger-stacked.webp', w: 720, h: 720, progress: 1 },
  ...business.favorites.map((f) => ({ kind: 'dish' as const, name: `dish-${f.id}.webp`, w: 640, h: 640, id: f.id })),
];

async function post(name: string, blob: Blob) {
  await fetch(`/__poster?name=${name}`, { method: 'POST', body: blob });
}

async function compositeOG(canvas: HTMLCanvasElement): Promise<Blob> {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 630;
  const g = c.getContext('2d')!;
  g.drawImage(canvas, 0, 0, 1200, 630);
  await document.fonts.load("96px 'Rozha One'");
  await document.fonts.load("24px 'Bungee'");
  // tailgate-plate logo, left side
  const x = 70, y = 150, w = 560, h = 260;
  g.fillStyle = '#FFA41B';
  g.strokeStyle = '#1C1530';
  g.lineWidth = 4;
  for (let cx = x + 20; cx < x + w; cx += 36) {
    for (const cy of [y, y + h]) {
      g.beginPath();
      g.arc(cx, cy, 17, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  }
  g.fillStyle = '#1F4FBF';
  g.lineWidth = 6;
  g.beginPath();
  g.roundRect(x, y, w, h, 28);
  g.fill();
  g.stroke();
  g.setLineDash([12, 8]);
  g.strokeStyle = '#FFC93C';
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(x + 16, y + 16, w - 32, h - 32, 18);
  g.stroke();
  g.setLineDash([]);
  g.textAlign = 'center';
  g.font = "92px 'Rozha One'";
  const tx = x + w / 2, ty = y + 150;
  g.fillStyle = '#1C1530';
  g.fillText('PAPA MASALA', tx + 7, ty + 7);
  g.fillStyle = '#D7261E';
  g.fillText('PAPA MASALA', tx + 4, ty + 4);
  g.lineWidth = 9;
  g.strokeStyle = '#1C1530';
  g.lineJoin = 'round';
  g.strokeText('PAPA MASALA', tx, ty);
  g.fillStyle = '#FFF4E0';
  g.fillText('PAPA MASALA', tx, ty);
  g.font = "26px 'Bungee'";
  g.fillStyle = '#FFC93C';
  g.fillText('INDIAN STREET FOOD', tx, y + 205);
  g.font = "22px 'Bungee'";
  g.fillStyle = '#1C1530';
  g.fillText('KENT, WA', tx, y + h + 60);
  return new Promise((res) => c.toBlob((b) => res(b!), 'image/jpeg', 0.86));
}

export default function CaptureHarness() {
  const [i, setI] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const job = JOBS[i];
  const scrollRef = useRef(0);
  const tiltRef = useRef({ x: 0, y: 0 });
  const progressRef = useRef(0);
  const yawRef = useRef(0.5);
  if (job?.kind === 'burger') progressRef.current = job.progress;

  const onReady = (canvas: HTMLCanvasElement) => {
    window.setTimeout(async () => {
      let blob: Blob;
      if (job.kind === 'truck' && job.og) blob = await compositeOG(canvas);
      else blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/webp', job.kind === 'truck' ? 0.8 : 0.85));
      await post(job.name, blob);
      setLog((l) => [...l, `${job.name} ${(blob.size / 1024).toFixed(0)} KB`]);
      setI((n) => n + 1);
    }, 2600);
  };

  useEffect(() => {
    document.title = job ? `capturing ${job.name}` : 'capture done';
  }, [job]);

  return (
    <div style={{ padding: 16, fontFamily: 'monospace' }}>
      <pre id="capture-log">{log.join('\n')}{!job ? '\nDONE' : ''}</pre>
      {job && (
        <div key={job.name} style={{ width: job.w, height: job.h, position: 'relative', background: job.kind === 'truck' && job.layer === 'truck' ? 'transparent' : undefined }}>
          {job.kind === 'truck' && <TruckScene capture layer={job.layer} scrollRef={scrollRef} tiltRef={tiltRef} onReady={onReady} />}
          {job.kind === 'burger' && <BurgerScene capture showLabels={false} progressRef={progressRef} yawRef={yawRef} onReady={onReady} />}
          {job.kind === 'dish' && <PedestalScene capture id={job.id} spin={false} onReady={onReady} />}
        </div>
      )}
    </div>
  );
}
