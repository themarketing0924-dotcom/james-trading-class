// 첫 화면 배경: 흘러가는 신호 차트 (설명용 그림, 실제 시세 아님)
(function(){
  const cv = document.getElementById('herobg');
  const g = cv.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STEP = 18, SPEED = 38; // 봉 간격(px), 초당 이동(px)
  let W = 0, H = 0, visible = false, raf = 0;
  const wave = i => Math.sin(i * .13) * .62 + Math.sin(i * .37 + 1.3) * .2 + Math.sin(i * .89) * .07;
  // 파동의 바닥과 꼭지에 신호 표시
  const turn = i => wave(i) < wave(i - 1) && wave(i) <= wave(i + 1) && wave(i) < -.45 ? 'buy'
                  : wave(i) > wave(i - 1) && wave(i) >= wave(i + 1) && wave(i) > .45 ? 'sell' : '';
  const Y = v => H * .5 - v * H * .3;
  function size(){
    const d = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    draw(4000);
  }
  function draw(t){
    g.clearRect(0, 0, W, H);
    const shift = t / 1000 * SPEED, first = Math.floor(shift / STEP), count = Math.ceil(W / STEP) + 3;
    g.lineWidth = 1; g.strokeStyle = 'rgba(120,140,220,.16)';
    for (let y = H * .1; y < H; y += H * .13) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (let x = -(shift % 90); x < W; x += 90) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    const pts = [];
    for (let n = -1; n < count; n++) {
      const i = first + n, x = n * STEP - (shift % STEP), o = wave(i - 1), c = wave(i), up = c >= o;
      const col = up ? '#ff4f61' : '#3d8bff';
      g.strokeStyle = g.fillStyle = col; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x, Y(Math.max(o, c) + .07)); g.lineTo(x, Y(Math.min(o, c) - .07)); g.stroke();
      g.fillRect(x - 5, Y(Math.max(o, c)), 10, Math.max(3, Math.abs(Y(o) - Y(c))));
      pts.push([x, Y((wave(i - 2) + wave(i - 1) + c + wave(i + 1) + wave(i + 2)) / 5), i]);
    }
    g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    g.strokeStyle = '#a56bff'; g.lineWidth = 2.5; g.shadowColor = '#a56bff'; g.shadowBlur = 14; g.stroke(); g.shadowBlur = 0;
    g.font = '700 15px -apple-system,"Apple SD Gothic Neo",sans-serif'; g.textAlign = 'center';
    pts.forEach(([x, , i]) => {
      const kind = turn(i); if (!kind) return;
      const buy = kind === 'buy', y = Y(wave(i) + (buy ? -.2 : .2)), col = buy ? '#ff5d6c' : '#4da3ff';
      g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 18;
      g.beginPath(); g.moveTo(x, y + (buy ? -11 : 11)); g.lineTo(x + 10, y + (buy ? 8 : -8)); g.lineTo(x - 10, y + (buy ? 8 : -8)); g.fill();
      const ring = (t / 900 + i) % 1;
      g.shadowBlur = 0; g.strokeStyle = col; g.lineWidth = 2; g.globalAlpha = 1 - ring;
      g.beginPath(); g.arc(x, y, 10 + ring * 20, 0, 7); g.stroke(); g.globalAlpha = 1;
      g.fillText(buy ? '매수' : '매도', x, y + (buy ? 30 : -18));
    });
  }
  function loop(t){ draw(t); if (visible) raf = requestAnimationFrame(loop); }
  new ResizeObserver(size).observe(cv);
  if (!reduce) new IntersectionObserver(es => {
    const now = es[0].isIntersecting;
    if (now === visible) return;
    visible = now; cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(loop);
  }).observe(cv);
})();
