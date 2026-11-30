// 입체 캔들 차트 애니메이션 (설명용 그림, 실제 시세 아님)
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 34;
  const price = i => Math.sin(i * .19 - 1.9) * 70 + Math.sin(i * .71) * 16 + i * 2.2 - 40;
  const data = Array.from({length:N}, (_, i) => {
    const o = price(i), c = price(i + 1);
    return {o, c, h: Math.max(o, c) + 9 + (i * 7 % 11), l: Math.min(o, c) - 9 - (i * 5 % 13)};
  });
  const marks = [{i:3, t:'매수', col:'#ff5d6c', below:true}, {i:17, t:'다이아몬드', col:'#6fe3ff'}, {i:27, t:'매도', col:'#4da3ff'}];

  document.querySelectorAll('canvas[data-chart3d]').forEach(cv => {
    const g = cv.getContext('2d'), quiet = cv.dataset.chart3d === 'quiet';
    let W = 0, H = 0, visible = false, raf = 0, born = 0;
    function size(){
      const d = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      if (reduce || !visible) draw(4000);
    }
    function draw(t){
      g.clearRect(0, 0, W, H);
      const yaw = reduce ? -.38 : -.38 + Math.sin(t / 3600) * .26, pitch = .24;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const s = Math.min(W / 840, H / 400);
      const P = (x, y, z) => {
        const rx = x * cy - z * sy, rz = x * sy + z * cy;
        const ry = y * cp + rz * sp, d = rz * cp - y * sp;
        const k = 900 / (900 + d) * s;
        return [W / 2 + rx * k, H / 2 - ry * k + 10];
      };
      const poly = (pts, fill, stroke) => {
        g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
        if (fill) { g.fillStyle = fill; g.fill(); }
        if (stroke) { g.strokeStyle = stroke; g.stroke(); }
      };
      const line = (a, b, col, w) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
      // 바닥 격자
      for (let x = -360; x <= 360; x += 60) line(P(x, -140, -90), P(x, -140, 110), 'rgba(120,140,220,.22)', 1);
      for (let z = -90; z <= 110; z += 40) line(P(-360, -140, z), P(360, -140, z), 'rgba(120,140,220,.22)', 1);
      const grow = reduce ? N : Math.min(N, (t - born) / 70);
      const X = i => -330 + i * 20;
      const order = data.map((_, i) => i).sort((a, b) => sy < 0 ? a - b : b - a);
      for (const i of order) {
        if (i >= grow) continue;
        const k = data[i], up = k.c >= k.o;
        const a = Math.min(1, grow - i), lo = Math.min(k.o, k.c), hi = lo + Math.max(4, Math.abs(k.c - k.o)) * a;
        const x0 = X(i) - 6.5, x1 = X(i) + 6.5, z0 = -9, z1 = 9;
        const front = up ? '#ff4f61' : '#3182f6', side = up ? '#a8222f' : '#1552a8', top = up ? '#ff96a0' : '#8cc0ff';
        line(P(X(i), k.l, 0), P(X(i), k.h, 0), front, 1.5);
        const sx = sy < 0 ? x1 : x0;
        poly([P(sx, lo, z0), P(sx, lo, z1), P(sx, hi, z1), P(sx, hi, z0)], side);
        poly([P(x0, hi, z0), P(x1, hi, z0), P(x1, hi, z1), P(x0, hi, z1)], top);
        poly([P(x0, lo, z0), P(x1, lo, z0), P(x1, hi, z0), P(x0, hi, z0)], front);
      }
      // 흐름선
      g.beginPath();
      data.forEach((k, i) => { if (i >= grow) return; const p = P(X(i), (k.o + k.c) / 2 + 34, 40); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); });
      g.strokeStyle = 'rgba(165,107,255,.85)'; g.lineWidth = 3; g.shadowColor = '#a56bff'; g.shadowBlur = 16; g.stroke(); g.shadowBlur = 0;
      if (quiet) return;
      g.font = '700 ' + Math.max(12, 17 * s) + 'px -apple-system,"Apple SD Gothic Neo",sans-serif'; g.textAlign = 'center';
      marks.forEach(m => {
        if (grow < m.i + 2) return;
        const k = data[m.i], bob = reduce ? 0 : Math.sin(t / 420 + m.i) * 4;
        const p = P(X(m.i), m.below ? k.l - 24 : k.h + 24, 0), y = p[1] + bob, r = Math.max(7, 10 * s);
        g.fillStyle = m.col; g.shadowColor = m.col; g.shadowBlur = 18;
        poly(m.t === '다이아몬드' ? [[p[0], y - r * 1.3], [p[0] + r, y], [p[0], y + r * 1.3], [p[0] - r, y]]
          : m.below ? [[p[0], y - r], [p[0] + r, y + r], [p[0] - r, y + r]] : [[p[0], y + r], [p[0] + r, y - r], [p[0] - r, y - r]], m.col);
        g.shadowBlur = 0;
        g.fillText(m.t, p[0], m.below ? y + r + 22 * s + 4 : y - r - 12);
      });
    }
    function loop(t){ if (!born) born = t; draw(t); if (visible) raf = requestAnimationFrame(loop); }
    new IntersectionObserver(es => {
      const now = es[0].isIntersecting;
      if (now === visible) return;
      visible = now; cancelAnimationFrame(raf);
      if (reduce) draw(4000); else if (visible) { born = 0; raf = requestAnimationFrame(loop); }
    }).observe(cv);
    new ResizeObserver(size).observe(cv);
  });
})();
