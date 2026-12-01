'use strict';
/* AeroCare web prototype — all patient, flight and health metrics are simulated. */
const $ = (selector, root = document) => root.querySelector(selector);
const state = {
  page: 'dashboard', language: 'ko', chart: 'heart', medicalMode: true,
  turnKey: null, turnText: '', turnPatient: null, guidance: null, guidanceText: '', guidancePatient: null, originalTranscript: '', transcript: '', transcriptLanguage: 'ko', audioBlob: null, audioName: '', audioUrl: '',
  recording: false, recorder: null, stream: null, chunks: [], startedAt: 0,
  timer: null, busy: false, message: '마이크로 녹음하거나 파일을 선택해 주세요.', messageType: '',
  patients: [], patientId: null, loading: true, loadError: '', saving: false, records: [], modal: null, menuOpen: false, patientQuery: ''
};
const icons = {
  plane: '<path d="M12 2c-.8 0-1.5.7-1.5 1.5V9L3 14v2l7.5-2.5V19L8 21v1l4-1 4 1v-1l-2.5-2v-5.5L21 16v-2l-7.5-5V3.5C13.5 2.7 12.8 2 12 2Z" fill="currentColor" stroke="none"/>',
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
  const flightMeta=document.querySelector('.flight-meta');
  if(flightMeta && !document.getElementById('aircraft-type'))flightMeta.insertAdjacentHTML('beforeend','<span id="aircraft-type" style="font-size:12px;color:#527095;background:#edf4ff;padding:5px 9px;border-radius:7px;white-space:nowrap">B747-8i</span>');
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
  const title=heading('대시보드','기내 승객 상태와 현재 응급상황을 확인합니다.');
  if(state.loading) return `${title}<section class="card">현황을 불러오는 중...</section>`;
  if(state.loadError) return `${title}<section class="card">${esc(state.loadError)} <button class="soft-button" data-action="reload-patients">다시 시도</button></section>`;
  // Explicit demonstration assignments, not an automated medical assessment.
  const monitoringIds=['P001','P002','P003','P004'];
  const monitoring=state.patients.filter(p=>monitoringIds.includes(p.id)).length;
  const emergency=state.patients.find(p=>p.id==='P001');
  const events=emergency?[
    ['14:28','승무원 확인','담당 승무원이 환자 상태를 확인하는 시나리오'],
    ['14:23','모니터링 대상 지정',`${emergency.seat} ${emergency.name} · 경과 확인 시나리오`],
    ['14:20','증상 신고',`${emergency.seat} ${emergency.name} · ${emergency.scenario}`]
  ]:[];
  return `${title}<div class="dashboard-overview">
    <div class="dashboard-metrics">
      <section class="card dashboard-metric"><span class="stat-symbol">${icon('users','i30')}</span><div><p>총 탑승 승객 수</p><strong>250<small>명</small></strong><span>현재 항공편 탑승 인원</span></div></section>
      <section class="card dashboard-metric"><span class="stat-symbol dashboard-monitor-symbol">${icon('activity','i30')}</span><div><p>모니터링 필요 승객 수</p><strong>${monitoring}<small>명</small></strong><span>시연 시나리오 지정 대상</span></div></section>
    </div>
    <div class="dashboard-panels">
      <section class="card dashboard-emergency">${cardHead('alert','현재 응급상황',`<span class="dashboard-count">${emergency?1:0}건 · 시연</span>`)}
      ${emergency?`<div class="dashboard-case"><span class="dashboard-case-label">진행 중 · 가상 상황</span><h2>${esc(emergency.seat)} <span>${esc(emergency.name)}</span></h2><p class="dashboard-demographics">${esc(emergency.sex)} · ${emergency.age}세</p><div class="dashboard-symptom"><span>호소 증상</span><p>${esc(emergency.scenario)}</p></div></div>
      <button class="wide-button" data-patient="${esc(emergency.id)}">환자 상세 보기 ${icon('arrowRight','i18')}</button>`:'<div class="empty-state">등록된 응급 시연 상황이 없습니다.</div>'}
      </section>
      <section class="card dashboard-timeline">${cardHead('clock','타임라인','<span class="subtle">시연 시나리오</span>')}
      <div class="timeline">${events.map(([time,title,detail],i)=>`<div class="timeline-row"><span class="timeline-time">${time}</span><span class="timeline-rail"><i class="timeline-dot ${i===0?'red':''}"></i></span><div class="timeline-details"><b>${esc(title)}</b><p>${esc(detail)}</p></div></div>`).join('')||'<p class="subtle">표시할 시연 이벤트가 없습니다.</p>'}</div>
      </section>
    </div>
    <p class="disclaimer">모니터링 지정·응급상황·타임라인은 가상 시나리오이며 자동 판정이나 실시간 이벤트가 아닙니다.</p>
  </div>`;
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
 const p = selectedPatient();
 if (!p) return patientsPage();
 return `${heading('환자 분석','환자별 정보와 저장된 문진을 확인합니다.')}${patientPicker()}
 <section class="card simple-panel"><h2>${esc(p.seat)} · ${esc(p.name)} (${p.age}세 / ${esc(p.sex)})</h2>
 <p>언어: ${esc(p.language)}</p><p>기저질환: ${esc(p.history)}</p><p>알레르기: ${esc(p.allergies)}</p><p>복용약: ${esc(p.medications)}</p><p>가상 상황: ${esc(p.scenario)}</p>
 <p class="subtle">활력징후 미측정 · 자동 위험도 평가 미구현</p></section>
 <section class="card long-voice">${cardHead('mic','음성·텍스트 문진')}${voicePanel()}</section>${recordList()}`;
}
function voicePanel() {
  const currentlySelected=state.audioName ? `선택된 파일: ${esc(state.audioName)}` : '파일을 선택하거나 마이크로 음성을 녹음하세요.';
  return `<div class="voice-grid">
    <div class="voice-controls">
      <div class="voice-detect"><div class="voice-wave ${state.recording?'live':''}"><span></span><span></span><span></span></div><div><b>Whisper 음성 인식</b><p>음성은 임시 처리 · 확인한 문진은 저장 버튼으로 DB에 저장</p></div></div>
      <label class="form-label" for="language-select">음성 언어</label><select class="select-field" id="language-select" ${state.busy||state.recording?'disabled':''}><option value="auto" ${state.language==='auto'?'selected':''}>자동 감지</option>${languages.map(([key,flag,name])=>`<option value="${key}" ${state.language===key?'selected':''}>${flag} ${name}</option>`).join('')}</select>
      <label class="form-label">마이크로 녹음</label><div class="record-actions"><button id="start-record" class="record-start" ${state.recording||state.busy?'disabled':''}>${icon('mic','i18')} 녹음 시작</button><button id="stop-record" class="record-stop" ${!state.recording?'disabled':''}>${icon('stop','i18')} 녹음 종료 <span id="record-time">${state.recording ? formatDuration(Math.floor((Date.now()-state.startedAt)/1000)):''}</span></button></div>
      <div class="upload-zone"><div><b style="font-size:12px">기존 음성 파일 업로드</b><p>WAV / MP3 / M4A / WEBM 등 · 최대 30MB</p></div><button id="select-file" ${state.busy||state.recording?'disabled':''}>${icon('upload','i16')} 파일 선택</button><input type="file" id="audio-file" class="screen-reader-only" accept="audio/*,.webm,.m4a,.wav,.mp3,.mp4,.ogg,.flac,.aac"/></div>
      <p class="muted-note" id="selected-audio">${currentlySelected}</p>
      ${state.audioUrl?`<audio class="media-preview" src="${esc(state.audioUrl)}" controls></audio>`:''}
      <button class="wide-button" id="transcribe-btn" ${!state.audioBlob||state.busy||state.recording?'disabled':''}>${icon('spark','i18')} ${state.busy?'처리 중...':'음성 변환 + AI 보정 다시 실행'}</button>
      <div class="voice-status ${state.messageType}" id="voice-status">${state.busy?'<span class="pulse"></span>':''}${esc(state.message)}</div>
      <div class="disclaimer">처음에는 Whisper 모델 다운로드가 필요할 수 있으며, 변환에는 시간이 걸릴 수 있습니다. 마이크 녹음은 로컬 주소에서만 동작합니다.</div>
    </div>
    <div class="transcript-card"><h3>변환된 문진 텍스트</h3><p>직접 입력하거나 전사 결과를 확인·수정한 뒤 저장하세요.</p>
      <textarea class="transcript-text" id="transcript-output" maxlength="20000" aria-label="문진 내용" placeholder="직접 입력하거나 음성 전사 결과를 수정하세요." style="width:100%;min-height:180px" ${state.busy||state.saving?'disabled':''}>${esc(state.transcript)}</textarea>
      ${guidancePanel()}<details style="margin:12px 0" ${state.originalTranscript?'':'hidden'}><summary>보정 전 원문 보기</summary><p style="white-space:pre-wrap">${esc(state.originalTranscript)}</p></details><div class="transcript-actions"><button data-action="guidance" ${!state.transcript.trim()||state.busy||state.saving||state.recording?'disabled':''}>문진 분석 · 대응 안내</button><button data-action="correct" ${!state.transcript.trim()||state.busy||state.saving||state.recording?'disabled':''}>로컬 AI 문맥 보정</button><button data-action="copy" ${!state.transcript.trim()||state.saving||state.busy?'disabled':''}>${icon('copy','i16')} 복사</button><button data-action="download" ${!state.transcript.trim()||state.saving||state.busy?'disabled':''}>${icon('download','i16')} TXT 저장</button><button data-action="save-record" ${!state.transcript.trim()||state.saving||state.busy?'disabled':''}>${icon('plus','i16')} 문진 기록에 추가</button><button data-action="clear">${icon('reset','i16')} 초기화</button></div>
      <div class="disclaimer" style="margin-top:15px">AI 음성인식 결과에는 누락·오인식이 있을 수 있습니다. 의료기록으로 사용하기 전에 사람이 원음을 확인해야 합니다.</div>
    </div>
  </div>`;
}
function voicePage() {
  return `${patientPicker()}${heading('AI 음성 문진','마이크로 말하거나 기존 음성 파일을 업로드해 Whisper로 텍스트를 추출합니다.')}
  <div class="page-callout">${icon('shield','i24')}<div>이 기능은 실제 작동합니다. 전사는 로컬 PC의 Whisper 모델에서 수행하며, 서버는 요청에 사용된 임시 음성 파일을 처리 후 삭제합니다. 실제 환자 정보가 아닌 테스트 음성 사용을 권장합니다.</div></div>
  <section class="card">${cardHead('mic','다국어 음성 인식','<span class="sample-label">REAL FEATURE</span>')}${voicePanel()}</section>
  <div class="secondary-grid" style="margin-top:13px"><section class="card">${cardHead('shield','로컬 전사')}<p class="subtle">오디오 처리에 외부 API 키가 필요하지 않습니다. 최초 모델 설치 시 인터넷 연결은 필요할 수 있어요.</p></section>
  <section class="card">${cardHead('globe','지원 언어')}<p class="subtle">한국어 · 영어 · 일본어 · 중국어 · 스페인어 · 프랑스어, 자동 감지</p></section>
  <section class="card">${cardHead('fileAudio','문진 원문 보존')}<p class="subtle">인식 결과를 복사하거나 TXT로 내려받을 수 있습니다. 저장 버튼을 누르면 현재 화면의 시연 기록에 추가돼요.</p></section></div>`;
}
function patientsPage() {
 if(state.loading) return '<section class="card">환자 정보를 불러오는 중...</section>';
 if(state.loadError) return `<section class="card">${esc(state.loadError)} <button data-action="reload-patients">다시 시도</button></section>`;
 return `${heading('승객 관리','모든 환자 정보는 기능 검증용 가상 데이터입니다.')}
 <section class="card simple-panel"><label>이름·좌석 검색 <input id="patient-search" value="${esc(state.patientQuery)}" class="select-field" /></label>
 <div class="big-list" id="patients-list">${patientRows()}</div></section>`;
}
function patientRows() {
 const rows=state.patients.filter(p=>(p.name+' '+p.seat).includes(state.patientQuery.trim()));
 return rows.map(p=>`<button class="list-entry" data-patient="${esc(p.id)}" style="width:100%;text-align:left"><span class="entry-main"><h3>${esc(p.seat)} · ${esc(p.name)} · ${p.age}세</h3><p>${esc(p.scenario)}</p></span>${icon('chevronRight')}</button>`).join('') || '<p>검색 결과가 없습니다.</p>';
}
function selectedPatient(){return state.patients.find(p=>p.id===state.patientId);}
function patientPicker(){return `<label class="form-label">문진 대상 환자 <select id="patient-picker" class="select-field" ${state.busy||state.recording||state.saving?'disabled':''}>${state.patients.map(p=>`<option value="${esc(p.id)}" ${p.id===state.patientId?'selected':''}>${esc(p.seat)} · ${esc(p.name)}</option>`).join('')}</select></label>`;}
function recordList(){return `<section class="card simple-panel">${cardHead('file','저장된 문진',`<span>${state.records.length}건</span>`)}${state.records.map(r=>`<article class="note-box" style="margin:12px 0"><small>${esc(new Date(r.created_at).toLocaleString('ko-KR'))} · ${esc(r.language)}</small><p style="white-space:pre-wrap">${esc(r.text)}</p>${r.original_text?`<details><summary>보정 전 원문</summary><p>${esc(r.original_text)}</p></details>`:''}${savedGuidance(r)}</article>`).join('')||'<p>아직 저장한 문진이 없습니다.</p>'}</section>`;}
async function api(url, options){const r=await fetch(url,options);let data;try{data=await r.json();}catch{throw new Error('서버 응답을 확인해 주세요.');}if(!r.ok)throw new Error(typeof data.detail==='string'?data.detail:'입력 내용 또는 서버 상태를 확인해 주세요.');return data;}
async function loadPatients(){
 state.loading=true;state.loadError='';render();
 try{state.patients=await api('/api/patients');state.patientId=state.patients[0]?.id;state.records=state.patientId?await api(`/api/patients/${state.patientId}/records`):[];}
 catch(e){state.loadError=e.message;}
 finally{state.loading=false;render();}
}
async function selectPatient(id){
 if(state.recording||state.busy||state.saving){toast('진행 중인 작업을 마친 후 환자를 변경하세요.');return;}
 if(id!==state.patientId && (state.transcript||state.audioBlob) && !confirm('저장하지 않은 문진과 녹음을 비우고 환자를 변경할까요?')){render();return;}
 state.busy=true;
 try{const records=await api(`/api/patients/${id}/records`);if(id!==state.patientId){state.busy=false;clearVoice();state.busy=true;}state.patientId=id;state.records=records;state.page='analysis';history.replaceState(null,'','#analysis');}
 catch(e){toast(e.message);}
 finally{state.busy=false;render();}
}
const guideDetails = {
 '기내 환자 초기 대응': {desc:'현장 안전 · 의식과 호흡 · 지원 요청', steps:['주변 위험을 확인하고 가능한 경우 환자에게 도움을 제공해도 되는지 확인합니다.','반응과 정상 호흡 여부를 신속히 확인합니다. 반응이 없거나 정상적으로 숨 쉬지 않으면 즉시 도움과 AED를 요청합니다.','책임 승무원에게 좌석과 상태를 알리고 기내 의료인 지원 및 지상 지원을 요청합니다.','환자 곁에서 상태 변화를 관찰하고 확인 시각을 기록합니다.'], source:'https://www.redcross.org/take-a-class/resources/learn-first-aid/unresponsive-and-breathing-person'},
 '흉통·호흡곤란': {desc:'위험 징후 확인과 신속한 지원 요청', steps:['가슴 압박감, 숨참, 식은땀, 팔·턱·등으로 퍼지는 통증 여부와 시작 시각을 확인합니다.','즉시 책임 승무원과 의료지원 담당자에게 알립니다. 증상이 가벼워 보여도 원인을 임의로 판단하지 않습니다.','의식이 있는 환자는 편하게 호흡할 수 있는 자세로 쉬도록 하고 상태를 계속 살핍니다.','약물이나 산소의 사용은 항공사 절차와 훈련 범위, 의료진 지시에 따릅니다.'], source:'https://www.redcross.org/take-a-class/resources/learn-first-aid/heart-attack'},
 '의식 저하·반응 없음': {desc:'호흡 확인 · 응급지원 · AED 준비', steps:['이름을 부르고 어깨를 가볍게 두드리며 반응과 호흡을 10초 이내로 확인합니다.','반응이 없고 정상 호흡이 없거나 헐떡이기만 하면 도움을 요청하고 즉시 심폐소생술과 AED 사용을 시작합니다. 훈련받은 절차와 AED 음성 안내를 따릅니다.','정상 호흡이 있으면 회복 자세를 고려합니다. 머리·목·등 손상이 의심되면 안전이나 소생술을 위해 필요한 경우 외에는 함부로 움직이지 않습니다.','의료진에게 인계할 때까지 호흡과 반응을 계속 관찰합니다.'], source:'https://www.redcross.org/take-a-class/resources/learn-first-aid/unresponsive-and-breathing-person'},
 '상황 기록 및 인계': {desc:'발생 시각 · 관찰 결과 · 시행 조치', steps:['좌석, 증상 시작 시각, 환자가 직접 말한 증상을 기록합니다.','의식과 호흡 상태, 측정한 활력징후와 측정 시각을 구분해 적습니다.','확인된 병력·복용약·알레르기와 시행한 조치, 시행자, 환자 반응을 기록합니다.','인계 시 현재 상태와 시간순 변화를 전달하고, 확인하지 못한 정보는 미확인으로 표시합니다.'], source:null},
 '기내 의료지원 요청': {desc:'책임 승무원 보고와 의료인 연결', steps:['책임 승무원에게 좌석, 주 증상, 의식·호흡 상태를 전달합니다.','항공사 절차에 따라 기내 의료인 지원을 요청합니다.','지상 지원에 연결되면 환자 상태, 발생 시각, 관찰 결과와 시행 조치를 전달합니다.','연결되지 않으면 책임 승무원에게 알리고 훈련받은 응급 대응을 계속합니다.'], source:null},
 '장비 확인': {desc:'위치 · 외관 · 구성품 확인', steps:['장비 보관 위치를 확인하고 통로를 확보합니다.','외관 손상, 봉인, 소모품 유효기간과 구성품을 확인합니다.','전원이 필요한 기기는 상태 표시와 배터리를 확인합니다.','이상이 있는 장비는 담당자에게 보고하고 사용 후 소모품 보충과 기록을 진행합니다.'], source:null}
};
function guidePage() {
 return `${heading('의료 가이드','상황별 초기 대응과 기록·인계 절차를 확인합니다.')}
 <div class="page-callout">${icon('info','i24')}<div>일반 응급처치 참고 자료입니다. 항공사 공식 절차와 본인의 훈련 범위, 의료진 지시를 우선하세요.</div></div>
 <section class="card simple-panel">${cardHead('book','상황별 대응 가이드')}<div class="big-list">${Object.entries(guideDetails).map(([title,g])=>`<button class="list-entry" data-dialog="${title}" style="width:100%;text-align:left"><span class="stat-symbol">${icon('book')}</span><div class="entry-main"><h3>${title}</h3><p>${g.desc}</p></div>${icon('chevronRight','i18')}</button>`).join('')}</div></section>`;
}
const equipmentDetails = [
 {count:'1대', items:'본체, 성인용 전극 패드, 예비 패드, 가위, 장갑', checks:['상태 표시등과 배터리 확인','전극 패드 포장과 유효기간 확인','접근 통로와 보관함 잠금 상태 확인'], note:'전원을 켠 뒤 장비 음성 안내와 훈련받은 절차에 따릅니다.'},
 {count:'2세트', items:'휴대용 산소통, 압력계, 조절기, 마스크, 연결 튜브', checks:['압력계와 잔량 확인','튜브 꺾임·연결부 손상 확인','보관 고정 상태 확인'], note:'화기·기름을 가까이하지 않습니다. 사용량과 유량은 승인된 절차 및 의료진 지시에 따릅니다.'},
 {count:'1세트', items:'장갑, 거즈, 붕대, 드레싱, 가위 및 봉인된 의료용품', checks:['보관함 봉인과 구성품 목록 확인','소모품 유효기간 확인','개봉·사용한 품목 기록'], note:'약품과 전문 의료용품은 자격과 항공사 절차에 따라 사용합니다.'},
 {count:'각 1대', items:'전자혈압계, 성인용 커프, 산소포화도 측정기, 예비 배터리', checks:['전원·배터리와 커프 연결 확인','센서와 접촉 부위 청결 확인','측정 시각과 수치를 함께 기록'], note:'측정값만으로 상태를 판단하지 말고 증상 및 관찰 결과와 함께 확인합니다.'}
];
function equipmentPage() {
 return `${heading('기내 장비','의료 장비의 보관 위치와 구성품을 확인합니다.')}
 <p class="subtle">위치·수량은 프로젝트에 설정된 비치 정보입니다. 실시간 장비 점검과 연동되지 않습니다.</p>
 <div class="secondary-grid">${equipments.map(([name,desc,emoji,location],i)=>`<section class="card"><div style="display:flex;gap:13px;align-items:center"><span class="equipment-thumb">${emoji}</span><div><b>${name}</b><p class="subtle">${desc}</p><span class="ok-pill">비치 ${equipmentDetails[i].count}</span></div></div><div class="mini-status">${icon('medkit','i18')} ${location}</div><button class="soft-button" style="margin-top:13px;width:100%" data-dialog="${name}">장비 상세 보기 ${icon('chevronRight','i16')}</button></section>`).join('')}</div>`;
}
const commsDetails = {'위성 통신':'현재 통신이 불가합니다.','지상 의료지원':'연락 가능한 병원이 없습니다.','화상 자문':'지상과의 연결 대기중입니다.'};
function commsPage() {
 return `${heading('통신','위성 통신과 지상 의료지원 연결 상태를 확인합니다.')}
 <div class="secondary-grid">${[['wifi','위성 통신','통신 불가'],['phone','지상 의료지원','연락 가능한 병원 없음'],['video','화상 자문','연결 대기 중']].map(([ico,title,status])=>`<section class="card">${cardHead(ico,title)}<div class="note-box"><strong>${status}</strong></div><button class="soft-button" data-dialog="${title}" style="margin-top:13px;width:100%">상태 확인</button></section>`).join('')}</div>`;
}
function recordsPage(){return `${heading('기록','선택한 환자의 문진을 조회합니다. 새로고침 후에도 유지됩니다.')}${patientPicker()}${recordList()}`;}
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
 let body='요청한 항목의 추가 정보가 없습니다.';
 if(commsDetails[title])body=`<p>${esc(commsDetails[title])}</p>`;
 else if(guideDetails[title]){
  const g=guideDetails[title];
  body=`<p class="subtle">${g.desc}</p><ol style="padding-left:22px;line-height:1.9">${g.steps.map(x=>`<li style="margin-bottom:10px">${esc(x)}</li>`).join('')}</ol>${g.source?`<p><a href="${g.source}" target="_blank" rel="noopener noreferrer">공식 참고 자료 · American Red Cross ↗</a></p>`:'<p class="subtle">기내 상황 보고와 인계를 위한 운영 체크리스트</p>'}`;
 }else{
  const index=equipments.findIndex(e=>e[0]===title);
  if(index>=0){const d=equipmentDetails[index];body=`<div class="note-box"><b>보관 위치</b><p>${esc(equipments[index][3])}</p><b>비치 수량</b><p>${d.count}</p><b>구성품</b><p>${d.items}</p></div><h3>사용 전 확인</h3><ul style="line-height:1.9">${d.checks.map(x=>`<li>${x}</li>`).join('')}</ul><p>${d.note}</p>`;}
 }
 $('#modal-root').innerHTML=`<div class="modal-backdrop" data-close-dialog><div class="modal-box" style="max-height:85vh;overflow-y:auto" role="dialog" aria-modal="true" aria-label="${safe}"><h2>${safe}</h2>${body}<button class="wide-button modal-close" data-close-dialog>확인 ${icon('check','i16')}</button></div></div>`;
 $('#modal-root .modal-close')?.focus();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#modal-root').innerHTML='';});
function formatDuration(sec){return `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;}
function updateTimer(){const target=$('#record-time');if(target)target.textContent=formatDuration(Math.floor((Date.now()-state.startedAt)/1000));}
function setMessage(text,type=''){
  state.message=text;state.messageType=type;
  const node=$('#voice-status');if(node){node.className=`voice-status ${type}`;node.textContent=text;}
}
function setAudio(blob,name){
  if(state.audioUrl)URL.revokeObjectURL(state.audioUrl);
  state.audioBlob=blob;state.audioName=name;state.audioUrl=URL.createObjectURL(blob);
  state.transcript='';state.originalTranscript='';setMessage('파일이 준비되었습니다. 음성 변환 + AI 보정 버튼을 눌러주세요.','success');render();
}
async function startRecording(){
  if(state.recording||state.busy||state.saving)return;
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){setMessage('이 브라우저에서는 마이크 녹음을 지원하지 않습니다. Chrome / Edge에서 localhost로 접속하세요.','error');return;}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
    state.stream=stream;
    const types=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'];
    const chosen=types.find(t=>MediaRecorder.isTypeSupported(t));
    const rec=new MediaRecorder(stream,chosen?{mimeType:chosen}:undefined);
    state.recorder=rec;state.chunks=[];
    rec.ondataavailable=e=>{if(e.data.size>0)state.chunks.push(e.data);};
    let recordingFailed=false;
    rec.onstop=async ()=>{
      state.recording=false;
      clearInterval(state.timer);state.timer=null;
      const mime=rec.mimeType||'audio/webm';
      const ext=mime.includes('mp4')?'m4a':mime.includes('ogg')?'ogg':'webm';
      const chunks=state.chunks.slice();
      stream.getTracks().forEach(t=>t.stop());state.stream=null;
      state.busy=false;
      if(recordingFailed || !chunks.length){
        setMessage(recordingFailed?'녹음 실패: 다시 녹음해 주세요.':'녹음된 소리가 없습니다. 다시 시도해 주세요.','error');render();return;
      }
      setAudio(new Blob(chunks,{type:mime}),`microphone.${ext}`);
      await transcribeAudio();
    };
    rec.onerror=()=>{recordingFailed=true;stopRecording();};
    rec.start(500);state.recording=true;state.startedAt=Date.now();
    state.timer=setInterval(()=>{updateTimer();if(Date.now()-state.startedAt>60000)stopRecording();},250);
    setMessage('녹음 중입니다. 종료하면 음성 변환과 AI 보정이 자동으로 진행됩니다.');render();
  }catch(err){setMessage(err.name==='NotAllowedError'?'마이크 권한이 거부되었습니다. 브라우저 사이트 권한을 확인하세요.':'마이크를 시작할 수 없습니다. 연결된 마이크를 확인하세요.','error');}
}
function stopRecording(){
  if(!state.recording||!state.recorder)return;
  state.recording=false;state.busy=true;
  if(state.recorder.state!=='inactive')state.recorder.stop();
  clearInterval(state.timer);state.timer=null;
  setMessage('녹음 종료 중...');render();
}
async function applyCorrection(){
 const original=state.transcript;
 if(original.length>4000)throw new Error('한 번에 4,000자까지 보정할 수 있습니다. 음성 인식 원문은 유지했습니다.');
 if(!state.originalTranscript)state.originalTranscript=original;
 setMessage('2/3 · 로컬 AI 문맥 보정 중…');render();
 const result=await api('/api/correct',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:original})});
 if(typeof result.corrected_text!=='string'||!result.corrected_text.trim())throw new Error('보정 결과가 비어 있습니다.');
 state.transcript=result.corrected_text;
 setMessage(result.notice || '음성 변환과 문맥 보정이 완료되었습니다.',result.changed?'success':'');
}
async function transcribeAudio(){
 if(!state.audioBlob||state.recording||state.busy||state.saving)return;
 state.busy=true;
 let stage='음성 변환';
 setMessage('1/3 · 음성을 텍스트로 변환 중…');render();
 const body=new FormData();body.append('audio',state.audioBlob,state.audioName||'recording.webm');body.append('language',state.language);
 try{
  const response=await fetch('/api/transcribe',{method:'POST',body});
  let data={};try{data=await response.json();}catch{}
  if(!response.ok)throw new Error(data.detail||`HTTP ${response.status}`);
  state.turnKey=null;state.originalTranscript='';state.transcript=String(data.text||'').trim();state.transcriptLanguage=data.language||state.language;
  if(!state.transcript){setMessage('인식된 말이 없습니다. 다시 녹음해 주세요.','error');return;}
  stage='AI 보정';
  await applyCorrection();
  stage='대응 안내'; await generateGuidance();
 }catch(err){setMessage(`${stage} 실패: ${err.message}${stage==='AI 보정'?' · 인식 원문은 유지했습니다. 로컬 AI 문맥 보정 버튼으로 재시도하세요.':''}`,'error');}
 finally{state.busy=false;render();}
}
async function correctTranscript(){
 if(!state.transcript.trim()||state.busy||state.recording||state.saving)return;
 state.busy=true;
 try{await applyCorrection();await generateGuidance();}
 catch(e){setMessage(`AI 보정 실패: ${e.message} · 기존 텍스트는 유지했습니다.`,'error');}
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
  state.audioBlob=null;state.audioName='';state.audioUrl='';state.transcript='';state.originalTranscript='';setMessage('마이크로 녹음하거나 파일을 선택해 주세요.');render();
}
async function saveRecord(){
 if(state.turnText===state.transcript&&state.turnPatient===state.patientId&&state.records.some(r=>r.request_id===state.turnKey)){toast('이미 자동 저장된 문진입니다.');return;}
 if(!state.transcript.trim()||!state.patientId||state.saving||state.busy)return;
 const id=state.patientId;state.saving=true;render();
 try{const record=await api(`/api/patients/${id}/records`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:state.originalTranscript ? '[확인한 문진]\n'+state.transcript+'\n\n[보정 전 원문]\n'+state.originalTranscript : state.transcript,language:state.transcriptLanguage})});state.records.unshift(record);state.transcript='';state.originalTranscript='';toast('선택한 환자의 문진을 저장했습니다.');}
 catch(e){toast('저장 실패: '+e.message);}
 finally{state.saving=false;render();}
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
  const patient=e.target.closest('[data-patient]');if(patient){await selectPatient(patient.dataset.patient);return;}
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
  if(action==='guidance'){await manualGuidance();return;}
  if(action==='correct')await correctTranscript();
  if(action==='copy')await copyTranscript();
  if(action==='download')downloadTranscript();
  if(action==='save-record')await saveRecord();
  if(action==='reload-patients')await loadPatients();
  if(action==='clear')clearVoice();
  if(action==='clear-records'){state.records=[];render();toast('시연용 문진 기록을 초기화했습니다.');}
  if(action==='recheck')refreshHealth();
});
document.addEventListener('change', e=>{
  if(e.target.id==='patient-picker'){selectPatient(e.target.value);return;}
  if(e.target.matches('#language-select,#settings-language')){state.language=e.target.value;toast('음성 언어 설정을 변경했습니다.');return;}
  if(e.target.matches('#audio-file')){
    if(state.busy||state.recording||state.saving)return;
    const file=e.target.files?.[0];if(!file)return;
    if(file.size>30*1024*1024){setMessage('파일 크기는 30MB 이하여야 합니다.','error');return;}
    const ext='.'+(file.name.split('.').pop()||'').toLowerCase();
    if(!['.webm','.wav','.mp3','.mp4','.m4a','.ogg','.flac','.aac','.mpeg','.oga'].includes(ext)){setMessage('지원하지 않는 파일 형식입니다.','error');return;}
    setAudio(file,file.name);
  }
});
document.addEventListener('input',e=>{
 if(e.target.id==='patient-search'){state.patientQuery=e.target.value;$('#patients-list').innerHTML=patientRows();}
 if(e.target.id==='transcript-output'){state.transcript=e.target.value;document.querySelectorAll('[data-action="guidance"],[data-action="copy"],[data-action="download"],[data-action="save-record"],[data-action="correct"]').forEach(b=>b.disabled=!state.transcript.trim()||state.saving||state.busy);}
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

loadPatients();

function savedGuidance(r){
 if(!r.guidance)return '<p>AI 분석 없음 · 문진 기록 보관됨</p>';
 let g;try{g=JSON.parse(r.guidance);}catch{return '<p>분석 기록을 읽지 못했습니다.</p>';}
 const groups=[['actions','권장 대응과 근거'],['questions','추가 확인 질문'],['uncertainties','확인 필요 정보']];
 return `<section style="padding:16px;background:#f3f9ff;border-radius:12px"><h3>AI 문진 분석 · 대응 안내</h3><small>시연용 AI 초안 · 의료진 확인 필요</small><p>${esc(g.summary)}</p>${groups.map(([k,t])=>`<h4>${t}</h4><ul>${(g[k]||[]).map(x=>`<li>${esc(x)}</li>`).join('')||'<li>별도 항목 없음</li>'}</ul>`).join('')}</section>`;
}
function guidancePanel(){
 const r=state.records.find(r=>r.guidance);
 return r?`<details open style="margin:16px 0"><summary>최근 저장된 분석 · 추가 답변을 녹음하면 이어서 분석합니다</summary>${savedGuidance(r)}</details>`:'';
}
async function generateGuidance(){
 const text=state.transcript, patient=state.patientId;
 if(!patient)throw new Error('환자를 먼저 선택하세요.');
 if(!state.turnKey||state.turnText!==text||state.turnPatient!==patient){
  state.turnKey=crypto.randomUUID();state.turnText=text;state.turnPatient=patient;
 }
 setMessage('3/3 · 문진 자동 저장 및 이전 기록을 반영한 분석 중…');render();
 try{
  await api(`/api/patients/${patient}/guidance`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,original_text:state.originalTranscript,request_id:state.turnKey})});
  setMessage('문진과 AI 분석을 자동 저장했습니다. 추가 질문에 이어서 답해 주세요.','success');
 }finally{
  const records=await api(`/api/patients/${patient}/records`);
  if(state.patientId===patient)state.records=records;
 }
}
async function manualGuidance(){
 if(state.busy||state.recording||state.saving||!state.transcript.trim())return;
 state.busy=true;
 try{await generateGuidance();}catch(e){setMessage(e.message,'error');}
 finally{state.busy=false;render();}
}
