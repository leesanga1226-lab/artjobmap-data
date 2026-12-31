// 아트잡맵 수집기: 아트모아·아르코 잡마켓·아트누리 HTML/JSON, 잡알리오 공공데이터 API 응답, 문체부 채용정보 목록을 받아 data.json 항목으로 바꾼다.
// fetchText(url, {method, body, jar}) 를 주입받아 쓴다 (앱에서는 curl.exe, 시험에서는 fetch).
(function (root) {
  const RG = [['서울'], ['경기'], ['인천'], ['강원'], ['충북'], ['충남', '세종'], ['대전'], ['전북'], ['전남·광주', '전남', '광주'], ['경북'], ['대구'], ['경남'], ['울산'], ['부산'], ['제주']];
  const region = s => {
    const t = (s || '').trim().split(/\s+/)[0] || '';
    for (const r of RG) if (r.some(k => t.startsWith(k))) return r[0];
    return '기타';
  };
  const PRIV_FD = /롯데|삼성|태진|파마리서치|대유|CJ|씨제이|현대|LG|엘지|두산|금호|아모레|신한|KT|한화|SK|포스코|GS|효성|코오롱|LS|네이버|카카오|목목|아산나눔|호암|리움/;
  const PUB_FD = o => /국립|도립|시립|구립|군립/.test(o) || !PRIV_FD.test(o) && (orgRegion(o) !== '기타' || /국립|도립|시립|구립|군립|문화관광재단|연수|예천|고흥|청송|영월|정선|단양|보령|당진|서산|논산|익산|남원|정읍|완주|광양|나주|해남|강진|담양|거제|양산|밀양|사천|김천|영주|상주|문경|경산|칠곡/.test(o));
  const orgType = o => /재단|\(재\)|㈶/.test(o) ? (PUB_FD(o) ? '공공 문화재단' : '민간·기업 재단')
    : /시청|구청|군청|도청|국립|시립|도립|구립|군립|공단|공사$|진흥원|위원회|박물관문화재단|정부|센터\(공공\)|교육청|청$/.test(o) ? '공공'
    : /주식회사|㈜|\(주\)|유한회사|컴퍼니|엔터|스튜디오|갤러리|코리아|프로덕션|미디어|그룹/.test(o) ? '기업' : '단체·기타';
  const EMP = ['정규직', '계약직', '인턴', '시간제', '프리랜서'];
  const emp = s => EMP.find(e => (s || '').includes(e)) || (/기간|일용|단시간/.test(s || '') ? '계약직' : '기타');
  const CAT = [
    ['art', /예술감독|상임지휘|지휘자|단원|배우|연주자|무용수|가수|아티스트|출연자|오디션|성악|객원|반주자|하프|첼로|바이올린|트럼펫|피아니스트/],
    ['tech', /무대|조명|음향|기술감독|기계(?!약)|기술팀|테크니컬|영상\s*감독|엔지니어|스태프|무대감독|크루/],
    ['cur', /학예|큐레이터|전시|소장품|아키비스트|아카이브|연구원\(학예\)/],
    ['spc', /시설|공간\s*운영|공간운영|문화공간\s*운영|생활문화센터|센터\s*운영|건물\s*관리|미화|경비/],
    ['adm', /회계|재무|총무|인사(?!이트)|노무|법무|전산(?!화)|경영지원|사무국장|인재개발|HRD|교육훈련|직원\s*교육|임원|\(이사\)|이사\)|CEO|경영\s*총괄|급여|구매/],
    ['edu', /강사|교육|에듀|레슨|튜터|교사|아카데미/],
    ['svc', /안내|하우스|어셔|매표|티켓|고객|도슨트|안전|운영요원|관객|매니저\(하우스\)/],
    ['des', /디자인|디자이너|그래픽|일러스트|UX|UI\b/],
    ['mice', /MICE|마이스|컨벤션|국제회의|박람회|엑스포|EXPO|행사|이벤트|팝업/i],
    ['pr', /홍보|마케팅|마케터|SNS|PR\b|보도|바이럴|브랜드|커뮤니케이션/],
    ['con', /콘텐츠|컨텐츠|영상\s*제작|영상|촬영|편집|사진|PD|피디|OTT|에디터|크리에이터/],
    ['plan', /기획|사업|PD|프로듀서|매니저|코디네이터|운영|연구|제작|큐레이팅|프로그래머|행정|정산|PM|프로젝트|직원|근로자|팀장|공개채용|공채|사무/]
  ];
  const JOBCAT = [['svc', /안내원|티켓|매표/], ['cur', /전시 기획자|학예|미술관\(박물관\) 운영/], ['tech', /기술감독|무대/], ['edu', /강사/], ['des', /디자이너/], ['pr', /홍보|마케터/], ['plan', /사무종사자|관리자/], ['art', /연주가|배우|무용가|작가|가수/], ['plan', /기획자|제작자|연출|매니저|운영자/]];
  const cat = (title, jobs) => {
    if (/출판|편집자|서점|책방(?!송)|도서관|사서|문학|도서|북\s*에디터|번역가/.test(title)) return 'lit';
    for (const [k, re] of CAT) if (re.test(title)) return k;
    const j = (jobs || []).join(' ');
    for (const [k, re] of JOBCAT) if (re.test(j)) return k;
    return 'etc';
  };
  const GR = [['L', /문학|도서관|출판|서점|책방(?!송)|시인|소설|번역|문예/], ['V', /미술|갤러리|화랑|전시|학예|큐레이|뮤지엄|박물관|아트페어|사진|공예|조각|회화|아카이브/],
    ['T', /연극|극단|희곡|대학로|뮤지컬/], ['D', /무용|발레|댄스|안무/], ['U', /음악|오케스트라|교향|합창|콘서트|연주|성악|오페라|피아노|밴드|클래식|필하모닉|하프/],
    ['K', /국악|전통|판소리|사물놀이|민속|국가유산|문화재(?!단)|한옥|가야금/], ['X', /다원|융복합|미디어아트|복합장르|인터랙티브|실감/]];
  const FIELD = [['T', /연극|뮤지컬/], ['U', /음악/], ['D', /무용/], ['K', /전통/], ['V', /미술|시각|공예|사진|디자인/], ['L', /문학/], ['X', /다원|영상/]];
  const genre = (txt, tax) => {
    const s = new Set();
    for (const [c, re] of GR) if (re.test(txt)) s.add(c);
    for (const t of tax || []) {
      const [g, f] = t.split('>').map(x => x.trim());
      if (/시각예술/.test(g)) s.add('V');
      if (/문학예술/.test(g)) s.add('L');
      if (/영상예술/.test(g)) s.add('X');
      for (const [c, re] of FIELD) if (re.test(f || '')) s.add(c);
    }
    return s.size ? [...s].join('') : 'G';
  };
  const CITY = [['경기', /고양|화성|김포|수원|성남|용인|부천|안산|안양|시흥|평택|의정부|파주|광명|군포|하남|오산|이천|안성|의왕|양주|포천|여주|동두천|과천|구리|남양주|가평|양평|연천|광주시문화/],
    ['서울', /서울|중랑|노원|종로|마포|성북|강남|송파|서초|강동|강서|양천|구로|금천|영등포|동작|관악|용산|성동|광진|동대문|도봉|강북|은평|서대문/],
    ['인천', /인천|부평|계양/], ['강원', /강원|춘천|원주|강릉|속초/], ['충북', /충북|충청북도|청주|충주|제천/], ['충남', /충남|충청남도|천안|아산|공주|세종/], ['대전', /대전/],
    ['전북', /전북|전라북도|전주|군산|익산/], ['전남·광주', /전남|전라남도|광주광역|목포|여수|순천/], ['경북', /경북|경상북도|포항|경주|구미|안동/], ['대구', /대구/],
    ['경남', /경남|경상남도|창원|김해|진주|통영/], ['울산', /울산/], ['부산', /부산/], ['제주', /제주/]];
  const orgRegion = o => (CITY.find(([, re]) => re.test(o)) || ['기타'])[0];
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const date = s => ((s || '').match(/\d{4}-\d{2}-\d{2}/) || [null])[0];
  const doc = html => new DOMParser().parseFromString(html, 'text/html');
  const tx = (el, s) => (el.querySelector(s)?.textContent || '').replace(/\s+/g, ' ').trim();

  // 아트모아 목록 한 쪽
  function parseAmList(html) {
    return [...doc(html).querySelectorAll('tbody tr')].map(e => {
      const a = e.querySelector('a.jobs_title');
      const id = ((a?.getAttribute('href') || '').match(/rec_idx=(\d+)/) || [])[1];
      const st = tx(e, '.jobs_list_state');
      const title = tx(e, 'a.jobs_title').replace(/^(진행중|종료|마감)\s*/, '').replace(/^\(복사\)\s*/, '');
      const pay = tx(e, '.jobs_salary'), car = tx(e, '.jobs_career');
      return { id: id && +id, o: tx(e, '.jobs_cname'), t: title, st, e: emp(tx(e, '.jobs_regular')), r: region(tx(e, '.jobs_wkplace')),
        n: /무관|신입/.test(car) ? 1 : 0, p: /[1-9][\d,]*원/.test(pay) ? 1 : 0, end: date(tx(e, '.jobs_regi_end-time')), reg: date(tx(e, '.jobs_regi_stt-time')),
        v: +(tx(e, '.view_count').replace(/\D/g, '') || 0) };
    }).filter(x => x.id);
  }
  // 아트모아 상세: 장르 > 분야 > 업종 > 직업명
  function parseAmDetail(html) {
    const d0 = doc(html), it = d0.body?.innerText;
    const raw = it ? it.split('\n') : [...d0.querySelectorAll('p,li,td,div')].filter(e => !e.children.length || e.tagName === 'P').map(e => e.textContent || '');
    const lines = [...new Set(raw.map(s => s.replace(/\s+/g, ' ').trim()).filter(s => /^(공연|시각|문학|영상|기타)예술\s*>/.test(s)))];
    const d = doc(html), td = t => (d.querySelector('td[data-tit="' + t + '"]')?.textContent || '').replace(/\s+/g, ' ').trim();
    const body = ((d.querySelector('.jobs_dt_wkdetail')?.textContent || '') + ' ' + (d.querySelector('.jobs_dt_special')?.textContent || '')).replace(/\s+/g, ' ');
    const e0 = td('학력');
    const ed = e0 ? (e0 === '학력무관' ? '학력무관' : /대학원/.test(e0) ? '대학원' : /4년/.test(e0) ? '대졸(4년)' : /2~3/.test(e0) ? '전문대' : /고등/.test(e0) ? '고졸' : '')
      : /대학원|석사|박사/.test(body) ? '대학원' : /4년|대졸|학사|대학교 졸업|대학 졸업/.test(body) ? '대졸(4년)' : /2~3년|2-3년|전문대|초대졸/.test(body) ? '전문대' : /고졸|고등학교/.test(body) ? '고졸' : /학력\s*무관|학력 제한 없음|학력 불문/.test(body) ? '학력무관' : '';
    const mj = /전공\s*무관|학과\s*무관|전공 불문|전공 제한 없음|전공\s*상관/.test(body) ? 2 : (td('전공') || /전공자|관련\s*(전공|학과)|해당 ?전공|전공 우대|전공 졸업/.test(body)) ? 1 : 0;
    const QP = [['E', /문화예술교육사/], ['M', /학예사/], ['S', /무대예술전문인/], ['V', /컨벤션\s*기획사|국제회의\s*기획사/], ['D', /운전 ?가능|운전면허|차량 ?소지|자차/],
      ['L', /어학|토익|TOEIC|토플|TOEFL|OPIc|오픽|TEPS|JLPT|HSK|외국어|(영어|일본어|중국어|불어|독일어|스페인어)\s*(능통|가능|회화|구사|소통|우수|능력|자격|점수|성적|필수|우대)|영어\s*\/|비즈니스 영어|원어민/i],
      ['C', /자격증|자격 소지|자격소지|(?<!운전)면허|산업기사|기능사|컴퓨터활용능력|GTQ|ITQ|MOS\b|사서 자격|관광통역안내사/]];
    let q = QP.filter(([, re]) => re.test(body)).map(([f]) => f).join('');
    if (/[EMSV]/.test(q)) q = q.replace('C', '');
    return { tax: lines, jobs: lines.map(l => l.split('>').pop().trim()), ed, mj, q };
  }
  // 아르코 잡마켓: 목록 화면에서 검색 폼 값을 읽어 JSON 요청 본문을 만든다
  function arkoBody(html) {
    const d = doc(html), p = new URLSearchParams();
    for (const id of ['FormGlobalParameters', 'FormSrch']) {
      const f = d.getElementById(id);
      if (f) for (const el of f.querySelectorAll('input,select,textarea')) {
        const name = el.name || el.getAttribute('name'), type = (el.type || el.getAttribute('type') || '').toLowerCase();
        if (!name || (/checkbox|radio/.test(type) && !(el.checked ?? el.hasAttribute('checked')))) continue;
        let v = el.value; if (v == null) v = el.tagName === 'SELECT' ? ((el.querySelector('option[selected]') || el.querySelector('option'))?.getAttribute('value') || '') : (el.getAttribute('value') || '');
        p.append(name, v || '');
      }
    }
    p.set('currentPage', '1'); p.set('perPage', '300');
    return p.toString();
  }
  const ARKO_G = { '문학': 'L', '시각예술': 'V', '음악': 'U', '연극·뮤지컬': 'T', '무용': 'D', '전통예술': 'K', '다원예술': 'X', '문화일반': 'G', '무대기술': 'G' };
  function parseArko(json, today) {
    const list = (JSON.parse(json).paginate?.itemList || []).map(x => x.jobMarket).filter(Boolean);
    return list.filter(x => (x.closeDt || '').slice(0, 8) >= today.replace(/-/g, '')).map(x => {
      const end = (x.closeDt || '').startsWith('2099') ? null : x.closeDt.slice(0, 4) + '-' + x.closeDt.slice(4, 6) + '-' + x.closeDt.slice(6, 8);
      const duty = x.duty || '';
      const c = /무대/.test(duty) ? 'tech' : /창작|실연/.test(duty) ? 'art' : /교육/.test(duty) ? 'edu' : /홍보|마케팅/.test(duty) ? 'pr' : cat(x.title, []) === 'etc' ? 'plan' : cat(x.title, []);
      return { id: x.jobmarketSeq, o: x.corpNm, t: x.title.trim(), c, e: emp(x.empTpNm + ' ' + (x.holidayTpNm || '')), k: orgType(x.corpNm), r: region(x.region || x.workRegion),
        n: /무관|신입|해당없음/.test(x.career || '') ? 1 : 0, p: /[1-9][\d,]*/.test(x.salTpNm2 || '') && !/협의|결정/.test(x.salTpNm2 || '') ? 1 : 0,
        end, reg: x.regDtime.slice(0, 4) + '-' + x.regDtime.slice(4, 6) + '-' + x.regDtime.slice(6, 8), v: x.viewCount || 0, d: 1, s: 'ak', g: ARKO_G[x.activityGenre] || 'G' };
    });
  }
  // 아트누리 '인력' 진행중 목록
  function parseAn(html) {
    return [...doc(html).querySelectorAll('a.title')].map(a => {
      const li = a.closest('li');
      const m = (a.getAttribute('onclick') || '').match(/goView\('([^']+)'\s*,\s*'([^']*)'/);
      const g = k => { const s = [...li.querySelectorAll('ul.txt li')].find(x => x.querySelector('strong')?.textContent.trim() === k); return s ? (s.querySelector('em')?.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
      return m && { id: m[1], o: m[2].trim(), t: a.textContent.replace(/\s+/g, ' ').trim().replace(/^(진행중|진행|진|마감|예정)\s+/, ''), tg: g('지원대상'), end: date(g('마감일')), v: +((li.querySelector('.view')?.textContent || '').replace(/\D/g, '') || 0) };
    }).filter(Boolean);
  }
  const AN_SKIP = /심의|평가위원|후보자|추천|운영기관|참여기관|거점기관|기관\s*모집|기관\s*공모|공모\s*안내|시민기획단|서포터즈|위원\s*모집|자문/;
  const AN_JOB = /강사|안내원|인력풀|인턴|단원|직원|채용|스태프|매니저|코디네이터/;
  const AN_G = { '문학': 'L', '시각예술': 'V', '연극': 'T', '뮤지컬': 'T', '무용': 'D', '음악': 'U', '전통예술': 'K', '다원예술': 'X', '문화일반': 'G', '기타': 'G' };

  // 잡알리오(공공기관 채용정보, 재정경제부 · data.go.kr 15125273) 응답 중 문화예술 관련 기관 공고만 남긴다
  const JO_ORG = /예술|콘텐츠|영화|영상물|출판|박물관|미술관|극장|국악|저작권|공예|디자인진흥|국가유산|문화재|발레단|오페라단|합창단|심포니|현대무용단|문화정보원|문화관광연구원|아시아문화|세종학당|국제문화/;
  const JO_NOT = /농림|농어|수산|식품|체육|관광공사|국방|게임물/;
  const JO_ART = /공연|전시|예술|학예|큐레이|박물관|미술관|극장|문화예술/;
  const JO_ED = [['학력무관', /무관/], ['고졸', /고졸|고등/], ['전문대', /2~3|2-3|전문/], ['대졸(4년)', /4년|대졸|학사/], ['대학원', /석사|박사|대학원/]];
  const joStr = v => (Array.isArray(v) ? v.join(',') : String(v ?? '')).trim();
  const joDate = v => { const m = String(v ?? '').replace(/\D/g, ''); return m.length >= 8 ? m.slice(0, 4) + '-' + m.slice(4, 6) + '-' + m.slice(6, 8) : null; };
  function parseAlio(text) {
    let j;
    try { j = JSON.parse(text); } catch (e) {
      const m = String(text).match(/<returnAuthMsg>([^<]{1,80})<|<resultMsg>([^<]{1,80})</);
      throw new Error('응답 형식 오류' + (m ? ' (' + (m[1] || m[2]) + ')' : ''));
    }
    if (!['0', '00', '0000', '200'].includes(String(j.resultCode))) throw new Error('응답 코드 ' + String(j.resultCode).slice(0, 10) + ' ' + String(j.resultMsg || '').slice(0, 60));
    let rows = j.result;
    if (rows && !Array.isArray(rows)) rows = rows.item || [];
    return { total: +j.totalCount || 0, rows: Array.isArray(rows) ? rows : [] };
  }
  function alioItem(x, today) {
    const o = joStr(x.instNm), t = joStr(x.recrutPbancTtl).replace(/\s+/g, ' ');
    const ncs = joStr(x.ncsCdNmLst);
    if (!o || !t || JO_NOT.test(o) || !(JO_ORG.test(o) || JO_ART.test(t) || /문화.?예술/.test(ncs) && /기획|홍보|디자인|콘텐츠/.test(t))) return null;
    const end = joDate(x.pbancEndYmd);
    if (end && end < today) return null;
    const ht = joStr(x.hireTypeLst), hn = joStr(x.hireTypeNmLst);
    const e = /R1010/.test(ht) || /^정규직|,정규직/.test(hn) ? '정규직' : /R106|R107|인턴/.test(ht + hn) ? '인턴' : /R103|R104|계약|비정규/.test(ht + hn) ? '계약직' : emp(hn);
    const se = joStr(x.recrutSe) + ' ' + joStr(x.recrutSeNm);
    const ac = joStr(x.acbgCondNmLst);
    const ed = (JO_ED.find(([, re]) => re.test(ac)) || [''])[0];
    const it = { id: +joStr(x.recrutPblntSn) || joStr(x.recrutPblntSn), o, t, c: cat(t, []) === 'etc' ? 'plan' : cat(t, []), e, k: '공공', r: region(joStr(x.workRgnNmLst).split(',')[0]),
      n: /R2010|R2030|신입/.test(se) ? 1 : 0, p: 0, end, reg: joDate(x.pbancBgngYmd) || '', v: 0, d: 1, s: 'jo', g: genre(o + ' ' + t, []) };
    if (ed) it.ed = ed;
    return it;
  }

  // 문체부 채용정보: 문화체육관광부 누리집이 본부·소속기관·공공기관 채용 게시판을 연동해 모은 목록 (www.mcst.go.kr)
  const MC_TABS = [['01', 1], ['02', 2], ['03', 2]];
  const MC_NOT_ORG = /대한체육회|국민체육|체육산업|스포츠|태권도|그랜드코리아레저|관광공사|언론진흥|게임물|도박|정책방송/;
  const MC_NOT_T = /합격자|합격\s*발표|대상자\s*발표|결과|면접\s*(전형\s*)?(일정|안내|실시|장소)|시험\s*(일정|장소|안내)|임용\s*절차|채용\s*취소|위원\s*(공개\s*)?(모집|공모|위촉)|위원회\s*위원|자문위원|평가위원|심사위원|추천위원|명단/;
  const MC_RG = [['전남·광주', /국립광주박물관|국립나주박물관|아시아문화|남도국악원|콘텐츠진흥원|문화예술위원회/], ['전북', /국립전주박물관|국립익산박물관|민속국악원|출판문화산업진흥원/],
    ['충남', /국립부여박물관|국립공주박물관|세종도서관/], ['경북', /국립경주박물관/], ['대구', /국립대구박물관/], ['충북', /국립청주박물관/], ['경남', /국립김해박물관|국립진주박물관|진주국악원|저작권위원회/],
    ['제주', /국립제주박물관/], ['강원', /국립춘천박물관/], ['부산', /부산국악원|영화진흥위원회|영상물등급위원회/],
    ['서울', /문화체육관광부|국립중앙박물관|국립현대미술관|국립극장|국립중앙극장|공연예술박물관|국립국악원|국립민속박물관|국립한글박물관|대한민국역사박물관|한국예술종합학교|국립중앙도서관|어린이청소년도서관|예술의전당|정동극장|문화예술교육진흥원|문학번역원|저작권보호원|세종학당|국악방송|예술원|국악중|국악고|전통예술중|전통예술고|국립국어원|예술경영지원센터|공예디자인|문화정보원|문화관광연구원|예술인복지|박물관문화재단/]];
  const mcDate = s => { const m = String(s || '').match(/(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})/); return m ? m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0') : null; };
  // 공고명에 '~1.12.' '(~2026.12.29. 17:00)' '~1/3' 처럼 적힌 마감일
  const mcTitleEnd = (t, reg) => {
    let m = t.match(/~\s*(20\d{2})\s*[.\-/]\s*(\d{1,2})\s*[.\-/]\s*(\d{1,2})/);
    if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
    m = t.match(/~\s*(\d{1,2})\s*[./]\s*(\d{1,2})(?!\d)/);
    if (!m || !reg) return null;
    const mo = +m[1], d = +m[2]; if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    let y = +reg.slice(0, 4); if (mo < +reg.slice(5, 7)) y++;
    return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  };
  const mcEmp = t => /인턴/.test(t) ? '인턴' : /임기제|기간제|계약직|대체인력|공무직|무기계약|한시/.test(t) ? '계약직' : /정규직|신입직원|공개채용|공채|경력경쟁|공개경쟁/.test(t) ? '정규직'
    : /프리랜서|위촉|강사|객원/.test(t) ? '프리랜서' : /시간제|아르바이트|단시간/.test(t) ? '시간제' : '기타';
  function parseMc(html, tab) {
    return [...doc(html).querySelectorAll('table tbody tr')].map(tr => {
      const a = tr.querySelector('a'); if (!a) return null;
      const on = a.getAttribute('onclick') || '';
      const seq = (on.match(/fnView\((\d+)\)/) || on.match(/updateCnt\([^,]+,\s*'(\d+)'/) || [])[1];
      const p = tr.querySelector('p.tit'); if (!seq || !p) return null;
      for (const b of p.querySelectorAll('span')) b.remove();
      const href = a.getAttribute('href') || '';
      const u = tab === '01' ? 'https://www.mcst.go.kr/site/s_notice/notice/jobView.jsp?pSeq=' + seq : /^https?:\/\/[^\s"'<>]+$/.test(href) ? href : '';
      const td = k => (tr.querySelector('td[aria-label="' + k + '"]')?.textContent || '').trim();
      return { id: (tab === '01' ? 'b' : '') + seq, o: (tr.querySelector('.org')?.textContent || '').replace(/[\[\]]/g, ' ').replace(/\s+/g, ' ').trim(), t: (p.textContent || '').replace(/\s+/g, ' ').trim(),
        u, reg: mcDate(td('게시일')), end: mcDate(td('마감일자')), v: +(td('조회수').replace(/\D/g, '') || 0) };
    }).filter(Boolean);
  }
  function mcItem(x, today, recent) {
    if (!x.o || !x.t || !x.u || MC_NOT_ORG.test(x.o) || MC_NOT_T.test(x.t)) return null;
    // 2029-12-31처럼 게시일보다 반년 넘게 뒤인 마감일은 자리채움 값으로 보고 마감일 없음으로 다룬다
    const e0 = x.end || mcTitleEnd(x.t, x.reg);
    const end = e0 && x.reg && (new Date(e0) - new Date(x.reg)) / 864e5 > 183 ? null : e0;
    if (end ? end < today : !(x.reg && x.reg >= recent)) return null;
    const r0 = orgRegion(x.t), rg = v => (MC_RG.find(([, re]) => re.test(v)) || [])[0];
    const r = r0 !== '기타' ? r0 : rg(x.t) || rg(x.o) || orgRegion(x.o);
    const n = /신입|인턴|청년|경력\s*무관/.test(x.t) ? 1 : 0;
    const it = { id: x.id, o: x.o, t: x.t, u: x.u, c: cat(x.t, []) === 'etc' ? 'plan' : cat(x.t, []), e: mcEmp(x.t), k: '공공', r, n, p: 0, end: end || null, reg: x.reg || '', v: x.v, d: 1, s: 'mc', g: genre(x.o + ' ' + x.t, []) };
    if (!end) it.nd = 1;
    if (!n) it.nu = 1;
    return it;
  }

  // 나라일터(인사혁신처 공공취업정보, data.go.kr 15156780): 국가기관·지자체·공공기관 채용 중 문화예술 관련 공고만 남긴다
  const MP_ORG = /국가유산청|문화체육관광부|박물관|미술관|국악원|국립극장|문화재단|아트센터|예술의전당|문화예술회관|문화회관|예술회관|예술단|교향악단|문화원/;
  const MP_T = /학예|큐레이|박물관|미술관|문화예술|예술단|교향악단|관현악단|합창단|국악단|국악관현악|무용단|극단|오케스트라|무대|공연|전시\s*(기획|운영|해설|디자인)|도슨트|국가유산|문화유산|문화재(?!단)|공예|예술강사|예술교육|사서|도서관|아트센터|문화회관|예술회관/;
  const MP_NOT_ORG = /교육청|교육지원청|초등학교|중학교|고등학교|유치원|체육회/;
  const MP_NOT_T = /체육|스포츠|수영|관광해설|해설사\(관광/;
  const MP_AREA = { 11: '서울', 26: '부산', 27: '대구', 28: '인천', 29: '전남·광주', 30: '대전', 31: '울산', 36: '충남', 41: '경기', 42: '강원', 51: '강원', 43: '충북', 44: '충남', 45: '전북', 52: '전북', 46: '전남·광주', 47: '경북', 48: '경남', 50: '제주' };
  function parseMp(text) {
    const d = new DOMParser().parseFromString(text, 'text/xml');
    const get = (el, t) => (el.getElementsByTagName(t)[0]?.textContent || '').trim();
    const code = get(d, 'resultCode') || get(d, 'returnReasonCode');
    if (!['00', '0'].includes(code)) throw new Error('응답 코드 ' + code.slice(0, 6) + ' ' + (get(d, 'resultMsg') || get(d, 'returnAuthMsg')).slice(0, 60));
    const rows = [...d.getElementsByTagName('item')].map(it => Object.fromEntries([...it.children].map(c => [c.tagName, (c.textContent || '').trim()])));
    return { total: +get(d, 'totalCount') || 0, rows };
  }
  function mpItem(x, today, recent) {
    const o = (x.insttname || '').replace(/\s+/g, ' ').trim(), t = (x.title || '').replace(/\s+/g, ' ').trim();
    if (!o || !t || !/^\d+$/.test(x.idx || '') || MP_NOT_ORG.test(o) || MP_NOT_T.test(t) || MC_NOT_T.test(t) || !(MP_ORG.test(o) || MP_T.test(t))) return null;
    const reg = joDate(x.regdate) || '';
    const e0 = joDate(x.enddate);
    const end = e0 && reg && (new Date(e0) - new Date(reg)) / 864e5 > 183 ? null : e0;
    if (end ? end < today : !(reg && reg >= recent)) return null;
    const codes = (x.areacode || '').split(',').map(c => c.trim()).filter(c => c && c !== '00000');
    const r0 = orgRegion(t), ra = codes.length ? MP_AREA[+codes[0].slice(0, 2)] : null;
    const r = r0 !== '기타' ? r0 : ra || (MC_RG.find(([, re]) => re.test(o)) || [orgRegion(o)])[0];
    const n = /신입|인턴|청년|경력\s*무관/.test(t) ? 1 : 0;
    const it = { id: +x.idx, o, t, c: cat(t, []) === 'etc' ? 'plan' : cat(t, []), e: mcEmp(t), k: '공공', r, n, p: 0, end: end || null, reg, v: +(x.readnum || 0), d: 1, s: 'mp', g: genre(o + ' ' + t, []) };
    if (!end) it.nd = 1;
    if (!n) it.nu = 1;
    return it;
  }

  async function collect(fetchText, { base = [], progress = () => {}, now = new Date(), alioKey = '', state: state0 = {} } = {}) {
    const state = { ...state0 };
    const today = ymd(now);
    const cutoff = ymd(new Date(now.getTime() - 76 * 864e5));
    const known = new Map(base.map(x => [x.s + ':' + x.id, x]));
    const out = [], stat = { am: 0, ak: 0, an: 0, jo: 0, mc: 0, mp: 0, newAm: 0, errors: [] };
    // 1. 아트모아
    try {
      const rows = [];
      for (let page = 1; page <= 6; page++) {
        progress(`아트모아 목록 ${page}쪽`);
        const body = `page=${page}&listSize=100&sort_type=1&exclude_end_yn=Y&array_keyword_kind=1&array_keyword_kind=2&array_keyword_kind=3`;
        const list = parseAmList(await fetchText('https://www.artmore.kr/sub/recruit/search_list.do', { method: 'POST', body }));
        rows.push(...list);
        if (!list.length || list[list.length - 1].reg < cutoff) break;
      }
      const seen = new Set();
      const keep = rows.filter(x => !/^\s*(테스트|test|TEST)\s*\d*\s*$/.test(x.t)).filter(x => x.st === '진행중' && x.reg >= cutoff && (!x.end || x.end >= today)).filter(x => {
        const k = x.o + '|' + x.t; if (seen.has(k)) return false; seen.add(k); return true;
      });
      // 예전 규칙에서 '문화재단'의 '문화재'를 전통예술로 잘못 읽은 공고는 상세를 다시 받아 장르를 새로 매긴다 (한 번만)
      const regen = old => old && !old.gf && /K/.test(old.g || '') && /문화재단/.test(old.o + ' ' + old.t);
      const fresh = keep.filter(x => !known.has('am:' + x.id) || regen(known.get('am:' + x.id)));
      let i = 0;
      const work = async () => {
        while (i < fresh.length) {
          const x = fresh[i++];
          progress(`아트모아 새 공고 상세 ${i}/${fresh.length}`);
          try { Object.assign(x, parseAmDetail(await fetchText('https://www.artmore.kr/sub/recruit/search_view.do?rec_idx=' + x.id))); } catch (e) { x.tax = []; x.jobs = []; }
        }
      };
      await Promise.all([work(), work(), work(), work()]);
      for (const x of keep) {
        const old = known.get('am:' + x.id);
        const item = { id: x.id, o: x.o, t: x.t, e: x.e, k: old?.k || orgType(x.o), r: x.r, n: x.n, p: x.p, end: x.end, reg: x.reg, v: x.v, d: 1, s: 'am' };
        if (old && !regen(old)) { item.c = old.c; item.g = old.g; item.t = old.t || x.t; if (old.gf) item.gf = 1; for (const f of ['ed', 'mj', 'q']) if (old[f]) item[f] = old[f]; }
        else if (old) { item.c = old.c; item.t = old.t || x.t; item.g = genre(x.o + ' ' + x.t + ' ' + (x.jobs || []).join(' '), x.tax); item.gf = 1; for (const f of ['ed', 'mj', 'q']) if (old[f]) item[f] = old[f]; stat.regen = (stat.regen || 0) + 1; }
        else { item.c = cat(x.t, x.jobs); item.g = genre(x.o + ' ' + x.t + ' ' + (x.jobs || []).join(' '), x.tax); item.d = x.tax?.length ? 1 : 0; if (x.ed) item.ed = x.ed; if (x.mj) item.mj = x.mj; if (x.q) item.q = x.q; stat.newAm++; }
        out.push(item);
      }
      stat.am = keep.length;
    } catch (e) { stat.errors.push('아트모아: ' + e.message); for (const x of base) if (x.s === 'am') out.push(x); }
    // 2. 아르코 잡마켓
    try {
      progress('아르코 잡마켓');
      const page = await fetchText('https://hrd.arko.or.kr/jobmarket/employment/ajax.do', { jar: 'arko' });
      const list = parseArko(await fetchText('https://hrd.arko.or.kr/jobmarket/employment/list/json.do', { method: 'POST', body: arkoBody(page), jar: 'arko', ajax: true }), today);
      out.push(...list); stat.ak = list.length;
    } catch (e) { stat.errors.push('아르코 잡마켓: ' + e.message); for (const x of base) if (x.s === 'ak') out.push(x); }
    // 3. 아트누리 인력
    try {
      progress('아트누리');
      const url = 'https://artnuri.or.kr/crawler/info/search.do?pageSetting=1&key=2301170002&recordCountPerPage=100&pageIndex=1&sc_field=%EC%9D%B8%EB%A0%A5&sc_isDo=I';
      const all = parseAn(await fetchText(url));
      const uniq = [...new Map(all.map(x => [x.id, x])).values()].filter(x => !AN_SKIP.test(x.t) && AN_JOB.test(x.t) && (!x.end || x.end >= today));
      const gm = {};
      for (const [g, c] of Object.entries(AN_G)) {
        for (const x of parseAn(await fetchText(url + '&sc_genre=' + encodeURIComponent(g)))) (gm[x.id] = gm[x.id] || new Set()).add(c);
      }
      const am = out.filter(x => x.s === 'am');
      const tok = s => new Set(s.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 1));
      for (const x of uniq) {
        const tw = tok(x.t);
        const dup = am.some(a => a.o.slice(0, 4) === x.o.slice(0, 4) && [...tok(a.t)].filter(w => tw.has(w)).length >= 2);
        if (dup) continue;
        const g = gm[x.id] ? [...gm[x.id]] : ['G'];
        out.push({ id: x.id, o: x.o, t: x.t, c: cat(x.t, []) === 'etc' ? 'plan' : cat(x.t, []), e: /강사풀/.test(x.t) ? '프리랜서' : /일시|단기|안내원/.test(x.t) ? '시간제' : '기타', k: orgType(x.o), r: base.find(b => b.s === 'an' && b.id === x.id)?.r || orgRegion(x.o),
          n: 0, p: 0, end: x.end, reg: '', v: x.v, d: 1, s: 'an', g: (g.length > 6 ? ['G'] : [...new Set(g)]).join('') });
        stat.an++;
      }
    } catch (e) { stat.errors.push('아트누리: ' + e.message); for (const x of base) if (x.s === 'an') out.push(x); }
    // 4. 잡알리오 (인증키가 있을 때만: GitHub Actions의 DATA_GO_KR_KEY)
    if (alioKey) {
      const hide = m => String(m).split(alioKey).join('***').split(encodeURIComponent(alioKey)).join('***');
      try {
        const rows = [];
        for (let page = 1; page <= 10; page++) {
          progress(`잡알리오 ${page}쪽`);
          const q = new URLSearchParams({ serviceKey: alioKey, resultType: 'json', ongoingYn: 'Y', numOfRows: '100', pageNo: String(page) });
          const r = parseAlio(await fetchText('https://apis.data.go.kr/1051000/recruitment/list?' + q));
          rows.push(...r.rows);
          if (!r.rows.length || rows.length >= r.total) break;
        }
        stat.joAll = rows.length;
        progress('잡알리오 접수 중 공고의 기관: ' + [...new Set(rows.map(x => joStr(x.instNm)))].sort().join(', '));
        const norm = o => o.replace(/\(재\)|재단법인|\(사\)|사단법인|㈜|\(주\)|주식회사|\s/g, '');
        const tok = s => new Set(s.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 1));
        const others = out.filter(x => x.s !== 'jo');
        const seen = new Set();
        for (const x of rows) {
          const it = alioItem(x, today);
          if (!it || seen.has(String(it.id))) continue;
          seen.add(String(it.id));
          const tw = tok(it.t), no = norm(it.o).slice(0, 4);
          if (others.some(a => norm(a.o).slice(0, 4) === no && [...tok(a.t)].filter(w => tw.has(w)).length >= 2)) { stat.joDup = (stat.joDup || 0) + 1; continue; }
          out.push(it); stat.jo++;
        }
      } catch (e) { stat.errors.push('잡알리오: ' + hide(e.message)); for (const x of base) if (x.s === 'jo') out.push(x); }
    }
    // 5. 나라일터 (인증키가 있을 때만). API가 느려(한 쪽 15초 안팎) 매번 최근 3일만 새로 받고,
    //    그 이전 공고는 지난번 data.json에 있던 것을 이어 쓴다. 처음에는 한 번에 3일씩 거슬러 올라가 21일치를 채운다.
    if (alioKey) {
      const hide = m => String(m).split(alioKey).join('***').split(encodeURIComponent(alioKey)).join('***');
      const day = k => ymd(new Date(now.getTime() - k * 864e5));
      const recent = day(14), floor = day(21), st = { ...(state.mp || {}) };
      const t0 = Date.now(), BUDGET = 6 * 60e3;
      const b0 = st.last && st.last < day(2) ? (st.last > floor ? st.last : floor) : day(2);
      const wins = [[b0, today]];
      // 예약 실행이 하루 네 번 정도라, 한 번에 3일 단위 창을 최대 4개(12일치)까지 거슬러 받는다
      let from = st.from && st.from <= b0 ? st.from : b0;
      for (let k = 0; k < 4 && from > floor; k++) {
        const f = new Date(from), b = ymd(new Date(Math.max(new Date(floor).getTime(), f.getTime() - 3 * 864e5)));
        wins.push([b, ymd(new Date(f.getTime() - 864e5))]); from = b;
      }
      const rows = [];
      for (const [w, [b, e]] of wins.entries()) {
        try {
          const part = [];
          for (let page = 1; page <= 30; page++) {
            if (Date.now() - t0 > BUDGET) throw new Error('시간 안에 다 받지 못함');
            progress(`나라일터 ${b}~${e} ${page}쪽`);
            const q = new URLSearchParams({ serviceKey: alioKey, pageNo: String(page), numOfRows: '100', Pblanc_ty: '', Instt_se: '', Sort_order: 'desc', Begin_de: b, End_de: e });
            const r = parseMp(await fetchText('https://apis.data.go.kr/1760000/PblJobService/getList?' + q));
            part.push(...r.rows);
            if (!r.rows.length || part.length >= r.total) break;
          }
          rows.push(...part);
          if (w === 0) st.last = today; else st.from = b;
        } catch (err) { stat.errors.push(`나라일터 ${b}~${e}: ` + hide(err.message)); if (w > 0) break; }
      }
      if (!st.from) st.from = b0;
      state.mp = st;
      stat.mpAll = rows.length;
      const norm = o => o.replace(/\(재\)|재단법인|\(사\)|사단법인|㈜|\(주\)|주식회사|\s/g, '');
      const tok = s => new Set(s.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 1));
      const others = out.filter(x => x.s !== 'mp');
      const seen = new Set(others.map(x => x.t.replace(/[^\p{L}\p{N}]/gu, '')));
      const fresh = rows.map(x => mpItem(x, today, recent)).filter(Boolean);
      const freshIds = new Set(fresh.map(x => x.id));
      const kept = base.filter(x => x.s === 'mp' && !freshIds.has(x.id) && (x.end ? x.end >= today : x.reg >= recent) && !MC_NOT_T.test(x.t));
      for (const it of [...fresh, ...kept]) {
        const key = it.t.replace(/[^\p{L}\p{N}]/gu, '');
        if (seen.has(key) || seen.has('id:' + it.id)) { if (seen.has(key)) stat.mpDup = (stat.mpDup || 0) + 1; continue; }
        seen.add(key); seen.add('id:' + it.id);
        const tw = tok(it.t), ws = it.o.split(' ').map(w => norm(w).slice(0, 4));
        if (others.some(a => ws.includes(norm(a.o).slice(0, 4)) && [...tok(a.t)].filter(w => tw.has(w)).length >= 3)) { stat.mpDup = (stat.mpDup || 0) + 1; continue; }
        out.push(it); stat.mp++;
      }
    }
    // 6. 문체부 채용정보 (나라일터와 겹치면 마감일이 있는 나라일터 쪽을 남긴다)
    try {
      const recent = ymd(new Date(now.getTime() - 14 * 864e5));
      const rows = [];
      for (const [tab, pages] of MC_TABS) for (let page = 1; page <= pages; page++) {
        progress(`문체부 채용정보 ${tab}탭 ${page}쪽`);
        rows.push(...parseMc(await fetchText(`https://www.mcst.go.kr/site/s_notice/notice/jobList.jsp?pTab=${tab}&pCntPerPage=100&pCurrentPage=${page}`), tab));
      }
      if (!rows.length) throw new Error('목록을 읽지 못했습니다');
      stat.mcAll = rows.length;
      const norm = o => o.replace(/\(재\)|재단법인|\(사\)|사단법인|㈜|\(주\)|주식회사|\s/g, '');
      const tok = s => new Set(s.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 1));
      const others = out.filter(x => x.s !== 'mc');
      const seen = new Set(others.map(x => x.t.replace(/[^\p{L}\p{N}]/gu, '')));
      for (const x of rows) {
        const it = mcItem(x, today, recent);
        if (!it) continue;
        const key = it.t.replace(/[^\p{L}\p{N}]/gu, '');
        if (seen.has(key) || seen.has('id:' + it.id)) { if (seen.has(key)) stat.mcDup = (stat.mcDup || 0) + 1; continue; }
        seen.add(key); seen.add('id:' + it.id);
        const tw = tok(it.t), no = norm(it.o).slice(0, 4);
        if (others.some(a => (norm(a.o).slice(0, 4) === no || a.o.split(' ').some(w => norm(w).slice(0, 4) === no)) && [...tok(a.t)].filter(w => tw.has(w)).length >= 2)) { stat.mcDup = (stat.mcDup || 0) + 1; continue; }
        out.push(it); stat.mc++;
      }
    } catch (e) { stat.errors.push('문체부 채용정보: ' + e.message); for (const x of base) if (x.s === 'mc') out.push(x); }
    const EDU = /예술교육|문화예술교육|교육파트|교육단원|예술강사|강사풀|에듀케이터|교육사\b|교육 ?프로그램|교육 ?기획|교육 ?담당|교육 ?운영|강사|교사|레슨|선생님|튜터/;
    const CLS = /클래식|오케스트라|교향|필하모닉|심포니|관현악|실내악|챔버|체임버|오페라|성악|합창|콘서트홀|지휘|현악|목관|금관|하프|바이올린|첼로/i;
    for (const x of out) { let g = (x.g || 'G').replace(/[EFCMN]/g, ''); if (CLS.test(x.t + ' ' + x.o)) { if (g === 'G') g = ''; if (!g.includes('U')) g += 'U'; g += 'C'; } if (x.c === 'edu' || EDU.test(x.t)) g += 'E'; if (/축제|페스티벌|festival|비엔날레|트리엔날레|아트페어/i.test(x.t + ' ' + x.o)) g += 'F'; if (/영화|시네마|cinema|film|필름|영상위원회/i.test(x.t + ' ' + x.o)) g += 'M'; x.g = g || 'G'; }
    // 예술행정 = 공공기관·문화재단의 사업운영·경영지원 / 사업운영 = 예술기업·예술단체의 지원사업·프로젝트 운영(정산·회계·행정·PM 포함)
    for (const x of out) if (x.c === 'plan' || x.c === 'adm') x.c = /공공|재단/.test(x.k || '') ? 'adm' : 'plan';
    return { items: out, stat, state };
  }
  root.ArtJobCollect = { collect, parseAmList, parseAmDetail, parseArko, arkoBody, parseAn, parseAlio, alioItem, parseMc, mcItem, parseMp, mpItem, cat, genre, region, orgType, orgRegion };
})(typeof window !== 'undefined' ? window : globalThis);
