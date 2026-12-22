import { useEffect, useRef } from 'react';

/** A light canvas network. Draws one still frame when the visitor prefers reduced motion. */
export function NeuralBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let width = 0;
    let height = 0;
    let visible = true;
    let points: { x: number; y: number; vx: number; vy: number }[] = [];

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(70, Math.floor((width * height) / 17000));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      }));
    };

    const draw = () => {
      const color = document.documentElement.dataset.theme === 'light' ? '29,78,216' : '90,170,255';
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
        }
        ctx.fillStyle = `rgba(${color},0.55)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
        for (let j = i + 1; j < points.length; j++) {
          const d = Math.hypot(p.x - points[j].x, p.y - points[j].y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(${color},${(1 - d / 130) * 0.22})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }
      if (!reduced && visible) frame = requestAnimationFrame(draw);
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      draw();
    };
    const onResize = () => {
      resize();
      restart();
    };
    // Stop animating while off screen.
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    const themed = new MutationObserver(restart);

    resize();
    seen.observe(canvas);
    themed.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      themed.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
