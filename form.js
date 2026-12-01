// 세 랜딩페이지 공통 신청 처리
(function(){
  const CAFE = 'https://cafe.naver.com/sv800';
  // 신청 뒤 카페 가입 안내 버튼
  const cafeButton = form => {
    if (form.querySelector('[data-cafe]')) return;
    const a = document.createElement('a');
    a.href = CAFE; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('data-cafe', '');
    a.textContent = '다음 단계: 네이버 카페 가입 신청 (인증 후 열람)';
    a.style.cssText = 'display:block;margin-top:12px;text-align:center;background:#03c75a;color:#fff;border-radius:980px;padding:15px 18px;font-weight:700;font-size:16px;text-decoration:none';
    form.appendChild(a);
  };
  const url = window.LEAD_ENDPOINT || '';
  const online = url.indexOf('https://script.google.com/') === 0;
  document.querySelectorAll('form[data-lead]').forEach(form => {
    const btn = form.querySelector('button[type=submit]');
    const note = form.querySelector('[data-note]');
    let msg = form.querySelector('[data-msg]');
    form.noValidate = true;
    if (!online) {
      btn.textContent = '문자로 신청 보내기';
      if (note) note.textContent = '문자 앱에서 [보내기]를 눌러야 접수됩니다.';
    }
    const say = t => { msg.hidden = false; msg.textContent = t; };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      msg.hidden = true;
      const f = form.elements;
      const data = {
        name: f.name.value.trim(),
        phone: f.phone.value.replace(/\D/g, ''),
        exp: f.exp ? f.exp.value : '',
        worry: f.worry ? f.worry.value : '',
        agree: f.agree.checked,
        marketing: !!(f.marketing && f.marketing.checked),
        page: form.dataset.lead,
        website: f.website ? f.website.value : ''
      };
      if (data.name.length < 2) return say('이름을 입력해 주세요.');
      if (!/^01[016789]\d{7,8}$/.test(data.phone)) return say('휴대폰 번호를 확인해 주세요. (예: 010-1234-5678)');
      if (!data.agree) return say('개인정보 수집·이용에 동의해 주세요.');
      if (!online) {
        const text = '[BNBG 12/5 무료 특별강의 신청]\n이름: ' + data.name + '\n연락처: ' + data.phone +
          (data.exp ? '\n경험: ' + data.exp : '') + (data.worry ? '\n고민: ' + data.worry : '') +
          '\n광고 수신: ' + (data.marketing ? '동의' : '미동의');
        say('아직 접수 전입니다. 문자 앱에서 [보내기]를 눌러 주세요.\n앱이 열리지 않으면 텔레그램 t.me/armytrader_james 로 아래 내용을 보내 주세요.\n\n' + text);
        cafeButton(form);
        location.href = 'sms:01033037214?&body=' + encodeURIComponent(text);
        return;
      }
      const label = btn.textContent;
      btn.disabled = true; btn.textContent = '신청 중…';
      try {
        const res = await fetch(url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(data)});
        const out = await res.json();
        if (!out.ok) throw new Error('rejected');
        form.reset();
        [...form.children].forEach(el => { if (el !== msg) el.style.display = 'none'; });
        say('✅ 신청이 접수되었습니다.\n수업 전에 줌 링크를 문자로 보내드립니다.');
        cafeButton(form);
      } catch (err) {
        say('접수하지 못했습니다. 잠시 후 다시 누르거나 텔레그램 t.me/armytrader_james 로 알려 주세요.');
        btn.disabled = false; btn.textContent = label;
      }
    });
  });
})();
