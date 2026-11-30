'use strict';
/* AeroCare web prototype — all patient, flight and health metrics are simulated. */
const $ = (selector, root = document) => root.querySelector(selector);
const state = {
  page: 'dashboard', language: 'ko', chart: 'heart', medicalMode: true,
  transcript: '', transcriptLanguage: 'ko', audioBlob: null, audioName: '', audioUrl: '',
  recording: false, recorder: null, stream: null, chunks: [], startedAt: 0,
  timer: null, busy: false, message: '마이크로 녹음하거나 파일을 선택해 주세요.', messageType: '',
  records: [], modal: null, menuOpen: false, patientQuery: ''
};
const icons = {
  plane: '<path d="M17 21v-8l-12-5V5l12 3V2a2 2 0 0 1 4 0v6l4 1.5V12l-4-.7V21z" transform="translate(-3 1) scale(.9)"/>',
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  medkit: '<rect width="20" height="16" x="2" y="6" rx="2"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M12 9v10m-5-5h10"/>',
  radio: '<path d="M2 8a14 14 0 0 1 0 8m20-8a14 14 0 0 1 0 8M5 10a9 9 0 0 1 0 4m14-4a9 9 0 0 1 0 4"/><circle cx="12" cy="12" r="3"/><path d="M12 15v7"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
  settings: '<path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/><circle cx="12" cy="12" r="5"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  arrowRight: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
  arrowLeft: '<path d="M19 12H5m7 7-7-7 7-7"/>',
  alert: '<path d="M10.3 3.1 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.1a2 2 0 0 0-3.4 0z"/><path d="M12 9v4m0 4h.01"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.9 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>',
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  thermometer: '<path d="M14 14.8V5a3 3 0 0 0-6 0v9.8a5 5 0 1 0 6 0z"/><path d="M11 10v8"/>',
  pulse: '<path d="M4 12h4l3-6 3 12 3-6h3"/><rect x="2" y="2" width="20" height="20" rx="4"/>',
  oxygen: '<circle cx="10" cy="11" r="7"/><path d="M7 11l2.5 2.5L14 8M19 17v1m0 3h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  message: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
  micOff: '<path d="m2 2 20 20M9 9v3a3 3 0 0 0 5.1 2.2M15 9V5a3 3 0 0 0-5.9-.8M5 10v2a7 7 0 0 0 12 4.9M19 10v2a7 7 0 0 1-.7 3.1M12 19v3m-4 0h8"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5"/><path d="M3 16v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v5m0-8h.01"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
  wifi: '<path d="M2 8.8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0m-11 3.2a5 5 0 0 1 8 0M12 20h.01"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19 19 0 0 1-8.3-3A19 19 0 0 1 5.1 12.5a19 19 0 0 1-3-8.4A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.6 2.8a2 2 0 0 1-.6 1.8L7.5 9.9a16 16 0 0 0 6.6 6.6l1.6-1.6a2 2 0 0 1 1.8-.6l2.8.6a2 2 0 0 1 1.7 2z"/>',
  video: '<rect width="15" height="12" x="2" y="6" rx="2"/><path d="m17 10 5-3v10l-5-3"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  pencil: '<path d="m15 5 4 4M4 20l5-.8L20 8a3 3 0 0 0-4-4L5 15z"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  fileAudio: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13v5m3-7v9m3-6v3"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  spark: '<path d="m12 3 1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8zM20 17v4m-2-2h4"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  clipboard: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4.5a3 3 0 0 1 6 0h-6zM9 12h6M9 16h6"/>',
  arrowUp: '<path d="m7 14 5-5 5 5"/>'
};
function icon(name, className = '') {
  return `<svg class="icon ${className}" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.info}</svg>`;
}
function esc(raw) {
  return String(raw ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function cardHead(symbol, title, right = '') {
  return `<div class="card-head"><span class="card-icon">${icon(symbol,'i24')}</span><h2 class="section-h">${title}</h2><div class="card-head-right">${right}</div></div>`;
}
const navItems = [
  ['dashboard','dashboard','대시보드'], ['patients','users','승객 관리'],
  ['voice','mic','AI 음성 문진'], ['guide','book','의료 가이드'],
  ['equipment','medkit','기내 장비'], ['comms','radio','통신'], ['records','file','기록']
];
function initChrome() {
  $('#side-nav').innerHTML = `<div class="nav-items">${navItems.map(([id,ico,label])=>`<button class="nav-link" data-page="${id}" title="${label}">${icon(ico)}<span>${label}</span></button>`).join('')}</div>`;
  $('#settings-link').innerHTML = `${icon('settings')}<span>설정</span>`;
  $('#flight-icon').innerHTML = icon('plane','i24');
  $('#bell-icon').innerHTML = icon('bell','i24');
  $('#profile-icon').innerHTML = icon('user','i24');
  $('#down-icon').innerHTML = icon('chevronDown','i16');
  $('#menu-toggle').innerHTML = icon('menu');
}
function heading(name, desc, extra = '') {
  return `<div class="page-heading"><div>${name === '환자 분석'?`<button data-page="patients" class="back-link">${icon('arrowLeft','i16')} 승객 목록으로 돌아가기</button>`:''}<h1>${name}</h1><p>${desc}</p></div>${extra}</div>`;
}
function statCard(symbol, label, value, desc, page, danger = false) {
  return `<button class="card stat-card" data-page="${page}" style="text-align:left;border-color:#e9f0fb"><span class="stat-symbol ${danger?'danger':''}">${icon(symbol,'i30')}</span><span class="stat-body"><span class="stat-title">${label}</span><span class="stat-value ${danger?'danger-text':''}" style="display:block">${value}</span><span class="stat-desc" style="display:block">${desc}</span></span><span class="stat-arrow">${icon('chevronRight','i18')}</span></button>`;
}
function patientVitalsInline() {
  return `<div class="vital-inline">
  <div class="vitem">${icon('heart','i18')}<div><label>심박수</label><div class="num">128<small> bpm</small> <span class="delta">▲ +28</span></div><small>정상 60–100</small></div></div>
  <div class="vitem">${icon('thermometer','i18')}<div><label>체온</label><div class="num">37.8<small>°C</small></div><small>참고 36.1–37.2</small></div></div>
  <div class="vitem">${icon('oxygen','i18')}<div><label>산소포화도</label><div class="num">92<small>%</small> <span class="delta down">▼ -4</span></div><small>참고 95–100</small></div></div></div>`;
}
function emergencyCard() {
  return `<section class="card emergency-card">
    ${cardHead('alert','현재 응급상황 현황','<span class="subtle">예시 1건 · 14:32 기준</span>')}
    <div class="emergency-alert"><strong>!</strong> 가상의 환자 상태를 바탕으로 구성된 시연 화면입니다.</div>
    <div class="alert-box"><div class="alert-top"><div class="avatar">${icon('user','i30')}</div>
    <div class="patient-name">45D&nbsp; 박민수</div><span class="patient-age">남 / 71세</span><span class="risk-pill">주의 필요 · 예시</span></div>
    <div class="alert-symptoms"><b>주요 증상</b><div><b>흉통, 호흡곤란</b><p>가슴 압박감 및 호흡 불편감 호소 · 가상 사례</p></div></div>
    ${patientVitalsInline()}</div>
    <button class="wide-button" data-page="analysis">환자 분석으로 이동 ${icon('arrowRight','i18')}</button>
  </section>`;
}
const timeline = [
 ['14:32','red','환자 45D의 생체 신호가 업데이트되었습니다.','심박수 128 bpm · 가상 데이터'],
 ['14:29','amber','산소 공급 시작 기록 (예시)','기존 시연 타임라인 항목'],
 ['14:28','','승무원이 환자를 확인하고 있습니다.','환자 의식 명료, 대화 가능'],
 ['14:25','','지상 의료지원 연결됨 (예시)','실제 외부 서비스와 연결되어 있지 않음'],
 ['14:20','grey','환자 45D 이상 증상이 보고되었습니다.','흉통, 호흡곤란 호소']
];
function timelineCard() {
  return `<section class="card">${cardHead('clock','실시간 기내 의료지원 현황','<span class="subtle">시연용 이벤트</span>')}
  <div class="timeline">${timeline.map(([time,kind,title,desc])=>`<div class="timeline-row"><span class="timeline-time">${time}</span><span class="timeline-rail"><i class="timeline-dot ${kind}"></i></span><div class="timeline-details"><b>${title}</b><p>${desc}</p></div></div>`).join('')}</div></section>`;
}
const equipments = [
 ['AED','자동심장충격기','🩺','1층 전방 (1A)'], ['산소 공급 장비','휴대용 산소통','🫧','1층 중앙 (12D)'],
 ['응급의료키트','응급용품','🧰','2층 후방 (28A)'], ['혈압계 / 산소포화도 측정기','측정 기기','🩻','1층 전방 (1A)']
];
function equipmentPreview() {
  return `<section class="card">${cardHead('medkit','기내 장비 현황',`<button class="head-cta" data-page="equipment">전체 ${icon('chevronRight','i16')}</button>`)}
  ${equipments.slice(0,3).map(([name,desc,emoji])=>`<button data-page="equipment" class="equipment-row" style="width:100%;text-align:left;background:transparent;border-left:0;border-top:0;border-right:0"><span class="equipment-emoji">${emoji}</span><span class="equip-body"><b>${name}</b><small>${desc}</small></span><span class="ok-pill">● 시연</span>${icon('chevronRight','i16')}</button>`).join('')}</section>`;
}
const languages = [['ko','🇰🇷','한국어'],['en','🇺🇸','영어'],['ja','🇯🇵','일본어'],['zh','🇨🇳','중국어'],['es','🇪🇸','스페인어'],['fr','🇫🇷','프랑스어']];
function languagePreview() {
  return `<section class="card">${cardHead('message','다국어 환자 문진')}
  <p class="subtle" style="margin:-7px 0 12px">음성을 환자의 언어로 전사할 수 있습니다.</p>
  <div class="languages-grid">${languages.map(([code,flag,name])=>`<button class="language-btn ${state.language===code?'selected':''}" data-language="${code}"><span class="lang-flag">${flag}</span>${name}</button>`).join('')}</div>
  <button class="wide-button" data-page="voice" style="margin-top:5px">${icon('mic','i18')} 음성 문진 시작하기</button></section>`;
}
function quickPanel() {
  return `<section class="card">${cardHead('spark','승무원 빠른 실행')}
  <div class="quick-grid">
    ${[['patients','users','환자 등록','승객 목록 보기'],['guide','book','의료 가이드','일반 절차 확인'],['equipment','medkit','장비 확인','시연용 비치 목록'],['comms','phone','의료지원 연결','연결 상태 (시연)']].map(([p,ico,title,sub])=>`<button class="quick-card" data-page="${p}">${icon(ico)}<span><b>${title}</b><small>${sub}</small></span></button>`).join('')}
  </div><div class="mini-status">${icon('shield','i18')} 실제 항공기/의료시스템 연동 없음 <b>DEMO</b></div></section>`;
}
function dashboardPage() {
  return `${heading('대시보드','기내 응급상황과 의료 지원 현황을 한눈에 확인할 수 있습니다. · 시연 화면')}
  <div class="stats-grid">${statCard('users','오늘 모니터링 중인 승객','249명','전체 탑승 승객 312명 · 예시','patients')}
  ${statCard('alert','활성 응급 알림','1건','주의 0건 · 경고 1건 · 예시','analysis',true)}
  ${statCard('medkit','사용 가능한 의료 장비','4종','모든 주요 장비 정상 · 예시','equipment')}
  ${statCard('wifi','통신 상태','연결 예시','지상 의료지원 · 미연동','comms')}</div>
  <div class="primary-grid">${emergencyCard()}${timelineCard()}</div>
  <div class="bottom-grid">${equipmentPreview()}${languagePreview()}${quickPanel()}</div>
  <div class="card interview-strip"><div class="interview-intro"><div class="bubble-icon">${icon('mic','i30')}</div><div><h2 class="section-h">AI 음성 문진 · 실제 작동</h2><p>브라우저 마이크로 녹음하거나 음성 파일을 업로드해 Whisper로 변환합니다.<br>인터넷 없이도 로컬 모델로 처리할 수 있습니다.</p></div></div><div style="display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:wrap"><span class="sample-label">WHISPER BASE</span><button class="soft-button" data-page="voice">음성인식 화면 열기 ${icon('arrowRight','i18')}</button></div></div>
  <div class="disclaimer">※ 항공편·환자·장비·생체 신호 및 위험도는 모두 가상 데이터입니다. 임상적 판단이나 실제 응급 처치에 이용하지 마세요.</div>`;
}
function patientSummary() {
  return `<div class="card patient-summary"><div class="avatar">${icon('user','i30')}</div><div class="patient-summary-main"><h2>45D&nbsp; 박민수 <span>남 / 71세</span> <span class="risk-pill" style="font-size:11px">시연 사례</span></h2><p>국적 대한민국 &nbsp; | &nbsp; 언어 한국어, 영어(기초) &nbsp; | &nbsp; 탑승 구간 ICN → LAX</p></div><div class="context-card"><span class="symbol">${icon('heart','i24')}</span><div><b>기저 질환 · 가상 정보</b><p>고혈압, 고지혈증, 2형 당뇨병<br>복용약 정보는 참고용 가상 예시</p></div></div><div class="context-card"><span class="symbol">${icon('medkit','i24')}</span><div><b>알레르기 · 가상 정보</b><p>페니실린(두드러기)<br>실제 환자 정보가 아닙니다</p></div></div></div>`;
}
function symptomCard() {
  const items = [['흉통','가슴 압박감, 흉부 통증 (약 50분 전 시작)','중등도',false],['호흡 곤란','숨이 차고, 깊게 숨쉬기 어려움','중등도',false],['어지러움','간헐적 어지러움 호소','경미',true],['식은땀','땀이 나고 불편감 호소','경미',true]];
  return `<section class="card">${cardHead('alert','현재 증상','<span class="subtle">14:32 · 가상</span>')}
  ${items.map(([title,desc,rank,low])=>`<div class="symptom-row"><span class="symptom-dot ${low?'grey':''}"></span><div><b>${title}</b><small>${desc}</small></div><span class="symptom-rank ${low?'low':''}">${rank}</span></div>`).join('')}</section>`;
}
function vitalCard() {
  const cells = [['heart','심박수','128','bpm','참고 범위 60–100','▲ +28',''],['pulse','혈압','162/98','mmHg','참고 범위 90–120 / 60–80','▲ +32/+18','blue'],['thermometer','체온','37.8','°C','참고 범위 36.1–37.2','▲ +0.8',''],['oxygen','산소포화도','92','%','참고 범위 95–100','▼ -4','blue']];
  return `<section class="card">${cardHead('activity','실시간 생체 신호','<span class="subtle">14:32 · 가상</span>')}<div class="vitals-grid">${cells.map(([ico,lab,val,unit,norm,delta,cls])=>`<div class="vitals-box ${cls}">${icon(ico,'i24')}<div><label>${lab}</label><strong>${val}<span style="font-size:11px;font-weight:700;margin-left:3px">${unit}</span></strong><span class="delta">${delta}</span><small>${norm}</small></div></div>`).join('')}</div></section>`;
}
function riskCard() {
  return `<section class="card risk-card">${cardHead('alert','종합 위험도 평가',`<button class="head-cta" data-dialog="위험도 안내">${icon('info','i16')}</button>`)}
  <div class="risk-panel"><h2>${icon('alert','i30')}중등도 - 높음</h2><div class="risk-blocks"><span class="hot"></span><span class="hot"></span><span class="hot"></span><span class="warm"></span><span></span><span></span></div><p>이 화면의 등급은 가상의 디자인 시안이며, 실제 의학적 위험도 산출 결과가 아닙니다.</p></div>
  <b style="font-size:11px;color:#eb3248">시연용 위험 요인</b><ul class="risk-list"><li><span>흉통 및 호흡곤란 호소</span></li><li><span>기저 질환 관련 가상 정보</span></li><li><span>고령(71세)</span></li><li><span>비정상 활력징후(가상 측정치)</span></li></ul></section>`;
}
const series = {
  heart:{label:'심박수',unit:'bpm',values:[92,96,103,116,121,127,124,128],min:60,max:150,stroke:'#ff4b5b'},
  pressure:{label:'혈압(수축기)',unit:'mmHg',values:[136,141,143,150,151,158,160,162],min:90,max:180,stroke:'#287cff'},
  oxygen:{label:'산소포화도',unit:'%',values:[98,98,97,96,95,95,93,92],min:88,max:100,stroke:'#19b4c6'},
  temp:{label:'체온',unit:'°C',values:[36.7,36.8,36.9,37.1,37.2,37.3,37.6,37.8],min:36,max:38.5,stroke:'#f29d2a'}
};
function chartSvg() {
  const d = series[state.chart] || series.heart;
  const W=450,H=170,l=36,r=12,t=14,b=28;
  const pts=d.values.map((y,i)=>[l+i*(W-l-r)/(d.values.length-1),t+(d.max-y)/(d.max-d.min)*(H-t-b)]);
  const lines=pts.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area=lines+` L${pts[pts.length-1][0]},${H-b} L${pts[0][0]},${H-b} Z`;
  const horiz=[0,1,2,3].map(i=>{let y=t+i*(H-t-b)/3;let v=(d.max-i*(d.max-d.min)/3).toFixed(d.max<40?1:0);return `<line x1="${l}" y1="${y}" x2="${W-r}" y2="${y}" stroke="#e6eef9"/><text x="${l-7}" y="${y+4}" text-anchor="end" fill="#8195b4" font-size="10">${v}</text>`}).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="시연용 ${d.label} 추이 그래프">
    <defs><linearGradient id="gchart" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${d.stroke}" stop-opacity=".2"/><stop offset="1" stop-color="${d.stroke}" stop-opacity=".015"/></linearGradient></defs>
    ${horiz}${[0,1,2,3,4,5,6,7].map(i=>`<line x1="${pts[i][0]}" y1="${t}" x2="${pts[i][0]}" y2="${H-b}" stroke="#f2f6fd"/>`).join('')}
    <path d="${area}" fill="url(#gchart)"/><path d="${lines}" fill="none" stroke="${d.stroke}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    ${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.8" fill="${d.stroke}" stroke="white" stroke-width="1.5"/>`).join('')}
    ${['08','09','10','11','12','13','14','15'].map((s,i)=>`<text x="${pts[i][0]}" y="${H-7}" font-size="10" text-anchor="middle" fill="#748bb3">${s}:00</text>`).join('')}
    <rect x="310" y="7" width="126" height="29" rx="7" fill="white" stroke="#dfebfa"/><text x="374" y="26" text-anchor="middle" font-size="12" font-weight="bold" fill="#172c55">${d.values.at(-1)} ${d.unit}</text>
  </svg>`;
}
function trendsCard() {
  return `<section class="card">${cardHead('activity','생체 신호 추이','<span class="subtle">시연용 그래프</span>')}
  <div class="chart-tabs">${[['heart','심박수'],['pressure','혈압'],['oxygen','산소포화도'],['temp','체온']].map(([id,label])=>`<button data-chart="${id}" class="chart-tab ${state.chart===id?'on':''}">${label}</button>`).join('')}</div>${chartSvg()}</section>`;
}
function chatSummary() {
  const data=[['14:28','승무원','어디가 불편하신가요?'],['14:29','환자','가슴이 조이고 숨이 차요.'],['14:29','승무원','언제부터 증상이 시작되었나요?'],['14:30','환자','약 50분 전부터 갑자기 시작됐습니다.'],['14:31','승무원','과거에 비슷한 증상이 있었나요?'],['14:31','환자','고혈압 약은 먹고 있지만, 이런 증상은 처음입니다.']];
  return `<section class="card">${cardHead('message','다국어 환자 면담 요약','<span class="sample-label">한국어 · 예시</span>')}
  <div class="chat-list">${data.map(([time,actor,txt])=>`<div class="chat-row"><span>${time}</span><strong>${actor}</strong><div>${txt}</div></div>`).join('')}</div>
  <div class="auto-summary"><b>시연 문진 요약</b> — 환자는 약 50분 전 시작된 가상의 흉통과 호흡곤란을 호소합니다. 아래 실제 음성인식 기능으로 신규 문진 내용을 입력할 수 있습니다.</div></section>`;
}
const checklistLabels = ['지속적인 환자 상태 확인','책임 승무원에게 환자 상황 공유','필요 시 기내 의료 지원 요청','기내 비상 대응 절차 확인','응급 의료키트 위치 확인','추가 증상 발생 시 기록','착륙 후 인계 정보 정리'];
function checklistCard() {
  return `<section class="card">${cardHead('clipboard','권장 확인 사항','<span class="subtle">시연용 체크리스트</span>')}
  <div class="checklist">${checklistLabels.map((item,i)=>`<label class="check-row"><input type="checkbox" ${i<2?'checked':''}><span>${item}</span></label>`).join('')}</div><p class="disclaimer">※ 기관의 공식 응급 절차 및 의료진 지시를 우선하세요.</p></section>`;
}
function analysisPage() {
  return `${heading('환자 분석','선택된 승객의 상태를 종합적으로 확인하고, 음성 문진 내용을 기록합니다.',`<div class="card" style="padding:13px 15px;display:flex;align-items:center;gap:11px">${icon('pulse','i24')}<div><b style="font-size:12px">의료진 모드</b><p class="subtle" style="margin:1px 0 0">추가 정보 표시 (시연)</p></div><button data-toggle-medical aria-label="의료진 모드 전환" aria-pressed="${state.medicalMode}" class="switch ${state.medicalMode?'on':''}"></button></div>`)}
  ${patientSummary()}<div class="patient-grid">${symptomCard()}${vitalCard()}${riskCard()}</div>
  <div class="detail-grid">${trendsCard()}${chatSummary()}${checklistCard()}</div>
  <section class="card long-voice">${cardHead('mic','AI 음성 문진 — 실제 작동','<span class="sample-label">WHISPER LOCAL</span>')}${voicePanel()}</section>
  <div class="disclaimer">※ 환자와 측정치 모두 가상이며 실제 의료지원이나 의료 위험도 평가를 제공하지 않습니다.</div>`;
}
function voicePanel() {
  const currentlySelected=state.audioName ? `선택된 파일: ${esc(state.audioName)}` : '파일을 선택하거나 마이크로 음성을 녹음하세요.';
  return `<div class="voice-grid">
    <div class="voice-controls">
      <div class="voice-detect"><div class="voice-wave ${state.recording?'live':''}"><span></span><span></span><span></span></div><div><b>Whisper 음성 인식</b><p>현재 PC에서 음성을 텍스트로 변환 · 서버에 영구 저장하지 않음</p></div></div>
      <label class="form-label" for="language-select">음성 언어</label><select class="select-field" id="language-select"><option value="auto" ${state.language==='auto'?'selected':''}>자동 감지</option>${languages.map(([key,flag,name])=>`<option value="${key}" ${state.language===key?'selected':''}>${flag} ${name}</option>`).join('')}</select>
      <label class="form-label">마이크로 녹음</label><div class="record-actions"><button id="start-record" class="record-start" ${state.recording||state.busy?'disabled':''}>${icon('mic','i18')} 녹음 시작</button><button id="stop-record" class="record-stop" ${!state.recording?'disabled':''}>${icon('stop','i18')} 녹음 종료 <span id="record-time">${state.recording ? formatDuration(Math.floor((Date.now()-state.startedAt)/1000)):''}</span></button></div>
      <div class="upload-zone"><div><b style="font-size:12px">기존 음성 파일 업로드</b><p>WAV / MP3 / M4A / WEBM 등 · 최대 30MB</p></div><button id="select-file">${icon('upload','i16')} 파일 선택</button><input type="file" id="audio-file" class="screen-reader-only" accept="audio/*,.webm,.m4a,.wav,.mp3,.mp4,.ogg,.flac,.aac"/></div>
      <p class="muted-note" id="selected-audio">${currentlySelected}</p>
      ${state.audioUrl?`<audio class="media-preview" src="${esc(state.audioUrl)}" controls></audio>`:''}
      <button class="wide-button" id="transcribe-btn" ${!state.audioBlob||state.busy||state.recording?'disabled':''}>${icon('spark','i18')} ${state.busy?'Whisper 처리 중...':'음성을 텍스트로 변환'}</button>
      <div class="voice-status ${state.messageType}" id="voice-status">${state.busy?'<span class="pulse"></span>':''}${esc(state.message)}</div>
      <div class="disclaimer">처음에는 Whisper 모델 다운로드가 필요할 수 있으며, 변환에는 시간이 걸릴 수 있습니다. 마이크 녹음은 로컬 주소에서만 동작합니다.</div>
    </div>
    <div class="transcript-card"><h3>변환된 문진 텍스트</h3><p>녹음 또는 업로드한 음성의 원문을 확인할 수 있어요.</p>
      <div class="transcript-text ${!state.transcript?'transcript-placeholder':''}" id="transcript-output">${state.transcript?esc(state.transcript):'아직 변환된 텍스트가 없습니다.\n왼쪽에서 음성을 입력하고 변환을 눌러주세요.'}</div>
      <div class="transcript-actions"><button data-action="copy" ${!state.transcript?'disabled':''}>${icon('copy','i16')} 복사</button><button data-action="download" ${!state.transcript?'disabled':''}>${icon('download','i16')} TXT 저장</button><button data-action="save-record" ${!state.transcript?'disabled':''}>${icon('plus','i16')} 문진 기록에 추가</button><button data-action="clear">${icon('reset','i16')} 초기화</button></div>
      <div class="disclaimer" style="margin-top:15px">AI 음성인식 결과에는 누락·오인식이 있을 수 있습니다. 의료기록으로 사용하기 전에 사람이 원음을 확인해야 합니다.</div>
    </div>
  </div>`;
}
function voicePage() {
  return `${heading('AI 음성 문진','마이크로 말하거나 기존 음성 파일을 업로드해 Whisper로 텍스트를 추출합니다.')}
  <div class="page-callout">${icon('shield','i24')}<div>이 기능은 실제 작동합니다. 전사는 로컬 PC의 Whisper 모델에서 수행하며, 서버는 요청에 사용된 임시 음성 파일을 처리 후 삭제합니다. 실제 환자 정보가 아닌 테스트 음성 사용을 권장합니다.</div></div>
  <section class="card">${cardHead('mic','다국어 음성 인식','<span class="sample-label">REAL FEATURE</span>')}${voicePanel()}</section>
  <div class="secondary-grid" style="margin-top:13px"><section class="card">${cardHead('shield','로컬 전사')}<p class="subtle">오디오 처리에 외부 API 키가 필요하지 않습니다. 최초 모델 설치 시 인터넷 연결은 필요할 수 있어요.</p></section>
  <section class="card">${cardHead('globe','지원 언어')}<p class="subtle">한국어 · 영어 · 일본어 · 중국어 · 스페인어 · 프랑스어, 자동 감지</p></section>
  <section class="card">${cardHead('fileAudio','문진 원문 보존')}<p class="subtle">인식 결과를 복사하거나 TXT로 내려받을 수 있습니다. 저장 버튼을 누르면 현재 화면의 시연 기록에 추가돼요.</p></section></div>`;
}
function patientsPage() {
  const people = [['45D','박민수','남 / 71세','주의 필요 · 가상 사례','analysis'],['12A','김하나','여 / 34세','정상 · 가상 승객','analysis'],['21F','이도현','남 / 42세','정상 · 가상 승객','analysis'],['33C','정서윤','여 / 28세','정상 · 가상 승객','analysis']];
  const filtered=people.filter(p=>p.slice(0,4).join(' ').toLowerCase().includes(state.patientQuery.toLowerCase()));
  return `${heading('승객 관리','환자 목록과 시연용 승객 정보를 확인합니다.',`<span class="sample-label">가상 승객 정보</span>`)}
    <section class="card simple-panel">${cardHead('users','승객 목록','<span class="subtle">시연용 4명</span>')}
      <div class="filter-row"><label class="search-box">${icon('search','i18')}<input id="patient-search" value="${esc(state.patientQuery)}" placeholder="좌석번호 / 이름 검색" aria-label="승객 검색"/></label><span class="demo-tag">실제 항공사 DB 미연동</span></div>
      <div class="big-list" id="patients-list">${filtered.length?filtered.map(([seat,name,extra,status,page],idx)=>`<button class="list-entry" data-page="${page}" style="text-align:left;width:100%;cursor:pointer"><span class="avatar" style="height:46px;width:46px">${icon('user')}</span><div class="entry-main"><h3>${seat} &nbsp; ${name} <span style="font-weight:500;color:#8493ae;margin-left:7px">${extra}</span></h3><p>${idx===0?'증상 보고 · 가상의 환자 분석 상세 보기':'가상 승객 프로필'}</p></div><span class="${idx===0?'symptom-rank':'ok-pill'}">${status}</span>${icon('chevronRight','i16')}</button>`).join(''):`<div class="empty-state">검색 결과가 없습니다.</div>`}</div>
    </section>`;
}
function guidePage() {
  const guides=[['기내 환자 초기 대응','환자의 안전을 확보하고 객실 안전 절차에 따라 책임 승무원에게 상황을 공유합니다.'],['상황 기록 및 인계','증상 발생 시각, 환자가 말한 내용, 관찰 및 수행 조치의 사실관계를 기록합니다.'],['기내 의료지원 요청','항공사 절차에 따라 기내 의료인력 및 지상 의료지원 요청 여부를 확인합니다.'],['장비 확인','담당 승무원이 승인된 절차에 따라 기내 의료용품의 위치와 상태를 점검합니다.']];
  return `${heading('의료 가이드','기내 의료지원 시 참고할 일반적인 운영 절차를 보여주는 시연 화면.')}
  <div class="page-callout">${icon('info','i24')}<div>이 페이지는 진단·처치 가이드가 아닌 제품 시안입니다. 실제 긴급 상황에서는 항공사 공식 지침, 훈련받은 절차 및 의료 전문가의 지시를 우선해야 합니다.</div></div>
  <section class="card simple-panel">${cardHead('book','일반적인 대응 항목','<span class="sample-label">DEMO GUIDE</span>')}<div class="big-list">${guides.map(([title,desc],i)=>`<button class="list-entry" data-dialog="${title}" style="width:100%;text-align:left"><span class="stat-symbol" style="height:42px;width:42px">${icon(i%2?'clipboard':'medkit')}</span><div class="entry-main"><h3>${title}</h3><p>${desc}</p></div>${icon('chevronRight','i18')}</button>`).join('')}</div></section>`;
}
function equipmentPage() {
  return `${heading('기내 장비','항공기 의료 장비의 시연용 위치 및 준비 상태입니다.')}
    <div class="secondary-grid">${equipments.map(([name,desc,emoji,location])=>`<section class="card"><div style="display:flex;gap:13px;align-items:center"><span class="equipment-thumb">${emoji}</span><div><b style="font-size:14px">${name}</b><p class="subtle">${desc}</p><span class="ok-pill">● 사용 가능 · 예시</span></div></div><div class="mini-status">${icon('medkit','i18')} 시연 위치: ${location}</div><button class="soft-button" style="margin-top:13px;width:100%" data-dialog="${name}">장비 상세 보기 ${icon('chevronRight','i16')}</button></section>`).join('')}</div>`;
}
function commsPage() {
  return `${heading('통신','항공기 및 지상 의료지원 통신 상태를 표시하는 시연 페이지.')}
  <div class="page-callout">${icon('info','i24')}<div>아직 실제 항공기 통신 장치, 지상 의료진, 화상회의 서비스와 연결되지 않았습니다. 아래 상태는 전부 가상입니다.</div></div>
  <div class="secondary-grid">${[['wifi','위성 통신','정상 연결 · 예시'],['phone','지상 의료지원','연결 가능 · 예시'],['video','화상 자문','대기 중 · 예시']].map(([ico,title,status])=>`<section class="card">${cardHead(ico,title,'<span class="sample-label">시연</span>')}<div class="note-box"><strong>${status}</strong><br>실제 통신 서비스와는 연결되지 않았습니다.</div><button class="soft-button" data-dialog="${title}" style="margin-top:13px;width:100%">상태 확인</button></section>`).join('')}</div>`;
}
function recordsPage() {
  return `${heading('기록','현재 브라우저 화면에만 저장된 음성 문진 기록을 볼 수 있습니다.',`<button class="soft-button" data-action="clear-records">${icon('reset','i16')} 기록 초기화</button>`)}
    <div class="page-callout">${icon('shield','i24')}<div>문진 기록은 서버나 데이터베이스에 저장하지 않습니다. 새로고침하면 사라지는 임시 시연 기록입니다. 실제 환자의 개인정보를 입력하지 마세요.</div></div>
    <section class="card simple-panel">${cardHead('file','문진 기록',`<span class="sample-label">${state.records.length}개</span>`)}
    ${state.records.length?`<div class="big-list">${state.records.map((r,i)=>`<div class="list-entry"><span class="stat-symbol">${icon('fileAudio')}</span><div class="entry-main"><h3>문진 기록 ${state.records.length-i} <span class="subtle">${esc(r.time)} · ${esc(r.language)}</span></h3><p style="white-space:pre-wrap;word-break:break-word;font-size:12px;color:#405b83">${esc(r.text)}</p></div></div>`).join('')}</div>`:`<div class="empty-state">${icon('fileAudio','i30')}<b>아직 저장한 문진 기록이 없습니다.</b><p>AI 음성 문진에서 인식한 텍스트를 기록에 추가해 보세요.</p><button class="soft-button" data-page="voice">음성 문진 시작하기</button></div>`}</section>`;
}
function settingsPage() {
  return `${heading('설정','AeroCare 웹 프로토타입 실행 환경을 확인합니다.')}
    <div class="two-col"><section class="card">${cardHead('settings','프로토타입 설정')}
    <div class="setting-row"><div><b>의료진 모드</b><p>환자 분석 화면에서 가상 의료 참고 정보를 표시합니다.</p></div><button class="switch ${state.medicalMode?'on':''}" data-toggle-medical aria-label="의료진 모드 전환"></button></div>
    <div class="setting-row"><div><b>기본 문진 언어</b><p>Whisper에서 인식할 음성 언어</p></div><select id="settings-language" class="select-field" style="max-width:155px">${[['auto','자동 감지'],...languages.map(([c,f,n])=>[c,n])].map(([c,n])=>`<option value="${c}" ${state.language===c?'selected':''}>${n}</option>`).join('')}</select></div>
    <div class="setting-row"><div><b>전사 방식</b><p>Whisper 모델을 실행하는 내 컴퓨터에서만 음성을 처리</p></div><span class="ok-pill">로컬</span></div></section>
    <section class="card">${cardHead('info','실행 상태')}<div class="note-box" id="server-health">서버 및 FFmpeg 상태 확인 중...</div><button data-action="recheck" class="soft-button" style="margin-top:14px;width:100%">${icon('reset','i18')} 연결 상태 새로고침</button><p class="disclaimer">브라우저는 이 컴퓨터의 http://127.0.0.1:8501 서버로 연결됩니다.</p></section></div>`;
}
function render() {
  const map={dashboard:dashboardPage,patients:patientsPage,analysis:analysisPage,voice:voicePage,guide:guidePage,equipment:equipmentPage,comms:commsPage,records:recordsPage,settings:settingsPage};
  $('#content').innerHTML = (map[state.page]||dashboardPage)();
  document.querySelectorAll('[data-page]').forEach(el=>{
    if(el.classList.contains('nav-link')) {
      el.classList.toggle('active', el.dataset.page===state.page || (state.page==='analysis'&&el.dataset.page==='patients'));
      if(el.classList.contains('active'))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
    }
  });
  if (state.page==='settings') refreshHealth();
  if (state.recording) updateTimer();
}
function navigate(page) {
  if(state.busy){toast('음성 변환이 진행 중입니다. 완료 후 이동해 주세요.');return;}
  if(state.recording){toast('녹음 중입니다. 먼저 녹음을 종료해 주세요.');return;}
  state.page=page;
  state.menuOpen=false;
  $('#sidebar').classList.remove('open');
  history.replaceState(null,'','#'+page);
  render();window.scrollTo({top:0,behavior:'instant'});
}
let toastTimer=0;
function toast(message) {
  const target=$('#toast');target.textContent=message;target.classList.add('show');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>target.classList.remove('show'),3800);
}
function showModal(title){
  const safe=esc(title);
  $('#modal-root').innerHTML=`<div class="modal-backdrop" data-close-dialog><div class="modal-box" role="dialog" aria-modal="true" aria-label="${safe}"><h2>${safe}</h2><p>이 화면은 사용자 인터페이스 시연용입니다. 실제 항공사 운영 시스템이나 의료기관에 연결되지 않았습니다.</p><button class="wide-button modal-close" data-close-dialog>확인 ${icon('check','i16')}</button></div></div>`;
}
function formatDuration(sec){return `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;}
function updateTimer(){const target=$('#record-time');if(target)target.textContent=formatDuration(Math.floor((Date.now()-state.startedAt)/1000));}
function setMessage(text,type=''){
  state.message=text;state.messageType=type;
  const node=$('#voice-status');if(node){node.className=`voice-status ${type}`;node.textContent=text;}
}
function setAudio(blob,name){
  if(state.audioUrl)URL.revokeObjectURL(state.audioUrl);
  state.audioBlob=blob;state.audioName=name;state.audioUrl=URL.createObjectURL(blob);
  state.transcript='';setMessage('파일이 준비되었습니다. 음성 텍스트 변환 버튼을 눌러주세요.','success');render();
}
async function startRecording(){
  if(state.recording||state.busy)return;
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){setMessage('이 브라우저에서는 마이크 녹음을 지원하지 않습니다. Chrome / Edge에서 localhost로 접속하세요.','error');return;}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
    state.stream=stream;
    const types=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'];
    const chosen=types.find(t=>MediaRecorder.isTypeSupported(t));
    const rec=new MediaRecorder(stream,chosen?{mimeType:chosen}:undefined);
    state.recorder=rec;state.chunks=[];
    rec.ondataavailable=e=>{if(e.data.size>0)state.chunks.push(e.data);};
    rec.onstop=()=>{
      clearInterval(state.timer);state.timer=null;
      const mime=rec.mimeType||'audio/webm';
      const ext=mime.includes('mp4')?'m4a':mime.includes('ogg')?'ogg':'webm';
      if(state.chunks.length){const blob=new Blob(state.chunks,{type:mime});setAudio(blob,`microphone.${ext}`);}else{setMessage('녹음된 소리가 없습니다. 다시 시도해 주세요.','error');render();}
      if(state.stream){state.stream.getTracks().forEach(t=>t.stop());state.stream=null;}
    };
    rec.onerror=()=>{setMessage('녹음 중 오류가 발생했습니다.','error');stopRecording();};
    rec.start(500);state.recording=true;state.startedAt=Date.now();
    state.timer=setInterval(()=>{updateTimer();if(Date.now()-state.startedAt>60000)stopRecording();},250);
    setMessage('녹음 중입니다. 말을 마친 뒤 녹음 종료를 누르세요.');render();
  }catch(err){setMessage(err.name==='NotAllowedError'?'마이크 권한이 거부되었습니다. 브라우저 사이트 권한을 확인하세요.':'마이크를 시작할 수 없습니다. 연결된 마이크를 확인하세요.','error');}
}
function stopRecording(){
  if(!state.recording||!state.recorder)return;
  state.recording=false;
  if(state.recorder.state!=='inactive')state.recorder.stop();
  clearInterval(state.timer);state.timer=null;
  setMessage('녹음 종료 중...');render();
}
async function transcribeAudio(){
  if(!state.audioBlob||state.recording||state.busy){toast('먼저 음성을 녹음하거나 파일을 선택해 주세요.');return;}
  state.busy=true;setMessage('Whisper가 음성을 분석하고 있습니다. 첫 실행에는 모델 다운로드가 필요할 수 있어요.');render();
  const body=new FormData();body.append('audio',state.audioBlob,state.audioName||'recording.webm');body.append('language',state.language);
  try{
    const response=await fetch('/api/transcribe',{method:'POST',body});
    let data={};try{data=await response.json();}catch{}
    if(!response.ok)throw new Error(data.detail||`요청 실패 (HTTP ${response.status})`);
    state.transcript=String(data.text||'').trim();state.transcriptLanguage=data.language||state.language;
    setMessage(state.transcript?'변환 완료! 아래 텍스트를 확인해 주세요.':'변환이 완료됐지만 음성이 인식되지 않았습니다.','success');
  }catch(err){setMessage(`오류: ${err.message}`,'error');}
  finally{state.busy=false;render();}
}
async function copyTranscript(){
  if(!state.transcript)return;
  try{await navigator.clipboard.writeText(state.transcript);toast('인식 텍스트를 복사했습니다.');}
  catch{toast('복사 권한을 확인하거나 텍스트를 직접 선택해 주세요.');}
}
function downloadTranscript(){
  if(!state.transcript)return;
  const blob=new Blob(['\ufeff'+state.transcript],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='AeroCare_transcript.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  toast('TXT 파일 다운로드를 시작했습니다.');
}
function clearVoice(){
  if(state.busy||state.recording)return;
  if(state.audioUrl)URL.revokeObjectURL(state.audioUrl);
  state.audioBlob=null;state.audioName='';state.audioUrl='';state.transcript='';setMessage('마이크로 녹음하거나 파일을 선택해 주세요.');render();
}
function saveRecord(){
  if(!state.transcript)return;
  state.records.unshift({text:state.transcript,language:state.transcriptLanguage,time:new Date().toLocaleString('ko-KR')});
  toast('현재 화면의 시연용 문진 기록에 추가했습니다.');
}
async function refreshHealth(){
  const node=$('#server-health');if(!node)return;
  try{
    const res=await fetch('/api/health');if(!res.ok)throw new Error();const data=await res.json();
    node.innerHTML=`<strong>웹 서버 연결됨</strong><br>Whisper 모델: ${esc(data.model)}<br>FFmpeg: <b style="color:${data.ffmpeg?'#06ae74':'#e03348'}">${data.ffmpeg?'준비됨':'설치 또는 PATH 등록 필요'}</b><br>서버 접근: 로컬(127.0.0.1)`;
  }catch{node.textContent='웹 서버 상태를 확인할 수 없습니다.';}
}
// Global event delegation avoids duplicate listeners on page changes.
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-close-dialog]')){if(e.target.closest('.modal-box')&&!e.target.closest('.modal-close'))return;$('#modal-root').innerHTML='';return;}
  const p=e.target.closest('[data-page]');if(p){navigate(p.dataset.page);return;}
  const language=e.target.closest('[data-language]');if(language){state.language=language.dataset.language;render();toast('선택한 언어가 음성 문진에 적용됩니다.');return;}
  const tab=e.target.closest('[data-chart]');if(tab){state.chart=tab.dataset.chart;render();return;}
  if(e.target.closest('[data-toggle-medical]')){state.medicalMode=!state.medicalMode;render();toast(state.medicalMode?'의료진 모드가 켜졌습니다.':'의료진 모드가 꺼졌습니다.');return;}
  const dlg=e.target.closest('[data-dialog]');if(dlg){showModal(dlg.dataset.dialog);return;}
  if(e.target.closest('#menu-toggle')){$('#sidebar').classList.toggle('open');return;}
  if(e.target.closest('#notifications')){showModal('응급 알림 1건 (가상 시연)');return;}
  if(e.target.closest('#profile')){showModal('승무원 데모 계정');return;}
  if(e.target.closest('#start-record')){await startRecording();return;}
  if(e.target.closest('#stop-record')){stopRecording();return;}
  if(e.target.closest('#select-file')){$('#audio-file')?.click();return;}
  if(e.target.closest('#transcribe-btn')){await transcribeAudio();return;}
  const action=e.target.closest('[data-action]')?.dataset.action;
  if(action==='copy')await copyTranscript();
  if(action==='download')downloadTranscript();
  if(action==='save-record')saveRecord();
  if(action==='clear')clearVoice();
  if(action==='clear-records'){state.records=[];render();toast('시연용 문진 기록을 초기화했습니다.');}
  if(action==='recheck')refreshHealth();
});
document.addEventListener('change', e=>{
  if(e.target.matches('#language-select,#settings-language')){state.language=e.target.value;toast('음성 언어 설정을 변경했습니다.');return;}
  if(e.target.matches('#audio-file')){
    const file=e.target.files?.[0];if(!file)return;
    if(file.size>30*1024*1024){setMessage('파일 크기는 30MB 이하여야 합니다.','error');return;}
    const ext='.'+(file.name.split('.').pop()||'').toLowerCase();
    if(!['.webm','.wav','.mp3','.mp4','.m4a','.ogg','.flac','.aac','.mpeg','.oga'].includes(ext)){setMessage('지원하지 않는 파일 형식입니다.','error');return;}
    setAudio(file,file.name);
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='patient-search'){
    const pos=e.target.selectionStart;state.patientQuery=e.target.value;
    const all=$('#patients-list');
    const people=[['45D','박민수','남 / 71세','주의 필요 · 가상 사례'],['12A','김하나','여 / 34세','정상 · 가상 승객'],['21F','이도현','남 / 42세','정상 · 가상 승객'],['33C','정서윤','여 / 28세','정상 · 가상 승객']];
    const filtered=people.filter(p=>p.join(' ').toLowerCase().includes(state.patientQuery.toLowerCase()));
    all.innerHTML=filtered.length?filtered.map(([seat,name,extra,status],idx)=>`<button class="list-entry" data-page="analysis" style="text-align:left;width:100%"><span class="avatar" style="height:46px;width:46px">${icon('user')}</span><div class="entry-main"><h3>${seat} &nbsp; ${name} <span style="font-weight:500;color:#8493ae;margin-left:7px">${extra}</span></h3><p>${idx===0?'증상 보고 · 시연용 상세':'가상 승객'}</p></div><span class="${seat==='45D'?'symptom-rank':'ok-pill'}">${status}</span>${icon('chevronRight','i16')}</button>`).join(''):'<div class="empty-state">검색 결과가 없습니다.</div>';
  }
});
window.addEventListener('hashchange',()=>{
  const page=location.hash.slice(1);
  if(['dashboard','patients','analysis','voice','guide','equipment','comms','records','settings'].includes(page))navigate(page);
});
window.addEventListener('beforeunload',()=>{
  if(state.stream)state.stream.getTracks().forEach(t=>t.stop());
  if(state.audioUrl)URL.revokeObjectURL(state.audioUrl);
});
initChrome();
state.page=['dashboard','patients','analysis','voice','guide','equipment','comms','records','settings'].includes(location.hash.slice(1))?location.hash.slice(1):'dashboard';
render();
