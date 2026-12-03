// 세 랜딩페이지 공통 신청 처리: 페이지의 신청폼 → 구글 폼에 저장
(function(){
  const G = window.GFORM;
  const CAFE = 'https://cafe.naver.com/sv800';
  const cafeButton = form => {
    if (form.querySelector('[data-cafe]')) return;
    const a = document.createElement('a');
    a.href = CAFE; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('data-cafe', '');
    a.textContent = '다음 단계: 네이버 카페 가입 신청 (인증 후 열람)';
    a.style.cssText = 'display:block;margin-top:12px;text-align:center;background:#03c75a;color:#fff;border-radius:980px;padding:15px 18px;font-weight:700;font-size:16px;text-decoration:none';
    form.appendChild(a);
  };
  document.querySelectorAll('form[data-lead]').forEach(form => {
    const btn = form.querySelector('button[type=submit]');
    const msg = form.querySelector('[data-msg]');
    form.noValidate = true;
    // 문장 속 텔레그램 주소는 누르면 열리는 링크로 만듭니다
    const say = t => {
      msg.hidden = false;
      msg.textContent = '';
      t.split('t.me/armytrader_james').forEach((part, i) => {
        if (i) {
          const a = document.createElement('a');
          a.href = 'https://t.me/armytrader_james'; a.target = '_blank'; a.rel = 'noopener';
          a.textContent = 't.me/armytrader_james';
          a.style.cssText = 'color:#2997ff;font-weight:700;text-decoration:underline';
          msg.appendChild(a);
        }
        msg.appendChild(document.createTextNode(part));
      });
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      msg.hidden = true;
      const f = form.elements;
      const name = f.name.value.trim().slice(0, 30);
      const phone = f.phone.value.replace(/\D/g, '');
      if (name.length < 2) return say('이름을 입력해 주세요.');
      if (!/^01[016789]\d{7,8}$/.test(phone)) return say('휴대폰 번호를 확인해 주세요. (예: 010-1234-5678)');
      if (!f.agree.checked) return say('개인정보 수집·이용에 동의해 주세요.');
      if (f.website && f.website.value) return; // 자동 입력 봇
      if (!G) return say('페이지를 새로고침한 뒤 다시 신청해 주세요.\n또는 https://forms.gle/BuTQBJLp56ixGeXs5 에서 신청할 수 있습니다.');

      const exp = f.exp ? f.exp.value : '';
      const body = new URLSearchParams();
      body.append(G.name, name);
      body.append(G.phone, phone);
      // 폼에 없는 선택지(처음입니다)는 보내면 전체가 거절되므로 고민 칸에 적습니다
      if (G.expMap[exp]) body.append(G.exp, G.expMap[exp]);
      const notes = [f.worry ? f.worry.value : '', exp && !G.expMap[exp] ? '경험: ' + exp : '', '신청페이지: ' + form.dataset.lead];
      body.append(G.worry, notes.filter(Boolean).join(' / '));
      body.append(G.consent, G.agreeText);
      if (f.marketing && f.marketing.checked) body.append(G.consent, G.marketingText);

      const label = btn.textContent;
      btn.disabled = true; btn.textContent = '신청 중…';
      try {
        // 구글 폼은 응답 내용을 읽을 수 없어, 전송 성공까지만 확인됩니다
        await fetch(G.action, { method: 'POST', mode: 'no-cors', body });
        form.reset();
        [...form.children].forEach(el => { if (el !== msg) el.style.display = 'none'; });
        say('✅ 신청서를 보냈습니다.\n수업 전에 줌 링크를 문자로 보내드립니다.\n문자가 오지 않으면 텔레그램 t.me/armytrader_james 로 알려 주세요.');
        if (form.dataset.lead !== '특강') cafeButton(form);
      } catch (err) {
        say('보내지 못했습니다. 인터넷 연결을 확인하고 다시 누르거나, 아래 신청서를 이용해 주세요.\n' + G.view);
        btn.disabled = false; btn.textContent = label;
      }
    });
  });
})();
