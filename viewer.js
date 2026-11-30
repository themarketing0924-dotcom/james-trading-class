// 실제 차트 화면을 확대해 가며 보여 줍니다. at: [x, y, 보여 줄 가로폭] (원본 이미지 픽셀)
(function(){
  const sets = [
    {tab:'알파 · 원웨이', src:'images/alpha.png', w:1312, h:1960, points:[
      {chip:'전체', text:'<b>알파 · 원웨이 화면.</b> 한 방향으로 흐르는 구간을 3분봉에서 살펴봅니다.'},
      {chip:'추세 방향', at:[443,128,640], text:'<b>추세 방향 표시.</b> 화면 위에서 상승과 하락 방향을 글자와 색으로 보여 줍니다.'},
      {chip:'16시 고점', at:[165,365,430], r:46, text:'<b>고점의 아래 화살표.</b> 27,167 부근에서 아래 방향 신호가 표시된 뒤 가격이 내려간 장면입니다.'},
      {chip:'20시 고점', at:[685,725,430], r:46, text:'<b>반등 끝의 아래 화살표.</b> 올라오던 흐름이 꺾이는 자리에 표시가 나타났습니다.'},
      {chip:'매수 기준선', at:[540,1270,620], text:'<b>노란 매수 기준선.</b> 차트에 기준 가격(26,961)이 선으로 그려집니다.'},
      {chip:'P1 다이아몬드', at:[1030,1735,470], r:62, text:'<b>저점의 다이아몬드.</b> 26,870 부근에 위 화살표와 P1 다이아몬드가 함께 표시됐습니다.'}
    ]},
    {tab:'델타 · 변곡점', src:'images/delta.png', w:1290, h:1765, points:[
      {chip:'전체', text:'<b>델타 화면.</b> 그날 방향이 바뀔 수 있는 자리를 화살표로 살펴봅니다.'},
      {chip:'변동성', at:[420,50,820], text:'<b>변동성 표시.</b> 지금 시장의 움직임이 약, 중, 강 중 어디인지 위에서 확인합니다.'},
      {chip:'고점 다이아몬드', at:[167,165,430], r:64, text:'<b>고점의 다이아몬드.</b> 아래 화살표와 함께 표시된 자리입니다.'},
      {chip:'저점 화살표', at:[500,1200,520], text:'<b>저점의 빨간 화살표.</b> 내려가던 가격이 돌아서는 자리들에 표시가 나타났습니다. 이후 다시 내려간 곳도 있습니다.'},
      {chip:'P1 다이아몬드', at:[1018,1690,430], r:62, text:'<b>마지막 저점의 P1.</b> 이 화면에서는 표시 이후 가격이 크게 올랐습니다. 항상 그렇지는 않습니다.'}
    ]},
    {tab:'시간봉 · 대추세', src:'images/big-trend.png', w:368, h:600, points:[
      {chip:'큰 흐름', text:'<b>더 큰 시간 단위.</b> 며칠 동안의 큰 흐름을 먼저 봅니다.'},
      {chip:'P3 다이아몬드', at:[226,70,340], r:42, text:'<b>P3 다이아몬드.</b> 큰 시간 단위의 고점 부근에 표시된 신호입니다.'},
      {chip:'P1 다이아몬드', at:[135,520,340], text:'<b>P1 다이아몬드.</b> 큰 흐름 속의 저점 부근에 표시된 신호입니다.'}
    ]},
    {tab:'세 화면 함께', src:'images/triple.png', w:2000, h:1068, points:[
      {chip:'전체', text:'<b>한눈에 세 화면.</b> 왼쪽은 큰 흐름, 가운데는 알파, 오른쪽은 델타입니다.'},
      {chip:'가운데 · 알파', at:[755,534,720], text:'<b>가운데 알파.</b> 큰 흐름을 확인한 뒤 3분봉 흐름을 봅니다.'},
      {chip:'오른쪽 · 델타', at:[1565,534,720], text:'<b>오른쪽 델타.</b> 방향이 바뀌는 자리를 한 번 더 확인합니다.'}
    ]}
  ];
  const $ = id => document.getElementById(id);
  const viewer = $('viewer'), cam = $('cam'), shot = $('shot'), ring = $('ring'), tabs = $('tabs'), chips = $('chips'), desc = $('desc'), full = $('full');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let s = 0, n = 0, auto = !reduce, seen = false;

  function frame(){
    const set = sets[s], pt = set.points[n], fw = viewer.clientWidth, fh = viewer.clientHeight;
    let k = Math.min(fw / set.w, fh / set.h), x = (fw - set.w * k) / 2, y = (fh - set.h * k) / 2;
    if (pt.at) {
      k = fw / pt.at[2];
      const fit = (pos, size, box) => size <= box ? (box - size) / 2 : Math.min(0, Math.max(box - size, pos));
      x = fit(fw / 2 - pt.at[0] * k, set.w * k, fw);
      y = fit(fh / 2 - pt.at[1] * k, set.h * k, fh);
    }
    cam.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + k + ')';
    ring.style.opacity = pt.r ? 1 : 0;
    if (pt.r) Object.assign(ring.style, {left: pt.at[0] - pt.r + 'px', top: pt.at[1] - pt.r + 'px', width: pt.r * 2 + 'px', height: pt.r * 2 + 'px'});
  }
  function point(i){
    n = i;
    desc.innerHTML = sets[s].points[n].text;
    [...chips.children].forEach((b, j) => b.setAttribute('aria-pressed', j === n));
    frame();
  }
  function choose(i){
    s = i;
    const set = sets[s];
    shot.src = set.src; shot.width = set.w; shot.height = set.h; full.href = set.src;
    [...tabs.children].forEach((b, j) => b.setAttribute('aria-pressed', j === s));
    chips.innerHTML = '';
    set.points.forEach((p, j) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = p.chip;
      b.onclick = () => { auto = false; point(j); };
      chips.appendChild(b);
    });
    cam.style.transition = 'none'; point(0); cam.offsetWidth; cam.style.transition = '';
  }
  sets.forEach((set, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = set.tab;
    b.onclick = () => { auto = false; choose(i); };
    tabs.appendChild(b);
  });
  choose(0);
  new ResizeObserver(frame).observe(viewer);
  new IntersectionObserver(es => seen = es[0].isIntersecting, {threshold:.5}).observe(viewer);
  setInterval(() => { if (auto && seen) point((n + 1) % sets[s].points.length); }, 4500);
})();
