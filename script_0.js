
(()=>{
const c=document.querySelector('#c'),W=960,H=540;
const APP_VERSION='v225';
// Use the standard 2D context on Android; desynchronized can hurt stability on some tablet GPU/browser paths.
let g=c.getContext('2d');
const startupLoading=document.getElementById('startupLoading');
let startupLoadingStartedAt=performance.now();
let startupLoadingDismissed=false;
let startupFirstFrameRendered=false;
let startupLoadingHideTimer=null,startupLoadingFinishTimer=null;
function replayStartupLoading(){
 if(!startupLoading)return;
 if(startupLoadingHideTimer!==null)clearTimeout(startupLoadingHideTimer);
 if(startupLoadingFinishTimer!==null)clearTimeout(startupLoadingFinishTimer);
 startupLoading.hidden=false;
 startupLoading.classList.remove('is-hidden');
 startupLoading.style.opacity='1';startupLoading.style.visibility='visible';startupLoading.style.pointerEvents='auto';
 startupLoadingStartedAt=performance.now();
 startupLoadingDismissed=false;startupFirstFrameRendered=false;
}
function dismissStartupLoading(){
 if(startupLoadingDismissed||!startupLoading||!startupFirstFrameRendered)return;
 startupLoadingDismissed=true;
 const delay=Math.max(0,1450-(performance.now()-startupLoadingStartedAt));
 startupLoadingHideTimer=window.setTimeout(()=>{
  startupLoading.classList.add('is-hidden');
  startupLoadingFinishTimer=window.setTimeout(()=>{startupLoading.hidden=true;},420);
 },delay);
}
const startupRecovery=document.getElementById('startupRecovery');
const startupRecoveryError=document.getElementById('startupRecoveryError');
function showStartupRecovery(err){
 if(startupRecovery){startupRecovery.hidden=false;if(startupRecoveryError)startupRecoveryError.textContent=err?String(err.message||err).slice(0,260):'페이지가 정상적으로 시작되지 않았습니다.';}
}
window.addEventListener('error',ev=>showStartupRecovery(ev.error||ev.message||'실행 오류'));
window.addEventListener('unhandledrejection',ev=>showStartupRecovery(ev.reason||'비동기 실행 오류'));
const startupRecoveryReload=document.getElementById('startupRecoveryReload');
if(startupRecoveryReload)startupRecoveryReload.addEventListener('click',()=>location.reload());
// 모바일 태블릿의 과도한 Retina 픽셀 처리량을 제한합니다.
// 960×540 논리 좌표와 판정은 그대로 유지하고 실제 렌더 버퍼만 낮춥니다.
const isAndroidRenderDevice=/Android/i.test(navigator.userAgent||'');
const isMobileRenderDevice=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(navigator.platform==='MacIntel'&&(navigator.maxTouchPoints||0)>1);
const renderScale=Math.min(window.devicePixelRatio||1,isAndroidRenderDevice?1.0:(isMobileRenderDevice?1.25:2.0));
c.width=Math.round(W*renderScale);c.height=Math.round(H*renderScale);
g.setTransform(renderScale,0,0,renderScale,0,0);
g.imageSmoothingEnabled=true;
const controls=document.querySelector('#controls'),A=document.querySelector('#a'),D=document.querySelector('#d'),S=document.querySelector('#s'),Dash=document.querySelector('#dash');
const simHud=document.querySelector('#simHud'),twoControls=document.querySelector('#twoControls');
const onlinePanel=document.getElementById('onlinePanel');
const onlineStatusEl=document.getElementById('onlineStatus');
const onlineRoomBox=document.getElementById('onlineRoomBox');
const onlineRoomCodeEl=document.getElementById('onlineRoomCode');
const onlineCodeInput=document.getElementById('onlineCodeInput');
addEventListener('beforeunload',()=>{try{saveEconomy();}catch(e){}});
addEventListener('pagehide',()=>{try{saveEconomy();}catch(e){}});
addEventListener('pageshow',ev=>{
 replayStartupLoading();
 if(ev.persisted){
  last=0;
  try{const restored=readStoredEconomy();if(restored){economy=restored;saveMessage='저장 데이터 복원 완료';}}
  catch(e){showStartupRecovery(e);}
 }
});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){try{saveEconomy();}catch(e){}}});
document.addEventListener('freeze',()=>{try{saveEconomy();}catch(e){}});
const twoButtons=[['p1a','attack',0],['p1d','defend',0],['p1s','special',0],['p1dash','dash',0],['p2a','attack',1],['p2d','defend',1],['p2s','special',1],['p2dash','dash',1]].map(([id,type,index])=>({el:document.getElementById(id),type,index}));
[c,controls,...controls.querySelectorAll('button'),...twoButtons.map(x=>x.el)].forEach(el=>{
 el.addEventListener('contextmenu',ev=>ev.preventDefault());
 el.addEventListener('selectstart',ev=>ev.preventDefault());
});
// iOS Safari: disable pinch, double-tap, and trackpad/browser zoom on the game.
['gesturestart','gesturechange','gestureend'].forEach(type=>{
 document.addEventListener(type,ev=>{ev.preventDefault();}, {passive:false,capture:true});
});
document.addEventListener('touchstart',ev=>{
 if(ev.touches&&ev.touches.length>1)ev.preventDefault();
},{passive:false,capture:true});
document.addEventListener('touchmove',ev=>{
 if(ev.touches&&ev.touches.length>1)ev.preventDefault();
},{passive:false,capture:true});
let lastTouchEnd=0;
document.addEventListener('touchend',ev=>{
 const now=Date.now();
 // Canvas taps are handled through Pointer Events; do not cancel rapid taps on DOM buttons.
 if(ev.target===c&&now-lastTouchEnd<=500)ev.preventDefault();
 lastTouchEnd=now;
},{passive:false,capture:true});
document.addEventListener('dblclick',ev=>ev.preventDefault(),{passive:false,capture:true});
document.addEventListener('wheel',ev=>{
 if(ev.ctrlKey||ev.metaKey){ev.preventDefault();return;}
 if(scene==='rankedSelect'){
   // All 14 fighters fit in the competitive grid; wheel changes the focused row without hiding cards.
   ev.preventDefault();
   const direction=ev.deltaY>0?1:-1;
   cwRankedCursor=clamp(cwRankedCursor+direction*2,0,names.length-1);
   return;
 }
},{passive:false,capture:true});

const arena={x:480,y:292,rx:400,ry:205},names=['박정서','문진우','최마래','정주환','김민성','이승용','최중호','송시율','조영신','허영재','박찬우','문태영','이재유','김현서'],colors=['#38bd73','#438df0','#ffd52a','#f47b35','#858b95','#a66bea','#292d35','#f1f3f7','#ff35c9','#D8C39A','#E60026','#003153','#00D5C4','#A67C52'];
// 캐릭터별 기본 능력치
// 송시율은 정밀 조준형, 조영신은 시간 역행형 전투를 사용한다.
const stats=[{hp:125,atk:86,def:90,spd:70},{hp:100,atk:80,def:65,spd:90},{hp:110,atk:78,def:65,spd:104},{hp:125,atk:94,def:88,spd:48},{hp:132,atk:108,def:84,spd:84},{hp:130,atk:82,def:85,spd:45},{hp:112,atk:128,def:42,spd:78},{hp:112,atk:88,def:72,spd:78},{hp:118,atk:84,def:78,spd:82},{hp:118,atk:86,def:78,spd:80},{hp:110,atk:78,def:72,spd:76},{hp:124,atk:92,def:94,spd:58},{hp:104,atk:102,def:58,spd:126},{hp:116,atk:84,def:76,spd:82}];
const attackStatText=i=>String(stats[i]?.atk??0);
let scene='title',chosen=0,selectedOpponent=null,aiDifficulty='hard',F=[],last=0,vsTime=0,result='',effects=[],shake=0,hitStop=0,screenFlash=0;
let healingItem=null,healingItemRespawn=0;
let titleScroll=0,selectScroll=0,twoSelectScroll=0,simSelectScroll=0,rosterScroll=0,codexScroll=0,opponentSelectScroll=0,dragScroll=null,suppressNextClick=false,suppressClickTimer=null;
// Scroll render boost window used by touch/mouse scrolling and the main animation loop.
let scrollRenderBoostUntil=0;
let gameMode='direct',simFirst=null,simSecond=null,twoFirst=null,twoSecond=null;
let onlinePeer=null,onlineConn=null,onlineRole=null,onlineCode='',onlineChosen=null,onlineHostPick=null,onlineGuestPick=null,onlineSelectScroll=0,onlineSendAccumulator=0,onlineStateSequence=0,onlineLastAppliedSequence=0,onlineShuttingDown=false;
let onlineRemoteTargets=[null,null];
let simulationSpeed=1;
let simulationSpeedOpen=false;
const majors=['생명과학','생명공학','약학','경제','컴퓨터공학','화학공학','경영','정치외교학과','물리학','사학과','간호학','건축학','기계공학','화학공학'];
const weaponNames=['DNA 연구봉','유전자 편집 링 장치','캡슐 배턴','성장 전략 케이스','전투용 해킹 컴퓨터','삼각 플라스크','만년필','백은 레이피어','크로노스틱','고대 석제 전투 도끼','피가 담긴 주사기','ARCHITECT CORE','TWIN EDGE','촉매 반응 발사기'];
const characterLore=[
 '생명체의 구조와 기능을 분석하는 과학형 전투원. DNA 낙하 기술로 넓은 범위에 생물학적 충격을 준다.',
 '생명과학 지식을 실제 기술로 구현하는 공학형 전투원. 유전자 편집 에너지로 정밀한 특수 공격을 펼친다.',
 '약물과 생체 반응을 연상시키는 빠른 기동형 전투원. 아드레날린 대시 후 연속 공격을 이어 간다.',
 '경제적 자원 배분과 시장 전략을 상징하는 중량형 전투원. 에너지를 충전해 강력한 빔을 발사한다.',
 '상대의 전투 시스템을 분석하고 해킹하는 지능형 전투원. 3초 해킹에 성공하면 해킹 충격으로 소량의 피해를 주고, 상대의 방어 기능을 3.2초간 차단한다.',
 '화학 반응과 시약을 다루는 묵직한 화학공학 전투원. 삼각 플라스크를 휘두르고, 빨간 회복 포션과 보라색 피해 포션 중 하나를 무작위로 사용한다.',
 '공격에 집중한 경영학 전투원. 검은 정장과 만년필을 사용하며, 가장 먼 경기장 가장자리로 순간 이동해 지폐를 장전하고 연속 발사한다.',
 '정교한 조작과 거리 감각으로 전투의 흐름을 만드는 컨트롤형 전투원. 백은 레이피어를 사용하며, 방향을 직접 조준해 길고 좁은 직사각형 범위에 정밀하게 찌른다.',
 '물리학의 회전 운동과 시간 개념을 다루는 시간 조작형 전투원. 핑크 마젠타 자이로스코프 지팡이 크로노스틱을 사용하며, 특수 공격 버튼을 누르는 동안 전투 전체를 과거 시점으로 되돌린다.',
 '고대 석제 전투 도끼를 사용하는 사학과 전투원. 특수 공격을 누르고 있으면 뒤쪽에서 고대 석주가 솟아나 상대를 향해 돌진하며, 석주가 부서진 뒤 버튼을 놓으면 거대한 돌도끼를 회전 투척한다.',
 '피가 담긴 주사기를 전용 무기로 사용하는 강화형 전투원. 도핑을 발동하면 신체 능력이 12초 동안 강화되어 공격력과 이동 속도, 최대 체력이 30% 증가하고 몸집이 커진다.',
 '건축 설계와 공간 제어를 활용하는 중량형 전략 전투원. 다중 회전 코어를 탑재한 ARCHITECT CORE로 전장을 설계하고, 네 개의 구조 기둥과 연결 프레임을 조립해 광역 타격을 완성.',
 '정밀 기계공학을 바탕으로 고속 기동과 접이식 쌍날 기계 블레이드를 다루는 속도형 전투원. 《음속의 소닉》으로 상대 주변을 순간 이동하듯 맴돈 뒤 결정적인 일격을 가한다.',
 '화학공학 기반의 소형 촉매 반응 발사기를 사용하는 전투원. 4초 동안 압축 골드 에너지 구체를 연타 발사하며, 명중한 구체마다 1의 피해와 약한 넉백을 준다.'];
const banknoteTypes=[
 {value:50000,label:'',stamp:'',damage:27,color:'#f4d34f',dark:'#9c7620',light:'#fff0a3'},
 {value:10000,label:'',stamp:'',damage:19,color:'#42bd79',dark:'#176a45',light:'#b8f2ce'},
 {value:5000,label:'',stamp:'',damage:14,color:'#f29a45',dark:'#9b4b1d',light:'#ffd0a0'},
 {value:1000,label:'',stamp:'',damage:10,color:'#68c9ee',dark:'#286f9a',light:'#d0f4ff'}
];
const banknoteStyle=value=>banknoteTypes.find(n=>n.value===value)||banknoteTypes[3];
function drawBanknote(x,y,value,scale=1,angle=0,alpha=1){
 const n=banknoteStyle(value);g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);g.globalAlpha*=alpha;
 const grad=g.createLinearGradient(-22,-13,22,13);grad.addColorStop(0,n.light);grad.addColorStop(.38,n.color);grad.addColorStop(1,n.dark);
 g.shadowColor=n.color;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(15));g.fillStyle=grad;g.strokeStyle=n.dark;g.lineWidth=1.7;
 g.beginPath();g.roundRect(-23,-13,46,26,4);g.fill();g.stroke();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));
 g.strokeStyle='rgba(255,255,255,.82)';g.lineWidth=1.1;g.beginPath();g.roundRect(-19.5,-9.5,39,19,2.8);g.stroke();
 // Corner ornaments and a clean central seal: no text or denomination marks.
 for(const sx of [-1,1])for(const sy of [-1,1]){
   g.save();g.translate(sx*15.5,sy*6.2);g.rotate(sx*sy*.35);
   g.strokeStyle=n.light;g.lineWidth=1.2;g.beginPath();g.arc(0,0,2.8,0,Math.PI*2);g.stroke();
   g.beginPath();g.moveTo(-4,0);g.lineTo(4,0);g.moveTo(0,-4);g.lineTo(0,4);g.stroke();g.restore();
 }
 g.fillStyle=n.light;g.strokeStyle=n.dark;g.lineWidth=1.2;g.beginPath();g.arc(0,0,7,0,Math.PI*2);g.fill();g.stroke();
 g.strokeStyle=n.dark;g.lineWidth=1;g.beginPath();g.arc(0,0,4.3,0,Math.PI*2);g.stroke();
 g.fillStyle=n.dark;g.beginPath();g.arc(0,0,1.6,0,Math.PI*2);g.fill();
 g.restore();
}
const selectionScrollMax=()=>Math.max(0,(Math.ceil(names.length/3)-1)*120-244);
const rosterScrollMax=()=>Math.max(0,(Math.ceil(names.length/3)-1)*118-269);
const codexScrollMax=()=>Math.max(0,100*(Math.ceil(names.length/2)-1)-218);
const opponentSelectScrollMax=()=>Math.max(0,187+(Math.ceil((names.length-1)/3)-1)*126+51-485);

const titleScrollMax=()=>Math.max(0,350+(names.length-1)*55-622);
function drawCharacterScrollBar(x,y,h,scroll,maxScroll){
 if(maxScroll<=0)return;
 const thumb=Math.max(48,h*h/(h+maxScroll));
 const top=y+(h-thumb)*clamp(scroll/maxScroll,0,1);
 g.save();
 g.fillStyle='rgba(220,235,246,.15)';rr(x,y,5,h,3);g.fill();
 g.fillStyle='rgba(190,221,242,.82)';rr(x-1,top,7,thumb,4);g.fill();
 g.fillStyle='rgba(255,255,255,.48)';g.fillRect(x+1,top+5,1,Math.max(8,thumb-10));
 g.restore();
}

let matchHistory=[];
try{matchHistory=JSON.parse(localStorage.getItem('cwMatchHistory')||'[]');if(!Array.isArray(matchHistory))matchHistory=[];}catch(e){matchHistory=[];}

// J코인 경제 시스템: v104 저장 키 유지. 기존 보유 코인은 보존하고 v143부터 신규 수급량을 대폭 낮춘다.
const ECONOMY_KEY='cwEconomySave_v104';
const JFARM_BACKUP_KEY='cwJFarmDurableSave_v1';
const dailyMissionDefs=[
 {id:'play1',title:'첫 전투 완료',stat:'games',target:1,reward:10},
 {id:'win1',title:'첫 승리 달성',stat:'wins',target:1,reward:15},
 {id:'play3',title:'전투 3회 플레이',stat:'games',target:3,reward:20},
 {id:'win3',title:'오늘의 3승 달성',stat:'wins',target:3,reward:35}
];
const todayKey=()=>{const d=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Seoul'}));return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
function currentCareerWeekKey(){const d=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Seoul'}));d.setDate(d.getDate()-((d.getDay()+6)%7));return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
const freshCareer=()=>({version:2,level:1,xp:0,totalXp:0,weekKey:currentCareerWeekKey(),weekly:{battles:0,wins:0,catches:0,rareCatches:0,discoveries:0,quests:0},totalStats:{battles:0,wins:0,catches:0,rareCatches:0,discoveries:0,quests:0},claimed:[],lastNotice:'',mastery:{},seasonClaims:[],unlockedTitles:[],achievements:[],currentWinStreak:0,bestWinStreak:0,rankedMatches:0,rankedWins:0});
function normalizeCareer(saved){
 const fresh=freshCareer(),c={...fresh,...(saved&&typeof saved==='object'?saved:{})};
 c.level=Math.max(1,Math.min(50,Math.floor(Number(c.level)||1)));
 c.xp=Math.max(0,Math.floor(Number(c.xp)||0));c.totalXp=Math.max(0,Math.floor(Number(c.totalXp)||0));
 c.weekKey=typeof c.weekKey==='string'?c.weekKey:fresh.weekKey;
 c.weekly={...fresh.weekly,...(c.weekly||{})};c.totalStats={...fresh.totalStats,...(c.totalStats||{})};
 for(const k of Object.keys(fresh.weekly)){c.weekly[k]=Math.max(0,Math.floor(Number(c.weekly[k])||0));c.totalStats[k]=Math.max(0,Math.floor(Number(c.totalStats[k])||0));}
 c.claimed=Array.isArray(c.claimed)?c.claimed.filter(v=>typeof v==='string'):[];
 c.lastNotice=typeof c.lastNotice==='string'?c.lastNotice:'';
 c.mastery=c.mastery&&typeof c.mastery==='object'?c.mastery:{};
 for(let i=0;i<names.length;i++){const m=c.mastery[i]&&typeof c.mastery[i]==='object'?c.mastery[i]:{};c.mastery[i]={level:Math.max(1,Math.min(10,Math.floor(Number(m.level)||1))),xp:Math.max(0,Math.floor(Number(m.xp)||0)),totalXp:Math.max(0,Math.floor(Number(m.totalXp)||0)),games:Math.max(0,Math.floor(Number(m.games)||0)),wins:Math.max(0,Math.floor(Number(m.wins)||0))};}
 c.seasonClaims=Array.isArray(c.seasonClaims)?[...new Set(c.seasonClaims.filter(v=>typeof v==='string'))]:[];
 c.unlockedTitles=Array.isArray(c.unlockedTitles)?[...new Set(c.unlockedTitles.filter(v=>typeof v==='string'))]:[];
 c.achievements=Array.isArray(c.achievements)?[...new Set(c.achievements.filter(v=>typeof v==='string'))]:[];
 c.currentWinStreak=Math.max(0,Math.floor(Number(c.currentWinStreak)||0));c.bestWinStreak=Math.max(c.currentWinStreak,Math.floor(Number(c.bestWinStreak)||0));
 c.rankedMatches=Math.max(0,Math.floor(Number(c.rankedMatches)||0));c.rankedWins=Math.max(0,Math.floor(Number(c.rankedWins)||0));
 return c;
}
const freshCompetitive=()=>({version:3,season:'S01',totalMatches:0,totalWins:0,totalLosses:0,lastResult:null,history:[],characters:Array.from({length:names.length},()=>({trophies:0,bestTrophies:0,wins:0,losses:0,matches:0}))});
function normalizeCompetitive(saved){
 const fresh=freshCompetitive(),src=saved&&typeof saved==='object'?saved:{};
 // v3 migration: on the first load after this update, normalize every existing 500+ record to 500 once.
 // Later progress above 500 is preserved because the saved competitive version is now 3.
 const resetExistingMasterTrophies=Number(src.version||1)<3;
 const incoming=Array.isArray(src.characters)?src.characters:[];
 const characters=Array.from({length:names.length},(_,i)=>{
  const v=incoming[i]&&typeof incoming[i]==='object'?incoming[i]:{};
  let trophies=Math.max(0,Math.min(99999,Math.floor(Number(v.trophies)||0)));
  let bestTrophies=Math.max(trophies,Math.min(99999,Math.floor(Number(v.bestTrophies)||0)));
  if(resetExistingMasterTrophies&&(trophies>=500||bestTrophies>=500)){
   trophies=500;
   bestTrophies=500;
  }
  return {trophies,bestTrophies,wins:Math.max(0,Math.floor(Number(v.wins)||0)),losses:Math.max(0,Math.floor(Number(v.losses)||0)),matches:Math.max(0,Math.floor(Number(v.matches)||0))};
 });
 const cleanResult=v=>{
  if(!v||typeof v!=='object')return null;
  const ci=Math.max(0,Math.min(names.length-1,Math.floor(Number(v.characterIndex)||0)));
  const oi=Math.max(0,Math.min(names.length-1,Math.floor(Number(v.opponentIndex)||0)));
  const before=Math.max(0,Math.floor(Number(v.before)||0)),after=Math.max(0,Math.floor(Number(v.after)||0));
  return {timestamp:typeof v.timestamp==='string'?v.timestamp:'',characterIndex:ci,opponentIndex:oi,won:!!v.won,before,after,change:after-before,difficulty:['easy','normal','hard','hardcore','extreme','impossible'].includes(v.difficulty)?v.difficulty:'normal'};
 };
 return {version:3,season:'S01',totalMatches:Math.max(0,Math.floor(Number(src.totalMatches)||0)),totalWins:Math.max(0,Math.floor(Number(src.totalWins)||0)),totalLosses:Math.max(0,Math.floor(Number(src.totalLosses)||0)),lastResult:cleanResult(src.lastResult),history:Array.isArray(src.history)?src.history.slice(0,30).map(cleanResult).filter(Boolean):[],characters,_masterResetApplied:resetExistingMasterTrophies};
}
function freshAnalysisBucket(){return {matches:0,wins:0,losses:0,durationMs:0,normalAttempts:0,normalHits:0,specialUses:0,defendUses:0,blocks:0,dashUses:0,dashDodges:0,damageDealt:0,damageTaken:0,gradePoints:0};}
function freshMatchAnalysis(){return {version:1,totals:freshAnalysisBucket(),characters:Array.from({length:names.length},()=>freshAnalysisBucket()),history:[],last:null};}
function normalizeAnalysisBucket(v){const f=freshAnalysisBucket(),o={...f,...(v&&typeof v==='object'?v:{})};for(const k of Object.keys(f))o[k]=Math.max(0,Math.floor(Number(o[k])||0));return o;}
function normalizeMatchRecord(v){
 if(!v||typeof v!=='object')return null;
 const ci=Math.max(0,Math.min(names.length-1,Math.floor(Number(v.characterIndex)||0))),oi=Math.max(0,Math.min(names.length-1,Math.floor(Number(v.opponentIndex)||0)));
 const attempts=Math.max(0,Math.floor(Number(v.normalAttempts)||0)),hits=Math.max(0,Math.min(attempts,Math.floor(Number(v.normalHits)||0)));
 const grade=['S','A','B','C','D'].includes(v.grade)?v.grade:'D';
 return {timestamp:typeof v.timestamp==='string'?v.timestamp:'',mode:v.mode==='ranked'?'ranked':'practice',characterIndex:ci,opponentIndex:oi,won:!!v.won,durationMs:Math.max(0,Math.floor(Number(v.durationMs)||0)),normalAttempts:attempts,normalHits:hits,normalAccuracy:attempts?Math.round(hits/attempts*100):0,specialUses:Math.max(0,Math.floor(Number(v.specialUses)||0)),defendUses:Math.max(0,Math.floor(Number(v.defendUses)||0)),blocks:Math.max(0,Math.floor(Number(v.blocks)||0)),dashUses:Math.max(0,Math.floor(Number(v.dashUses)||0)),dashDodges:Math.max(0,Math.floor(Number(v.dashDodges)||0)),damageDealt:Math.max(0,Math.floor(Number(v.damageDealt)||0)),damageTaken:Math.max(0,Math.floor(Number(v.damageTaken)||0)),grade,score:Math.max(0,Math.min(100,Math.floor(Number(v.score)||0))),trophyChange:Math.floor(Number(v.trophyChange)||0)};
}
function normalizeMatchAnalysis(saved){const f=freshMatchAnalysis(),src=saved&&typeof saved==='object'?saved:{};return {version:1,totals:normalizeAnalysisBucket(src.totals),characters:Array.from({length:names.length},(_,i)=>normalizeAnalysisBucket(src.characters?.[i])),history:Array.isArray(src.history)?src.history.slice(0,30).map(normalizeMatchRecord).filter(Boolean):[],last:normalizeMatchRecord(src.last)};}
const freshEconomy=()=>({version:2,coins:100,daily:{date:todayKey(),games:0,wins:0,claimed:[]},ownedItems:[],equippedItem:null,equippedCosmetics:{hat:null,aura:null},redeemedCodes:[],developerCodeRewards:{},totalWins:0,totalGames:0,career:freshCareer(),competitive:freshCompetitive(),matchAnalysis:freshMatchAnalysis(),fishing:{unlockedZones:['beginner'],caught:{},discovered:{},bestWeight:{},totalCaught:0,quests:{},questQuota:{completed:0,cooldownUntil:0}}});
const careerGoalDefs=[
 {id:'weekly_battles',stat:'battles',title:'훈련을 멈추지 마',desc:'전투 5회 완료',target:5,xp:130,coins:20},
 {id:'weekly_wins',stat:'wins',title:'승리의 증명',desc:'전투에서 3회 승리',target:3,xp:200,coins:25},
 {id:'weekly_catches',stat:'catches',title:'호수 탐험가',desc:'물고기 10마리 포획',target:10,xp:150,coins:15},
 {id:'weekly_rare',stat:'rareCatches',title:'희귀 수집가',desc:'희귀도 희귀 이상 3마리 포획',target:3,xp:220,coins:25},
 {id:'weekly_discoveries',stat:'discoveries',title:'새로운 발견',desc:'새로운 물고기 3종 발견',target:3,xp:180,coins:15},
 {id:'weekly_quests',stat:'quests',title:'의뢰 해결사',desc:'낚시 의뢰 2회 완료',target:2,xp:200,coins:20}
];
function careerXPForNext(level){return 260+Math.max(0,level-1)*90;}
let careerWeekCheckAt=0;function ensureCareerWeek(force=false){const now=Date.now();if(!force&&now-careerWeekCheckAt<15000)return;careerWeekCheckAt=now;if(!economy.career)economy.career=freshCareer();const week=currentCareerWeekKey();if(economy.career.weekKey!==week){economy.career.weekKey=week;economy.career.weekly={battles:0,wins:0,catches:0,rareCatches:0,discoveries:0,quests:0};economy.career.claimed=[];economy.career.lastNotice='새로운 주간 도전이 시작됐습니다.';}}
function careerAddXP(amount){const cdata=economy.career,gain=Math.max(0,Math.floor(Number(amount)||0));if(!gain)return 0;cdata.xp+=gain;cdata.totalXp+=gain;let levels=0,bonus=0;while(cdata.level<50&&cdata.xp>=careerXPForNext(cdata.level)){cdata.xp-=careerXPForNext(cdata.level);cdata.level++;levels++;const reward=3+cdata.level;economy.coins+=reward;bonus+=reward;}if(cdata.level>=50)cdata.xp=0;if(levels)cdata.lastNotice=`레벨 ${cdata.level} 달성! 레벨 보상 +${bonus.toLocaleString('ko-KR')}J`;return levels;}
function careerTrack(stat,amount=1,xp=0){ensureCareerWeek();if(!(stat in economy.career.weekly))return;const n=Math.max(0,Math.floor(Number(amount)||0));economy.career.weekly[stat]=Math.min(9999,economy.career.weekly[stat]+n);economy.career.totalStats[stat]=Math.min(999999,economy.career.totalStats[stat]+n);if(xp>0)careerAddXP(xp);}
function careerGoalProgress(def){ensureCareerWeek();return Math.min(def.target,Math.max(0,Number(economy.career.weekly[def.stat])||0));}
function careerMasteryNeed(level){return 120+Math.max(0,level-1)*70;}
function careerTrackMastery(index,won){const id=Math.max(0,Math.min(names.length-1,Math.floor(Number(index)||0)));const all=economy.career.mastery;if(!all[id])all[id]={level:1,xp:0,totalXp:0,games:0,wins:0};const m=all[id];m.games++;if(won)m.wins++;const gain=won?90:45;m.xp+=gain;m.totalXp+=gain;while(m.level<10&&m.xp>=careerMasteryNeed(m.level)){m.xp-=careerMasteryNeed(m.level);m.level++;}if(m.level>=10)m.xp=0;}
function claimCareerGoal(index){ensureCareerWeek();const def=careerGoalDefs[index];if(!def||economy.career.claimed.includes(def.id)||careerGoalProgress(def)<def.target)return false;economy.career.claimed.push(def.id);economy.coins+=def.coins;careerAddXP(def.xp);economy.career.lastNotice=`${def.title} 완료! +${def.coins}J · +${def.xp} XP`;saveEconomy();playSfx('button');return true;}

const seasonRewardDefs=[
 {id:'s02',level:2,kind:'title',value:'신입 도전자',label:'신입 도전자 칭호'},
 {id:'s05',level:5,kind:'coins',value:30,label:'30 J 코인'},
 {id:'s08',level:8,kind:'title',value:'전략가',label:'전략가 칭호'},
 {id:'s10',level:10,kind:'coins',value:50,label:'50 J 코인'},
 {id:'s15',level:15,kind:'title',value:'숙련된 전사',label:'숙련된 전사 칭호'},
 {id:'s20',level:20,kind:'coins',value:75,label:'75 J 코인'},
 {id:'s25',level:25,kind:'title',value:'정예 전사',label:'정예 전사 칭호'},
 {id:'s30',level:30,kind:'coins',value:100,label:'100 J 코인'},
 {id:'s35',level:35,kind:'title',value:'청람 챔피언',label:'청람 챔피언 칭호'},
 {id:'s40',level:40,kind:'coins',value:150,label:'150 J 코인'},
 {id:'s45',level:45,kind:'title',value:'전설의 전사',label:'전설의 전사 칭호'},
 {id:'s50',level:50,kind:'title',value:'시즌 마스터',label:'시즌 마스터 칭호'}
];
const careerAchievementDefs=[
 {id:'first_match',title:'첫 발걸음',desc:'전투 1회 완료',test:c=>c.totalStats.battles>=1},
 {id:'first_win',title:'첫 승리',desc:'전투에서 첫 승리 달성',test:c=>c.totalStats.wins>=1},
 {id:'battle_10',title:'꾸준한 도전자',desc:'전투 10회 완료',test:c=>c.totalStats.battles>=10},
 {id:'win_10',title:'승리 수집가',desc:'전투 10회 승리',test:c=>c.totalStats.wins>=10},
 {id:'streak_3',title:'연승의 시작',desc:'3연승 달성',test:c=>c.bestWinStreak>=3},
 {id:'ranked_10',title:'경쟁전 입문',desc:'경쟁전 10경기 완료',test:c=>c.rankedMatches>=10},
 {id:'ranked_win_10',title:'리그의 강자',desc:'경쟁전 10승 달성',test:c=>c.rankedWins>=10},
 {id:'allrounder',title:'다재다능',desc:'서로 다른 캐릭터 5명으로 전투',test:c=>Object.values(c.mastery||{}).filter(m=>Number(m?.games)>0).length>=5}
];
function refreshCareerAchievements(){const c=economy.career;if(!Array.isArray(c.achievements))c.achievements=[];let changed=false;for(const def of careerAchievementDefs){if(!c.achievements.includes(def.id)&&def.test(c)){c.achievements.push(def.id);c.lastNotice=`업적 달성: ${def.title}`;changed=true;}}if(changed&&typeof saveEconomy==='function')saveEconomy();return changed;}
function claimSeasonReward(index){const c=economy.career,def=seasonRewardDefs[index];if(!def||c.level<def.level||c.seasonClaims.includes(def.id))return false;c.seasonClaims.push(def.id);if(def.kind==='coins')economy.coins+=def.value;else if(!c.unlockedTitles.includes(def.value))c.unlockedTitles.push(def.value);c.lastNotice=`시즌 보상 획득: ${def.label}`;saveEconomy();playSfx('button');return true;}
function createMatchTracking(){return {active:false,startedAt:0,initialPlayerHp:0,initialOpponentHp:0,normalAttempts:0,normalHits:0,specialUses:0,defendUses:0,blocks:0,dashUses:0,dashDodges:0,damageDealt:0,damageTaken:0};}
let matchTracking=createMatchTracking();
function resetMatchTracking(){matchTracking=createMatchTracking();matchTracking.active=true;}
function startMatchClock(){if(!matchTracking.active||matchTracking.startedAt||!F[0]||!F[1])return;matchTracking.startedAt=Date.now();matchTracking.initialPlayerHp=F[0].hp;matchTracking.initialOpponentHp=F[1].hp;}
function isTrackedPlayer(p){return !!(matchTracking.active&&p&&F[0]===p&&(gameMode==='direct'||gameMode==='ranked'));}
function recordCombatDamage(attacker,target,amount){if(!matchTracking.active)return;const n=Math.max(0,Math.floor(Number(amount)||0));if(!n||!target)return;const applied=Math.min(n,Math.max(0,Number(target.hp)||0));if(isTrackedPlayer(attacker)||(attacker?.isSummon&&attacker.ownerIndex===0&&(gameMode==='direct'||gameMode==='ranked')))matchTracking.damageDealt+=applied;if((target===F[0]||(target.isSummon&&target.ownerIndex===0))&&(gameMode==='direct'||gameMode==='ranked'))matchTracking.damageTaken+=applied;}
function recordCombatBlock(target){if(matchTracking.active&&target===F[0]&&(gameMode==='direct'||gameMode==='ranked'))matchTracking.blocks++;}
function finalizeMatchAnalysis(winner){
 if(!matchTracking.active||!F[0]||!F[1]||(gameMode!=='direct'&&gameMode!=='ranked'))return null;
 startMatchClock();
 const m=matchTracking,won=winner===F[0],durationMs=Math.max(0,Date.now()-m.startedAt),damageDealt=Math.max(0,Math.floor(m.damageDealt||0)),damageTaken=Math.max(0,Math.floor(m.damageTaken||0));
 const accuracy=m.normalAttempts?m.normalHits/m.normalAttempts:0;
 const damageRatio=F[1].max?Math.min(1,damageDealt/F[1].max):0;
 const defenseScore=Math.min(20,m.blocks*5+m.dashDodges*6),specialScore=Math.min(10,m.specialUses*2.5);
 const score=Math.max(0,Math.min(100,Math.round(accuracy*30+damageRatio*25+defenseScore+specialScore+(won?25:8))));
 const grade=score>=86?'S':score>=72?'A':score>=58?'B':score>=42?'C':'D';
 const item=normalizeMatchRecord({timestamp:new Date().toISOString(),mode:gameMode==='ranked'?'ranked':'practice',characterIndex:F[0].i,opponentIndex:F[1].i,won,durationMs,normalAttempts:m.normalAttempts,normalHits:m.normalHits,specialUses:m.specialUses,defendUses:m.defendUses,blocks:m.blocks,dashUses:m.dashUses,dashDodges:m.dashDodges,damageDealt,damageTaken,grade,score,trophyChange:gameMode==='ranked'?(economy.competitive.lastResult?.change||0):0});
 const bucket=economy.matchAnalysis.totals,charBucket=economy.matchAnalysis.characters[item.characterIndex];
 for(const target of [bucket,charBucket]){target.matches++;if(won)target.wins++;else target.losses++;target.durationMs+=durationMs;target.normalAttempts+=item.normalAttempts;target.normalHits+=item.normalHits;target.specialUses+=item.specialUses;target.defendUses+=item.defendUses;target.blocks+=item.blocks;target.dashUses+=item.dashUses;target.dashDodges+=item.dashDodges;target.damageDealt+=damageDealt;target.damageTaken+=damageTaken;target.gradePoints+=score;}
 economy.matchAnalysis.last=item;economy.matchAnalysis.history.unshift(item);economy.matchAnalysis.history=economy.matchAnalysis.history.slice(0,30);
 matchTracking.active=false;return item;
}
function recordCareerMatch(won,ranked,characterIndex){const c=economy.career;if(won){c.currentWinStreak++;c.bestWinStreak=Math.max(c.bestWinStreak,c.currentWinStreak);}else c.currentWinStreak=0;if(ranked){c.rankedMatches++;if(won)c.rankedWins++;}refreshCareerAchievements();}

let economy=freshEconomy(),lastCoinReward=0,saveMessage='변경 사항은 자동 저장됩니다.',raceState={phase:'ready',selected:0,bet:0,elapsed:0,winner:-1,finishTimes:[null,null,null,null],progress:[0,0,0,0],message:'출전할 말을 선택하고 무료 기록 경주를 시작하세요.'};
// ========================= J FISHING · 독립 낚시 모드 =========================
const fishingZones=[
 {id:'beginner',name:'초급 낚시장',sub:'햇살이 머무는 초록 연못',cost:0,level:'BEGINNER',bg:'#376f4d',shore:'#b8a477',water:'#2b91a0',accent:'#a7e4b6',sky:'#9ed2c5'},
 {id:'intermediate',name:'중급 낚시장',sub:'안개 낀 깊은 숲의 호수',cost:1500,level:'INTERMEDIATE',bg:'#284a46',shore:'#858b68',water:'#246a80',accent:'#91d6cf',sky:'#8ab4b0'},
 {id:'advanced',name:'고급 낚시장',sub:'오로라가 비치는 신비한 호수',cost:5000,level:'ADVANCED',bg:'#34365f',shore:'#786c91',water:'#385d9b',accent:'#c3b5ff',sky:'#8f9ee8'}
];
const fishingRarityStyle={
 '일반':{color:'#c4d3dd',dark:'#647a88',speed:.38,bar:.29,gain:.56,loss:.12},
 '희귀':{color:'#66d5c5',dark:'#267d7c',speed:.57,bar:.24,gain:.48,loss:.11},
 '영웅':{color:'#c394ff',dark:'#7049a8',speed:.82,bar:.19,gain:.41,loss:.10},
 '전설':{color:'#ffd66f',dark:'#a36b24',speed:1.02,bar:.16,gain:.36,loss:.09}
};
const fishingFishCatalog=[
 // 초급 · 초록 연못
 {id:'b01',zone:'beginner',name:'은빛붕어',rarity:'일반',price:18,a:'#c8dce0',b:'#779ba9',pattern:0,shape:0},
 {id:'b02',zone:'beginner',name:'줄무늬송사리',rarity:'일반',price:22,a:'#e6c27e',b:'#a86642',pattern:1,shape:1},
 {id:'b03',zone:'beginner',name:'둥근잉어',rarity:'일반',price:28,a:'#d88f69',b:'#f1d2a3',pattern:2,shape:2},
 {id:'b04',zone:'beginner',name:'점박이피라미',rarity:'일반',price:25,a:'#9ec9a8',b:'#477c67',pattern:3,shape:3},
 {id:'b05',zone:'beginner',name:'무지개송어',rarity:'희귀',price:72,a:'#72c9d9',b:'#e48ca9',pattern:4,shape:1},
 {id:'b06',zone:'beginner',name:'푸른비늘잉어',rarity:'희귀',price:88,a:'#4f9ed4',b:'#a9e5ec',pattern:5,shape:0},
 {id:'b07',zone:'beginner',name:'황금메기',rarity:'희귀',price:105,a:'#e9bd51',b:'#fff0a7',pattern:6,shape:4},
 {id:'b08',zone:'beginner',name:'달빛쏘가리',rarity:'영웅',price:190,a:'#786fd0',b:'#c6c7ff',pattern:7,shape:3},
 {id:'b09',zone:'beginner',name:'수정비단잉어',rarity:'영웅',price:240,a:'#72d8cb',b:'#f4e8ff',pattern:8,shape:2},
 {id:'b10',zone:'beginner',name:'별무늬황금룡어',rarity:'전설',price:650,a:'#f6c84e',b:'#fff6bd',pattern:9,shape:5},
 // 중급 · 안개 숲 호수
 {id:'m01',zone:'intermediate',name:'옥빛블루길',rarity:'일반',price:38,a:'#6fc4b5',b:'#2c766f',pattern:3,shape:2},
 {id:'m02',zone:'intermediate',name:'호수농어',rarity:'일반',price:44,a:'#91b6b1',b:'#526e80',pattern:1,shape:1},
 {id:'m03',zone:'intermediate',name:'줄무늬강준치',rarity:'일반',price:50,a:'#c5c9aa',b:'#737e62',pattern:5,shape:1},
 {id:'m04',zone:'intermediate',name:'밤안개메기',rarity:'일반',price:60,a:'#687e91',b:'#b3c6d2',pattern:6,shape:4},
 {id:'m05',zone:'intermediate',name:'청림연어',rarity:'희귀',price:130,a:'#4fc6b4',b:'#d6f6d9',pattern:4,shape:1},
 {id:'m06',zone:'intermediate',name:'호박눈배스',rarity:'희귀',price:155,a:'#9bbd52',b:'#e6db79',pattern:2,shape:3},
 {id:'m07',zone:'intermediate',name:'은빛철갑상어',rarity:'희귀',price:190,a:'#a9c6d2',b:'#536f8d',pattern:5,shape:4},
 {id:'m08',zone:'intermediate',name:'푸른달가오리',rarity:'영웅',price:360,a:'#628de5',b:'#c4d8ff',pattern:7,shape:6},
 {id:'m09',zone:'intermediate',name:'숲의왕잉어',rarity:'영웅',price:430,a:'#3fa984',b:'#e2c56e',pattern:8,shape:2},
 {id:'m10',zone:'intermediate',name:'고대호수룡어',rarity:'전설',price:1200,a:'#4fdac9',b:'#f6e5a5',pattern:9,shape:5},
 // 고급 · 오로라 호수
 {id:'a01',zone:'advanced',name:'수정송어',rarity:'일반',price:75,a:'#a4d8f0',b:'#6b85c7',pattern:0,shape:1},
 {id:'a02',zone:'advanced',name:'심해은어',rarity:'일반',price:90,a:'#8ba6d2',b:'#d4e9ff',pattern:1,shape:1},
 {id:'a03',zone:'advanced',name:'유리비늘돔',rarity:'일반',price:100,a:'#b0c5e8',b:'#826dc3',pattern:3,shape:2},
 {id:'a04',zone:'advanced',name:'빙하메기',rarity:'일반',price:120,a:'#9ccbd8',b:'#557caa',pattern:6,shape:4},
 {id:'a05',zone:'advanced',name:'오로라연어',rarity:'희귀',price:260,a:'#57d5d0',b:'#d88cff',pattern:4,shape:1},
 {id:'a06',zone:'advanced',name:'자수정가오리',rarity:'희귀',price:310,a:'#9c76dc',b:'#e5c8ff',pattern:7,shape:6},
 {id:'a07',zone:'advanced',name:'별빛철갑상어',rarity:'희귀',price:380,a:'#8dbee6',b:'#f3e5ff',pattern:5,shape:4},
 {id:'a08',zone:'advanced',name:'은하유니콘피시',rarity:'영웅',price:720,a:'#d78bdf',b:'#fff0a8',pattern:8,shape:7},
 {id:'a09',zone:'advanced',name:'심연왕복어',rarity:'영웅',price:850,a:'#4b7fbc',b:'#c9e8ff',pattern:9,shape:5},
 {id:'a10',zone:'advanced',name:'천공황제룡어',rarity:'전설',price:2400,a:'#f4d36e',b:'#c7a7ff',pattern:9,shape:7}
];
let fishingZoneId='beginner',fishingPlayer={x:235,y:365,dir:1,walk:0},fishingAnim=0;
let fishingMini=null,fishingCodexZone='beginner',fishingShopMessage='판매할 희귀도를 선택하세요.';
let fishingJoystick={active:false,pointerId:null,x:0,y:0},fishingReelDirection=0,fishingKeys={up:false,down:false,left:false,right:false};
const fishingFishById=id=>fishingFishCatalog.find(f=>f.id===id);
const fishingZoneById=id=>fishingZones.find(z=>z.id===id)||fishingZones[0];
const fishingCount=id=>Math.max(0,Math.floor(Number(economy.fishing?.caught?.[id])||0));
const fishingUnlocked=id=>Array.isArray(economy.fishing?.unlockedZones)&&economy.fishing.unlockedZones.includes(id);
const fishingCountAll=()=>Math.max(Number(economy.fishing?.totalCaught)||0,fishingFishCatalog.reduce((n,f)=>n+fishingCount(f.id),0));
const fishingKnownCount=()=>fishingFishCatalog.filter(f=>!!economy.fishing?.discovered?.[f.id]||fishingCount(f.id)>0).length;
const fishingFishKnown=fish=>!!(fish&&(economy.fishing?.discovered?.[fish.id]||fishingCount(fish.id)>0));
function fishingChoseong(name){const initials=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];return [...String(name||'')].map(ch=>{const code=ch.charCodeAt(0)-0xAC00;if(code>=0&&code<11172)return initials[Math.floor(code/588)];return /\s/.test(ch)?' ':ch;}).join('');}
function fishingEnterZone(id){const z=fishingZoneById(id);if(!fishingUnlocked(id)){if(economy.coins<z.cost){openGameModal({title:'J 코인이 부족합니다',message:`${z.name}을(를) 해금하려면 ${z.cost.toLocaleString('ko-KR')}J가 필요합니다.\n현재 보유량: ${economy.coins.toLocaleString('ko-KR')}J`});return;}economy.coins-=z.cost;economy.fishing.unlockedZones.push(id);saveEconomy();playSfx('button');}fishingZoneId=id;fishingQuestRecord(id);fishingPlayer={x:225,y:365,dir:1,walk:0};fishingJoystick={active:false,pointerId:null,x:0,y:0};fishingMini=null;controls.hidden=true;twoControls.style.display='none';scene='fishingMap';}
function fishingStart(){if(fishingMini)return;const pool=fishingFishCatalog.filter(f=>f.zone===fishingZoneId);const weights=[['일반',64],['희귀',25],['영웅',9],['전설',2]];let roll=Math.random()*100,rarity='일반';for(const [r,w] of weights){if(roll<w){rarity=r;break;}roll-=w;}let candidates=pool.filter(f=>f.rarity===rarity);if(!candidates.length)candidates=pool.filter(f=>f.rarity==='일반');const fish=candidates[Math.floor(Math.random()*candidates.length)];const style=fishingRarityStyle[fish.rarity];fishingMini={phase:'play',fishId:fish.id,fishPos:.48,fishVel:(Math.random()>.5?1:-1)*style.speed*1.08*(.72+Math.random()*.5),barPos:.5,progress:.10,elapsed:0,changeTimer:.6+Math.random()*.8,catchWeight:randomFishWeight(fish),particles:[],lastOutside:false};fishingReelDirection=0;scene='fishingGame';playSfx('button');}
function randomFishWeight(fish){const zone=fishingZoneById(fish.zone);const base=fish.rarity==='전설'?18:fish.rarity==='영웅'?8:fish.rarity==='희귀'?2.5:0.35;return +(base*(.65+Math.random()*.8)).toFixed(2);}
function updateFishing(dt){if(!['fishingMap','fishingGame'].includes(scene))return;fishingAnim+=dt;if(scene==='fishingMap'){let dx=(fishingJoystick.x||0)+(fishingKeys.right?1:0)-(fishingKeys.left?1:0),dy=(fishingJoystick.y||0)+(fishingKeys.down?1:0)-(fishingKeys.up?1:0);const mag=Math.hypot(dx,dy);if(mag>1){dx/=mag;dy/=mag;}if(mag>.06){const speed=165;let nx=fishingPlayer.x+dx*speed*dt,ny=fishingPlayer.y+dy*speed*dt;nx=Math.max(46,Math.min(914,nx));ny=Math.max(92,Math.min(482,ny));const water=((nx-520)/205)**2+((ny-276)/132)**2;const questNpcGap=Math.hypot(nx-283,ny-267),shopNpcGap=Math.hypot(nx-900,ny-382);if(water>.94&&questNpcGap>48&&shopNpcGap>52){fishingPlayer.x=nx;fishingPlayer.y=ny;}fishingPlayer.dir=dx<-.08?-1:dx>.08?1:fishingPlayer.dir;fishingPlayer.walk+=dt*9;}else fishingPlayer.walk*=.88;}else if(fishingMini?.phase==='play'){const fish=fishingFishById(fishingMini.fishId),style=fishingRarityStyle[fish.rarity],m=fishingMini;const direction=fishingReelDirection+(fishingKeys.up?-1:0)+(fishingKeys.down?1:0);m.barPos=Math.max(style.bar/2,Math.min(1-style.bar/2,m.barPos+direction*.72*dt));m.changeTimer-=dt;if(m.changeTimer<=0){const turn=(Math.random()<.52?1:-1);m.fishVel=Math.sign(m.fishVel||turn)*style.speed*1.08*(.65+Math.random()*.78)*turn;m.changeTimer=.48+Math.random()*(fish.rarity==='전설'?.44:.92);}m.fishPos+=m.fishVel*dt;if(m.fishPos<.025){m.fishPos=.025;m.fishVel=Math.abs(m.fishVel)*(.72+Math.random()*.5);}if(m.fishPos>.975){m.fishPos=.975;m.fishVel=-Math.abs(m.fishVel)*(.72+Math.random()*.5);}const catchWindow=style.bar*.92;const inside=Math.abs(m.fishPos-m.barPos)<catchWindow*.5+.035;if(inside)m.progress=Math.min(1,m.progress+dt*style.gain);else m.progress=Math.max(0,m.progress-dt*style.loss*1.32);m.elapsed+=dt;if(m.progress<=0){fishingCatchFail();return;}if(inside&&Math.random()<dt*5){m.particles.push({x:480+(Math.random()-.5)*65,y:120+m.fishPos*292,v:18+Math.random()*28,life:.45+Math.random()*.4});}m.particles=m.particles.filter(p=>p.life>0);for(const p of m.particles){p.life-=dt;p.y-=p.v*dt;}if(m.progress>=1)fishingCatchSuccess();}}
function fishingCatchSuccess(){if(!fishingMini||fishingMini.phase!=='play')return;const fish=fishingFishById(fishingMini.fishId);const data=economy.fishing;const isNewDiscovery=!data.discovered[fish.id];if(!data.caught[fish.id])data.caught[fish.id]=0;data.caught[fish.id]++;data.discovered[fish.id]=true;const weight=fishingMini.catchWeight||randomFishWeight(fish);data.bestWeight[fish.id]=Math.max(Number(data.bestWeight[fish.id])||0,weight);data.totalCaught=(Number(data.totalCaught)||0)+1;careerTrack('catches',1,12);if(fish.rarity!=='일반')careerTrack('rareCatches',1,22);if(isNewDiscovery)careerTrack('discoveries',1,35);fishingMini.phase='caught';fishingMini.finalWeight=weight;saveEconomy();fishingReelDirection=0;playSfx('button');}
function fishingCatchFail(){if(!fishingMini||fishingMini.phase!=='play')return;fishingMini.progress=0;fishingMini.phase='failed';fishingReelDirection=0;fishingKeys.up=false;fishingKeys.down=false;playSfx('button');}
const FISH_SELL_RATE=.50;
const FISH_QUEST_REWARD_CAP=5000;
function fishingSellCoinValue(fish){return Math.max(1,Math.floor((Number(fish?.price)||0)*FISH_SELL_RATE));}
function fishingQuestCoinReward(fish){const price=Math.max(0,Number(fish?.price)||0),rate=fish?.rarity==='일반'?1.5:(fish?.rarity==='희귀'?1.8:(fish?.rarity==='영웅'?1.9:2.0));const sale=fishingSellCoinValue(fish);return Math.max(sale+1,Math.min(FISH_QUEST_REWARD_CAP,Math.floor(price*rate)));}
function fishingRarityTotal(rarity){return fishingFishCatalog.filter(f=>f.rarity===rarity).reduce((sum,f)=>sum+fishingSellCoinValue(f)*fishingCount(f.id),0);}
function fishingRarityCount(rarity){return fishingFishCatalog.filter(f=>f.rarity===rarity).reduce((sum,f)=>sum+fishingCount(f.id),0);}
function fishingSellRarity(rarity){let amount=0,qty=0;const q=fishingQuestRecord(fishingZoneId),reserve=q.accepted?q.targetId:'';for(const fish of fishingFishCatalog){if(fish.rarity!==rarity)continue;const n=Math.max(0,fishingCount(fish.id)-(fish.id===reserve?1:0));if(n>0){amount+=n*fishingSellCoinValue(fish);qty+=n;economy.fishing.caught[fish.id]=Math.max(0,fishingCount(fish.id)-n);}}if(!qty){fishingShopMessage=reserve&&fishingFishById(reserve)?.rarity===rarity?'의뢰 물고기는 한 마리 남겨 두었습니다.':'판매할 물고기가 없습니다.';return;}economy.coins+=amount;saveEconomy();fishingShopMessage=`${qty}마리 판매 완료 · +${amount.toLocaleString('ko-KR')}J`;playSfx('button');}
function fishingSellAll(){let amount=0,qty=0;const q=fishingQuestRecord(fishingZoneId),reserve=q.accepted?q.targetId:'';for(const fish of fishingFishCatalog){const n=Math.max(0,fishingCount(fish.id)-(fish.id===reserve?1:0));if(n>0){amount+=n*fishingSellCoinValue(fish);qty+=n;economy.fishing.caught[fish.id]=Math.max(0,fishingCount(fish.id)-n);}}if(!qty){fishingShopMessage=reserve&&fishingCount(reserve)>0?'의뢰 물고기는 한 마리 남겨 두었습니다.':'판매할 물고기가 없습니다.';return;}economy.coins+=amount;saveEconomy();fishingShopMessage=`전체 ${qty}마리 판매 완료 · +${amount.toLocaleString('ko-KR')}J`;playSfx('button');}
function fishingQuestRandomTarget(zoneId,excludeId=''){
 const options=fishingFishCatalog.filter(f=>f.zone===zoneId&&f.id!==excludeId);
 const pool=options.length?options:fishingFishCatalog.filter(f=>f.zone===zoneId);
 return pool[Math.floor(Math.random()*pool.length)]?.id||'';
}
function fishingQuestRecord(zoneId=fishingZoneId){
 if(!economy.fishing.quests||typeof economy.fishing.quests!=='object')economy.fishing.quests={};
 let q=economy.fishing.quests[zoneId];
 if(!q||typeof q!=='object')q=economy.fishing.quests[zoneId]={targetId:'',accepted:false,completed:0,lastTargetId:'',lastReward:0};
 const target=fishingFishById(q.targetId);
 if(!target||target.zone!==zoneId)q.targetId=fishingQuestRandomTarget(zoneId,q.lastTargetId||'');
 q.accepted=!!q.accepted;q.completed=Math.max(0,Math.floor(Number(q.completed)||0));
 return q;
}
const FISHING_QUEST_LIMIT=5,FISHING_QUEST_COOLDOWN_MS=10*60*1000;
function fishingQuestQuotaState(){
 const quota=economy.fishing.questQuota||(economy.fishing.questQuota={completed:0,cooldownUntil:0});
 quota.completed=Math.max(0,Math.min(FISHING_QUEST_LIMIT,Math.floor(Number(quota.completed)||0)));
 quota.cooldownUntil=Math.max(0,Number(quota.cooldownUntil)||0);
 const now=Date.now();
 if(quota.cooldownUntil>0&&now>=quota.cooldownUntil){quota.completed=0;quota.cooldownUntil=0;saveEconomy();}
 const remainingMs=Math.max(0,quota.cooldownUntil-now);
 return {completed:quota.completed,remaining:FISHING_QUEST_LIMIT-quota.completed,remainingMs,blocked:remainingMs>0||quota.completed>=FISHING_QUEST_LIMIT};
}
function fishingQuestCooldownText(ms){const totalSeconds=Math.max(0,Math.ceil(ms/1000)),minutes=Math.floor(totalSeconds/60),seconds=totalSeconds%60;return `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;}
function fishingQuestOpen(){fishingQuestRecord(fishingZoneId);fishingQuestQuotaState();scene='fishingNpc';playSfx('button');}
function fishingQuestAction(){
 const quota=fishingQuestQuotaState();
 if(quota.blocked){scene='fishingNpc';return;}
 const q=fishingQuestRecord(fishingZoneId),fish=fishingFishById(q.targetId);
 if(!fish)return;
 if(!q.accepted){q.accepted=true;saveEconomy();fishingShopMessage=`${fish.name} 의뢰를 수락했습니다.`;scene='fishingMap';playSfx('button');return;}
 if(fishingCount(fish.id)<1){scene='fishingMap';fishingShopMessage=`${fish.name}을(를) 한 마리 잡아 오세요.`;return;}
 economy.fishing.caught[fish.id]=Math.max(0,fishingCount(fish.id)-1);
 const reward=fishingQuestCoinReward(fish);economy.coins+=reward;q.completed++;careerTrack('quests',1,55);q.lastTargetId=fish.id;q.lastReward=reward;q.targetId=fishingQuestRandomTarget(fishingZoneId,fish.id);
 const nextCompleted=Math.min(FISHING_QUEST_LIMIT,quota.completed+1),reachedLimit=nextCompleted>=FISHING_QUEST_LIMIT;
 const sharedQuota=economy.fishing.questQuota||(economy.fishing.questQuota={completed:0,cooldownUntil:0});
 sharedQuota.completed=nextCompleted;
 if(reachedLimit){sharedQuota.cooldownUntil=Date.now()+FISHING_QUEST_COOLDOWN_MS;q.accepted=false;}
 else q.accepted=true;
 saveEconomy();
 fishingShopMessage=reachedLimit?`의뢰 5마리 완료! 10분 뒤 다시 의뢰할 수 있습니다.`:`의뢰 성공! ${fish.name} 보상 +${reward.toLocaleString('ko-KR')}J · 남은 의뢰 ${FISHING_QUEST_LIMIT-nextCompleted}마리`;
 scene='fishingNpc';playSfx('button');
}
function fishingDrawFish(fish,x,y,w=76,h=42,t=fishingAnim,alpha=1,silhouette=false){
 if(!fish)return;
 // Compact pixel-art fish: each species has its own body profile, tail and markings.
 const no=Math.max(1,parseInt(String(fish.id).slice(1),10)||1),shape=Number(fish.shape??(no%8))%8;
 const palettes=[['#8de5ee','#328eaa','#e8fbff'],['#ffbd65','#d66a46','#fff0b0'],['#a6e5a4','#398b72','#eaffd4'],['#e99bd0','#9b5eb9','#ffe2f3'],['#f5d45d','#e78a35','#fff5b6'],['#83b9ff','#536cc4','#dceaff'],['#b7a4ff','#7354b9','#f0e7ff'],['#6de0cf','#318b8e','#d8fff2']];
 const pal=palettes[(no*3+(fish.zone==='intermediate'?2:fish.zone==='advanced'?4:0))%palettes.length];
 const main=silhouette?'#17272e':(fish.a||pal[0]),shade=silhouette?main:(fish.b||pal[1]),light=silhouette?main:pal[2],unit=Math.max(1,Math.floor(Math.min(w/18,h/12)));
 const frame=Math.sin(t*8+no)*.7,tailShift=Math.round(frame*unit*1.2);
 g.save();g.translate(x,y);g.globalAlpha*=alpha;g.scale(unit,unit);g.translate(-9,-6);
 // Tail profile varies by fish ID: fork, fan, square, ribbon, or rounded.
 const tails=[[[1,5],[4,3],[4,8]],[[1,5],[4,2],[4,9]],[[1,4],[4,4],[4,7]],[[1,5],[4,1],[3,5],[4,10]],[[1,5],[4,3],[3,8]]];
 const tail=tails[shape%tails.length];g.fillStyle=shade;g.beginPath();g.moveTo(4,5);tail.forEach(([tx,ty],i)=>g.lineTo(tx,ty+tailShift/unit));g.closePath();g.fill();
 // Unique chunky body silhouettes.
 const profiles=[[[4,4],[6,2],[12,2],[15,4],[16,6],[14,8],[7,8],[4,6]],[[4,4],[7,1],[13,2],[16,5],[14,8],[7,9],[4,6]],[[4,3],[7,2],[12,2],[15,4],[15,7],[12,9],[7,8],[4,6]],[[4,4],[6,2],[10,1],[14,3],[16,5],[14,7],[10,9],[6,8],[4,6]],[[4,4],[8,2],[13,3],[15,5],[13,8],[8,9],[4,6]],[[4,4],[6,2],[12,1],[15,3],[16,6],[13,8],[7,8],[4,6]],[[4,4],[7,1],[12,1],[15,3],[17,5],[15,7],[12,9],[7,9],[4,6]],[[4,5],[6,2],[11,2],[14,3],[16,5],[14,7],[11,8],[6,8]]];
 const profile=profiles[shape];g.fillStyle=main;g.beginPath();g.moveTo(profile[0][0],profile[0][1]);profile.slice(1).forEach(pt=>g.lineTo(pt[0],pt[1]));g.closePath();g.fill();
 // Top and lower fins use stepped pixels.
 g.fillStyle=shade;[[8,2],[9,1],[10,1],[11,2],[12,3],[8,8],[9,9],[10,9],[11,8],[12,8]].forEach(([px,py])=>g.fillRect(px,py,1,1));
 if(!silhouette){
   // Species markings: bands, spots, or a bright lateral stripe.
   const pattern=Number(fish.pattern||0)%4;
   if(pattern===0){g.fillStyle=light;[7,9,11].forEach((px,i)=>g.fillRect(px,3+(i%2),1,4));}
   else if(pattern===1){g.fillStyle=light;[[7,4],[10,3],[12,5],[9,7],[13,6]].forEach(([px,py])=>g.fillRect(px,py,1,1));}
   else if(pattern===2){g.fillStyle=light;g.fillRect(6,5,8,1);g.fillRect(8,4,4,1);}
   else {g.fillStyle=light;[[7,3],[8,4],[9,5],[10,6],[11,7],[12,6]].forEach(([px,py])=>g.fillRect(px,py,1,1));}
   // Pixel eye and gill.
   g.fillStyle='#fff';g.fillRect(13,4,2,2);g.fillStyle='#18232c';g.fillRect(14,4,1,1);g.fillStyle=shade;g.fillRect(12,4,1,3);
   // Tiny highlight for higher rarity only, kept restrained.
   if(fish.rarity==='영웅'||fish.rarity==='전설'){g.fillStyle=light;g.fillRect(9,2,2,1);}
 }
 g.restore();
}
function fishingDrawFisher(x,y,dir=1,walk=0,t=fishingAnim,scale=1){
 // J피싱 캐릭터: 기존 전투 캐릭터 박정서(0번)의 초록 몸통과 살구색 머리 실루엣을 그대로 사용.
 g.save();g.translate(x,y+Math.sin(t*3)*.8);g.scale(dir*scale,scale);
 g.fillStyle='rgba(4,15,22,.34)';g.beginPath();g.ellipse(0,11,20,6,0,0,Math.PI*2);g.fill();
 const bob=Math.sin(walk)*1.1,rodSwing=Math.sin(t*2.1+walk*.25)*.035;
 g.fillStyle=colors[0];g.beginPath();g.arc(0,-1+bob,18,0,Math.PI*2);g.fill();
 g.strokeStyle='#e9f1f8';g.lineWidth=3;g.stroke();
 g.fillStyle='#f5d7bd';g.beginPath();g.arc(0,-24+bob,11,0,Math.PI*2);g.fill();
 // 전투 캐릭터의 무기 위치처럼 몸통 오른쪽 어깨에서 낚싯대를 들고 있다.
 g.save();g.translate(7,-7+bob);g.rotate(-.63+rodSwing);
 g.lineCap='round';g.lineJoin='round';
 g.strokeStyle='#5b3c28';g.lineWidth=4.2;g.beginPath();g.moveTo(0,0);g.lineTo(3,-39);g.stroke();
 g.strokeStyle='#caa879';g.lineWidth=1.7;g.beginPath();g.moveTo(3,-39);g.quadraticCurveTo(13,-51,11,-64);g.stroke();
 g.strokeStyle='rgba(240,250,238,.86)';g.lineWidth=1;g.beginPath();g.moveTo(11,-64);g.quadraticCurveTo(24,-42,19,-23);g.stroke();
 g.fillStyle='#d5b77c';g.beginPath();g.arc(0,-1,3,0,Math.PI*2);g.fill();
 g.strokeStyle='#f0d7a4';g.lineWidth=1.2;g.beginPath();g.arc(0,-1,4.4,0,Math.PI*2);g.stroke();
 g.restore();g.restore();
}
function fishingDrawTree(x,y,s=1,t=fishingAnim){g.save();g.translate(x,y);g.scale(s,s);const treePalette=fishingZoneId==='advanced'?['#4c5b91','#6177b3']:fishingZoneId==='intermediate'?['#294e4d','#3c716a']:['#2b684c','#357a54'];g.fillStyle=fishingZoneId==='advanced'?'#34324c':'#392f2a';g.fillRect(-5,-48,10,50);for(let i=0;i<4;i++){const yy=-56+i*14;g.fillStyle=i%2?treePalette[0]:treePalette[1];g.beginPath();g.ellipse(Math.sin(t*.7+i)*2,-70+i*13,30-i*3,25-i*2,0,0,Math.PI*2);g.fill();g.strokeStyle='rgba(185,225,166,.22)';g.lineWidth=1;g.beginPath();g.arc(-8,-73+i*13,17-i*2,3.7,5.5);g.stroke();}g.restore();}
function fishingDrawMap(){const z=fishingZoneById(fishingZoneId),t=fishingAnim;const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,z.sky);bg.addColorStop(.36,z.bg);bg.addColorStop(1,'#172d2d'); g.fillStyle=bg;g.fillRect(0,0,W,H);
 // 지역별 고유한 하늘 연출: 초급의 햇살, 중급의 물안개, 고급의 오로라
 if(z.id==='beginner'){g.save();g.globalAlpha=.16;for(let i=0;i<5;i++){g.fillStyle='#fff2b7';g.beginPath();g.moveTo(730+i*24,0);g.lineTo(750+i*24,0);g.lineTo(595+i*20,270);g.lineTo(565+i*20,270);g.closePath();g.fill();}g.restore();}
 else if(z.id==='intermediate'){for(let i=0;i<5;i++){const y=208+i*24+Math.sin(t*.45+i)*5;g.strokeStyle='rgba(214,237,226,.13)';g.lineWidth=10+i;g.beginPath();g.moveTo(270,y);g.quadraticCurveTo(500,y-15+Math.sin(t+i)*7,760,y+4);g.stroke();}}
 else{g.save();g.globalAlpha=.24;for(let i=0;i<3;i++){g.strokeStyle=i%2?'#b7a0ff':'#70e4dc';g.lineWidth=13-i*3;g.beginPath();g.moveTo(235,150+i*25);g.bezierCurveTo(375,70+i*18,535,205-i*22,735,105+i*24);g.stroke();}g.restore();}
 // terrain layers and soft ambient particles
 for(let i=0;i<85;i++){const x=(i*137+31)%960,y=(i*79+23)%540;g.fillStyle=i%4===0?'rgba(235,218,151,.25)':'rgba(206,238,188,.12)';g.beginPath();g.ellipse(x,y,2+(i%3),1.2+(i%2),i*.7,0,Math.PI*2);g.fill();}
 g.fillStyle='rgba(4,19,22,.18)';g.beginPath();g.ellipse(488,278,455,220,0,0,Math.PI*2);g.fill();
 // winding path and grass banks
 g.fillStyle=z.shore;g.beginPath();g.moveTo(0,426);g.quadraticCurveTo(180,384,292,445);g.quadraticCurveTo(365,493,468,540);g.lineTo(0,540);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(0,438);g.quadraticCurveTo(175,397,294,455);g.strokeStyle='rgba(255,255,255,.15)';g.lineWidth=3;g.stroke();
 // central pond shoreline, shadow, and animated water
 g.fillStyle='rgba(3,18,29,.34)';g.beginPath();g.ellipse(520,280,241,162,0,0,Math.PI*2);g.fill();g.fillStyle=z.shore;g.beginPath();g.ellipse(520,273,233,155,0,0,Math.PI*2);g.fill();g.strokeStyle='rgba(255,239,188,.48)';g.lineWidth=4;g.stroke();const water=g.createRadialGradient(470,225,18,520,280,255);water.addColorStop(0,z.water);water.addColorStop(1,z.id==='advanced'?'#182d63':z.id==='intermediate'?'#143f59':'#165b68');g.fillStyle=water;g.beginPath();g.ellipse(520,273,215,137,0,0,Math.PI*2);g.fill();
 // 수면을 가로지르는 반사광과 여러 겹의 물결. 호수 테두리 안에서만 그린다.
 g.save();g.beginPath();g.ellipse(520,273,215,137,0,0,Math.PI*2);g.clip();
 const surfaceGlow=g.createRadialGradient(440,205,5,520,274,245);surfaceGlow.addColorStop(0,'rgba(220,255,245,.22)');surfaceGlow.addColorStop(1,'rgba(115,205,220,0)');g.fillStyle=surfaceGlow;g.fillRect(300,130,440,290);
 for(let i=0;i<13;i++){const yy=177+i*15+Math.sin(t*.7+i)*4;g.strokeStyle=i%3===0?'rgba(233,255,245,.24)':'rgba(181,232,232,.13)';g.lineWidth=i%3===0?2:1;g.beginPath();g.moveTo(335+Math.sin(i*2)*25,yy);g.bezierCurveTo(430,yy-7+Math.sin(t+i)*3,585,yy+6,705,yy-2);g.stroke();}
 g.restore();
 // ripple rings and drifting lights
 for(let i=0;i<9;i++){const phase=(t*.23+i/9)%1;const x=380+(i*61)%285,y=195+(i*43)%165;g.globalAlpha=.18*(1-phase);g.strokeStyle=z.accent;g.lineWidth=1.2;g.beginPath();g.ellipse(x,y,9+phase*25,4+phase*10,0,0,Math.PI*2);g.stroke();g.globalAlpha=1;}
 // underwater fish silhouettes
 const fishPreview=fishingFishCatalog.filter(f=>f.zone===fishingZoneId);for(let i=0;i<4;i++){const f=fishPreview[(i*2+Math.floor(t/3))%fishPreview.length];fishingDrawFish(f,395+(i*73)%250,230+(i%2)*55+Math.sin(t*1.7+i)*10,43,23,t+i,.18,true);}
 if(z.id==='advanced'){for(let i=0;i<16;i++){const x=(i*91+Math.sin(t+i)*13)%960,y=(i*57+t*8)%515;g.fillStyle='rgba(187,220,255,.6)';g.beginPath();g.arc(x,y,1.2+(i%3)*.6,0,Math.PI*2);g.fill();}}
 // shoreline rocks, reeds and lily pads
 for(let i=0;i<18;i++){const a=i*Math.PI*2/18;const x=520+Math.cos(a)*232,y=274+Math.sin(a)*154;g.fillStyle=i%2?'#697c68':'#8c8d75';g.beginPath();g.ellipse(x,y,7+(i%3)*2,4+(i%2)*2,a,0,Math.PI*2);g.fill();}
 for(let i=0;i<7;i++){const x=365+i*48,y=160+(i%3)*13;g.strokeStyle=i%2?'#417c58':'#5e9860';g.lineWidth=3;g.beginPath();g.moveTo(x,y+22);g.quadraticCurveTo(x-7,y+5+Math.sin(t+i)*3,x-8,y-5);g.moveTo(x+5,y+22);g.quadraticCurveTo(x+14,y+8,x+13,y-4);g.stroke();}
 for(let i=0;i<3;i++){const x=442+i*79,y=320+(i%2)*31;g.fillStyle='#5cae83';g.beginPath();g.ellipse(x,y,13,6,-.2,0,Math.PI*2);g.fill();g.strokeStyle='#a6e6b6';g.lineWidth=1;g.beginPath();g.moveTo(x-8,y);g.lineTo(x+8,y);g.stroke();}
 // trees around the banks
 fishingDrawTree(65,160,1.05);fishingDrawTree(165,110,.82);fishingDrawTree(865,135,1.05);fishingDrawTree(930,260,.78);fishingDrawTree(690,92,.72);fishingDrawTree(70,340,.7);
 // small flower and grass clumps
 for(let i=0;i<28;i++){const x=(i*113+17)%950,y=100+(i*67)%390;if(x>275&&x<750&&y>110&&y<430)continue;g.strokeStyle=i%2?'#83c47d':'#c0cc77';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y+5);g.lineTo(x-2,y-3);g.moveTo(x,y+5);g.lineTo(x+3,y-4);g.stroke();if(i%5===0){g.fillStyle='#f4c5a0';g.beginPath();g.arc(x,y-5,2.5,0,Math.PI*2);g.fill();}}
 // fish shop building, awning and signboard
 g.fillStyle='rgba(4,14,18,.28)';g.beginPath();g.ellipse(817,397,75,16,0,0,Math.PI*2);g.fill();g.fillStyle='#72533d';g.fillRect(768,322,98,72);g.fillStyle='#d7ba8a';g.fillRect(778,337,78,57);g.fillStyle='#4c6c72';g.fillRect(790,348,22,27);g.fillRect(822,348,22,27);g.fillStyle='#4a3328';g.fillRect(811,359,17,35);g.fillStyle='#9d604b';g.beginPath();g.moveTo(756,329);g.lineTo(817,289);g.lineTo(879,329);g.closePath();g.fill();g.fillStyle='#e9c979';g.fillRect(777,307,80,22);g.strokeStyle='#67452b';g.strokeRect(777,307,80,22);txt('FISH SHOP',817,322,12,'#45321f','center',1000);g.fillStyle='#f7dc8b';g.beginPath();g.arc(870,316+Math.sin(t*3)*2,4,0,Math.PI*2);g.fill();
 // 호숫가 의뢰인: FISH SHOP과 분리된 위치에서 의뢰만 담당한다.
 g.fillStyle='#4b6570';g.fillRect(268,274,30,18);g.fillStyle='#a47b4e';g.fillRect(268,274,30,5);fishingDrawMerchant(283,267,t,.82);
 // FISH SHOP 전용 점원: 건물 오른편에 서서 일반 물고기 판매만 담당한다.
 fishingDrawShopkeeper(900,382,t,.84);
 // small dock
 g.fillStyle='#795f43';g.fillRect(325,360,64,13);g.fillStyle='#b28c5d';for(let i=0;i<5;i++)g.fillRect(330+i*12,355,6,24);
 // animated bobber by far bank
 g.fillStyle='#ff6d68';g.beginPath();g.arc(650+Math.sin(t)*8,190+Math.sin(t*2)*2,4,Math.PI,0);g.fill();g.fillStyle='#f4eee0';g.beginPath();g.arc(650+Math.sin(t)*8,190+Math.sin(t*2)*2,4,0,Math.PI);g.fill();
 fishingDrawFisher(fishingPlayer.x,fishingPlayer.y,fishingPlayer.dir,fishingPlayer.walk,t,1.05);
 // map title + wallet and codex controls
 g.fillStyle='rgba(7,20,31,.78)';rr(185,15,440,48,12);g.fill();g.strokeStyle=z.accent;g.lineWidth=1.4;rr(185,15,440,48,12);g.stroke();txt(z.name,405,37,21,'#fff','center',950);txt(`${z.level} · ${economy.coins.toLocaleString('ko-KR')}J`,405,53,10,'#d8e7df','center',700);
 fishingDrawButton(22,17,140,42,'← 낚시장 선택','#344c5a','#abc6d3');g.fillStyle='rgba(9,24,35,.88)';rr(660,17,137,42,10);g.fill();g.strokeStyle='#d8bd78';g.lineWidth=1.2;rr(660,17,137,42,10);g.stroke();txt(`${economy.coins.toLocaleString('ko-KR')} J`,728,44,17,'#f5d98d','center',900);fishingDrawButton(808,17,130,42,'물고기 도감','#4b547e','#c8caff');
 // context prompt
 const pondDist=Math.hypot(fishingPlayer.x-520,fishingPlayer.y-273),questDist=Math.hypot(fishingPlayer.x-283,fishingPlayer.y-267),fishShopDist=Math.hypot(fishingPlayer.x-900,fishingPlayer.y-382);
 if(questDist<92){const q=fishingQuestRecord(fishingZoneId),target=fishingFishById(q.targetId),quota=fishingQuestQuotaState(),ready=!!(!quota.blocked&&q.accepted&&target&&fishingCount(target.id)>0);g.fillStyle='rgba(10,25,33,.88)';rr(325,447,310,67,13);g.fill();g.strokeStyle='#e6c985';g.lineWidth=1.5;rr(325,447,310,67,13);g.stroke();txt(quota.blocked?`의뢰 재충전 중 · ${fishingQuestCooldownText(quota.remainingMs)}`:ready?'의뢰 물고기를 전달할 수 있어요':`새로운 의뢰가 있어요 · 남은 ${quota.remaining}마리`,480,466,12,'#f1dfb5','center',800);fishingDrawButton(348,475,264,31,'의뢰인과 대화하기','#826039','#f5dfa1',14);}
 else if(fishShopDist<92){g.fillStyle='rgba(10,25,33,.88)';rr(325,447,310,67,13);g.fill();g.strokeStyle='#83d6cf';g.lineWidth=1.5;rr(325,447,310,67,13);g.stroke();txt('잡은 물고기를 판매할 수 있어요',480,466,12,'#c8eee7','center',800);fishingDrawButton(348,475,264,31,'물고기 판매하기','#236f64','#a5e9d6',14);}
 else if(pondDist<286){g.fillStyle='rgba(10,25,33,.78)';rr(348,451,264,62,13);g.fill();g.strokeStyle='#8cd8cd';g.lineWidth=1.5;rr(348,451,264,62,13);g.stroke();txt('물가에 도착했다!',480,470,12,'#c8e9dd','center',800);fishingDrawButton(366,478,228,29,'낚시하기','#236f64','#a5e9d6',14);}
 else{txt('조이스틱으로 이동 · 호숫가 의뢰인 또는 FISH SHOP 점원에게 다가가 보세요',480,513,11,'rgba(255,255,255,.7)','center',650);}
 fishingDrawJoystick();}
function fishingDrawButton(x,y,w,h,label,fill,stroke,size=16){g.fillStyle=fill;g.strokeStyle=stroke;g.lineWidth=1.5;rr(x,y,w,h,9);g.fill();g.stroke();txt(label,x+w/2,y+h/2+size*.33,size,'#fff','center',850);}
function fishingDrawJoystick(){g.save();g.globalAlpha=.82;g.fillStyle='rgba(9,22,33,.45)';g.strokeStyle='rgba(210,233,235,.7)';g.lineWidth=2;g.beginPath();g.arc(94,435,47,0,Math.PI*2);g.fill();g.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/2;g.fillStyle='rgba(215,235,231,.55)';g.beginPath();g.moveTo(94+Math.cos(a)*31,435+Math.sin(a)*31);g.lineTo(94+Math.cos(a+2.45)*9,435+Math.sin(a+2.45)*9);g.lineTo(94+Math.cos(a-2.45)*9,435+Math.sin(a-2.45)*9);g.closePath();g.fill();}const kx=94+fishingJoystick.x*27,ky=435+fishingJoystick.y*27;g.fillStyle='#e4f2ed';g.strokeStyle='#4b7c80';g.lineWidth=2;g.beginPath();g.arc(kx,ky,18,0,Math.PI*2);g.fill();g.stroke();g.restore();}
function fishingDrawZoneSelect(){const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#152b3a');bg.addColorStop(1,'#091722');g.fillStyle=bg;g.fillRect(0,0,W,H);for(let i=0;i<28;i++){g.fillStyle=`rgba(132,194,201,${.04+(i%4)*.015})`;g.beginPath();g.arc((i*137)%960,(i*79)%540,12+(i%4)*8,0,Math.PI*2);g.fill();}fishingDrawButton(22,18,142,42,'← 메인 화면','#344c5a','#abc6d3');txt('J FISHING',480,57,14,'#8bd4ca','center',900);txt('낚시터 선택',480,105,34,'#f4f8fa','center',950);txt('낚시터마다 서로 다른 물고기 10종이 살고 있어요.',480,134,14,'#a9bdca','center',600);const cards=[{x:65,z:fishingZones[0]},{x:350,z:fishingZones[1]},{x:635,z:fishingZones[2]}];for(const q of cards){const z=q.z,unlocked=fishingUnlocked(z.id),x=q.x;g.fillStyle='rgba(14,33,47,.92)';rr(x,170,260,285,17);g.fill();g.strokeStyle=unlocked?z.accent:'#60717e';g.lineWidth=unlocked?2.5:1.5;rr(x,170,260,285,17);g.stroke();const scenic=g.createLinearGradient(x,184,x+250,330);scenic.addColorStop(0,z.sky);scenic.addColorStop(1,z.bg);g.save();rr(x+12,183,236,122,12);g.clip();g.fillStyle=scenic;g.fillRect(x+12,183,236,122);g.fillStyle=z.shore;g.beginPath();g.ellipse(x+132,258,104,43,0,0,Math.PI*2);g.fill();g.fillStyle=z.water;g.beginPath();g.ellipse(x+132,255,91,34,0,0,Math.PI*2);g.fill();for(let i=0;i<4;i++){g.strokeStyle='rgba(255,255,255,.33)';g.beginPath();g.ellipse(x+80+i*34,247+i%2*13,12+i*3,4+i,0,0,Math.PI*2);g.stroke();}g.restore();txt(z.level,x+130,333,10,z.accent,'center',900);txt(z.name,x+130,361,22,'#fff','center',900);txt(z.sub,x+130,384,11,'#b7c6d1','center',600);txt('물고기 10종 · 도감 수집',x+130,410,11,'#dce6eb','center',700);if(unlocked){fishingDrawButton(x+28,422,204,28,'낚시터 입장','#286f5c','#93dfc4',14);}else{fishingDrawButton(x+28,422,204,28,`${z.cost.toLocaleString('ko-KR')}J로 해금`,'#6a5734','#e7ca82',14);g.fillStyle='rgba(3,9,15,.4)';rr(x+12,183,236,122,12);g.fill();txt('🔒',x+130,260,31,'#fff','center',900);}}txt(`보유 코인  ${economy.coins.toLocaleString('ko-KR')}J`,480,500,16,'#f5d88f','center',900);}
function fishingDrawGame(){
 const fish=fishingFishById(fishingMini.fishId),style=fishingRarityStyle[fish.rarity],m=fishingMini;
 const z=fishingZoneById(fish.zone),t=fishingAnim;
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#23566c');bg.addColorStop(.42,'#12364d');bg.addColorStop(1,'#061522');g.fillStyle=bg;g.fillRect(0,0,W,H);
 // 수면에서 내려오는 빛줄기와 깊이에 따른 푸른 안개층
 const glow=g.createRadialGradient(480,65,8,480,210,440);glow.addColorStop(0,'rgba(151,230,231,.23)');glow.addColorStop(1,'rgba(26,83,116,0)');g.fillStyle=glow;g.fillRect(0,0,W,H);
 g.save();g.globalAlpha=.13;for(let i=0;i<9;i++){const shift=Math.sin(t*.22+i)*18;g.fillStyle=i%2?'#b6edf0':'#7fc6e0';g.beginPath();g.moveTo(70+i*105+shift,0);g.lineTo(100+i*105+shift,0);g.lineTo(275+i*67+shift,430);g.lineTo(205+i*67+shift,430);g.closePath();g.fill();}g.restore();
 // 뒤쪽 수초 실루엣과 흐르는 수중 부유물
 for(let i=0;i<13;i++){const x=(i*83+28)%960,base=510-(i%3)*13;g.strokeStyle=i%2?'rgba(53,139,123,.22)':'rgba(93,170,150,.2)';g.lineWidth=3;g.beginPath();g.moveTo(x,base);g.quadraticCurveTo(x-11+Math.sin(t+i)*8,base-42,x+Math.cos(t*.7+i)*12,base-86-(i%4)*10);g.stroke();}
 for(let i=0;i<28;i++){const x=(i*71+Math.sin(t*.45+i)*18)%960,y=(i*41-t*(9+i%5)*.7+650)%560,r=1.5+(i%4)*1.1;g.fillStyle=`rgba(177,228,232,${.12+(i%3)*.05})`;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
 // 물속의 잔잔한 반사 물결
 for(let i=0;i<20;i++){const x=(i*57+Math.sin(t*.8+i)*13)%960,y=(i*29+t*5)%540;g.strokeStyle='rgba(118,191,211,.15)';g.lineWidth=1.4;g.beginPath();g.ellipse(x,y,12+i%4*5,3+i%2*2,0,0,Math.PI*2);g.stroke();}
 fishingDrawButton(22,17,145,42,'← 낚시터로 돌아가기','#344c5a','#abc6d3',14);
 txt('FISHING',480,40,12,'#8ed8d1','center',900);
 txt(m.phase==='caught'?'낚시 성공!':m.phase==='failed'?'포획 실패!':'물고기를 낚아 올려라!',480,78,27,m.phase==='failed'?'#ffb0a5':'#fff','center',950);
 if(m.phase==='play'){
   txt('물고기 종류는 포획 성공 후 공개됩니다.',480,103,12,'#b9cbd4','center',650);
   const trackX=405,trackY=124,trackH=302,trackW=82;
   // 낚시 장비 패널: 깊은 물빛, 얇은 금속 테두리, 은은한 광원
   g.fillStyle='rgba(3,13,23,.48)';rr(280,91,550,364,22);g.fill();
   g.strokeStyle='rgba(143,207,218,.28)';g.lineWidth=1.2;rr(280,91,550,364,22);g.stroke();
   const panelGlow=g.createLinearGradient(280,94,830,450);panelGlow.addColorStop(0,'rgba(77,152,171,.12)');panelGlow.addColorStop(.5,'rgba(13,45,62,.04)');panelGlow.addColorStop(1,'rgba(90,124,174,.12)');g.fillStyle=panelGlow;rr(282,93,546,360,20);g.fill();
   // 금속 프레임과 나무색 가이드 레일.
   g.fillStyle='rgba(0,0,0,.35)';rr(373,91,168,364,19);g.fill();
   const frame=g.createLinearGradient(374,0,542,0);frame.addColorStop(0,'#694326');frame.addColorStop(.22,'#d5a45c');frame.addColorStop(.48,'#76502e');frame.addColorStop(.78,'#e0b56d');frame.addColorStop(1,'#6c4328');
   g.fillStyle=frame;rr(378,91,158,364,15);g.fill();g.strokeStyle='#f0cf8c';g.lineWidth=2.2;rr(378,91,158,364,15);g.stroke();
   // 세로 물길.
   const water=g.createLinearGradient(0,trackY,0,trackY+trackH);water.addColorStop(0,'#9ac6d8');water.addColorStop(.48,'#5e9eb9');water.addColorStop(1,'#286b8b');
   g.fillStyle='#7a5737';rr(trackX-8,trackY-8,trackW+16,trackH+16,8);g.fill();
   g.fillStyle=water;rr(trackX,trackY,trackW,trackH,5);g.fill();g.strokeStyle='#d7b477';g.lineWidth=2;rr(trackX,trackY,trackW,trackH,5);g.stroke();
   for(let i=0;i<=12;i++){const yy=trackY+trackH*i/12;g.strokeStyle='rgba(236,248,248,.22)';g.lineWidth=1;g.beginPath();g.moveTo(trackX+5,yy);g.lineTo(trackX+trackW-5,yy);g.stroke();}
   for(let i=0;i<8;i++){const yy=trackY+(i*43+fishingAnim*13)%trackH;g.strokeStyle='rgba(225,246,247,.2)';g.lineWidth=1.4;g.beginPath();g.moveTo(trackX+10,yy);g.quadraticCurveTo(trackX+39,yy-5,trackX+70,yy);g.stroke();}
   // 플레이어가 조절하는 녹색 허용 바.
   const bh=trackH*style.bar*.92,by=trackY+m.barPos*trackH;
   g.fillStyle='rgba(44,220,130,.30)';rr(trackX+2,by-bh/2,trackW-4,bh,4);g.fill();
   g.strokeStyle='#65ee9a';g.lineWidth=2.6;rr(trackX+2,by-bh/2,trackW-4,bh,4);g.stroke();
   g.fillStyle='rgba(224,255,231,.24)';rr(trackX+7,by-bh/2+4,trackW-14,Math.max(3,bh-8),3);g.fill();
   // 낚시 중에는 종을 알 수 없는 단색 실루엣만 표시한다.
   const fy=trackY+m.fishPos*trackH;fishingDrawFish(fish,trackX+trackW/2,fy,48,29,fishingAnim,1,true);
   // 오른쪽 세로 포획 게이지.
   const meterX=548,meterY=trackY,meterW=20,meterH=trackH;
   g.fillStyle='#573b2b';rr(meterX-4,meterY-5,meterW+8,meterH+10,6);g.fill();
   g.fillStyle='#253a42';rr(meterX,meterY,meterW,meterH,3);g.fill();
   const fillH=meterH*m.progress;
   const meterTop=m.progress>.55?'#b8f58b':m.progress>.25?'#ffd36d':'#ff8a78';
   const meterBottom=m.progress>.55?'#43bd75':m.progress>.25?'#d89a39':'#d84d57';
   const meterFill=g.createLinearGradient(0,meterY+meterH-fillH,0,meterY+meterH);meterFill.addColorStop(0,meterTop);meterFill.addColorStop(1,meterBottom);
   g.save();g.shadowColor=meterTop;g.shadowBlur=m.progress>.25?8:13;g.fillStyle=meterFill;rr(meterX+2,meterY+meterH-fillH,meterW-4,Math.max(0,fillH),3);g.fill();g.restore();
   g.strokeStyle='#dfbf81';g.lineWidth=1.5;rr(meterX-4,meterY-5,meterW+8,meterH+10,6);g.stroke();
   txt('포획 게이지',558,107,11,'#c6e8d1','center',800);txt(`${Math.round(m.progress*100)}%`,558,449,12,m.progress>.25?'#f0f5df':'#ffb5a5','center',900);
   // 위/아래 버튼은 누르는 동안 바가 계속 이동한다. 누르는 방향을 시각적으로 강조한다.
   fishingDrawButton(680,205,128,78,'▲',fishingReelDirection===-1?'#317e7d':'#234f61',fishingReelDirection===-1?'#d0fff0':'#9ee4dc',29);
   fishingDrawButton(680,305,128,78,'▼',fishingReelDirection===1?'#317e7d':'#234f61',fishingReelDirection===1?'#d0fff0':'#9ee4dc',29);
   txt('길게 눌러 조절',744,405,11,'#b5c8d2','center',700);
   txt('물고기를 초록색 바 안에 유지하세요.',480,490,13,'#d0dde4','center',700);
   txt('포획 게이지 상승 속도는 그대로 · 바깥에 있으면 더 빠르게 감소합니다.',480,512,11,'#a9c0ce','center',600);
 }else if(m.phase==='failed'){
   g.fillStyle='rgba(3,12,22,.82)';rr(115,128,730,338,20);g.fill();
   g.strokeStyle='rgba(239,143,127,.65)';g.lineWidth=2;rr(115,128,730,338,20);g.stroke();
   fishingDrawFish(fish,480,235,150,88,fishingAnim,1,true);
   txt('물고기를 놓쳤습니다.',480,325,22,'#ffd0c7','center',900);
   txt('포획 게이지가 0%가 되어 낚시에 실패했습니다.',480,359,14,'#c8d5dc','center',700);
   txt('아직 도감이나 보유 물고기에 등록되지 않았습니다.',480,386,12,'#9fb4c1','center',650);
   fishingDrawButton(370,421,220,36,'다시 낚시하기','#76533a','#ffe0ae',16);
 }else{
   const style2=fishingRarityStyle[fish.rarity];
   g.fillStyle='rgba(3,12,22,.82)';rr(115,128,730,338,22);g.fill();
   g.strokeStyle=style2.color;g.lineWidth=1.8;rr(115,128,730,338,22);g.stroke();
   for(let i=0;i<3;i++){const r=92+i*24+Math.sin(fishingAnim*2+i)*3;g.strokeStyle=style2.color;g.globalAlpha=.18-i*.035;g.lineWidth=1.5;g.beginPath();g.ellipse(480,247,r,r*.38,0,0,Math.PI*2);g.stroke();}g.globalAlpha=1;
   g.save();g.shadowColor=style2.color;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,20);fishingDrawFish(fish,480,250,205,116,fishingAnim,1);g.restore();
   g.fillStyle='rgba(255,255,255,.08)';rr(385,143,190,25,12);g.fill();txt('CATCH CONFIRMED',480,160,10,style2.color,'center',950);
   txt(fish.rarity,480,190,14,style2.color,'center',950);txt(fish.name,480,333,29,'#fff','center',950);
   txt(`무게 ${m.finalWeight.toFixed(2)} kg  ·  판매 가격 ${fishingSellCoinValue(fish).toLocaleString('ko-KR')}J`,480,366,15,'#e8d9a7','center',800);
   txt(`도감에 등록 완료 · 현재 ${fishingCount(fish.id)}마리`,480,397,12,'#b5d0df','center',650);
   fishingDrawButton(370,421,220,36,'계속 낚시하기','#28745f','#a4e9cc',16);
 }
}
function fishingDrawCodex(){g.fillStyle='#101d2a';g.fillRect(0,0,W,H);fishingDrawButton(20,16,140,42,'← 낚시터로','#344c5a','#abc6d3',14);txt('FISH ENCYCLOPEDIA',480,35,12,'#8ad5cc','center',900);txt('물고기 도감',480,73,28,'#fff','center',950);txt(`발견한 물고기 ${fishingKnownCount()} / 30종  ·  총 포획 ${fishingCountAll()}마리`,480,98,12,'#b9cbd5','center',700);for(let i=0;i<3;i++){const z=fishingZones[i],x=220+i*260;fishingDrawButton(x-100,112,200,34,z.name,fishingCodexZone===z.id?'#286e62':'#273d50',fishingCodexZone===z.id?'#9fe5d3':'#657d8d',13);}const items=fishingFishCatalog.filter(f=>f.zone===fishingCodexZone);for(let i=0;i<10;i++){const f=items[i],col=i%2,row=Math.floor(i/2),x=35+col*450,y=158+row*72,n=fishingCount(f.id),known=!!economy.fishing.discovered[f.id]||n>0;g.fillStyle='rgba(29,47,63,.9)';rr(x,y,425,64,10);g.fill();g.strokeStyle=known?fishingRarityStyle[f.rarity].dark:'#405361';g.lineWidth=1.2;rr(x,y,425,64,10);g.stroke();if(known)fishingDrawFish(f,x+58,y+32,70,38,fishingAnim,1);else{g.fillStyle='#253642';g.beginPath();g.arc(x+58,y+32,22,0,Math.PI*2);g.fill();txt('?',x+58,y+39,20,'#71818b','center',900);}txt(known?f.name:'미발견 물고기',x+111,y+25,14,known?'#fff':'#8798a4','left',850);txt(known?f.rarity:'도감 미등록',x+111,y+46,10,known?fishingRarityStyle[f.rarity].color:'#71818b','left',700);txt(known?`보유 ${n}마리 · 최고 ${Number(economy.fishing.bestWeight[f.id]||0).toFixed(2)}kg · ${f.price}J`:'아직 잡지 못한 물고기',x+405,y+37,10,'#c1d0d9','right',650);}}
function fishingDrawShop(){g.fillStyle='#101d2a';g.fillRect(0,0,W,H);fishingDrawButton(20,16,140,42,'← 낚시터로','#344c5a','#abc6d3',14);txt('FISH MARKET',480,38,12,'#e4c77f','center',900);txt('물고기 판매 상점',480,77,29,'#fff','center',950);txt('잡은 물고기를 희귀도별로 판매하고 J 코인을 받으세요.',480,104,13,'#b8c9d5','center',650);g.fillStyle='rgba(12,28,42,.9)';rr(95,124,770,55,12);g.fill();txt(`보유 J 코인  ${economy.coins.toLocaleString('ko-KR')}J`,480,158,19,'#f2d78d','center',900);const rows=[['일반','#b8c8d3'],['희귀','#68d6c6'],['영웅','#c394ff'],['전설','#ffd66f']];rows.forEach(([r,col],i)=>{const y=194+i*61;g.fillStyle='#1d3447';rr(145,y,670,48,10);g.fill();g.strokeStyle=col;g.lineWidth=1.3;rr(145,y,670,48,10);g.stroke();txt(r,180,y+29,17,col,'left',900);txt(`${fishingRarityCount(r)}마리`,365,y+29,14,'#d6e0e7','center',750);txt(`${fishingRarityTotal(r).toLocaleString('ko-KR')}J`,540,y+29,16,'#f3e4bb','center',900);fishingDrawButton(670,y+7,125,34,'판매하기',r==='전설'?'#76512d':'#315d65',col,13);});fishingDrawButton(345,451,270,42,'전체 물고기 판매하기','#785c34','#f3d58c',16);txt(fishingShopMessage,480,522,13,'#cce1d7','center',750);}
function fishingDrawMerchant(x,y,t=fishingAnim,scale=1){
 g.save();g.translate(x,y+Math.sin(t*2.2)*1.2);g.scale(scale,scale);
 g.fillStyle='rgba(4,13,20,.28)';g.beginPath();g.ellipse(0,3,18,5,0,0,Math.PI*2);g.fill();
 g.fillStyle='#273b4a';g.fillRect(-9,-26,7,28);g.fillRect(2,-26,7,28);
 g.fillStyle='#b87843';g.fillRect(-13,-52,27,29);g.fillStyle='#e7bd83';g.fillRect(-9,-50,19,20);
 g.fillStyle='#d8a67b';g.beginPath();g.arc(0,-62,11,0,Math.PI*2);g.fill();
 g.fillStyle='#4a3027';g.beginPath();g.arc(0,-66,12,Math.PI,Math.PI*2);g.lineTo(11,-62);g.lineTo(-11,-62);g.closePath();g.fill();
 g.fillStyle='#2e3945';g.fillRect(-10,-77,20,5);g.fillRect(-6,-83,12,7);
 g.fillStyle='#53382e';g.fillRect(-5,-60,2,2);g.fillRect(4,-60,2,2);g.strokeStyle='#805444';g.lineWidth=1;g.beginPath();g.moveTo(-2,-54);g.quadraticCurveTo(1,-52,4,-54);g.stroke();
 g.fillStyle='#e1b77b';g.fillRect(-17,-48,5,18);g.fillRect(12,-48,5,16);
 g.fillStyle='#d7c08a';g.fillRect(-4,-48,8,14);g.restore();
}
// FISH SHOP 전용 점원: 의뢰인과 실루엣·복장을 구분해 상점 앞에서 근무한다.
function fishingDrawShopkeeper(x,y,t=fishingAnim,scale=1){
 g.save();g.translate(x,y+Math.sin(t*2.0+.7)*1.1);g.scale(scale,scale);
 g.fillStyle='rgba(4,13,20,.3)';g.beginPath();g.ellipse(0,3,19,5,0,0,Math.PI*2);g.fill();
 // legs and shoes
 g.fillStyle='#263746';g.fillRect(-9,-27,7,28);g.fillRect(2,-27,7,28);g.fillStyle='#182a35';g.fillRect(-11,-3,10,5);g.fillRect(1,-3,11,5);
 // teal shop uniform with cream apron
 g.fillStyle='#267d82';g.fillRect(-15,-55,30,31);g.fillStyle='#d9c58e';g.fillRect(-9,-51,18,25);g.fillStyle='#b58b52';g.fillRect(-7,-35,14,3);g.fillStyle='#e4d5ad';g.fillRect(-5,-47,10,11);
 g.fillStyle='#e5bd91';g.fillRect(-19,-51,5,20);g.fillRect(14,-51,5,19);
 // face, hair, and cap
 g.fillStyle='#d8a67b';g.beginPath();g.arc(0,-65,11,0,Math.PI*2);g.fill();g.fillStyle='#493329';g.beginPath();g.arc(0,-69,11,Math.PI,Math.PI*2);g.lineTo(11,-64);g.lineTo(7,-61);g.lineTo(-10,-62);g.closePath();g.fill();
 g.fillStyle='#17545f';g.fillRect(-13,-78,26,5);g.fillStyle='#238d91';g.fillRect(-8,-85,17,8);g.fillStyle='#f0d18b';g.fillRect(-2,-83,5,3);
 g.fillStyle='#4b3028';g.fillRect(-5,-64,2,2);g.fillRect(4,-64,2,2);g.strokeStyle='#875543';g.lineWidth=1;g.beginPath();g.moveTo(-2,-58);g.quadraticCurveTo(1,-56,4,-58);g.stroke();
 // small fish-shaped badge
 g.fillStyle='#f2d58b';g.beginPath();g.ellipse(0,-43,4,2.5,0,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(-4,-43);g.lineTo(-7,-46);g.lineTo(-7,-40);g.closePath();g.fill();
 g.restore();
}
function fishingDrawQuestDialog(){
 const q=fishingQuestRecord(fishingZoneId),fish=fishingFishById(q.targetId),have=fish?fishingCount(fish.id):0,quota=fishingQuestQuotaState(),paused=quota.blocked,ready=!!(!paused&&q.accepted&&have>0);
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#20394c');bg.addColorStop(1,'#0b1724');g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let i=0;i<24;i++){g.fillStyle=`rgba(192,216,226,${.025+(i%4)*.012})`;g.beginPath();g.arc((i*137)%960,(i*71)%540,8+(i%3)*5,0,Math.PI*2);g.fill();}
 fishingDrawButton(22,17,140,42,'← 낚시장으로','#344c5a','#abc6d3',14);
 txt('LAKE QUEST GIVER',480,49,13,'#e5c987','center',900);txt('낚시 의뢰',480,88,31,'#fff','center',950);
 g.fillStyle='rgba(12,27,41,.94)';rr(120,112,720,365,20);g.fill();g.strokeStyle='#b9945d';g.lineWidth=2;rr(120,112,720,365,20);g.stroke();
 fishingDrawMerchant(480,215,fishingAnim,1.65);
 txt('호숫가 의뢰인',480,260,18,'#f2d9a5','center',900);txt(`보유 코인 ${economy.coins.toLocaleString('ko-KR')}J`,780,140,13,'#f2d78d','right',850);
 if(paused)txt(`의뢰 5 / 5마리 완료 · 재개까지 ${fishingQuestCooldownText(quota.remainingMs)}` ,480,160,13,'#ffd78a','center',900);
 else txt(`의뢰 완료 ${quota.completed} / ${FISHING_QUEST_LIMIT}마리 · 남은 의뢰 ${quota.remaining}마리`,480,160,13,'#a9e9c9','center',850);
 if(q.lastReward>0)txt(`최근 의뢰 보상 +${q.lastReward.toLocaleString('ko-KR')}J`,480,286,11,'#a9e9c9','center',750);
 const known=fishingFishKnown(fish),initials=fish?fishingChoseong(fish.name):'';
 const line=paused?'의뢰를 모두 완료했네. 잠시 쉬었다가 10분 후 다시 찾아오게.':ready?'좋아! 의뢰한 물고기를 가져왔군. 전달해 주게.':known?`이번 의뢰 물고기는 ${fish.name}이네. 한 마리 잡아다 주겠나?`:`이번 의뢰 물고기 이름은 초성만 알려주겠네. 실루엣을 보고 찾아오게.`;
 txt(line,480,300,17,'#e7edf1','center',800);
 if(fish){g.fillStyle='rgba(29,48,64,.96)';rr(300,320,360,86,12);g.fill();g.strokeStyle=known?fishingRarityStyle[fish.rarity].color:'#72838d';g.lineWidth=1.5;rr(300,320,360,86,12);g.stroke();fishingDrawFish(fish,365,362,82,47,fishingAnim,1,!known);if(known){txt(`${fish.name} · ${fish.rarity}`,430,350,14,fishingRarityStyle[fish.rarity].color,'left',900);txt(`일반 판매 ${fishingSellCoinValue(fish).toLocaleString('ko-KR')}J  →  의뢰 보상 ${fishingQuestCoinReward(fish).toLocaleString('ko-KR')}J`,430,376,12,'#f4e1b5','left',800);}else{txt(initials,430,352,18,'#e6edf0','left',950);txt(`의뢰 보상 ${fishingQuestCoinReward(fish).toLocaleString('ko-KR')}J`,430,376,12,'#f4e1b5','left',800);}txt(`현재 보유 ${have}마리`,430,394,11,'#b9cbd5','left',650);}
 const actionLabel=paused?'의뢰 재충전 대기 중':ready?`물고기 전달하기 · +${fishingQuestCoinReward(fish).toLocaleString('ko-KR')}J`:q.accepted?'낚시터로 돌아가기':'의뢰 수락하기';
 fishingDrawButton(245,424,470,42,actionLabel,paused?'#4a5058':ready?'#246c57':'#31556e',paused?'#89939b':ready?'#a8edc9':'#a8d7ee',17);
 txt('일반 물고기 판매는 호수 건너편 FISH SHOP 점원에게 맡겨 주세요.',480,493,12,'#b8d2d8','center',700);
 txt(`이 낚시터 의뢰 성공 ${q.completed}회 · 전체 의뢰는 5마리 완료 후 10분 재충전`,480,524,11,'#b5c8d4','center',650);
}
function fishingDrawButtonHit(x,y,bx,by,bw,bh){return x>=bx&&x<=bx+bw&&y>=by&&y<=by+bh;}

const WINDOW_SAVE_PREFIX='CW_JCOIN_SAVE:';
function normalizeEconomy(saved){
 if(!saved||typeof saved!=='object'||!Number.isFinite(Number(saved.coins)))return null;
 const fresh=freshEconomy();
 const normalized={...fresh,...saved};
 normalized.coins=Math.max(0,Math.floor(Number(saved.coins)||0));
 normalized.daily={...fresh.daily,...(saved.daily||{})};
 normalized.daily.games=Math.max(0,Math.floor(Number(normalized.daily.games)||0));
 normalized.daily.wins=Math.max(0,Math.floor(Number(normalized.daily.wins)||0));
 normalized.daily.claimed=Array.isArray(normalized.daily.claimed)?normalized.daily.claimed:[];
 normalized.ownedItems=Array.isArray(saved.ownedItems)?saved.ownedItems.filter(id=>!String(id).startsWith('skin_')):[];
 // 꾸미기 슬롯별 장착 정보를 보존합니다. 이전 버전의 네온 경기장 장착도 새 슬롯으로 옮깁니다.
 normalized.equippedCosmetics={hat:null,aura:null,frame:null,victory:null,arena:null,title:null,...(saved.equippedCosmetics||{})};
 if(!normalized.equippedCosmetics.arena&&saved.equippedItem==='neon_arena'&&normalized.ownedItems.includes('neon_arena'))normalized.equippedCosmetics.arena='neon_arena';
 const cosmeticPrefixes={hat:'hat_',aura:'aura_',frame:'frame_',victory:'victory_',arena:'arena_',title:'title_'};
 const allowedCosmeticIds={frame:['gold_frame'],victory:['victory_glow'],arena:['neon_arena'],title:['champion_title']};
 for(const slot of Object.keys(cosmeticPrefixes)){
   const value=normalized.equippedCosmetics[slot];
   const valid=typeof value==='string'&&(value.startsWith(cosmeticPrefixes[slot])||(allowedCosmeticIds[slot]||[]).includes(value))&&normalized.ownedItems.includes(value);
   normalized.equippedCosmetics[slot]=valid?value:null;
 }
 normalized.equippedItem=null;
 delete normalized.equippedCosmetics.skin;
 normalized.redeemedCodes=Array.isArray(saved.redeemedCodes)?saved.redeemedCodes.filter(v=>typeof v==='string'):[];
 normalized.developerCodeRewards=saved.developerCodeRewards&&typeof saved.developerCodeRewards==='object'&&!Array.isArray(saved.developerCodeRewards)?{...saved.developerCodeRewards}:{};
 normalized.totalGames=Math.max(0,Math.floor(Number(saved.totalGames)||0));
 normalized.totalWins=Math.max(0,Math.floor(Number(saved.totalWins)||0));
 normalized.career=normalizeCareer(saved.career);
 normalized.competitive=normalizeCompetitive(saved.competitive);
 normalized.matchAnalysis=normalizeMatchAnalysis(saved.matchAnalysis);
 normalized.fishing={...fresh.fishing,...(saved.fishing||{})};
 normalized.fishing.unlockedZones=Array.isArray(normalized.fishing.unlockedZones)?normalized.fishing.unlockedZones.filter(id=>['beginner','intermediate','advanced'].includes(id)):['beginner'];
 if(!normalized.fishing.unlockedZones.includes('beginner'))normalized.fishing.unlockedZones.unshift('beginner');
 normalized.fishing.caught=normalized.fishing.caught&&typeof normalized.fishing.caught==='object'?normalized.fishing.caught:{};
 normalized.fishing.discovered=normalized.fishing.discovered&&typeof normalized.fishing.discovered==='object'?normalized.fishing.discovered:{};
 for(const [fishId,count] of Object.entries(normalized.fishing.caught)){if(Number(count)>0)normalized.fishing.discovered[fishId]=true;}
 normalized.fishing.bestWeight=normalized.fishing.bestWeight&&typeof normalized.fishing.bestWeight==='object'?normalized.fishing.bestWeight:{};
 normalized.fishing.totalCaught=Math.max(0,Math.floor(Number(normalized.fishing.totalCaught)||Object.values(normalized.fishing.caught).reduce((a,b)=>a+(Number(b)||0),0)));
 normalized.fishing.quests=normalized.fishing.quests&&typeof normalized.fishing.quests==='object'?normalized.fishing.quests:{};
 normalized.fishing.questQuota={completed:0,cooldownUntil:0,...(normalized.fishing.questQuota||{})};
 normalized.fishing.questQuota.completed=Math.max(0,Math.min(5,Math.floor(Number(normalized.fishing.questQuota.completed)||0)));
 normalized.fishing.questQuota.cooldownUntil=Math.max(0,Number(normalized.fishing.questQuota.cooldownUntil)||0);
 for(const zone of ['beginner','intermediate','advanced']){const q=normalized.fishing.quests[zone];if(q&&typeof q==='object'){q.accepted=!!q.accepted;q.completed=Math.max(0,Math.floor(Number(q.completed)||0));q.lastTargetId=typeof q.lastTargetId==='string'?q.lastTargetId:'';q.lastReward=Math.max(0,Math.floor(Number(q.lastReward)||0));} }
 return normalized;
}
function readFallbackSave(){
 try{
  const hash=String(location.hash||'').replace(/^#/,'');
  const marker='cw_jcoin=';
  const part=hash.split('&').find(v=>v.startsWith(marker));
  if(part){const raw=decodeURIComponent(part.slice(marker.length));if(raw)return raw;}
 }catch(e){}
 try{if(typeof window.name==='string'&&window.name.startsWith(WINDOW_SAVE_PREFIX))return decodeURIComponent(window.name.slice(WINDOW_SAVE_PREFIX.length));}catch(e){}
 return null;
}
function writeFallbackSave(raw){
 let stored=false;
 try{window.name=WINDOW_SAVE_PREFIX+encodeURIComponent(raw);stored=true;}catch(e){}
 // data: preview blocks Web Storage on iOS Safari. A compact fragment can travel with
 // the current tab URL, while window.name covers same-tab reloads in restrictive viewers.
 try{
  const fragment='cw_jcoin='+encodeURIComponent(raw);
  if(location.hash!=='#'+fragment){
   if(location.protocol==='data:')location.hash=fragment;
   else history.replaceState(null,'',location.pathname+location.search+'#'+fragment);
  }
  stored=true;
 }catch(e){}
 return stored;
}
function readStoredEconomy(){
 let raw=null,normalized=null,farmBackup=null;
 try{raw=window.localStorage.getItem(ECONOMY_KEY);}catch(e){}
 if(!raw)raw=readFallbackSave();
 try{farmBackup=JSON.parse(window.localStorage.getItem(JFARM_BACKUP_KEY)||'null');}catch(e){}
 if(raw){try{normalized=normalizeEconomy(JSON.parse(raw));}catch(e){normalized=null;}}
 // Even when the main economy record is missing or damaged, recover JFarm from
 // its independent snapshot instead of silently starting with an empty farm.
 if(!normalized&&farmBackup?.data&&typeof farmBackup.data==='object'){
  normalized=normalizeEconomy(freshEconomy());
  if(normalized){normalized.jfarm=farmBackup.data;if(Number.isFinite(Number(farmBackup.coins)))normalized.coins=Math.max(0,Math.floor(Number(farmBackup.coins)));}
 }
 if(!normalized)return null;
 // Prefer the newest JFarm snapshot, and retain the matching coin balance when
 // the main economy save was unavailable or older than the recovery snapshot.
 if(farmBackup?.data&&typeof farmBackup.data==='object'){
  const mainStamp=Number(normalized.jfarm?.lastSaveAt)||0,backupStamp=Number(farmBackup.savedAt)||0;
  if(!normalized.jfarm||backupStamp>=mainStamp){normalized.jfarm=farmBackup.data;if(Number.isFinite(Number(farmBackup.coins)))normalized.coins=Math.max(0,Math.floor(Number(farmBackup.coins)));}
 }
 if(normalized.competitive&&normalized.competitive._masterResetApplied){
  delete normalized.competitive._masterResetApplied;
  const migratedRaw=JSON.stringify(normalized);
  try{window.localStorage.setItem(ECONOMY_KEY,migratedRaw);}catch(e){}
  try{writeFallbackSave(migratedRaw);}catch(e){}
 }
 return normalized;
}
const initialEconomy=readStoredEconomy();
if(initialEconomy){economy=initialEconomy;saveMessage='저장 데이터 불러옴';}
let dailyResetCheckAt=0;function ensureDailyReset(force=false){const now=Date.now();if(!force&&now-dailyResetCheckAt<15000)return;dailyResetCheckAt=now;const today=todayKey();if(!economy.daily||economy.daily.date!==today){economy.daily={date:today,games:0,wins:0,claimed:[]};saveEconomy();}ensureCareerWeek();}
function saveEconomy(){
 if(economy.competitive&&economy.competitive._masterResetApplied)delete economy.competitive._masterResetApplied;
 const raw=JSON.stringify(economy);
 let persistent=false,usedLocalStorage=false;
 try{window.localStorage.setItem(ECONOMY_KEY,raw);persistent=true;usedLocalStorage=true;}catch(e){}
 const fallback=writeFallbackSave(raw);
 if(usedLocalStorage)saveMessage='이 브라우저에 자동 저장 완료';
 else if(fallback)saveMessage='현재 탭에 저장 완료 · 같은 탭에서 다시 열어 불러올 수 있습니다';
 else saveMessage='브라우저가 저장을 제한하고 있습니다';
 return persistent||fallback;
}
const COMPETITIVE_LEAGUES=[
 {id:'bronze',name:'브론즈',min:0,max:99,color:'#b9825f'},
 {id:'silver',name:'실버',min:100,max:199,color:'#b9c6d1'},
 {id:'gold',name:'골드',min:200,max:299,color:'#e5bd59'},
 {id:'platinum',name:'플래티넘',min:300,max:399,color:'#6fd0c0'},
 {id:'diamond',name:'다이아',min:400,max:499,color:'#79b7ff'},
 {id:'master',name:'마스터',min:500,max:699,color:'#c59aff'},
 {id:'grandmaster',name:'그랜드 마스터',min:700,max:999,color:'#f0bd65'},
 {id:'champion',name:'챔피언',min:1000,max:99999,color:'#ff7d9b'}
];
function competitiveLeague(trophies){const t=Math.max(0,Number(trophies)||0);return COMPETITIVE_LEAGUES.find(q=>t>=q.min&&t<=q.max)||COMPETITIVE_LEAGUES[7];}
function ensureCompetitiveRoster(){
 if(!economy||!economy.competitive)return;
 const list=economy.competitive.characters||(economy.competitive.characters=[]);
 while(list.length<names.length)list.push({trophies:0,bestTrophies:0,wins:0,losses:0,matches:0});
 if(list.length>names.length)list.length=names.length;
}
function competitiveRecord(index){ensureCompetitiveRoster();return economy.competitive.characters[Math.max(0,Math.min(names.length-1,Math.floor(Number(index)||0)))];}
function drawTrophyIcon(x,y,size,color='#e8c46a',glow=false){
 // Custom canvas trophy mark. Drawn from paths so it looks consistent on iPad/Samsung.
 const k=size/40;
 g.save();g.translate(x,y);g.scale(k,k);
 if(glow){g.shadowColor=color;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));}
 // Handles.
 g.lineWidth=3.1;g.lineCap='round';g.lineJoin='round';g.strokeStyle=color;
 g.beginPath();g.moveTo(-10,-11);g.lineTo(-15,-11);g.quadraticCurveTo(-19,-10,-17,-3);g.quadraticCurveTo(-15,4,-8,4);g.stroke();
 g.beginPath();g.moveTo(10,-11);g.lineTo(15,-11);g.quadraticCurveTo(19,-10,17,-3);g.quadraticCurveTo(15,4,8,4);g.stroke();
 // Cup body.
 const grad=g.createLinearGradient(0,-15,0,7);grad.addColorStop(0,'#fff0b2');grad.addColorStop(.35,color);grad.addColorStop(1,'#9b6e2b');
 g.fillStyle=grad;g.strokeStyle='#fff0bd';g.lineWidth=1.2;
 g.beginPath();g.moveTo(-11,-15);g.lineTo(11,-15);g.lineTo(9,-4);g.quadraticCurveTo(8,3,2,6);g.lineTo(2,10);g.lineTo(-2,10);g.lineTo(-2,6);g.quadraticCurveTo(-8,3,-9,-4);g.closePath();g.fill();g.stroke();
 g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));
 // Center star.
 g.fillStyle='#fff8dc';g.beginPath();
 for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?2.2:4.1;const px=Math.cos(a)*r,py=-5+Math.sin(a)*r;if(i===0)g.moveTo(px,py);else g.lineTo(px,py);}g.closePath();g.fill();
 // Stem and base.
 g.strokeStyle=color;g.lineWidth=2.8;g.beginPath();g.moveTo(0,10);g.lineTo(0,14);g.stroke();
 g.fillStyle=grad;g.strokeStyle='#fff0bd';g.lineWidth=1.1;
 g.beginPath();g.moveTo(-6,14);g.lineTo(6,14);g.lineTo(9,18);g.lineTo(-9,18);g.closePath();g.fill();g.stroke();
 g.restore();
}
function drawTrophyBadge(x,y,size,color='#e8c46a',glow=false){
 g.save();g.translate(x,y);g.fillStyle='rgba(4,12,22,.72)';g.strokeStyle=color;g.lineWidth=1.8;
 g.beginPath();g.arc(0,0,size*.62,0,Math.PI*2);g.fill();g.stroke();
 g.strokeStyle='rgba(255,255,255,.24)';g.lineWidth=1;g.beginPath();g.arc(0,0,size*.47,0,Math.PI*2);g.stroke();
 g.restore();drawTrophyIcon(x,y,size*.72,color,glow);
}
function formatRecordRate(wins,matches){return matches>0?Math.round(wins/matches*100)+'%':'—';}
function rankedDifficultyFor(index){
 // 최고 달성 트로피를 기준으로 하여 고의 패배로 쉬운 AI를 다시 만나지 못하게 한다.
 const best=competitiveRecord(index).bestTrophies;
 if(best<100)return 'easy';
 if(best<200)return 'normal';
 if(best<400)return 'hard';
 if(best<500)return 'hardcore';
 if(best<700)return 'extreme';
 return 'impossible';
}
function beginRankedMatch(index=chosen){
 ensureCompetitiveRoster();
 chosen=Math.max(0,Math.min(names.length-1,Math.floor(Number(index)||0)));
 gameMode='ranked';aiDifficulty=rankedDifficultyFor(chosen);simulationSpeed=1;simulationSpeedOpen=false;
 const recent=economy.competitive.history.filter(m=>m.characterIndex===chosen).slice(0,2).map(m=>m.opponentIndex);
 let candidates=names.map((_,i)=>i).filter(i=>i!==chosen&&!recent.includes(i));
 if(!candidates.length)candidates=names.map((_,i)=>i).filter(i=>i!==chosen);
 const other=candidates[Math.floor(Math.random()*candidates.length)];
 effects=[];projectiles=[];shake=0;hitStop=0;screenFlash=0;resetHealingItem();
 lastOpponent=other;selectedOpponent=other;
 F=[fighter(chosen,350,310,true,other),fighter(other,610,275,false,chosen)];
 resetMatchTracking();
 scene='vs';vsTime=2.2;controls.hidden=true;twoControls.style.display='none';
}
function applyCompetitiveResult(winner){
 if(gameMode!=='ranked'||!F[0]||!F[1])return null;
 const index=F[0].i,opponent=F[1].i,record=competitiveRecord(index),won=winner===F[0];
 const before=record.trophies;
 const after=Math.max(0,before+(won?8:-5));
 record.trophies=after;record.bestTrophies=Math.max(record.bestTrophies,after);record.matches++;
 if(won){record.wins++;economy.competitive.totalWins++;}else{record.losses++;economy.competitive.totalLosses++;}
 economy.competitive.totalMatches++;
 const item={timestamp:new Date().toISOString(),characterIndex:index,opponentIndex:opponent,won,before,after,change:after-before,difficulty:aiDifficulty};
 economy.competitive.lastResult=item;economy.competitive.history.unshift(item);economy.competitive.history=economy.competitive.history.slice(0,30);
 return item;
}
function loadEconomyFromStorage(){
 const loaded=readStoredEconomy();
 if(!loaded){saveMessage='불러올 저장 데이터가 없습니다. 같은 탭에서 저장한 뒤 다시 시도해 주세요.';return false;}
 economy=loaded;
 ensureDailyReset();
 saveMessage=`불러오기 완료 · ${economy.coins.toLocaleString('ko-KR')}J`;
 return true;
}
function downloadSaveBackup(){
 try{
  const payload={app:'ChungRamWarriors',formatVersion:1,savedAt:new Date().toISOString(),data:economy,matchHistory:Array.isArray(matchHistory)?matchHistory.slice(0,100):[]};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='ChungRam_Save_Backup.json';a.style.display='none';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),15000);
  saveMessage='백업 파일 저장을 시작했습니다 · 파일 앱의 다운로드 항목을 확인하세요.';
  return true;
 }catch(err){saveMessage='백업 파일을 만들지 못했습니다: '+String(err.message||err);return false;}
}
function saveNow(){
 const ok=saveEconomy();
 const backup=downloadSaveBackup();
 if(!ok&&!backup)saveMessage='저장에 실패했습니다. 고정 HTTPS 주소 또는 백업 파일 저장을 이용해 주세요.';
}
function loadNow(){
 const picker=document.getElementById('saveBackupInput');
 if(picker){picker.value='';picker.click();}
}
const saveBackupInput=document.getElementById('saveBackupInput');
if(saveBackupInput)saveBackupInput.addEventListener('change',async()=>{
 const file=saveBackupInput.files&&saveBackupInput.files[0];
 if(!file)return;
 try{
  let textData;
  if(typeof file.text==='function')textData=await file.text();
  else textData=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||''));reader.onerror=()=>reject(reader.error||new Error('파일 읽기 실패'));reader.readAsText(file);});
  const parsed=JSON.parse(textData);
  const candidate=parsed&&typeof parsed==='object'?(parsed.data||parsed.economy||parsed):null;
  const restored=normalizeEconomy(candidate);
  if(!restored)throw new Error('청람 워리어즈 저장 백업 파일이 아닙니다.');
  economy=restored;
  if(Array.isArray(parsed.matchHistory)){
   matchHistory=parsed.matchHistory.slice(0,100);
   try{localStorage.setItem('cwMatchHistory',JSON.stringify(matchHistory));}catch(e){}
  }
  saveEconomy();
  saveMessage=`백업 불러오기 완료 · ${economy.coins.toLocaleString('ko-KR')}J`;
  openGameModal({title:'저장 데이터 복원 완료',message:`백업 파일에서 데이터를 불러왔습니다.\n현재 보유 코인: ${economy.coins.toLocaleString('ko-KR')}J`,showCancel:false});
 }catch(err){
  openGameModal({title:'백업 파일을 불러오지 못했습니다',message:String(err.message||err),showCancel:false});
 }
 saveBackupInput.value='';
});

// Dark in-game modal system. No native alert() or prompt() sheets.
const gameModal=document.getElementById('gameModal');
const gmTitle=document.getElementById('gmTitle');
const gmMessage=document.getElementById('gmMessage');
const gmInput=document.getElementById('gmInput');
const gmCancel=document.getElementById('gmCancel');
const gmConfirm=document.getElementById('gmConfirm');
let gameModalAction=null;
function closeGameModal(){
 if(!gameModal)return;
 gameModal.hidden=true;gameModal.setAttribute('aria-hidden','true');gameModalAction=null;
 if(document.activeElement===gmInput)gmInput.blur();
}
function openGameModal({title='알림',message='',inputValue=null,confirmLabel='확인',cancelLabel='취소',showCancel=true,onConfirm=null}={}){
 if(!gameModal)return;
 gmTitle.textContent=title;gmMessage.textContent=message;
 const hasInput=inputValue!==null;
 gmInput.hidden=!hasInput;gmInput.value=hasInput?String(inputValue):'';
 gmCancel.textContent=cancelLabel;gmCancel.hidden=!showCancel;
 gmConfirm.textContent=confirmLabel;gameModalAction=onConfirm;
 gameModal.hidden=false;gameModal.setAttribute('aria-hidden','false');
 if(hasInput){gmInput.focus();gmInput.select();}
}
gmCancel.addEventListener('click',closeGameModal);
gmConfirm.addEventListener('click',()=>{
 const value=gmInput.hidden?null:gmInput.value;
 const action=gameModalAction;closeGameModal();
 if(typeof action==='function')action(value);
});
gmInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();gmConfirm.click();}else if(e.key==='Escape'){e.preventDefault();closeGameModal();}});
gameModal.addEventListener('pointerdown',e=>{if(e.target===gameModal)closeGameModal();});

function missionProgress(def){return Math.min(def.target,Math.max(0,Number(economy.daily[def.stat])||0));}
function claimMission(index){ensureDailyReset();const def=dailyMissionDefs[index];if(!def||economy.daily.claimed.includes(def.id)||missionProgress(def)<def.target)return;economy.daily.claimed.push(def.id);economy.coins+=def.reward;saveEconomy();playSfx('button');}
let bulkStats=null;

// ===== 효과음 시스템 (외부 음원 없이 Web Audio로 생성) =====
let sfxCtx=null, sfxEnabled=true, sfxMaster=.55;
function unlockAudio(){
 try{
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return null;
   if(!sfxCtx)sfxCtx=new AC();
   if(sfxCtx.state==='suspended')sfxCtx.resume();
   return sfxCtx;
 }catch(err){return null;}
}

function tone(freq,duration=.09,wave='sine',volume=.12,delay=0,endFreq=null){
 const ctx=unlockAudio();if(!ctx||!sfxEnabled)return;
 const t=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=wave;osc.frequency.setValueAtTime(Math.max(28,freq),t);
 if(endFreq)osc.frequency.exponentialRampToValueAtTime(Math.max(28,endFreq),t+duration);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*sfxMaster),t+.004);
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+duration+.015);
}
function noiseBurst(duration=.12,volume=.1,filterFreq=1200,delay=0){
 const ctx=unlockAudio();if(!ctx||!sfxEnabled)return;
 const n=Math.max(1,Math.floor(ctx.sampleRate*duration)),buf=ctx.createBuffer(1,n,ctx.sampleRate),data=buf.getChannelData(0);
 for(let i=0;i<n;i++){const fade=Math.pow(1-i/n,1.7);data[i]=(Math.random()*2-1)*fade;}
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),t=ctx.currentTime+delay;
 src.buffer=buf;filter.type='lowpass';filter.frequency.setValueAtTime(filterFreq,t);
 gain.gain.setValueAtTime(volume*sfxMaster,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.start(t);src.stop(t+duration);
}
function boom(power=1){
 // Low cinematic thump plus a short, gritty impact transient.
 tone(92,.22,'sine',.34,0,34);
 tone(48,.26,'triangle',.25,.012,29);
 noiseBurst(.12,.23,520,.002);
 tone(155,.075,'sawtooth',.10,.012,62);
}


function playSfx(type,index=0){
 if(!sfxEnabled)return;
 switch(type){
  case 'button':
   tone(170,.045,'triangle',.045,0,105);noiseBurst(.035,.035,850);break;
  case 'attack':
   noiseBurst(.12,.17,1500);tone(125,.12,'sine',.20,0,48);tone(260,.045,'sawtooth',.07,0,90);break;
  case 'damage':
   boom();noiseBurst(.10,.12,900,.018);break;
  case 'defend':
   tone(105,.12,'sine',.19,0,72);noiseBurst(.11,.14,760);tone(620,.055,'triangle',.055,.01,250);break;
  case 'shieldBreak':
   noiseBurst(.28,.25,3200);tone(390,.22,'sawtooth',.17,0,48);tone(740,.12,'triangle',.10,.025,160);break;
  case 'special':
   // Character-specific sound identities built from impact, energy and mechanical textures.
   if(index===0){ // 박정서: 생체 에너지 파동
     tone(68,.30,'sine',.25,0,38);noiseBurst(.22,.15,620);tone(210,.16,'triangle',.10,.07,75);
   }else if(index===1){ // 문진우: 전자·유전자 편집 충격
     noiseBurst(.16,.18,2800);tone(95,.24,'sawtooth',.19,0,42);tone(880,.09,'square',.055,.04,220);
   }else if(index===2){ // 최마래: 빠른 돌진 타격
     noiseBurst(.10,.20,2200);tone(145,.13,'sine',.22,0,55);tone(310,.06,'triangle',.08,.045,90);
   }else if(index===3){ // 정주환: 묵직한 충전·방출
     tone(52,.42,'sine',.32,0,28);noiseBurst(.18,.18,700,.12);tone(110,.24,'sawtooth',.16,.16,38);
   }else if(index===4){ // 김민성: 디지털 해킹 펄스
     tone(75,.22,'square',.16,0,36);noiseBurst(.13,.14,3600);tone(540,.06,'square',.07,.08,120);
   }else if(index===5){ // 이승용: 유리·시약 포션
     tone(58,.24,'sine',.24,0,30);noiseBurst(.20,.20,1800);tone(260,.12,'triangle',.10,.08,75);
   }else if(index===6){ // 최중호: 지폐 장전의 묵직한 기계음
     tone(58,.24,'sine',.24,0,30);noiseBurst(.20,.20,1800);tone(260,.12,'triangle',.10,.08,75);
   }else if(index===7){ // 송시율: 정밀 레이피어 찌르기
     tone(620,.075,'triangle',.11,0,1850);noiseBurst(.11,.13,5200,.012);tone(1180,.08,'sine',.08,.045,360);
   }else if(index===8){ // 조영신: 자이로스코프 공명과 역방향 시간 파동
     tone(880,.22,'sine',.13,0,150);tone(180,.42,'sawtooth',.16,.03,44);noiseBurst(.24,.12,950,.035);tone(620,.24,'triangle',.09,.12,105);
   }
   break;
  case 'potionThrow':
   noiseBurst(.16,.20,2400);tone(115,.16,'sine',.19,0,46);break;
 }
}

function saveMatch(winner,loser){
 const item={a:F[0]?.name||'알 수 없음',b:F[1]?.name||'알 수 없음',winner:winner.name,loser:loser?.name||'알 수 없음',date:new Date().toLocaleString('ko-KR')};
 matchHistory.unshift(item);matchHistory=matchHistory.slice(0,100);
 try{localStorage.setItem('cwMatchHistory',JSON.stringify(matchHistory));}catch(e){}
}
function runBulkSimulation(){
 const wins=Array(names.length).fill(0),perPair=[];let completed=0,totalFrames=0,timeouts=0;
 const oldSave=saveMatch;saveMatch=function(){};
 gameMode='simulation';aiDifficulty='hard';simulationSpeed=1;
 const matchesPerPair=200;
 for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){
   let firstWins=0,secondWins=0,pairTimeouts=0;
   for(let k=0;k<matchesPerPair;k++){
     resetRewindHistory();effects=[];projectiles=[];shake=0;hitStop=0;screenFlash=0;endingTimer=0;
     const swap=(k%2===1);
     F=swap?[fighter(j,350,310,false,i),fighter(i,610,275,false,j)]:[fighter(i,350,310,false,j),fighter(j,610,275,false,i)];
     scene='battle';let frames=0;
     while(scene!=='result'&&frames<6000){update(.1);frames++;}
     totalFrames+=frames;
     if(scene!=='result'){timeouts++;pairTimeouts++;}
     const loser=F.find(f=>f.fallen||f.hp<=0);
     const winner=loser?F.find(f=>f!==loser):(F[0].hp>=F[1].hp?F[0]:F[1]);
     if(winner.i===i)firstWins++;else if(winner.i===j)secondWins++;
     wins[winner.i]++;completed++;
   }
   perPair.push({a:i,b:j,aWins:firstWins,bWins:secondWins,draws:matchesPerPair-firstWins-secondWins,timeouts:pairTimeouts,rate:Math.round(firstWins/matchesPerPair*1000)/10});
 }
 saveMatch=oldSave;F=[];effects=[];projectiles=[];
 bulkStats={completed,wins,perPair,matchesPerPair,totalFrames,timeouts,at:new Date().toLocaleString('ko-KR')};scene='bulkResults';
}

let endingTimer=0,lastOpponent=null,projectiles=[];
// 조영신의 시간 역행: 최근 전투 상태를 짧은 간격으로 기록한다.
let rewindHistory=[],rewindRecordAccumulator=0,rewindClock=0,rewindRosterIdentity=null;
let timeRewind={active:false,ownerIndex:-1,cursor:0,targetIndex:-1,isAI:false,visualTime:0,echoes:[]};
// 실제 손가락 입력 상태는 시간 역행으로 되감지 않는다.
let youngjaeSpecialHeld=[false,false];
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function encodeRewindValue(value){
 let root=true;
 return JSON.parse(JSON.stringify(value,(key,v)=>{
   if(root){root=false;return v;}
   if(v===F[0])return {__cwFighterRef:0};
   if(v===F[1])return {__cwFighterRef:1};
   return v;
 }));
}
function reviveRewindRefs(value){
 if(!value||typeof value!=='object')return value;
 if(Number.isInteger(value.__cwFighterRef))return F[value.__cwFighterRef]||null;
 for(const key of Object.keys(value))value[key]=reviveRewindRefs(value[key]);
 return value;
}
function normalizeYoungjaeRewindState(f,index){
 if(!f||f.i!==9)return;
 const q=f.pillarCast;
 if(!q||typeof q!=='object'){
   f.pillarCast=null;
   f.summon=null;f.summonCast=null;f.summonCharge=0;
   if(f.prep==='special')f.prep=null;
   return;
 }
 const phases=['rise','rush','shatter','spent'];
 if(!phases.includes(q.phase)){
   f.pillarCast=null;f.prep=null;f.summon=null;f.summonCast=null;f.summonCharge=0;
   return;
 }
 // Older snapshots may not contain the newer watchdog fields. Rebuild safe defaults.
 q.elapsed=Math.max(0,Number(q.elapsed)||0);
 q.totalElapsed=Math.max(q.elapsed,Number(q.totalElapsed)||0);
 q.spentWait=Math.max(0,Number(q.spentWait)||0);
 q.shatterTimer=clamp(Number(q.shatterTimer)||0,0,.42);
 q.traveled=Math.max(0,Number(q.traveled)||0);
 q.maxDistance=Math.max(145,Number(q.maxDistance)||145);
 q.releaseQueued=!!q.releaseQueued;
 q.ai=!!q.ai;q.autoRelease=!!q.autoRelease||q.ai;
 // A real pointer release that happened during the rewind must survive later snapshot restores.
 if(f.player&&!youngjaeSpecialHeld[index])q.releaseQueued=true;
 if(q.phase==='spent'||q.ai||q.releaseQueued)f.prep=null;
 else f.prep='special';
 f.summon=null;f.summonCast=null;f.summonCharge=0;
}
function resetRewindHistory(){
 rewindHistory=[];rewindRecordAccumulator=0;rewindClock=0;rewindRosterIdentity=null;youngjaeSpecialHeld=[false,false];
 timeRewind={active:false,ownerIndex:-1,cursor:0,targetIndex:-1,isAI:false,visualTime:0,echoes:[]};
}
function captureRewindSnapshot(){
 if(F.length!==2||!F[0]||!F[1])return;
 // Lock the two roster slots once. Later rewinds must never infer identity from restored skill state.
 if(!rewindRosterIdentity)rewindRosterIdentity=F.map(f=>({i:f.characterId??f.i,characterId:f.characterId??f.i,name:names[f.characterId??f.i]||f.name,color:colors[f.characterId??f.i]||f.color,player:f.player,max:f.max,atk:f.atk,def:f.def,spd:f.spd,oneHitKO:!!f.oneHitKO,isSummon:!!f.isSummon,ownerIndex:f.ownerIndex}));
 rewindHistory.push({time:rewindClock,fighters:F.map(f=>encodeRewindValue(f)),projectiles:encodeRewindValue(projectiles),effects:encodeRewindValue(effects),healingItem:encodeRewindValue(healingItem),healingItemRespawn,shake,hitStop,screenFlash,matchTracking:encodeRewindValue(matchTracking)});
 if(rewindHistory.length>210)rewindHistory.splice(0,rewindHistory.length-210);
}
function recordRewindSnapshot(dt){
 // 조영신이 경기에 참가한 경우에만 시간 역행 기록을 저장해 다른 경기의 불필요한 처리 부담을 줄인다.
 if(scene!=='battle'||timeRewind.active||!F.some(f=>f&&f.i===8))return;
 rewindClock+=dt;rewindRecordAccumulator+=dt;
 if(rewindRecordAccumulator>=1/30){rewindRecordAccumulator%=1/30;captureRewindSnapshot();}
}
function sanitizeCharacterSkillState(f,index){
 if(!f)return;
 const id=Number.isInteger(f.characterId)?f.characterId:(Number.isInteger(f.i)?f.i:index);
 // A rewind snapshot may contain transient fields from an older fighter in the same slot.
 if(id!==0)f.dnaCharge=0;
 if(id!==2)f.marare=null;
 if(id!==3){f.powerCharge=0;f.powerWave=null;}
 if(id!==4){f.hackCharge=0;f.hackTarget=null;}
 if(id!==5)f.potionPending=null;
 if(id!==6)f.cashBurst=null;
 if(id!==7){f.siyulAim=null;f.siyulPrepTimer=0;f.siyulReleasePending=false;f.siyulStabProgress=0;}
 if(id!==9){f.summon=null;f.summonCast=null;f.summonCharge=0;f.pillarCast=null;}
 if(id!==10){f.dopingTimer=0;f.dopingBase=null;}
 if(id!==11)f.architectCast=null;
 if(id!==13)f.chemicalBurst=null;
 if(id===8){
   // 조영신의 유일한 특수 공격은 아래의 전투 전체 시간 역행이다.
   // 문진우의 유전자 편집 등 다른 캐릭터의 충전·발동 상태를 절대 보유하지 않는다.
   f.dnaCharge=0;f.hackCharge=0;f.hackTarget=null;f.powerCharge=0;f.powerWave=null;
   f.marare=null;f.potionPending=null;f.cashBurst=null;f.siyulAim=null;f.siyulPrepTimer=0;f.siyulReleasePending=false;f.siyulStabProgress=0;
   f.summon=null;f.summonCast=null;f.summonCharge=0;f.pillarCast=null;f.architectCast=null;
   if(f.prep==='special')f.prep=null;
   if(f.aiType==='special'){
     f.aiType='attack';f.aiState='idle';f.aiTimer=Math.max(.18,Number(f.aiTimer)||0);f.warning=0;f.prep=null;
   }
 }
}
function restoreRewindSnapshot(snapshot){
 if(!snapshot||!Array.isArray(snapshot.fighters)||snapshot.fighters.length!==2)return false;
 // Roster identity is frozen from the first snapshot, rather than re-read from a potentially contaminated restored frame.
 if(!rewindRosterIdentity)rewindRosterIdentity=F.map(f=>f?({i:f.characterId??f.i,characterId:f.characterId??f.i,name:names[f.characterId??f.i]||f.name,color:colors[f.characterId??f.i]||f.color,player:f.player,max:f.max,atk:f.atk,def:f.def,spd:f.spd,oneHitKO:!!f.oneHitKO,isSummon:!!f.isSummon,ownerIndex:f.ownerIndex}):null);
 const identity=rewindRosterIdentity;
 F=snapshot.fighters.map((data,index)=>{
   const restored=JSON.parse(JSON.stringify(data));
   const fixed=identity[index];
   if(fixed)Object.assign(restored,fixed);
   if(fixed&&fixed.i===10){
     // 시간 역행이 도핑 중인 박찬우를 복원할 때 기본 능력치로 덮어쓰지 않도록 강화 상태를 다시 적용한다.
     if((restored.dopingTimer||0)>0&&restored.dopingBase){
       restored.atk=restored.dopingBase.atk*1.30;
       restored.spd=restored.dopingBase.spd*1.30;
       restored.max=restored.dopingBase.max*1.30;
     }else{restored.dopingTimer=0;restored.dopingBase=null;}
   }
   if(fixed&&fixed.i===8){
     // Chronostick is the only special path for Jo Yeong-sin. Never restore another fighter's charge state.
     restored.dnaCharge=0;restored.hackCharge=0;restored.powerCharge=0;
     restored.potionPending=null;restored.cashBurst=null;restored.summon=null;restored.summonCast=null;restored.pillarCast=null;restored.hackTarget=null;
     if(restored.aiType==='special'&&restored.aiState==='warning'){
       restored.aiType='attack';restored.aiState='idle';restored.warning=0;restored.prep=null;
     }
   }
   return restored;
 });
 for(const f of F)for(const key of Object.keys(f))f[key]=reviveRewindRefs(f[key]);
 for(let i=0;i<F.length;i++){
   normalizeYoungjaeRewindState(F[i],i);
   sanitizeCharacterSkillState(F[i],i);
 }
 projectiles=JSON.parse(JSON.stringify(snapshot.projectiles||[])).map(reviveRewindRefs);
 // Older snapshots cannot identify who created an untagged gene-edit flash; omit those flashes on rewind.
 effects=JSON.parse(JSON.stringify(snapshot.effects||[])).map(reviveRewindRefs).filter(effect=>!effect.geneEdit||(Number.isInteger(effect.ownerIndex)&&F[effect.ownerIndex]?.i===1));
 healingItem=JSON.parse(JSON.stringify(snapshot.healingItem));healingItemRespawn=snapshot.healingItemRespawn||0;
 shake=snapshot.shake||0;hitStop=snapshot.hitStop||0;screenFlash=snapshot.screenFlash||0;
 matchTracking=JSON.parse(JSON.stringify(snapshot.matchTracking||matchTracking));
 rewindClock=snapshot.time||0;
 return true;
}
function startTimeRewind(ownerIndex,isAI=false,targetIndex=-1){
 const p=F[ownerIndex];
 if(scene!=='battle'||timeRewind.active||!p||p.i!==8||p.fallen||p.knock>0||p.cdS>0||rewindHistory.length<3)return false;
 if(isAI&&(targetIndex<0||targetIndex>=rewindHistory.length))return false;
 p.prep='special';p.flash=.9;p.turnLock=.2;
 timeRewind={active:true,ownerIndex,cursor:rewindHistory.length-1,targetIndex,isAI,visualTime:0,echoes:[]};
 effects.push({x:p.x,y:p.y,timeStart:1,life:.8,max:.8,size:90});
 addBurst(p.x,p.y,'#ff35c9',34,240);
 shake=Math.max(shake,8);screenFlash=Math.max(screenFlash,.18);playSfx('special',8);
 // 특수 공격 사용 횟수는 역행으로 되돌린 기록에 덮이지 않도록 종료 시점에 반영한다.
 return true;
}
function stopTimeRewind(){
 if(!timeRewind.active)return;
 const state={...timeRewind},p=F[state.ownerIndex];
 if(p){p.prep=null;p.cdS=Math.max(p.cdS||0,state.isAI?20:17);p.flash=.75;p.attackKind='special';if(isTrackedPlayer(p))matchTracking.specialUses++;}
 const keep=Math.max(1,Math.floor(state.cursor)+1);rewindHistory=rewindHistory.slice(0,keep);rewindRecordAccumulator=0;
 for(let i=0;i<F.length;i++)normalizeYoungjaeRewindState(F[i],i);
 if(p){effects.push({x:p.x,y:p.y,timeBurst:1,life:.9,max:.9,size:150});addBurst(p.x,p.y,'#ff35c9',48,330);}
 shake=Math.max(shake,14);hitStop=Math.max(hitStop,.08);screenFlash=Math.max(screenFlash,.26);
 timeRewind={active:false,ownerIndex:-1,cursor:0,targetIndex:-1,isAI:false,visualTime:0,echoes:[]};
}
function updateTimeRewind(dt){
 if(!timeRewind.active||!rewindHistory.length)return;
 timeRewind.visualTime+=dt;
 const currentIndex=Math.max(0,Math.floor(timeRewind.cursor));
 const current=rewindHistory[currentIndex];
 const echoes=F.map(f=>f?{x:f.x,y:f.y,r:f.r||18,color:f.color||'#ff8be3'}:null);
 const wantedTime=(current?.time??rewindClock)-dt;
 let index=currentIndex;
 while(index>0&&rewindHistory[index].time>wantedTime)index--;
 timeRewind.cursor=index;
 restoreRewindSnapshot(rewindHistory[index]);
 timeRewind.echoes=echoes;
 if(timeRewind.isAI&&index<=timeRewind.targetIndex){timeRewind.cursor=timeRewind.targetIndex;restoreRewindSnapshot(rewindHistory[timeRewind.targetIndex]);stopTimeRewind();return;}
 if(index<=0&&!timeRewind.isAI){timeRewind.cursor=0;stopTimeRewind();}
}
function findBestAIRewindTarget(ownerIndex,hardcore=false){
 if(rewindHistory.length<18||!F[ownerIndex]||!F[1-ownerIndex])return -1;
 const mine=F[ownerIndex],enemy=F[1-ownerIndex],now=rewindClock;
 let bestIndex=-1,bestScore=0;
 const oldest=Math.max(0,rewindHistory.length-(hardcore?240:195));
 const maxAge=hardcore?8.0:6.3;
 for(let i=oldest;i<rewindHistory.length-3;i++){
   const snap=rewindHistory[i],age=now-snap.time;if(age<(hardcore?.40:.55)||age>maxAge)continue;
   const pastMine=snap.fighters?.[ownerIndex],pastEnemy=snap.fighters?.[1-ownerIndex];
   if(!pastMine||!pastEnemy||pastMine.fallen||pastMine.hp<=0)continue;
   const ownGain=pastMine.hp-mine.hp,enemyPreserved=enemy.hp-pastEnemy.hp;
   // Hardcore evaluates a wider set of valid reversals, but never changes the rewind itself or its cooldown.
   const score=ownGain*(hardcore?1.28:1.22)+enemyPreserved*(hardcore?1.02:.92)-age*(hardcore?.72:.8);
   const meaningful=hardcore?((ownGain>=4)||(enemyPreserved>=9&&ownGain>=0)):((ownGain>=9)||(enemyPreserved>=15&&ownGain>=2));
   if(meaningful&&score>bestScore){bestScore=score;bestIndex=i;}
 }
 return bestScore>=(hardcore?11.5:17)?bestIndex:-1;
}

function spawnHealingItem(){
 // 경기장 안쪽의 무작위 지점에 생성하고 캐릭터와 겹치는 위치는 피한다.
 for(let tries=0;tries<40;tries++){
   const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*.78;
   const x=arena.x+Math.cos(a)*arena.rx*r,y=arena.y+Math.sin(a)*arena.ry*r;
   if(F.every(f=>!f||f.fallen||Math.hypot(f.x-x,f.y-y)>85)){
     healingItem={x,y,pulse:Math.random()*Math.PI*2};return;
   }
 }
 healingItem={x:arena.x,y:arena.y,pulse:0};
}
function resetHealingItem(){healingItemRespawn=0;spawnHealingItem();}
function updateHealingItem(dt){
 if(!healingItem){
   healingItemRespawn=Math.max(0,healingItemRespawn-dt);
   if(healingItemRespawn<=0)spawnHealingItem();
   return;
 }
 healingItem.pulse=(healingItem.pulse||0)+dt*4;
 // 같은 프레임에 두 캐릭터가 닿으면 아이템 중심에 더 가까운 캐릭터가 획득한다.
 const collectors=F.filter(f=>f&&!f.fallen&&Math.hypot(f.x-healingItem.x,f.y-healingItem.y)<=f.r+20)
   .sort((a,b)=>Math.hypot(a.x-healingItem.x,a.y-healingItem.y)-Math.hypot(b.x-healingItem.x,b.y-healingItem.y));
 if(collectors.length){
   const f=collectors[0],amount=f.max*.10;
   f.hp=Math.min(f.max,f.hp+amount);
   f.damage=`+${Math.round(amount)}`;f.damageT=1.15;f.flash=Math.max(f.flash||0,.35);
   effects.push({x:f.x,y:f.y-8,life:.9,max:.9,color:'#63ff91',size:62,healPickup:true});
   effects.push({x:f.x,y:f.y-42,life:1.1,max:1.1,color:'#baffc9',size:30,healText:true});
   for(let k=0;k<14;k++){
     const a=Math.PI*2*k/14,v=rand(35,105);
     effects.push({x:f.x,y:f.y-5,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:.65,max:.65,color:'#77ff9b',size:3+Math.random()*3});
   }
   addBurst(f.x,f.y,'#70ff9a',18,125);
   healingItem=null;healingItemRespawn=15;
   playSfx('heal',f.i);
 }
}
function drawHealingItem(){
 if(!healingItem)return;
 const x=healingItem.x,y=healingItem.y,t=healingItem.pulse||0,pulse=1+Math.sin(t)*.08;
 g.save();g.translate(x,y);
 // 바닥 마법진
 g.globalAlpha=.62+.2*Math.sin(t*1.4);g.strokeStyle='#7dff9c';g.lineWidth=2;
 g.shadowColor='#42ff79';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(15));
 g.setLineDash([5,4]);g.lineDashOffset=-t*9;
 g.beginPath();g.ellipse(0,8,27*pulse,10*pulse,0,0,Math.PI*2);g.stroke();g.setLineDash([]);
 // 초록빛 물약
 g.globalAlpha=1;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));g.fillStyle='#a8ffb4';g.strokeStyle='#e4ffe8';g.lineWidth=1.8;
 rr(-5,-22,10,6,2);g.fill();g.stroke();
 g.fillStyle='#35d968';g.strokeStyle='#c8ffd2';
 g.beginPath();g.moveTo(-4,-16);g.lineTo(-9,-10);g.lineTo(-8,5);g.quadraticCurveTo(0,11,8,5);g.lineTo(9,-10);g.lineTo(4,-16);g.closePath();g.fill();g.stroke();
 g.fillStyle='#eaffed';g.globalAlpha=.8;g.fillRect(-4,-9,2,9);
 g.fillStyle='#eaffed';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('+',0,1);
 // 위쪽 반짝임
 g.globalAlpha=.7;g.fillStyle='#d8ffe0';g.beginPath();g.arc(Math.cos(t*1.3)*16,-25+Math.sin(t*1.3)*3,2.2,0,Math.PI*2);g.fill();
 g.restore();
}

function fighter(i,x,y,player,opponentIndex=null){let s=stats[i];return {i,characterId:i,name:names[i],color:colors[i],x,y,r:18,hp:s.hp,max:s.hp,atk:s.atk,def:s.def,spd:s.spd,oneHitKO:!!s.oneHitKO,player,
atk:s.atk,wx:x,wy:y,wt:0,range:30,facing:player?0:Math.PI,aim:player?0:Math.PI,attackAnim:0,attackKind:'attack',prep:null,siyulAim:null,siyulStabProgress:0,dnaCharge:0,turnLock:0,guard:0,cdA:0,cdD:0,cdS:0,cdDash:0,evadeTimer:0,evadeVx:0,evadeVy:0,dashSide:Math.random()<.5?1:-1,aiDashChecked:false,flash:0,warning:0,knock:0,nx:0,ny:0,fallen:false,fallProgress:0,damage:'',damageT:0,aiState:'idle',aiTimer:rand(.5,1.1),aiType:'attack',aiDefendChecked:false,aiDodge:0,aiSide:Math.random()<.5?-1:1,aiDecision:0,powerCharge:0,powerWave:null,hackCharge:0,hackLock:0,hackTarget:null,cashBurst:null,aiBillGuardTarget:null,siyulPrepTimer:0,siyulReleasePending:false,rewindEvalTimer:rand(.05,.25),hcMemory:{attack:0,special:0,guard:0,approach:0,retreat:0,dash:0,attackEvents:0,specialEvents:0,guardEvents:0,dashEvents:0},hcObserveTimer:.2,hcLastDistance:null,hcReactTimer:0,hcPlanTimer:0,hcPlan:'pressure',summon:null,summonCast:null,pillarCast:null,architectCast:null,sonicRush:null,dopingTimer:0,dopingBase:null,chemicalBurst:null,chemGuardHits:0,chemGuardWindow:0};}
function begin(rematch=false,opponent=null){
 resetRewindHistory();effects=[];projectiles=[];shake=0;hitStop=0;screenFlash=0;
 resetHealingItem();
 // Keep the roster index as the single source of truth: index 7 is 송시율.
 chosen=Number.isInteger(chosen)&&chosen>=0&&chosen<names.length?chosen:0;
 const candidates=names.map((_,i)=>i).filter(i=>i!==chosen);
 // 직접 선택한 상대를 우선 적용하고, 재대결은 직전 상대를 유지한다.
 const other=(opponent!==null&&candidates.includes(opponent))?opponent:
   ((rematch&&lastOpponent!==null&&candidates.includes(lastOpponent))
   ?lastOpponent:candidates[Math.floor(Math.random()*candidates.length)]);
 lastOpponent=other;selectedOpponent=other;
 F=[fighter(chosen,350,310,true,other),fighter(other,610,275,false,chosen)];
 resetMatchTracking();
 scene='vs';vsTime=2.2;controls.hidden=true;
}
function beginSimulation(){
 resetRewindHistory();effects=[];projectiles=[];shake=0;hitStop=0;screenFlash=0;
 resetHealingItem();
 aiDifficulty='hard';gameMode='simulation';simulationSpeed=1;simulationSpeedOpen=false;
 F=[fighter(simFirst,350,310,false,simSecond),fighter(simSecond,610,275,false,simFirst)];
 lastOpponent=simSecond;selectedOpponent=simSecond;
 scene='vs';vsTime=2.2;controls.hidden=true;
}

function beginTwoPlayer(){
 resetRewindHistory();effects=[];projectiles=[];shake=0;hitStop=0;screenFlash=0;
 resetHealingItem();
 gameMode='twoPlayer';simulationSpeed=1;
 F=[fighter(twoFirst,350,310,true,twoSecond),fighter(twoSecond,610,275,true,twoFirst)];
 lastOpponent=twoSecond;selectedOpponent=twoSecond;
 scene='vs';vsTime=2.2;controls.hidden=true;
 twoControls.style.display='none';
}
function onlineStatus(message){if(onlineStatusEl)onlineStatusEl.textContent=message;}
function showOnlinePanel(show){if(onlinePanel)onlinePanel.hidden=!show;}
function loadPeerLibrary(){
 if(window.Peer)return Promise.resolve(window.Peer);
 if(window.__cwPeerLoading)return window.__cwPeerLoading;
 window.__cwPeerLoading=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';script.async=true;
   script.onload=()=>window.Peer?resolve(window.Peer):reject(new Error('PeerJS 라이브러리를 불러오지 못했습니다.'));
   script.onerror=()=>reject(new Error('온라인 연결 모듈을 불러오지 못했습니다. 인터넷 연결을 확인하세요.'));
   document.head.appendChild(script);
 });
 return window.__cwPeerLoading;
}
function resetOnlineSession(){
 onlineShuttingDown=true;
 try{if(onlineConn)onlineConn.close();}catch(_){}
 try{if(onlinePeer)onlinePeer.destroy();}catch(_){}
 onlinePeer=null;onlineConn=null;onlineRole=null;onlineCode='';onlineChosen=null;onlineHostPick=null;onlineGuestPick=null;onlineSendAccumulator=0;onlineStateSequence=0;onlineLastAppliedSequence=0;onlineRemoteTargets=[null,null];
  if(twoControls)twoControls.classList.remove('online-host','online-guest');
 onlineShuttingDown=false;
}
function openOnlineLobby(){
 resetOnlineSession();gameMode='online';scene='onlineLobby';F=[];projectiles=[];effects=[];onlineSelectScroll=0;
 if(onlineRoomBox)onlineRoomBox.hidden=true;
 if(onlineRoomCodeEl)onlineRoomCodeEl.textContent='------';
 if(onlineCodeInput)onlineCodeInput.value='';
 onlineStatus('방 만들기 또는 방 코드 입력을 선택하세요. 인터넷 연결이 필요합니다.');
 showOnlinePanel(true);
}
function returnToOnlineLobby(message){
 gameMode='online';scene='onlineLobby';F=[];projectiles=[];effects=[];controls.hidden=true;twoControls.style.display='none';
 if(onlineRoomBox)onlineRoomBox.hidden=true;
 showOnlinePanel(true);onlineStatus(message||'연결이 종료되었습니다. 다시 방을 만들거나 참가하세요.');
}
function acceptOnlineConnection(conn,role){
 if(onlineConn&&onlineConn!==conn){try{conn.close();}catch(_){}return;}
 onlineConn=conn;onlineRole=role;
 conn.on('open',()=>{
   onlineStatus(role==='host'?'상대 기기 연결 완료! 캐릭터를 선택하세요.':'호스트 연결 완료! 캐릭터를 선택하세요.');
   showOnlinePanel(false);scene='onlineSelect';onlineSelectScroll=0;onlineChosen=null;
   if(role==='guest')conn.send({kind:'hello'});
   else conn.send({kind:'hello'});
 });
 conn.on('data',data=>{
   if(conn!==onlineConn||!data||typeof data!=='object')return;
   if(role==='host'){
     if(data.kind==='guestPick'){
       if(Number.isInteger(data.index)&&data.index>=0&&data.index<names.length){onlineGuestPick=data.index;tryStartOnlineMatch();}
     }else if(data.kind==='input'){
       if(!['attack','special','defend','dash'].includes(data.action))return;
       if(data.phase==='press'){if(data.action==='defend')defend(1);else if(data.action==='dash')startDash(F[1],F[0],'player');else prepare(data.action,1);}
       else if(data.phase==='aim'&&data.action==='special'){setSiyulAimAngle(F[1],data.angle);}
       else if(data.phase==='cancel'&&data.action==='special'){cancelSiyulAim(F[1]);}
       else if(data.phase==='release'&&data.action!=='defend'&&data.action!=='dash')release(data.action,1);
     }else if(data.kind==='rematch'){
       if(onlineChosen!==null&&onlineGuestPick!==null)beginOnlineBattle(onlineChosen,onlineGuestPick);
     }else if(data.kind==='reselect'){
       clearMatchViewState();onlineChosen=null;onlineHostPick=null;onlineGuestPick=null;onlineSelectScroll=0;scene='onlineSelect';conn.send({kind:'reselect'});
     }else if(data.kind==='leave'){
       resetOnlineSession();returnToOnlineLobby('상대가 방을 나갔습니다. 새 방을 만들거나 다시 참가하세요.');
     }
   }else{
     if(data.kind==='hostPick'){
       onlineHostPick=Number.isInteger(data.index)?data.index:null;
     }else if(data.kind==='state'){
       applyOnlineState(data);
     }else if(data.kind==='reselect'){
       clearMatchViewState();onlineChosen=null;onlineHostPick=null;onlineSelectScroll=0;scene='onlineSelect';
     }else if(data.kind==='repick'){
       onlineChosen=null;onlineStatus('상대와 같은 캐릭터입니다. 다른 캐릭터를 다시 선택하세요.');
     }else if(data.kind==='leave'){
       resetOnlineSession();returnToOnlineLobby('호스트가 방을 종료했습니다.');
     }
   }
 });
 conn.on('close',()=>{
   if(conn!==onlineConn||onlineShuttingDown)return;
   if(gameMode==='online'){resetOnlineSession();returnToOnlineLobby('상대 기기와 연결이 끊어졌습니다.');}
 });
 conn.on('error',err=>onlineStatus('연결 오류: '+(err&&err.message?err.message:'네트워크를 확인하세요.')));
}
async function createOnlineRoom(attempt=0){
 resetOnlineSession();gameMode='online';scene='onlineLobby';showOnlinePanel(true);onlineStatus('방을 만드는 중...');
 try{
   const PeerClass=await loadPeerLibrary();
   if(scene!=='onlineLobby'||onlineRole!==null)return;
   onlineCode=String(Math.floor(100000+Math.random()*900000));
   const peer=new PeerClass('cw'+onlineCode);onlinePeer=peer;onlineRole='host';
   peer.on('open',()=>{
     if(peer!==onlinePeer)return;
     if(onlineRoomCodeEl)onlineRoomCodeEl.textContent=onlineCode;
     if(onlineRoomBox)onlineRoomBox.hidden=false;
     onlineStatus('방이 열렸습니다. 친구가 코드를 입력하고 참가할 때까지 기다리세요.');
   });
   peer.on('connection',conn=>acceptOnlineConnection(conn,'host'));
   peer.on('error',err=>{
     if(peer!==onlinePeer)return;
     if(err&&err.type==='unavailable-id'&&attempt<5){try{peer.destroy();}catch(_){}onlinePeer=null;createOnlineRoom(attempt+1);return;}
     onlineStatus('방 생성 실패: '+(err&&err.message?err.message:'인터넷 연결을 확인하세요.'));
   });
 }catch(err){onlineStatus(err.message||'온라인 연결을 준비하지 못했습니다.');}
}
async function joinOnlineRoom(){
 const code=(onlineCodeInput?.value||'').replace(/\D/g,'').slice(0,6);
 if(code.length!==6){onlineStatus('6자리 방 코드를 정확히 입력하세요.');return;}
 resetOnlineSession();gameMode='online';scene='onlineLobby';showOnlinePanel(true);onlineStatus('방에 접속하는 중...');
 try{
   const PeerClass=await loadPeerLibrary();
   if(scene!=='onlineLobby'||onlineRole!==null)return;
   const peer=new PeerClass();onlinePeer=peer;onlineRole='guest';
   peer.on('open',()=>{
     if(peer!==onlinePeer)return;
     const conn=peer.connect('cw'+code,{reliable:true});
     acceptOnlineConnection(conn,'guest');
     const timeout=setTimeout(()=>{if(!conn.open&&onlineConn===conn)onlineStatus('연결 응답이 없습니다. 방 코드가 맞는지, 호스트가 대기 중인지 확인하세요.');},12000);
     conn.on('open',()=>clearTimeout(timeout));
   });
   peer.on('error',err=>onlineStatus('참가 실패: '+(err&&err.message?err.message:'방 코드와 인터넷 연결을 확인하세요.')));
 }catch(err){onlineStatus(err.message||'온라인 연결을 준비하지 못했습니다.');}
}
function tryStartOnlineMatch(){
 if(onlineRole!=='host'||onlineChosen===null||onlineGuestPick===null||!onlineConn?.open)return;
 if(onlineChosen===onlineGuestPick){onlineStatus('두 플레이어는 서로 다른 캐릭터를 선택해야 합니다.');onlineGuestPick=null;try{onlineConn.send({kind:'repick'});}catch(_){}return;}
 beginOnlineBattle(onlineChosen,onlineGuestPick);
}
function beginOnlineBattle(hostIndex,guestIndex){
 if(!onlineConn?.open)return;
 resetRewindHistory();effects=[];projectiles=[];shake=0;hitStop=0;screenFlash=0;resetHealingItem();
 gameMode='online';simulationSpeed=1;simulationSpeedOpen=false;
 F=[fighter(hostIndex,350,310,true,guestIndex),fighter(guestIndex,610,275,true,hostIndex)];
 onlineHostPick=hostIndex;onlineGuestPick=guestIndex;lastOpponent=guestIndex;selectedOpponent=guestIndex;
 scene='vs';vsTime=2.2;controls.hidden=true;twoControls.style.display='none';
 onlineSendAccumulator=0;sendOnlineState();
}
function packOnlineState(){
 const fighters=F.map(f=>{
   const o={...f};
   o.__hackTargetIndex=F.indexOf(f.hackTarget);delete o.hackTarget;
   if(f.potionPending){o.potionPending={...f.potionPending,targetIndex:F.indexOf(f.potionPending.target)};delete o.potionPending.target;}
   delete o.aiBillGuardTarget;
   return o;
 });
 const shots=projectiles.filter(p=>p.life>0).slice(-20).map(p=>{const o={...p};o.__targetIndex=F.indexOf(p.target);o.__ownerIndex=F.indexOf(p.owner);delete o.target;delete o.owner;return o;});
 const fx=effects.filter(e=>e.vx===undefined&&e.vy===undefined).slice(-16).map(e=>{const o={...e};o.__ownerIndex=F.indexOf(e.owner);delete o.owner;return o;});
 return {kind:'state',sequence:++onlineStateSequence,sentAt:Date.now(),scene,vsTime,endingTimer,result,fighters,shots,fx,shake,hitStop,screenFlash,rewindActive:!!timeRewind.active,rewindOwnerIndex:timeRewind.ownerIndex,healingItem:healingItem?{...healingItem}:null,healingItemRespawn};
}
function sendOnlineState(){
 if(onlineRole!=='host'||!onlineConn?.open)return;
 const channel=onlineConn.dataChannel;
 if(channel&&Number(channel.bufferedAmount||0)>160000)return;
 try{onlineConn.send(packOnlineState());}catch(_){onlineStatus('상태 전송이 지연되고 있습니다. 네트워크를 확인하세요.');}
}
function applyOnlineState(packet){
 if(!packet||packet.sequence<=onlineLastAppliedSequence)return;
 onlineLastAppliedSequence=packet.sequence;
 const incoming=Array.isArray(packet.fighters)?packet.fighters:[];
 const previous=F.slice();
 F=incoming.map((snapshot,i)=>{
   const current=previous[i];
   if(!current){onlineRemoteTargets[i]={x:snapshot.x,y:snapshot.y,aim:snapshot.aim,facing:snapshot.facing};return snapshot;}
   const oldX=current.x,oldY=current.y;
   const identity={i:current.i,name:current.name,color:current.color,player:current.player,max:current.max,atk:current.atk,def:current.def,spd:current.spd,oneHitKO:!!current.oneHitKO,isSummon:!!current.isSummon,ownerIndex:current.ownerIndex};
   Object.assign(current,snapshot,identity);
   // Yeong-sin has only time rewind. A received state must never attach another fighter's charged skill to him.
   sanitizeCharacterSkillState(current,i);
   onlineRemoteTargets[i]={x:snapshot.x,y:snapshot.y,aim:snapshot.aim,facing:snapshot.facing};
   current.x=oldX;current.y=oldY;
   return current;
 });
 const shots=Array.isArray(packet.shots)?packet.shots:[];
 shots.forEach(p=>{p.target=p.__targetIndex>=0?F[p.__targetIndex]:null;p.owner=p.__ownerIndex>=0?F[p.__ownerIndex]:null;delete p.__targetIndex;delete p.__ownerIndex;});projectiles=shots;
 F.forEach(f=>{
   if(f.__hackTargetIndex!==undefined){f.hackTarget=f.__hackTargetIndex>=0?F[f.__hackTargetIndex]:null;delete f.__hackTargetIndex;}
   if(f.potionPending&&f.potionPending.targetIndex!==undefined){f.potionPending.target=f.potionPending.targetIndex>=0?F[f.potionPending.targetIndex]:null;delete f.potionPending.targetIndex;}
 });
 const fx=Array.isArray(packet.fx)?packet.fx:[];fx.forEach(e=>{if(e.__ownerIndex!==undefined){e.owner=e.__ownerIndex>=0?F[e.__ownerIndex]:null;delete e.__ownerIndex;}});effects=fx;
 scene=packet.scene;vsTime=packet.vsTime||0;endingTimer=packet.endingTimer||0;result=packet.result||'';shake=packet.shake||0;hitStop=packet.hitStop||0;screenFlash=packet.screenFlash||0;timeRewind.active=!!packet.rewindActive;timeRewind.ownerIndex=Number.isInteger(packet.rewindOwnerIndex)?packet.rewindOwnerIndex:-1;
 healingItem=packet.healingItem?{...packet.healingItem}:null;healingItemRespawn=packet.healingItemRespawn||0;
 gameMode='online';controls.hidden=true;
 if(scene==='battle'||scene==='ending'){twoControls.style.display='flex';twoControls.classList.add('online-guest');twoControls.classList.remove('online-host');}
 else twoControls.style.display='none';
}
function updateOnlineGuestVisuals(dt){
 if(gameMode!=='online'||onlineRole!=='guest')return;
 const blend=1-Math.exp(-Math.max(0,dt)*20);
 F.forEach((f,i)=>{
   const target=onlineRemoteTargets[i];if(!f||!target)return;
   const distance=Math.hypot(target.x-f.x,target.y-f.y);
   if(distance>180){f.x=target.x;f.y=target.y;}
   else{f.x+=(target.x-f.x)*blend;f.y+=(target.y-f.y)*blend;}
   if(Number.isFinite(target.aim))f.aim+=Math.atan2(Math.sin(target.aim-f.aim),Math.cos(target.aim-f.aim))*blend;
   if(Number.isFinite(target.facing))f.facing+=Math.atan2(Math.sin(target.facing-f.facing),Math.cos(target.facing-f.facing))*blend;
 });
 updateEffects(dt);screenFlash=Math.max(0,screenFlash-dt*1.8);shake=Math.max(0,shake-dt*24);
}
function onlineInput(action,phase,index,angle=null){
 if(gameMode!=='online'){
   if(phase==='cancel'&&action==='special'){cancelSiyulAim(F[index]);return;}
   if(phase==='aim'&&action==='special'){setSiyulAimAngle(F[index],angle);return;}
   if(phase==='press'){
     if(action==='defend')defend(index);
     else if(action==='dash')startDash(F[index],F[1-index],'player');
     else prepare(action,index);
   }else if(phase==='aim'&&action==='special'){setSiyulAimAngle(F[index],angle);}
   else if(phase==='release'&&action!=='defend'&&action!=='dash')release(action,index);
   return;
 }
 if(onlineRole==='host'&&index===0){
   if(phase==='press'){
     if(action==='defend')defend(0);
     else if(action==='dash')startDash(F[0],F[1],'player');
     else prepare(action,0);
   }else if(phase==='aim'&&action==='special'){setSiyulAimAngle(F[0],angle);}
   else if(phase==='cancel'&&action==='special'){cancelSiyulAim(F[0]);}
   else if(phase==='release'&&action!=='defend'&&action!=='dash')release(action,0);
 }else if(onlineRole==='guest'&&index===1&&onlineConn?.open){
   onlineConn.send({kind:'input',action,phase,...(Number.isFinite(angle)?{angle}: {})});
 }
}
function finishOnlineLobby(){
 try{if(onlineConn?.open)onlineConn.send({kind:'leave'});}catch(_){}
 resetOnlineSession();showOnlinePanel(false);twoControls.style.display='none';gameMode='direct';scene='modeSelect';F=[];projectiles=[];effects=[];
}
function clearMatchViewState(){resetRewindHistory();F=[];effects=[];projectiles=[];shake=0;hitStop=0;screenFlash=0;vsTime=0;endingTimer=0;result='';lastCoinReward=0;controls.hidden=true;twoControls.style.display='none';}
function twoPlayerSelection(){clearMatchViewState();scene='twoSelect';twoSelectScroll=0;twoFirst=null;twoSecond=null;cwGridCursor=0;}
function simulationSelection(){clearMatchViewState();scene='simulationSelect';simSelectScroll=0;simFirst=null;simSecond=null;cwGridCursor=0;}
function title(){if(gameMode==='online')resetOnlineSession();showOnlinePanel(false);clearMatchViewState();scene='title';lastOpponent=null;}
function selection(){clearMatchViewState();selectScroll=0;scene='select';lastOpponent=null;selectedOpponent=null;}
function suppressSyntheticClick(){suppressNextClick=true;if(suppressClickTimer)clearTimeout(suppressClickTimer);suppressClickTimer=setTimeout(()=>{suppressNextClick=false;suppressClickTimer=null;},750);}
function requestOnlineReselect(){
 if(onlineRole==='host'&&onlineConn?.open){clearMatchViewState();onlineChosen=null;onlineHostPick=null;onlineGuestPick=null;onlineSelectScroll=0;scene='onlineSelect';onlineStatus('두 플레이어가 캐릭터를 다시 선택합니다.');onlineConn.send({kind:'reselect'});return true;}
 if(onlineRole==='guest'&&onlineConn?.open){onlineStatus('호스트에게 캐릭터 변경을 요청했습니다.');onlineConn.send({kind:'reselect'});return true;}
 finishOnlineLobby();return true;
}
function end(w){
 if(scene!=='battle')return;
 const loser=F.find(f=>f!==w);
 if(loser){loser.fallen=true;loser.fallProgress=0;loser.prep=null;}
 saveMatch(w,loser);
 lastCoinReward=0;
 if(gameMode==='direct'||gameMode==='ranked'){
   ensureDailyReset(true);economy.daily.games++;economy.totalGames=(Number(economy.totalGames)||0)+1;
   const ranked=gameMode==='ranked',won=w===F[0];
   careerTrack('battles',1,ranked?60:40);careerTrackMastery(F[0]?.i??chosen,won);
   if(won){economy.daily.wins++;economy.totalWins=(Number(economy.totalWins)||0)+1;economy.coins+=12;lastCoinReward=12;careerTrack('wins',1,ranked?80:60);}
   recordCareerMatch(won,ranked,F[0]?.i??chosen);
   if(ranked)applyCompetitiveResult(w);
   finalizeMatchAnalysis(w);
   refreshCareerAchievements();
   saveEconomy();
 }
 scene='ending';endingTimer=2;controls.hidden=true;
 result=(gameMode==='simulation'||gameMode==='twoPlayer')?`${w.name} 승리`:(gameMode==='online'?((onlineRole==='host'?(w===F[0]):(w===F[1]))?'VICTORY':'DEFEAT'):(w===F[0]?'VICTORY':'DEFEAT'));
}
function setSiyulAimAngle(f,angle){
 if(!f||f.i!==7||f.prep!=='special'||!Number.isFinite(angle))return false;
 f.siyulAim=f.siyulAim||{active:true,angle};f.siyulAim.active=true;f.siyulAim.angle=angle;
 f.aim=angle;f.facing=angle;f.turnLock=.08;return true;
}
function cancelSiyulAim(f){
 if(!f||f.i!==7||f.prep!=='special')return false;
 f.prep=null;f.siyulAim=null;f.turnLock=0;
 return true;
}
// 송시율 AI는 상대의 현재 위치뿐 아니라 직전 프레임의 실제 이동도 반영해 찌르기 방향을 예측한다.
function predictSiyulAimAngle(a,b,leadTime=.12){
 if(!a||!b)return 0;
 let vx=Number.isFinite(b.motionVx)?b.motionVx:0;
 let vy=Number.isFinite(b.motionVy)?b.motionVy:0;
 if((b.evadeTimer||0)>0){vx=b.evadeVx||0;vy=b.evadeVy||0;}
 else if((b.knock||0)>0){vx=b.nx||0;vy=b.ny||0;}
 const cap=Math.max(150,(b.spd||0)*1.9);
 vx=clamp(vx,-cap,cap);vy=clamp(vy,-cap,cap);
 const t=clamp(Number.isFinite(leadTime)?leadTime:.12,0,.38);
 return Math.atan2((b.y+vy*t)-a.y,(b.x+vx*t)-a.x);
}
function siyulRectangleHit(a,b,angle){
 const dx=b.x-a.x,dy=b.y-a.y,ux=Math.cos(angle),uy=Math.sin(angle);
 const along=dx*ux+dy*uy,side=Math.abs(-dx*uy+dy*ux);
 const start=a.r*.85,length=144,halfWidth=9;
 const nearestAlong=clamp(along,start,start+length);
 const nearestSide=Math.max(0,side-halfWidth);
 return Math.hypot(along-nearestAlong,nearestSide)<=b.r;
}
function executeSiyulStrike(a,b,angle){
 if(!a||!b||a.i!==7||a.fallen||b.fallen||a.cdS>0)return false;
 const ang=Number.isFinite(angle)?angle:(Number.isFinite(a.siyulAim?.angle)?a.siyulAim.angle:angleTo(a,b));
 a.prep=null;a.siyulAim=null;a.cdS=9;a.aim=ang;a.facing=ang;a.attackKind='special';a.attackAnim=.40;a.flash=.52;a.turnLock=.26;
 playSfx('special',7);
 const ux=Math.cos(ang),uy=Math.sin(ang);
 const sx=a.x+ux*(a.r+8),sy=a.y+uy*(a.r+8);
 effects.push({x:sx,y:sy,slash:1,life:.34,max:.34,color:'#f4f8ff',size:76,angle:ang});
 effects.push({x:a.x+ux*75,y:a.y+uy*75,siyulStreak:1,life:.26,max:.26,angle:ang,size:150});
 const hit=!b.fallen&&siyulRectangleHit(a,b,ang);
 if(hit){
   const along=clamp((b.x-a.x)*ux+(b.y-a.y)*uy,a.r*.85,a.r*.85+144);
   const ix=a.x+ux*along,iy=a.y+uy*along;
   if(b.guard>0){
     recordCombatBlock(b);b.guard=0;b.damage='BLOCK!';b.damageT=.72;playSfx('shieldBreak',b.i);
     effects.push({x:b.x,y:b.y,shieldBreak:1,life:.62,max:.62,size:50});
     addBurst(ix,iy,'#dceaff',30,270);
     effects.push({x:ix,y:iy,ring:1,life:.52,max:.52,color:'#e5efff',size:95});
     shake=Math.max(shake,9);hitStop=Math.max(hitStop,.07);screenFlash=Math.max(screenFlash,.12);
   }else{
     // Rectangle interior uses one uniform damage value; no center/edge damage tiers.
     const dmg=Math.max(5,Math.round(a.atk*.40*(1-b.def/270)));
     recordCombatDamage(a.isSummon?F[a.ownerIndex]:a,b,dmg);b.hp=Math.max(0,b.hp-dmg);playSfx('damage',b.i);b.damage='-'+dmg;b.damageT=1.0;
     b.nx=ux*205;b.ny=uy*205;b.knock=.36;b.flash=.22;
     // Distinctive silver-white critical-style impact; visual only, not a damage multiplier.
     effects.push({x:ix,y:iy,siyulImpact:1,life:.62,max:.62,size:112});
     effects.push({x:ix,y:iy,ring:1,life:.62,max:.62,color:'#edf4ff',size:122});
     effects.push({x:ix,y:iy,star:1,life:.34,max:.34,color:'#ffffff',size:48});
     addBurst(ix,iy,'#e7efff',40,330);addBurst(ix,iy,'#bfcde5',18,210);
     shake=Math.max(shake,13);hitStop=Math.max(hitStop,.12);screenFlash=Math.max(screenFlash,.20);
     if(b.hp<=0)b.fallen=true;
   }
 }else{
   // Miss still has a crisp blade sweep, but no damage or forced movement.
   addBurst(sx+ux*22,sy+uy*22,'#dce8fa',8,105);
 }
 return hit;
}
// 허영재: 바닥에서 솟아나는 고대 석주로 상대를 밀어낸 뒤 돌도끼로 마무리한다.
const YOUNGJAE_PILLAR_RISE_TIME=1.0;
const YOUNGJAE_PILLAR_SPEED=940;
const YOUNGJAE_AXE_SPEED=780;
// 허영재 특수 공격의 총 피해를 낮추고 방어 중에도 과도한 피해가 쌓이지 않도록 조정.
const YOUNGJAE_PILLAR_DAMAGE=5;
const YOUNGJAE_AXE_DAMAGE_SCALE=.26;
const YOUNGJAE_SPENT_FAILSAFE=.55;
function startYoungjaePillar(owner,target,ai=false){
 if(!owner||owner.i!==9||!target||owner.fallen||target.fallen||owner.cdS>0||owner.pillarCast)return false;
 const angle=angleTo(owner,target),dx=Math.cos(angle),dy=Math.sin(angle);
 const sx=owner.x-dx*66,sy=owner.y-dy*43;
 owner.aim=angle;owner.facing=angle;owner.attackKind='special';owner.flash=.42;
 owner.summon=null;owner.summonCast=null;owner.summonCharge=0;
 owner.pillarCast={phase:'rise',elapsed:0,totalElapsed:0,spentWait:0,x:sx,y:sy,startX:sx,startY:sy,angle,dx,dy,traveled:0,maxDistance:Math.min(720,Math.max(150,distance({x:sx,y:sy},target)+70)),releaseQueued:false,autoRelease:!!ai,shatterTimer:0,hit:false,ai:!!ai};
 owner.prep=ai?null:'special';owner.damage='고대 석주';owner.damageT=.7;
 if(ai){owner.aiType='special';owner.aiState='pillar';owner.aiTimer=0;owner.warning=0;}
 playSfx('special',owner.i);
 effects.push({x:sx,y:sy,stoneCrack:1,life:.55,max:.55,size:58});
 addBurst(sx,sy,'#b8a98f',18,145);
 shake=Math.max(shake,3);
 return true;
}
function spawnStoneShards(x,y,count=13,power=210){
 for(let k=0;k<count;k++){
   const a=Math.PI*2*k/count+rand(-.18,.18),speed=rand(power*.35,power);
   effects.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed*.72-rand(18,72),life:rand(.34,.72),max:.72,color:k%3===0?'#c6b99f':(k%2?'#776d5b':'#9b8e78'),size:rand(5,12),stoneShard:1,rotation:rand(0,Math.PI*2),spin:rand(-9,9)});
 }
 effects.push({x,y,ring:1,life:.48,max:.48,color:'#c4b79d',size:84});
 addBurst(x,y,'#a99a80',18,190);
}
function finishYoungjaePillar(owner,target){
 const q=owner?.pillarCast;if(!q||q.phase==='shatter'||q.phase==='spent')return;
 q.phase='shatter';q.shatterTimer=.42;
 spawnStoneShards(q.x,q.y,16,245);
 effects.push({x:q.x,y:q.y,stoneDust:1,life:.5,max:.5,size:88});
 shake=Math.max(shake,10);hitStop=Math.max(hitStop,.055);
 // Keep the shatter animation visible for its full duration; queued throws happen after fragments disperse.
}
function throwYoungjaeAxe(owner,target){
 const q=owner?.pillarCast;
 if(!owner||owner.i!==9||!q||!target||target.fallen)return false;
 const angle=angleTo(owner,target),dx=Math.cos(angle),dy=Math.sin(angle);
 const sx=owner.x+dx*21,sy=owner.y-4+dy*17;
 const maxDistance=Math.min(850,Math.max(180,rayArenaDistance(sx,sy,dx,dy)));
 const damage=Math.max(17,Math.round(owner.atk*YOUNGJAE_AXE_DAMAGE_SCALE*(1-target.def/320)));
 projectiles.push({ancientAxe:true,owner,target,x:sx,y:sy,sx,sy,dx,dy,traveled:0,maxDistance,speed:YOUNGJAE_AXE_SPEED,damage,life:Math.max(.45,maxDistance/YOUNGJAE_AXE_SPEED+.18),hit:false,spin:0,spinSpeed:24});
 owner.pillarCast=null;owner.prep=null;owner.cdS=15;owner.attackKind='special';owner.attackAnim=.44;owner.flash=.65;owner.aim=angle;owner.facing=angle;owner.damage='돌도끼 투척';owner.damageT=.65;
 if(isTrackedPlayer(owner))matchTracking.specialUses++;
 effects.push({x:sx,y:sy,axeLaunch:1,life:.36,max:.36,size:48});
 addBurst(sx,sy,'#c7b89e',15,150);playSfx('special',owner.i);
 if(!owner.player){owner.aiType='attack';owner.aiState='recover';owner.aiTimer=.78;owner.warning=0;}
 return true;
}
function releaseYoungjaePillar(owner,target){
 const q=owner?.pillarCast;if(!q)return false;
 owner.prep=null;q.releaseQueued=true;
 if(q.phase==='spent')return throwYoungjaeAxe(owner,target);
 return true;
}
function updateYoungjaePillar(owner,target,dt){
 const q=owner?.pillarCast;if(!q)return;
 q.totalElapsed=(q.totalElapsed||0)+dt;
 if(owner.fallen||!target||target.fallen){owner.pillarCast=null;owner.prep=null;if(!owner.player){owner.aiType='attack';owner.aiState='idle';owner.aiTimer=.3;}return;}
 // 입력 이벤트가 누락되거나 브라우저가 포인터를 놓쳐도 특수 공격 상태가 영구히 남지 않게 한다.
 if(q.totalElapsed>4.8&&q.phase!=='spent'){
   if(q.phase==='shatter'){q.phase='spent';q.spentWait=0;q.releaseQueued=true;}
   else{owner.pillarCast=null;owner.prep=null;owner.cdS=Math.max(owner.cdS,4);owner.damage='공격 종료';owner.damageT=.55;if(!owner.player){owner.aiType='attack';owner.aiState='idle';owner.aiTimer=.3;}return;}
 }
 if(q.phase==='rise'){
   q.elapsed+=dt;
   if(q.elapsed>=YOUNGJAE_PILLAR_RISE_TIME){
     q.phase='rush';q.elapsed=0;
     const a=angleTo({x:q.x,y:q.y},target);q.angle=a;q.dx=Math.cos(a);q.dy=Math.sin(a);
     q.maxDistance=Math.min(760,Math.max(145,distance({x:q.x,y:q.y},target)+target.r+38));
     effects.push({x:q.x,y:q.y,stoneShock:1,life:.38,max:.38,size:62});
     shake=Math.max(shake,6);
   }
 }else if(q.phase==='rush'){
   const step=Math.min(YOUNGJAE_PILLAR_SPEED*dt,Math.max(0,q.maxDistance-q.traveled));
   const ox=q.x,oy=q.y,nx=ox+q.dx*step,ny=oy+q.dy*step;
   const vx=target.x-ox,vy=target.y-oy,along=clamp(vx*q.dx+vy*q.dy,0,step);
   const cx=ox+q.dx*along,cy=oy+q.dy*along;
   q.x=nx;q.y=ny;q.traveled+=step;
   effects.push({trail:1,x:q.x,y:q.y,color:'#b4a58d',life:.2,max:.2,size:17});
   if(Math.hypot(target.x-cx,target.y-cy)<=target.r+27){
     q.x=cx;q.y=cy;q.hit=true;
     const blocked=target.guard>0;
     if(blocked){
       // 허영재의 석주는 방어 성공 시 체력 피해를 전혀 주지 않는다.
       recordCombatBlock(target);target.guard=0;target.damage='BLOCK!';target.damageT=.75;
       playSfx('shieldBreak',target.i);
       effects.push({x:target.x,y:target.y,shieldBreak:1,life:.55,max:.55,size:48});
     }else{
       recordCombatDamage(owner,target,YOUNGJAE_PILLAR_DAMAGE);
       target.hp=Math.max(0,target.hp-YOUNGJAE_PILLAR_DAMAGE);
       target.damage=`-${YOUNGJAE_PILLAR_DAMAGE}`;target.damageT=.8;playSfx('damage',target.i);
     }
     target.nx=q.dx*(blocked?190:315);target.ny=q.dy*(blocked?135:220);target.knock=blocked?.28:.52;target.flash=.22;
     if(target.hp<=0)target.fallen=true;
     effects.push({x:q.x,y:q.y,stoneImpact:1,life:.62,max:.62,size:115});
     spawnStoneShards(q.x,q.y,19,285);
     shake=Math.max(shake,15);hitStop=Math.max(hitStop,.10);screenFlash=Math.max(screenFlash,.10);
     q.phase='shatter';q.shatterTimer=.42;
   }else if(q.traveled>=q.maxDistance-1){finishYoungjaePillar(owner,target);}
 }else if(q.phase==='shatter'){
   q.shatterTimer=Math.max(0,q.shatterTimer-dt);
   if(q.shatterTimer<=0){q.phase='spent';q.spentWait=0;if(q.autoRelease||q.releaseQueued)throwYoungjaeAxe(owner,target);}
 }else if(q.phase==='spent'){
   q.spentWait=(q.spentWait||0)+dt;
   // 놓기 입력이 누락돼도 짧은 대기 후 도끼를 자동 발사해 이동 잠금을 해제한다.
   if(q.autoRelease||q.releaseQueued||q.spentWait>=YOUNGJAE_SPENT_FAILSAFE)throwYoungjaeAxe(owner,target);
 }
}
function drawYoungjaePillar(owner){
 const q=owner?.pillarCast;if(!q||q.phase==='shatter'||q.phase==='spent')return;
 const t=performance.now()/1000;
 let rise=q.phase==='rise'?clamp(q.elapsed/YOUNGJAE_PILLAR_RISE_TIME,0,1):1;
 rise=1-Math.pow(1-rise,2.7);
 const rush=q.phase==='rush';
 g.save();g.translate(q.x,q.y);g.rotate(q.angle||0);
 g.globalAlpha=.96;
 const base=g.createRadialGradient(0,7,2,0,7,54);base.addColorStop(0,'rgba(18,18,16,.65)');base.addColorStop(.55,'rgba(72,62,48,.46)');base.addColorStop(1,'rgba(72,62,48,0)');
 g.fillStyle=base;g.beginPath();g.ellipse(0,8,54,22,0,0,Math.PI*2);g.fill();
 g.strokeStyle='rgba(205,184,145,.8)';g.lineWidth=2;g.setLineDash([5,5]);g.lineDashOffset=-t*13;g.beginPath();g.ellipse(0,9,34+rise*13,14+rise*5,0,0,Math.PI*2);g.stroke();g.setLineDash([]);
 const top=-62*rise+7,side=9;
 // Dark right face, broad front face and broken bevels give the stone a chunky ancient silhouette.
 g.fillStyle='#49463f';g.strokeStyle='#262521';g.lineWidth=3;g.beginPath();g.moveTo(19,top+8);g.lineTo(29,top);g.lineTo(29,11);g.lineTo(19,19);g.closePath();g.fill();g.stroke();
 g.fillStyle='#8e8574';g.beginPath();g.moveTo(-20,top+8);g.lineTo(19,top+8);g.lineTo(19,19);g.lineTo(-20,19);g.closePath();g.fill();g.stroke();
 g.fillStyle='#b4a990';g.beginPath();g.moveTo(-20,top+8);g.lineTo(-10,top);g.lineTo(29,top);g.lineTo(19,top+8);g.closePath();g.fill();g.stroke();
 g.strokeStyle='rgba(52,48,40,.85)';g.lineWidth=2;g.beginPath();g.moveTo(-8,top+16);g.lineTo(-3,top+31);g.lineTo(-10,top+44);g.moveTo(10,top+27);g.lineTo(5,top+40);g.lineTo(13,top+53);g.stroke();
 g.strokeStyle='#d7c59e';g.shadowColor='#c8b58a';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(8));g.lineWidth=2;g.beginPath();g.moveTo(-5,top+20);g.lineTo(2,top+27);g.lineTo(-3,top+34);g.lineTo(5,top+41);g.stroke();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));
 if(rush){g.globalAlpha=.25;g.strokeStyle='#d6c7aa';g.lineWidth=13;g.beginPath();g.moveTo(-5,22);g.lineTo(-5,72);g.stroke();g.globalAlpha=.96;}
 g.restore();
}
function drawStoneAxe(scale=1){
 g.save();g.scale(scale,scale);g.lineCap='round';g.lineJoin='round';
 // Wooden haft and wrapped grip.
 g.strokeStyle='#30251c';g.lineWidth=8;g.beginPath();g.moveTo(-27,0);g.lineTo(17,0);g.stroke();
 g.strokeStyle='#9a7044';g.lineWidth=4.7;g.beginPath();g.moveTo(-25,0);g.lineTo(16,0);g.stroke();
 g.strokeStyle='#d4b58a';g.lineWidth=2;for(let k=0;k<4;k++){g.beginPath();g.moveTo(-21+k*4,-3);g.lineTo(-18+k*4,3);g.stroke();}
 // Rough-hewn dark stone head with a broad chipped edge.
 g.fillStyle='#57574f';g.strokeStyle='#242620';g.lineWidth=2.6;g.shadowColor='#a59c87';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(8));
 g.beginPath();g.moveTo(8,-5);g.lineTo(13,-15);g.lineTo(25,-20);g.lineTo(39,-15);g.lineTo(43,-4);g.lineTo(38,10);g.lineTo(25,17);g.lineTo(12,12);g.closePath();g.fill();g.stroke();
 g.fillStyle='#aaa795';g.strokeStyle='#ddd5c2';g.lineWidth=1.8;g.beginPath();g.moveTo(25,-20);g.lineTo(39,-15);g.lineTo(48,-3);g.lineTo(39,10);g.lineTo(31,8);g.lineTo(38,-3);g.lineTo(31,-10);g.closePath();g.fill();g.stroke();
 g.strokeStyle='#c6bea9';g.lineWidth=1.4;g.beginPath();g.moveTo(16,-9);g.lineTo(25,-14);g.lineTo(31,-8);g.moveTo(18,6);g.lineTo(26,2);g.stroke();
 g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));g.restore();
}
const ANCIENT_SUMMON_HOLD_TIME=.72;
const ANCIENT_SUMMON_RISE_TIME=1.78;
function startAncientSummon(owner,ai=false){
 if(!owner||owner.i!==9||owner.summon||owner.summonCast||owner.cdS>0||owner.fallen)return false;
 owner.prep=null;owner.summonCharge=0;owner.knock=0;owner.nx=0;owner.ny=0;owner.evadeTimer=0;owner.attackAnim=0;owner.summonCast={elapsed:0,ai:!!ai};owner.damage='봉인 해제';owner.damageT=.8;
 playSfx('special',owner.i);addBurst(owner.x,owner.y,'#D8C39A',24,175);
 for(let k=0;k<3;k++)effects.push({x:owner.x,y:owner.y,ring:1,life:.55-k*.10,max:.55-k*.10,color:k===1?'#f4e2b6':'#bd9451',size:74+k*28});
 return true;
}
function completeAncientSummon(owner){
 if(!owner||!owner.summonCast||owner.summon)return false;
 const angle=Number.isFinite(owner.aim)?owner.aim:(owner.player?0:Math.PI);
 const x=owner.x+Math.cos(angle)*50,y=owner.y+Math.sin(angle)*30+7;
 // 40 HP is split into two equal unblocked hits by attack(); collision size matches the smaller model.
 owner.summon={isSummon:true,ownerIndex:F.indexOf(owner),name:'고대의 야수',i:9,x,y,r:22,hp:40,max:40,atk:118,def:0,spd:122,range:34,aim:angle,facing:angle,attackAnim:0,attackKind:'attack',animPhase:rand(0,6.28),cdA:.32,cdD:0,cdDash:0,guard:0,evadeTimer:0,knock:0,nx:0,ny:0,fallen:false,flash:0,damage:'',damageT:0,aiDashChecked:false,deathTimer:.8};
 owner.summonCast=null;owner.cdS=17;owner.damage='소환 완료';owner.damageT=.85;
 addBurst(x,y,'#D8C39A',46,285);addBurst(x,y,'#65513a',22,220);effects.push({x,y,ring:1,life:.92,max:.92,color:'#D8C39A',size:158});effects.push({x,y,ring:1,life:.56,max:.56,color:'#fff0c9',size:104});
 shake=Math.max(shake,15);hitStop=Math.max(hitStop,.11);screenFlash=Math.max(screenFlash,.09);return true;
}
function updateAncientSummon(owner,dt){
 if(!owner)return;
 if(owner.summonCast){owner.summonCast.elapsed=Math.min(ANCIENT_SUMMON_RISE_TIME,(owner.summonCast.elapsed||0)+dt);if(owner.summonCast.elapsed>=ANCIENT_SUMMON_RISE_TIME)completeAncientSummon(owner);}
 const beast=owner.summon;if(!beast)return;
 if(beast.hp<=0||beast.fallen){beast.deathTimer=Math.max(0,(beast.deathTimer||0)-dt);if(beast.deathTimer<=0)owner.summon=null;return;}
 beast.animPhase=(beast.animPhase||0)+dt*7.2;beast.cdA=Math.max(0,(beast.cdA||0)-dt);beast.damageT=Math.max(0,(beast.damageT||0)-dt);beast.flash=Math.max(0,(beast.flash||0)-dt);beast.attackAnim=Math.max(0,(beast.attackAnim||0)-dt);
 const enemy=F[beast.ownerIndex===0?1:0];if(!enemy||enemy.fallen)return;
 if(beast.knock>0){beast.x+=(beast.nx||0)*dt;beast.y+=(beast.ny||0)*dt;beast.knock=Math.max(0,beast.knock-dt);beast.nx*=Math.pow(.08,dt);beast.ny*=Math.pow(.08,dt);}
 else{const d=distance(beast,enemy),reach=beast.range+beast.r+enemy.r,hard=aiDifficulty==='hard'||aiDifficulty==='hardcore'||aiDifficulty==='extreme'||aiDifficulty==='impossible';const lead=hard?clamp(d/640,.07,.22):.04;const tx=enemy.x+(Number(enemy.motionVx)||0)*lead,ty=enemy.y+(Number(enemy.motionVy)||0)*lead;beast.aim=angleTo(beast,{x:tx,y:ty});beast.facing=beast.aim;if(d>reach-5)move(beast,tx,ty,beast.spd*(hard?1.12:1),dt);else if(beast.cdA<=0&&d<=reach+13)attack(beast,enemy,'attack');}
 clampInsideArena(beast);ring(beast);
}
function drawAncientBeast(x,y,alpha=1,rise=1,damageFlash=0,phase=0,attackAnim=0,facing=0){
 const p=clamp(rise,0,1),ease=1-Math.pow(1-p,1.35);
 const bob=Math.sin(phase*1.8)*1.5*ease;
 const faceSign=Math.cos(facing)>=0?1:-1; // 좌우로만 바라보고, 위아래 방향으로 몸 전체를 회전시키지 않는다.
 const lunge=attackAnim>0?Math.sin(clamp(attackAnim/.29,0,1)*Math.PI)*10*faceSign:0;
 const base=damageFlash>0?'#bfb6a8':'#403d3a';
 const coat=damageFlash>0?'#eee4d4':'#766d61';
 const light=damageFlash>0?'#fff4e5':'#a99a83';
 const dark='#211f1d',claw='#d5c6a8',gold=damageFlash>0?'#fff0c8':'#d8b36b';
 const jaw=attackAnim>0?Math.sin(clamp(attackAnim/.29,0,1)*Math.PI)*5:0;
 g.save();
 g.translate(x+lunge,y+(1-ease)*42+bob);
 // Shape is mirrored horizontally only. It can never turn upside down when the target changes height.
 g.scale(faceSign*.48,.48);
 g.globalAlpha*=alpha;
 // Ground contact and a long, low silhouette.
 g.fillStyle='rgba(0,0,0,.36)';g.beginPath();g.ellipse(-1,18,77,10,0,0,Math.PI*2);g.fill();
 // Tail, kept slim and flexible.
 const tail=Math.sin(phase*2.1)*5;
 g.lineCap='round';g.lineJoin='round';
 g.strokeStyle=dark;g.lineWidth=10;g.beginPath();g.moveTo(-57,-25);g.quadraticCurveTo(-76,-28,-87,-43+tail);g.quadraticCurveTo(-82,-22+tail,-67,-16);g.stroke();
 g.strokeStyle=coat;g.lineWidth=5;g.beginPath();g.moveTo(-58,-25);g.quadraticCurveTo(-76,-28,-86,-41+tail);g.stroke();
 // Four articulated legs. The shoulders are strong, but the lower legs remain long and lean.
 const gait=Math.sin(phase*3.3);
 const leg=(hx,hy,offset,far=false)=>{
   const swing=gait*5*Math.cos(offset),lift=Math.max(0,Math.sin(phase*3.3+offset))*2.5;
   const kneeX=hx+swing*.45+(hx>0?3:-3),kneeY=hy+18-lift*.35;
   const pawX=hx+swing,kneeFootY=hy+39-lift;
   g.save();g.globalAlpha*=far?.72:1;
   g.strokeStyle=dark;g.lineWidth=15;g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo(kneeX-2,kneeY-2,pawX,kneeFootY);g.stroke();
   g.strokeStyle=far?'#5b554d':coat;g.lineWidth=9;g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo(kneeX-2,kneeY-2,pawX,kneeFootY);g.stroke();
   g.fillStyle=base;g.strokeStyle=dark;g.lineWidth=2;g.beginPath();g.moveTo(pawX-7,kneeFootY-1);g.quadraticCurveTo(pawX+1,kneeFootY-5,pawX+12,kneeFootY+1);g.lineTo(pawX+15,kneeFootY+6);g.quadraticCurveTo(pawX+4,kneeFootY+10,pawX-8,kneeFootY+6);g.closePath();g.fill();g.stroke();
   g.strokeStyle=claw;g.lineWidth=1.6;for(let k=0;k<3;k++){g.beginPath();g.moveTo(pawX+4+k*3,kneeFootY+5);g.lineTo(pawX+7+k*3,kneeFootY+8);g.stroke();}
   g.restore();
 };
 leg(-45,-25,Math.PI,true);leg(29,-34,0,true);
 leg(-39,-24,0,false);leg(35,-33,Math.PI,false);
 // Long torso with a high, sloping shoulder hump and a tucked belly.
 const bodyGrad=g.createLinearGradient(0,-64,0,8);
 bodyGrad.addColorStop(0,damageFlash>0?'#fff0dc':'#9b8c76');
 bodyGrad.addColorStop(.42,damageFlash>0?'#e4d8c7':'#786e62');
 bodyGrad.addColorStop(1,base);
 g.fillStyle=bodyGrad;g.strokeStyle=dark;g.lineWidth=3;g.beginPath();
 g.moveTo(-72,-27);
 g.quadraticCurveTo(-65,-47,-43,-48);
 g.quadraticCurveTo(-20,-58,3,-53);
 g.quadraticCurveTo(21,-69,42,-57); // raised, hunched shoulder ridge
 g.quadraticCurveTo(57,-49,52,-33);
 g.quadraticCurveTo(45,-16,20,-17);
 g.quadraticCurveTo(-4,-12,-29,-17);
 g.quadraticCurveTo(-57,-14,-72,-27);
 g.closePath();g.fill();g.stroke();
 // Subtle fur clumps follow the back instead of separate armor pieces.
 g.fillStyle=light;g.strokeStyle=dark;g.lineWidth=1.5;
 for(let k=0;k<4;k++){
   const bx=-48+k*17,by=-47-(k===2?9:(k%2)*3);
   g.beginPath();g.moveTo(bx-7,by+5);g.quadraticCurveTo(bx-1,by-2,bx+2,by-10);g.quadraticCurveTo(bx+8,by-3,bx+9,by+6);g.closePath();g.fill();g.stroke();
 }
 // Chest and neck flow forward and downward into a smaller wolf-like head.
 g.fillStyle=coat;g.strokeStyle=dark;g.lineWidth=2.6;g.beginPath();
 g.moveTo(28,-53);g.quadraticCurveTo(48,-54,59,-40);g.quadraticCurveTo(64,-29,55,-20);
 g.quadraticCurveTo(42,-18,31,-29);g.quadraticCurveTo(24,-39,28,-53);g.closePath();g.fill();g.stroke();
 // Compact head: long muzzle, small ears, clear wolf profile.
 g.fillStyle=light;g.strokeStyle=dark;g.lineWidth=2.5;g.beginPath();
 g.moveTo(48,-45);g.quadraticCurveTo(58,-51,69,-44);
 g.quadraticCurveTo(78,-39,87,-32);g.quadraticCurveTo(82,-25,69,-25);
 g.quadraticCurveTo(58,-22,49,-30);g.quadraticCurveTo(42,-36,48,-45);g.closePath();g.fill();g.stroke();
 // Small swept ear, no oversized horns.
 g.fillStyle=base;g.beginPath();g.moveTo(50,-44);g.lineTo(48,-58);g.quadraticCurveTo(60,-54,62,-43);g.closePath();g.fill();g.stroke();
 // Muzzle and jaw.
 g.fillStyle=base;g.beginPath();g.moveTo(73,-34);g.quadraticCurveTo(87,-34,93,-30);g.quadraticCurveTo(86,-25,72,-27);g.closePath();g.fill();g.stroke();
 g.fillStyle='#171514';g.beginPath();g.moveTo(73,-27);g.quadraticCurveTo(86,-25,89,-29);g.lineTo(84,-22-jaw);g.quadraticCurveTo(76,-20-jaw,70,-24);g.closePath();g.fill();
 g.fillStyle=claw;g.beginPath();g.moveTo(77,-26);g.lineTo(80,-21-jaw);g.lineTo(82,-26);g.fill();
 // Eye and nose.
 g.fillStyle='#171514';g.beginPath();g.ellipse(68,-40,5.2,3.1,-.12,0,Math.PI*2);g.fill();
 g.fillStyle=damageFlash>0?'#fff':'#ffc866';g.shadowColor='#ffc866';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(9));g.beginPath();g.ellipse(69,-40,2.5,1.8,-.12,0,Math.PI*2);g.fill();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));
 g.fillStyle='#171514';g.beginPath();g.ellipse(91,-31,3,2,0,0,Math.PI*2);g.fill();
 // One restrained ancient seal on the shoulder is the only strong ornament.
 g.strokeStyle=gold;g.shadowColor='#d9ad61';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(5));g.lineWidth=2.1;g.beginPath();
 g.moveTo(25,-47);g.lineTo(34,-53);g.lineTo(42,-46);g.lineTo(35,-37);g.lineTo(27,-41);g.stroke();
 g.beginPath();g.moveTo(34,-51);g.lineTo(34,-40);g.moveTo(29,-45);g.lineTo(39,-45);g.stroke();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));
 g.restore();
}
function drawSummon(owner){
 if(!owner)return;
 drawYoungjaePillar(owner);
 if(owner.i===9)return;
 const t=performance.now()/1000;
 const cast=owner.summonCast;
 if(cast){
  const progress=clamp((cast.elapsed||0)/ANCIENT_SUMMON_RISE_TIME,0,1),ease=1-Math.pow(1-progress,2.5);
  const angle=Number.isFinite(owner.aim)?owner.aim:(owner.player?0:Math.PI),x=owner.x+Math.cos(angle)*50,y=owner.y+Math.sin(angle)*30+9;
  // The ground opens first: a dark crater, rotating seal, branching cracks and flying rubble.
  g.save();g.translate(x,y);g.globalAlpha=.96;
  const radius=30+ease*24;
  const pit=g.createRadialGradient(0,5,2,0,5,radius);pit.addColorStop(0,'rgba(5,8,10,.96)');pit.addColorStop(.55,'rgba(27,24,19,.88)');pit.addColorStop(1,'rgba(143,105,48,0)');g.fillStyle=pit;g.beginPath();g.ellipse(0,5,radius,radius*.42,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(4,6,8,.94)';g.beginPath();g.ellipse(0,8,radius*.79,radius*.29,0,0,Math.PI*2);g.fill();g.strokeStyle='rgba(115,83,48,.95)';g.lineWidth=7;g.beginPath();g.ellipse(0,7,radius*.89,radius*.34,0,0,Math.PI*2);g.stroke();
  g.strokeStyle='rgba(222,186,112,.9)';g.shadowColor='#e3bd78';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(17));g.lineWidth=2.4;g.beginPath();g.ellipse(0,6,radius+7,(radius+7)*.34,0,0,Math.PI*2);g.stroke();
  g.save();g.rotate(-t*1.45);g.setLineDash([7,5,2,7]);g.lineDashOffset=-t*20;g.lineWidth=1.4;g.strokeStyle='#f0d79d';g.beginPath();g.ellipse(0,6,radius*.79,radius*.27,0,0,Math.PI*2);g.stroke();g.setLineDash([]);
  for(let k=0;k<9;k++){const a=k*Math.PI*2/9;g.save();g.rotate(a);g.translate(radius*.78,6);g.rotate(t*.35);g.strokeStyle='#e9cb8b';g.lineWidth=1.5;g.beginPath();g.moveTo(-3,-5);g.lineTo(0,-10);g.lineTo(3,-5);g.lineTo(0,1);g.closePath();g.stroke();g.restore();}g.restore();
  // Radial fractures spread away from the opening as the beast pushes upward.
  g.strokeStyle=`rgba(214,174,98,${.35+.6*ease})`;g.lineWidth=2;for(let k=0;k<10;k++){const a=k*Math.PI/5,inner=radius*.46,outer=radius*(.78+.16*Math.sin(t*3+k));g.beginPath();g.moveTo(Math.cos(a)*inner,6+Math.sin(a)*inner*.34);g.lineTo(Math.cos(a)*(outer-6),6+Math.sin(a)*(outer-6)*.34);g.lineTo(Math.cos(a+.07)*outer,6+Math.sin(a+.07)*outer*.34);g.stroke();}
  // Brief golden wisps lift from the opened seal as the beast pushes through.
  g.save();g.globalAlpha=.18+.38*ease;g.strokeStyle='#e4bf75';g.shadowColor='#e4bf75';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(13));g.lineWidth=2;for(let k=0;k<7;k++){const a=k*Math.PI*2/7+t*.10,bx=Math.cos(a)*radius*.28,by=6+Math.sin(a)*radius*.10,h=18+ease*42+(k%3)*7;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx+Math.cos(a+.45)*12,by-h*.55,bx+Math.cos(a)*18,by-h);g.stroke();}g.restore();
  g.restore();
  // The guardian rises out of the hole; its silhouette expands as its claws reach the surface.
  const emerge=clamp((progress-.07)/.93,0,1);
  if(progress>.10)drawAncientBeast(x,y+4,clamp((progress-.08)/.42,0,1),emerge,0,t*1.25,0,angle);
  // Dirt chunks arc away from the opening instead of merely blinking into view.
  for(let k=0;k<12;k++){const a=k*Math.PI*2/12+t*.18,flight=clamp(progress*1.45-(k%4)*.055,0,1),dist=22+flight*(25+(k%3)*8),lift=Math.sin(flight*Math.PI)*40;g.save();g.translate(x+Math.cos(a)*dist,y+Math.sin(a)*dist*.36-lift);g.rotate(a+t*.8);g.globalAlpha=(1-flight*.48)*(.5+.45*ease);g.fillStyle=k%3===0?'#d8bd83':(k%2?'#4c4639':'#776347');g.strokeStyle='#252a2a';g.lineWidth=1.4;g.beginPath();g.moveTo(-7,-3);g.lineTo(-1,-9-(k%3)*2);g.lineTo(8,-4);g.lineTo(5,5);g.lineTo(-5,6);g.closePath();g.fill();g.stroke();g.restore();}
  // A raised, broken-earth lip crosses the front of the opening and hides the lower body.
  g.save();g.translate(x,y);g.globalAlpha=.34+.48*ease;const earth=g.createLinearGradient(0,-1,0,18);earth.addColorStop(0,'#9a7548');earth.addColorStop(.28,'#675039');earth.addColorStop(1,'#30291f');g.fillStyle=earth;g.strokeStyle='#2b2924';g.lineWidth=2;g.beginPath();g.moveTo(-radius*.91,2);g.lineTo(-radius*.73,-3);g.lineTo(-radius*.55,5);g.lineTo(-radius*.31,1);g.lineTo(-radius*.12,8);g.lineTo(radius*.10,2);g.lineTo(radius*.29,7);g.lineTo(radius*.47,-1);g.lineTo(radius*.71,4);g.lineTo(radius*.9,-1);g.lineTo(radius*.82,14);g.quadraticCurveTo(0,27,-radius*.82,14);g.closePath();g.fill();g.stroke();g.strokeStyle='rgba(224,190,126,.55)';g.lineWidth=1.3;g.beginPath();g.moveTo(-radius*.72,5);g.lineTo(-radius*.52,10);g.lineTo(-radius*.37,7);g.moveTo(radius*.28,8);g.lineTo(radius*.45,12);g.lineTo(radius*.65,6);g.stroke();g.restore();
  // Dust sweeps across the front edge, briefly hiding the feet for a grounded emergence.
  g.save();g.globalAlpha=.24+.32*(1-progress);g.fillStyle='#806344';g.beginPath();g.ellipse(x,y+10,55+progress*28,12+progress*2,0,0,Math.PI*2);g.fill();g.restore();
  txt('봉인 해제',x,y-124,12,'#f4dfb4','center',950);
 }
 const beast=owner.summon;if(!beast)return;const alive=beast.hp>0&&!beast.fallen,alpha=alive?1:clamp((beast.deathTimer||0)/.8,0,1);
 drawAncientBeast(beast.x,beast.y,alpha,1,beast.flash||0,beast.animPhase||0,beast.attackAnim||0,beast.facing||0);
 if(alive){const by=beast.y-48,ratio=clamp(beast.hp/beast.max,0,1);g.fillStyle='#111820';g.fillRect(beast.x-23,by,46,5);g.fillStyle=ratio>.5?'#d6b46d':ratio>.22?'#e1a94f':'#ed6464';g.fillRect(beast.x-23,by,46*ratio,5);txt('고대의 야수',beast.x,by-7,9,'#f0ddb5','center',900);}else txt('쓰러짐',beast.x,beast.y-43,10,'#b8b3a9','center',850);
 if(beast.damageT>0)txt(beast.damage,beast.x,beast.y-65,14,'#fff','center',900);
}

const CHEM_BURST_DURATION=3.5;
const CHEM_ORB_DAMAGE=1;
const CHEM_ORB_HIT_CHANCE=.90;
function chemicalAiInterval(level){
 return level==='easy'?.65:level==='normal'?.45:level==='hard'?.30:level==='hardcore'?.22:level==='extreme'?.18:.16;
}
function fireChemicalOrb(owner,target){
 if(!owner||!target||owner.fallen||target.fallen||target.hp<=0)return false;
 const baseAngle=angleTo(owner,target),dist=Math.max(1,distance(owner,target));
 const willHit=Math.random()<CHEM_ORB_HIT_CHANCE;
 let angle=baseAngle;
 if(!willHit){
   const missAngle=Math.asin(clamp((target.r+10)/dist,0,.82))+.14;
   angle+=(Math.random()<.5?-1:1)*missAngle;
 }
 const dx=Math.cos(angle),dy=Math.sin(angle),sx=owner.x+dx*25,sy=owner.y-5+dy*25;
 const maxDistance=rayArenaDistance(sx,sy,dx,dy);
 const speed=840;
 projectiles.push({chemOrb:true,owner,target,x:sx,y:sy,sx,sy,dx,dy,traveled:0,maxDistance,speed,damage:CHEM_ORB_DAMAGE,willHit,life:Math.max(.18,maxDistance/speed+.15),hit:false,spin:Math.random()*Math.PI*2});
 owner.aim=baseAngle;owner.facing=baseAngle;owner.attackKind='special';owner.attackAnim=.17;owner.flash=.16;
 effects.push({x:sx,y:sy,chemMuzzle:1,life:.22,max:.22,size:23});
 addBurst(sx,sy,'#FFEA70',5,76);
 playSfx('special',owner.i);
 return true;
}
function startChemicalBurst(owner,target,ai=false){
 if(!owner||!target||owner.fallen||target.fallen||target.hp<=0||owner.cdS>0||owner.chemicalBurst)return false;
 owner.cdS=10;owner.prep=null;owner.warning=0;
 owner.chemicalBurst={remaining:CHEM_BURST_DURATION,ai:!!ai,interval:ai?chemicalAiInterval(owner.aiLevel||aiDifficulty):0,accumulator:0,target};
 if(owner.i===13&&owner.player&&isTrackedPlayer(owner))matchTracking.specialUses++;
 owner.aiBillGuardTarget=null;
 if(ai){owner.aiType='attack';owner.aiState='recover';owner.aiTimer=CHEM_BURST_DURATION+.06;}
 fireChemicalOrb(owner,target);
 return true;
}
function updateChemicalBurst(owner,target,dt){
 const burst=owner?.chemicalBurst;if(!burst)return;
 burst.remaining=Math.max(0,burst.remaining-dt);
 const enemy=burst.target||target;
 if(burst.ai&&burst.remaining>0&&enemy&&!enemy.fallen&&enemy.hp>0){
   burst.accumulator+=dt;
   while(burst.accumulator>=burst.interval&&burst.remaining>0){burst.accumulator-=burst.interval;fireChemicalOrb(owner,enemy);}
 }
 if(burst.remaining<=0){owner.chemicalBurst=null;if(burst.ai){owner.aiState='idle';owner.aiType='attack';owner.aiTimer=.18;owner.warning=0;}}
}
function prepare(type,index=0){
 if(scene!=='battle')return;
 let p=F[index];if(!p)return;
 if(type==='special'&&p.i===13){
   if(p.fallen||p.knock>0||(p.hackLock||0)>0||p.cashBurst||p.architectCast||p.sonicRush)return;
   if(p.chemicalBurst){if(p.player)fireChemicalOrb(p,F[1-index]);return;}
   startChemicalBurst(p,F[1-index],false);return;
 }
 if(p.prep||p.cashBurst||p.architectCast||(type==='special'&&(p.pillarCast||p.summonCast||(p.summon&&p.summon.hp>0)))||p.fallen||p.knock>0)return;
 if((type==='attack'?p.cdA:p.cdS)>0)return;
 p.prep=type;
 if(type==='special'&&p.i===9){youngjaeSpecialHeld[index]=true;if(!startYoungjaePillar(p,F[1-index],false)){p.prep=null;youngjaeSpecialHeld[index]=false;}return;}
 if(type==='special'&&p.i===11){p.prep=null;startArchitectSpecial(p,F[1-index],false);return;}
 if(type==='special'&&(p.characterId??p.i)===12){p.prep=null;if(!startSonicRush(p,F[1-index],false)){p.prep=null;}return;}
 if(type==='special'&&p.i===10){activateDoping(p);return;}
 if(type==='special'&&p.i!==8&&isTrackedPlayer(p))matchTracking.specialUses++;
 if(type==='special'&&p.i===8){p.prep=null;startTimeRewind(index,false);return;}
 if(type==='special'&&p.i===7){p.siyulPrepTimer=0;p.siyulReleasePending=false;}
 if(type==='special'&&p.i===0)p.dnaCharge=0;
 if(type==='special'&&p.i===2){p.cdS=8;playSfx('special',p.i);p.marare={mode:'dash',startX:p.x,startY:p.y,traveled:0,elapsed:0,hitIndex:0,hitTimer:0,ai:false};}
 if(type==='special'&&p.i===3){p.powerCharge=0;}
 if(type==='special'&&p.i===4){p.hackCharge=0;p.hackTarget=F[1-index]||null;}
 if(type==='special'&&p.i===6){startBanknoteBurst(p,F[1-index]);}
 if(type==='special'&&p.i===7){const target=F[1-index]||p;const toward=angleTo(p,target);const away=toward+Math.PI;p.siyulAim={active:true,angle:away};p.aim=away;p.facing=away;p.turnLock=.12;playSfx('special',p.i);}
}
function release(type,index=0){
 if(scene!=='battle')return;
 if(type==='special'&&F[index]?.i===9)youngjaeSpecialHeld[index]=false;
 if(type==='special'&&timeRewind.active&&timeRewind.ownerIndex===index&&!timeRewind.isAI){stopTimeRewind();return;}
 let p=F[index],e=F[1-index];if(!p||!e)return;
 if(type==='special'&&p.i===13){p.prep=null;return;}
 if(type==='special'&&(p.characterId??p.i)===12){
   if(p.sonicRush?.phase==='orbit')releaseSonicRush(p,e);
   // If a Sonic start was rejected (cooldown, locked target, etc.), consume the
   // button release here instead of falling through to another fighter's generic special.
   p.prep=null;return;
 }
 if(p.prep!==type)return;
 if(type==='special'&&p.i===9){releaseYoungjaePillar(p,e);return;}
 // 송시율은 준비 동작이 끝나기 전에 버튼을 놓아도 1초 준비를 마친 뒤 발사한다.
 if(type==='special'&&p.i===7){if((p.siyulPrepTimer||0)<1){p.siyulReleasePending=true;return;}executeSiyulStrike(p,e,p.siyulAim?.angle);return;}
 if(type==='special'&&p.i===0){
   // Before the 3-second mark, releasing cancels the skill without cooldown.
   if(p.dnaCharge<3){p.prep=null;p.dnaCharge=0;}
   return;
 }
 if(type==='special'&&p.i===2){p.prep=null;if(p.marare&&p.marare.mode==='dash'){p.marare.mode='combo';p.marare.hitIndex=0;p.marare.hitTimer=0;}return;}
 if(type==='special'&&p.i===3){if(p.powerCharge<3){p.prep=null;p.powerCharge=0;}return;}
 if(type==='special'&&p.i===4){if(p.hackCharge<3){p.prep=null;p.hackCharge=0;p.hackTarget=null;}return;}
 if(type==='special'&&p.i===6){releaseBanknoteBurst(p,e);return;}
 if(type==='special'&&p.i===5){p.prep=null;throwPotion(p,e);return;}
 p.prep=null;
 attack(p,e,type);
}

function throwPotion(a,b){
 if(!a||!b||a.fallen||b.fallen||a.knock>0||a.cdS>0)return false;
 a.cdS=10;a.prep=null;a.attackKind='special';a.attackAnim=.42;a.flash=.55;playSfx('special',a.i);
 const ang=angleTo(a,b);a.aim=ang;a.facing=ang;
 const healPotion=Math.random()<.5;
 if(healPotion){
   const before=a.hp,amount=Math.round(a.max*.20);
   a.hp=Math.min(a.max,a.hp+amount);
   const actual=a.hp-before;
   a.damage=`+${actual}`;a.damageT=1.35;
   effects.push({x:a.x,y:a.y,potionHeal:1,life:1.45,max:1.45,size:150});
   addBurst(a.x,a.y,'#ff304b',76,390);
   for(let k=0;k<3;k++)effects.push({x:a.x,y:a.y,ring:1,life:.95-k*.16,max:.95-k*.16,color:k===1?'#ffb1bc':'#ff4058',size:175+k*42});
   for(let k=0;k<14;k++){const q=k*Math.PI*2/14;effects.push({x:a.x+Math.cos(q)*22,y:a.y+Math.sin(q)*22,vx:Math.cos(q)*rand(70,150),vy:Math.sin(q)*rand(70,150)-35,life:.85,max:.85,color:k%2?'#ffccd2':'#ff304b',size:rand(4,8)});}
   shake=Math.max(shake,13);hitStop=Math.max(hitStop,.12);screenFlash=Math.max(screenFlash,.24);
 }else{
   // 피해 포션은 즉시 발사하지 않고 2초 예고 후 발사한다.
   a.potionPending={target:b,timer:2};
   b.potionWarning=2;
   effects.push({x:a.x,y:a.y-34,owner:a,potionWarning:1,life:2,max:2,size:42});
   effects.push({x:a.x,y:a.y,ring:1,life:.65,max:.65,color:'#bd83ff',size:72});
   addBurst(a.x,a.y,'#c18aff',18,150);
   shake=Math.max(shake,4);screenFlash=Math.max(screenFlash,.06);
 }
 return true;
}
function updatePotionPending(dt){
 for(const a of F){
   if(!a.potionPending)continue;
   const pending=a.potionPending;
   pending.timer-=dt;
   if(pending.target)pending.target.potionWarning=Math.max(0,(pending.target.potionWarning||0)-dt);
   if(pending.timer<=0){
     const b=pending.target;
     a.potionPending=null;
     if(!b||b.fallen||a.fallen)continue;
     const ang=angleTo(a,b),dx=Math.cos(ang),dy=Math.sin(ang),dist=Math.hypot(b.x-a.x,b.y-a.y);
     a.aim=ang;a.facing=ang;a.attackAnim=.42;a.flash=.55;playSfx('potionThrow',a.i);
     effects.push({x:a.x+dx*24,y:a.y+dy*24,ring:1,life:.48,max:.48,color:'#bd83ff',size:55});
     addBurst(a.x+dx*25,a.y+dy*25,'#c18aff',24,190);
     projectiles.push({potion:true,owner:a,target:b,x:a.x+dx*24,y:a.y+dy*24,gx:a.x+dx*24,gy:a.y+dy*24,sx:a.x+dx*24,sy:a.y+dy*24,dx,dy,traveled:0,maxDistance:Math.max(45,dist-18),speed:470,arcHeight:112,damage:Math.round(b.max*.18*(1-b.def/270)),life:1.8,hit:false});
     shake=Math.max(shake,5);screenFlash=Math.max(screenFlash,.08);
   }
 }
}

function completeHack(a,b){
 if(!a||a.i!==4||a.name!==names[4]||!b||a.fallen||b.fallen||a.knock>0||a.hackCharge<3||a.cdS>0)return;
 const wasGuarding=b.guard>0;
 a.cdS=12;a.prep=null;playSfx('special',a.i);a.hackTarget=b;
 // 해킹의 방어 차단은 충격 피해 방어와 별개로 적용된다.
 b.hackLock=3.2;b.aiDefendChecked=true;b.guard=0;
 const shockDamage=Math.max(5,Math.round(a.atk*.12*(1-b.def/270)));
 // 해킹 충격 피해는 발동 순간 방어 중이었다면 완전히 막을 수 있다.
 if(wasGuarding){
  recordCombatBlock(b);b.guard=0;b.damage='BLOCK!';b.damageT=.85;playSfx('shieldBreak',b.i);
  effects.push({x:b.x,y:b.y,shieldBreak:1,life:.62,max:.62,size:54});
  addBurst(b.x,b.y,'#8de3ff',24,220);
 }else{
  recordCombatDamage(a,b,shockDamage);b.hp=Math.max(0,b.hp-shockDamage);playSfx('damage',b.i);b.damage='-'+shockDamage;b.damageT=.85;
  if(b.hp<=0)b.fallen=true;
 }
 effects.push({x:b.x,y:b.y,systemHack:1,life:1.15,max:1.15,size:95});
 addBurst(b.x,b.y,'#65ff78',42,260);shake=Math.max(shake,7);screenFlash=Math.max(screenFlash,.10);
 a.damage='HACKED!';a.damageT=.8;
}
function addBurst(x,y,color,count=16,power=150){
 for(let i=0;i<count;i++){let ang=Math.random()*Math.PI*2,spd=rand(power*.35,power);
  effects.push({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,life:rand(.22,.48),max:.48,color,size:rand(2,5)});}
 effects.push({x,y,ring:0,life:.28,max:.28,color,size:10});
}
function activateDoping(f){
 if(!f||f.i!==10||f.fallen||(f.dopingTimer||0)>0||f.cdS>0)return false;
 const base={atk:f.atk,spd:f.spd,max:f.max,range:f.range};
 const hpRatio=clamp(f.hp/Math.max(1,f.max),0,1);
 f.dopingBase=base;
 f.atk=base.atk*1.30;
 f.spd=base.spd*1.30;
 f.max=base.max*1.30;
 f.range=base.range*1.10;
 f.hp=f.max*hpRatio;
 f.dopingTimer=12;
 f.cdS=32;
 f.prep=null;
 f.flash=1;
 f.attackKind='special';
 f.attackAnim=.42;
 f.damage='OVERDRIVE';
 f.damageT=1.05;
 playSfx('special',f.i);
 addBurst(f.x,f.y,'#E60026',52,280);
 for(let k=0;k<3;k++)effects.push({x:f.x,y:f.y,ring:1,life:.72-k*.13,max:.72-k*.13,color:k===1?'#ff9aab':'#E60026',size:105+k*42});
 shake=Math.max(shake,11);
 screenFlash=Math.max(screenFlash,.18);
 if(isTrackedPlayer(f))matchTracking.specialUses++;
 return true;
}
function updateDoping(f,dt){
 if(!f||!(f.dopingTimer>0))return;
 f.dopingTimer=Math.max(0,f.dopingTimer-dt);
 if(f.dopingTimer>0)return;
 const base=f.dopingBase;
 if(base){
   const hpRatio=clamp(f.hp/Math.max(1,f.max),0,1);
   f.atk=base.atk;
   f.spd=base.spd;
   f.max=base.max;
   f.range=base.range;
   f.hp=f.max*hpRatio;
 }
 f.dopingBase=null;
 f.damage='도핑 종료';
 f.damageT=.9;
 addBurst(f.x,f.y,'#E60026',28,155);
 for(let k=0;k<2;k++)effects.push({x:f.x,y:f.y,ring:1,life:.46-k*.12,max:.46-k*.12,color:'#ff667b',size:80+k*34});
}
function angleTo(a,b){return Math.atan2(b.y-a.y,b.x-a.x);}
function angleDiff(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b));}
function attack(a,b,type){
 if(a.fallen||a.knock>0)return;
 const special=type==='special';
 // 이재유(i=12)의 특수 공격은 전용 소닉 상태 머신으로만 발동한다.
 // Any stale AI warning or failed input must never route him through generic/Moon Jin-woo special effects.
 if(special&&a.i===13){a.prep=null;return false;}
 if(special&&(a.characterId??a.i)===12){a.prep=null;a.aiType='attack';a.aiState='idle';a.warning=0;return false;}
 // 조영신(i=8)은 시간 역행 전용이다. 어떤 AI 경로에서도 일반 특수 공격/문진우 유전자 편집 판정에 진입하지 않는다.
 if(special&&(a.i===8||a.name===names[8]))return false;
 if(special?a.cdS>0:a.cdA>0)return;
 if(!special&&isTrackedPlayer(a))matchTracking.normalAttempts++;
 // The beast can intercept attacks aimed at its summoner when it is closer.
 let target=b;if(b.summon&&b.summon.hp>0&&!b.summon.fallen){const sd=distance(a,b.summon),od=distance(a,b),intercept=a.range+a.r+b.summon.r+34;if(sd<=intercept&&sd<od+12)target=b.summon;}
 // At release/AI execution time, aim at the current target center.
 b=target;
 const defenderLevel=b.aiLevel||aiDifficulty;
 const ang=angleTo(a,b),dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||1;
 const reach=a.range+(special?18:0)+a.r+b.r;
 const forward=dx*Math.cos(ang)+dy*Math.sin(ang);
 const lateral=Math.abs(-dx*Math.sin(ang)+dy*Math.cos(ang));
 // AI reacts only when the current swing is actually aligned and inside its threat area.
 const aligned=!b.fallen&&forward>0&&forward<=reach&&lateral<=(special?43:31)&&dist<=reach+8;
 if(aligned&&!b.player&&!b.fallen&&b.guard<=0&&(b.hackLock||0)<=0&&b.evadeTimer<=0){
   if(!special&&b.cdDash<=0&&!b.aiDashChecked){
     // Hard-core still reads confirmed swings well, but leaves a real chance for clean hits.
     const instantDashChance=defenderLevel==='easy'?.035:(defenderLevel==='normal'?.11:(defenderLevel==='hard'?.21:(defenderLevel==='hardcore'?.38:(defenderLevel==='extreme'?.50:(defenderLevel==='impossible'?.62:.21)))));
     if(Math.random()<instantDashChance)startDash(b,a,'ai');
   }
   // Special attacks can never be evaded with dash. AI may only answer with its guard.
   if(b.evadeTimer<=0&&b.cdD<=0){
     const instantGuardChance=special
       ?({easy:.12,normal:.34,hard:.66,hardcore:.72,extreme:.80,impossible:.88}[defenderLevel]??.66)
       :({easy:.025,normal:.08,hard:.15,hardcore:.24,extreme:.30,impossible:.36}[defenderLevel]??.15);
     if(Math.random()<instantGuardChance){b.chemGuardHits=0;b.chemGuardWindow=0;b.guard=.55;b.cdD=2.0;playSfx('defend',b.i);}
   }
 }
 a.aim=ang;a.facing=ang;a.attackKind=type;a.attackAnim=special?.38:.29;
 playSfx(special?'special':'attack',a.isSummon?a.ownerIndex:a.i);
 a.flash=special?.48:.32;
 if(special)a.cdS=8;else a.cdA=(a.i===10&&(a.dopingTimer||0)>0)?1.8:2;
 const evaded=aligned&&!special&&(b.evadeTimer||0)>0;
 const hit=aligned&&(special||(b.evadeTimer||0)<=0);
 const sx=a.x+Math.cos(ang)*18, sy=a.y+Math.sin(ang)*18;
 effects.push({x:sx,y:sy,slash:1,life:.27,max:.27,color:special?'#ffd36b':'#f2f8ff',size:special?68:48,angle:ang});
 if(evaded){if(b===F[0]&&matchTracking.active)matchTracking.dashDodges++;b.damage='DODGE!';b.damageT=.65;effects.push({x:b.x,y:b.y,ring:1,life:.28,max:.28,color:'#83eaff',size:58});addBurst(b.x,b.y,'#83eaff',10,115);}
 if(hit){
   if(b.guard>0)recordCombatBlock(b);
   if(!special&&isTrackedPlayer(a))matchTracking.normalHits++;
   const ix=a.x+Math.cos(ang)*Math.min(forward,reach*.72),iy=a.y+Math.sin(ang)*Math.min(forward,reach*.72);
   if(b.guard>0){
     b.guard=0;b.damage='BLOCK!';b.damageT=.7;playSfx('shieldBreak',b.i);
     // The shield visibly fractures and bursts outward when its one-hit guard is consumed.
     effects.push({x:b.x,y:b.y,shieldBreak:1,life:.62,max:.62,size:46});
     if(!special&&a.i===10&&(a.dopingTimer||0)>0){
       const normalDamage=Math.max(4,Math.round(a.atk*.23*(1-b.def/270)));
       const chip=Math.max(1,Math.round(normalDamage/4.5));
       recordCombatDamage(a,b,chip);b.hp=Math.max(0,b.hp-chip);b.damage=`-${chip}`;b.damageT=.75;playSfx('damage',b.i);
       addBurst(ix,iy,'#ff7189',13,145);
       if(b.hp<=0)b.fallen=true;
     }
     if(special&&(a.characterId??a.i)===1&&a.name===names[1]){
       // Jinwoo's gene-editing impact still plays when the opponent successfully blocks.
       effects.push({x:ix,y:iy,geneEdit:1,ownerIndex:F.indexOf(a),life:.82,max:.82,size:112});
       addBurst(ix,iy,'#65f4ed',42,315);
       effects.push({x:ix,y:iy,ring:1,life:.66,max:.66,color:'#55e8e5',size:132});
       effects.push({x:ix,y:iy,ring:1,life:.42,max:.42,color:'#b2ffff',size:82});
       shake=Math.max(shake,12);hitStop=Math.max(hitStop,.09);screenFlash=Math.max(screenFlash,.16);
     }else{
       addBurst(ix,iy,'#8de3ff',26,230);
       effects.push({x:ix,y:iy,ring:1,life:.38,max:.38,color:'#8de3ff',size:56});
       shake=Math.max(shake,special?8:5);hitStop=Math.max(hitStop,.055);screenFlash=Math.max(screenFlash,.11);
     }
   }else{
     const instantKO=!!a.oneHitKO&&!special;
     const siyulBasicAttackScale=(!special&&a.i===7)?0.85:1; // 송시율 일반 공격 피해량 15% 감소
     const dmg=b.isSummon?Math.max(1,Math.ceil((b.max||b.hp)/2)):(instantKO?Math.max(1,b.hp):Math.max(4,Math.round(a.atk*(special?.37:.23)*(1-b.def/270)*siyulBasicAttackScale)));
     recordCombatDamage(a.isSummon?F[a.ownerIndex]:a,b,dmg);b.hp=Math.max(0,b.hp-dmg);playSfx('damage',b.i);b.damage=(instantKO&&!b.isSummon)?'ONE HIT!':'-'+dmg;b.damageT=.9;
     const power=instantKO?155:(special?225:155)*(a.atk/80);
     const summonImpactScale=b.isSummon?.34:1;b.nx=Math.cos(ang)*power*summonImpactScale;b.ny=Math.sin(ang)*power*summonImpactScale;b.knock=b.isSummon?.16:(special?.43:.32);
     b.flash=.18;
     if(special&&(a.characterId??a.i)===1&&a.name===names[1]){
       // Gene-editing visual: nucleotide fragments assemble, then a cyan molecular shockwave expands.
       effects.push({x:ix,y:iy,geneEdit:1,ownerIndex:F.indexOf(a),life:.82,max:.82,size:112});
       addBurst(ix,iy,'#65f4ed',42,315);
       effects.push({x:ix,y:iy,ring:1,life:.66,max:.66,color:'#55e8e5',size:132});
       effects.push({x:ix,y:iy,ring:1,life:.42,max:.42,color:'#b2ffff',size:82});
       shake=Math.max(shake,15);hitStop=Math.max(hitStop,.12);screenFlash=Math.max(screenFlash,.2);
     }else{
       addBurst(ix,iy,special?'#ffc45c':'#f7fbff',special?42:25,special?310:220);
       effects.push({x:ix,y:iy,ring:1,life:special?.62:.42,max:special?.62:.42,color:special?'#ffc45c':'#f4fbff',size:special?105:65});
       effects.push({x:ix,y:iy,star:1,life:special?.27:.18,max:special?.27:.18,color:special?'#fff0b5':'#ffffff',size:special?36:23});
       shake=Math.max(shake,special?15:8);hitStop=Math.max(hitStop,special?.12:.07);screenFlash=Math.max(screenFlash,special?.2:.12);
       if(special)effects.push({x:ix,y:iy,ring:1,life:.7,max:.7,color:'#ff9f32',size:140});
     }
     if(b.hp<=0){b.fallen=true;if(b.isSummon)b.deathTimer=.8;}
   }
 }
}
function clampInsideArena(f){
 const qx=(f.x-arena.x)/arena.rx,qy=(f.y-arena.y)/arena.ry,q=qx*qx+qy*qy;
 if(q>.94){const scale=Math.sqrt(.94/q);f.x=arena.x+(f.x-arena.x)*scale;f.y=arena.y+(f.y-arena.y)*scale;}
}
function startMarareAI(a,b){
 if(a.cdS>0||a.fallen)return;
 a.cdS=10;a.prep=null;
 a.marare={mode:'dash',startX:a.x,startY:a.y,traveled:0,elapsed:0,hitIndex:0,hitTimer:0,ai:true};
}
function marareHit(a,b){
 if(!a||!b||a.fallen||b.fallen||a.knock>0)return;
 const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx);
 a.aim=ang;a.facing=ang;a.attackKind='special';a.attackAnim=.19;a.flash=.16;
 // Short-range strike: each hit checks the opponent's current position.
 if(dist>58)return;
 const total=Math.max(4,Math.round(a.atk*.30*(1-b.def/270)));
 const base=Math.floor(total/3),remainder=total%3;
 const dmg=base+(a.marare.hitIndex<remainder?1:0);
 const ix=(a.x+b.x)/2,iy=(a.y+b.y)/2;
 effects.push({x:ix,y:iy,pharmaImpact:1,life:.58,max:.58,size:54});
 effects.push({x:a.x,y:a.y,slash:1,life:.19,max:.19,color:'#ffe34d',size:55,angle:ang});
 addBurst(ix,iy,'#ffd52a',12,170);
 if(b.guard>0){
   recordCombatBlock(b);b.guard=0;b.damage='BLOCK!';b.damageT=.55;playSfx('shieldBreak',b.i);
   addBurst(ix,iy,'#8de3ff',18,190);
   effects.push({x:ix,y:iy,ring:1,life:.28,max:.28,color:'#8de3ff',size:38});
   shake=Math.max(shake,4);hitStop=Math.max(hitStop,.025);
 }else{
   recordCombatDamage(a,b,dmg);b.hp=Math.max(0,b.hp-dmg);playSfx('damage',b.i);b.damage='-'+dmg;b.damageT=.65;b.flash=.12;
   effects.push({x:ix,y:iy,ring:1,life:.25,max:.25,color:'#ffe34d',size:42});
   shake=Math.max(shake,4);hitStop=Math.max(hitStop,.025);
   if(b.hp<=0)b.fallen=true;
 }
}
function updateMarare(f,e,dt){
 const m=f.marare;if(!m)return false;
 if(f.knock>0){f.marare=null;f.prep=null;return true;}
 if(m.mode==='dash'){
   m.elapsed+=dt;
   const dx=e.x-f.x,dy=e.y-f.y,d=Math.hypot(dx,dy)||1;
   const remaining=Math.max(0,180-m.traveled);
   const step=Math.min(780*dt,remaining,Math.max(0,d-25));
   if(step>0){
     const ox=f.x,oy=f.y;
     f.x+=dx/d*step;f.y+=dy/d*step;clampInsideArena(f);
     const moved=Math.hypot(f.x-ox,f.y-oy);m.traveled+=moved;
     if(moved>0.5)effects.push({trail:1,x:ox,y:oy,color:'#ffe34d',life:.24,max:.24,size:19});
     f.aim=Math.atan2(e.y-f.y,e.x-f.x);f.facing=f.aim;
   }
   const finished=m.traveled>=179.5||Math.hypot(e.x-f.x,e.y-f.y)<=25||m.elapsed>=.42;
   if(finished&&m.ai){m.mode='combo';m.hitIndex=0;m.hitTimer=0;}
   return true;
 }
 if(m.mode==='combo'){
   m.hitTimer-=dt;
   if(m.hitTimer<=0&&m.hitIndex<3){
     effects.push({trail:1,x:f.x-Math.cos(f.aim)*12,y:f.y-Math.sin(f.aim)*12,color:'#ffe34d',life:.20,max:.20,size:16});
     marareHit(f,e);m.hitIndex++;m.hitTimer=.135;
   }
   if(m.hitIndex>=3&&m.hitTimer<=0)f.marare=null;
   return true;
 }
 f.marare=null;return false;
}



// 이재유: TWIN EDGE / 《음속의 소닉》
// Hold = invisible high-speed orbit shown only by thick turquoise motion trails.
// Release = one-second slow-motion materialization; a defense input is recorded separately
// for this window, while the ordinary guard duration remains unchanged.
const SONIC_REVEAL_DURATION=1.0, SONIC_MAX_HOLD=4.0, SONIC_DAMAGE=34, SONIC_TRAIL_COLOR='#00D5C4';
function sonicOrbitRadius(owner,target){
 const requested=target.r+owner.r+47; // visibly wider than the previous orbit, while keeping arena margins.
 const safeX=Math.min(target.x-(arena.x-arena.rx*.84),(arena.x+arena.rx*.84)-target.x);
 const safeY=Math.min(target.y-(arena.y-arena.ry*.76),(arena.y+arena.ry*.76)-target.y)/.78;
 return Math.max(62,Math.min(requested,safeX,safeY));
}
function startSonicRush(owner,target,ai=false){
 if(!owner||owner.i!==12||!target||owner.fallen||target.fallen||owner.cdS>0||owner.sonicRush||target.sonicLockedBy)return false;
 const level=owner.aiLevel||aiDifficulty||'normal';
 const holdRanges={easy:[1.2,1.65],normal:[1.0,1.4],hard:[.86,1.22],hardcore:[.76,1.12],extreme:[.66,.98],impossible:[.58,.9]};
 const [holdMin,holdMax]=holdRanges[level]||holdRanges.normal;
 let aiHold=holdMin+Math.random()*(holdMax-holdMin);
 // Faster punish when the opponent is recovering or cannot defend; wait out an already-raised guard.
 if(target.knock>.08||target.attackAnim>.2)aiHold=Math.max(.55,aiHold-.18);
 if(target.cdD>0)aiHold=Math.max(.55,aiHold-.16);
 if(target.guard>0)aiHold=Math.max(aiHold,target.guard+.12);
 const orbitRadius=sonicOrbitRadius(owner,target);
 owner.prep=null;
 owner.sonicRush={target,phase:'orbit',elapsed:0,releaseTimer:0,angle:Math.random()*Math.PI*2,
   revealAngle:0,orbitRadius,ai:!!ai,aiReleaseAt:ai?Math.min(2.0,aiHold):0,trailTick:0,
   aiDefenseChecked:false,aiDefenseDelay:0,revealPulse:0};
 owner.cdS=15;owner.attackKind='special';owner.attackAnim=0;owner.flash=.15;owner.turnLock=999;
 target.sonicLockedBy=owner;target.sonicLockTimer=999;
 if(owner.player&&isTrackedPlayer(owner))matchTracking.specialUses++;
 playSfx('special',owner.i);
 // Deliberately no initial character flash/ring: while held, only speed trails are visible.
 return true;
}
function releaseSonicRush(owner,target){
 const r=owner&&owner.sonicRush;if(!r||r.phase!=='orbit')return false;
 r.phase='reveal';r.releaseTimer=SONIC_REVEAL_DURATION;r.elapsed=0;r.revealAngle=r.angle;
 r.aiDefenseChecked=false;
 const targetLevel=target?.aiLevel||aiDifficulty||'normal';
 const reaction={easy:.78,normal:.62,hard:.46,hardcore:.33,extreme:.23,impossible:.16};
 r.aiDefenseDelay=reaction[targetLevel]??.62;
 owner.turnLock=SONIC_REVEAL_DURATION+.12;
 owner.prep=null;
 const radius=r.orbitRadius;
 owner.x=target.x+Math.cos(r.revealAngle)*radius;
 owner.y=target.y+Math.sin(r.revealAngle)*radius*.78;
 owner.facing=angleTo(owner,target);owner.aim=owner.facing;
 effects.push({x:owner.x,y:owner.y,sonicReveal:1,life:.58,max:.58,size:58,color:SONIC_TRAIL_COLOR});
 return true;
}
function finishSonicRush(owner,target){
 const r=owner&&owner.sonicRush;if(!r)return;
 const a=Number.isFinite(r.revealAngle)?r.revealAngle:r.angle;
 const fromX=owner.x,fromY=owner.y;
 // The final strike emerges from the direction the player actually saw during the reveal.
 owner.x=target.x+Math.cos(a)*(target.r+owner.r+5);
 owner.y=target.y+Math.sin(a)*(target.r+owner.r+5)*.78;
 owner.facing=angleTo(owner,target);owner.aim=owner.facing;
 effects.push({sonicSlash:1,fromX,fromY,x:target.x,y:target.y,life:.24,max:.24,size:68,color:SONIC_TRAIL_COLOR});
 effects.push({x:target.x,y:target.y,sonicImpact:1,life:.72,max:.72,size:112,color:SONIC_TRAIL_COLOR});
 for(let k=0;k<5;k++)effects.push({x:target.x,y:target.y,ring:1,life:.52-k*.065,max:.52-k*.065,color:k%2?'#efffff':SONIC_TRAIL_COLOR,size:60+k*30});
 resolveSonicRush(owner,target);
}
function resolveSonicRush(owner,target){
 const r=owner&&owner.sonicRush;if(!r)return;
 const blocked=target&&!target.fallen&&(!!r.blockedInput||target.guard>0);
 if(blocked){
   recordCombatBlock(target);target.guard=0;target.damage='BLOCK!';target.damageT=.72;
   playSfx('defend',target.i);
   effects.push({x:target.x,y:target.y,shieldBreak:1,life:.45,max:.45,size:52});
   addBurst(target.x,target.y,'#d8fffb',26,245);
 }else if(target&&!target.fallen){
   const dmg=Math.max(4,Math.round(SONIC_DAMAGE*(1-target.def/360)));
   recordCombatDamage(owner,target,dmg);target.hp=Math.max(0,target.hp-dmg);
   target.damage='-'+dmg;target.damageT=.9;target.flash=.28;target.knock=.22;
   target.nx=Math.cos(owner.facing)*25;target.ny=Math.sin(owner.facing)*25;
   playSfx('damage',target.i);
   addBurst(target.x,target.y,'#eaffff',42,350);
   shake=Math.max(shake,16);hitStop=Math.max(hitStop,.15);screenFlash=Math.max(screenFlash,.2);
   if(target.hp<=0)target.fallen=true;
 }
 if(target){target.sonicLockedBy=null;target.sonicLockTimer=0;}
 owner.sonicRush=null;owner.prep=null;owner.turnLock=0;owner.attackAnim=.42;owner.flash=.5;
}
function updateSonicRush(owner,target,dt){
 const r=owner&&owner.sonicRush;if(!r)return false;
 if(!target||target.fallen||owner.fallen){
   if(target){target.sonicLockedBy=null;target.sonicLockTimer=0;}
   owner.sonicRush=null;owner.prep=null;owner.turnLock=0;owner.attackAnim=0;return false;
 }
 if(r.phase==='orbit'){
   r.elapsed+=dt;
   // A player may orbit for at most four seconds. Reaching the limit smoothly enters the same
   // one-second reveal window as a manual release; there is no extra warning or hard cut.
   if(r.elapsed>=SONIC_MAX_HOLD){releaseSonicRush(owner,target);return true;}
   // AI retains its tactical release timing, while sharing the same four-second safety cap.
   if(r.ai){
     const maxHold=Math.min(SONIC_MAX_HOLD,r.aiReleaseAt||1.1);
     const vulnerable=target.guard<=0||target.cdD>0||target.knock>.08||target.attackAnim>.22;
     const minHold=Math.min(.72,maxHold*.72);
     if(r.elapsed>=maxHold||(r.elapsed>=minHold&&vulnerable)){releaseSonicRush(owner,target);return true;}
   }
   // Accelerating orbital movement makes the motion feel increasingly sonic rather than electrical.
   r.angle+=dt*(20.5+Math.min(8.5,r.elapsed*2.1));
   const radius=r.orbitRadius||sonicOrbitRadius(owner,target);
   owner.x=clamp(target.x+Math.cos(r.angle)*radius,arena.x-arena.rx*.84,arena.x+arena.rx*.84);
   owner.y=clamp(target.y+Math.sin(r.angle)*radius*.78,arena.y-arena.ry*.76,arena.y+arena.ry*.76);
   owner.facing=angleTo(owner,target);owner.aim=owner.facing;owner.turnLock=999;
   r.trailTick-=dt;
   if(r.trailTick<=0){
     r.trailTick=.024;
     // Smooth, continuous tangent trails follow the orbit. Short white-blue streaks add speed,
     // while avoiding angular zigzags, branching lightning and random electrical flashes.
     const marks=2+(Math.random()<.5?1:0);
     for(let j=0;j<marks;j++){
       const a=r.angle-rand(.05,.28)-j*.13,rr=radius+rand(-9,9);
       effects.push({x:target.x+Math.cos(a)*rr,y:target.y+Math.sin(a)*rr*.78,
         sonicTrail:1,angle:a+Math.PI/2+rand(-.10,.10),life:rand(.12,.19),max:.19,
         size:rand(88,148),width:rand(15,25),bend:rand(-.045,.045),lean:rand(-.035,.035),
         color:SONIC_TRAIL_COLOR});
     }
     if(Math.random()<.78){
       const a=r.angle+rand(-Math.PI,Math.PI),rr=radius+rand(-13,13);
       effects.push({x:target.x+Math.cos(a)*rr,y:target.y+Math.sin(a)*rr*.78,
         sonicBurstLine:1,angle:a+Math.PI/2+rand(-.13,.13),life:rand(.09,.145),max:.145,
         size:rand(92,154),color:SONIC_TRAIL_COLOR});
     }
     if(Math.random()<.42){
       const a=r.angle+rand(-Math.PI,Math.PI),rr=radius+rand(-10,10);
       effects.push({x:target.x+Math.cos(a)*rr,y:target.y+Math.sin(a)*rr*.78,
         sonicBurstLine:1,angle:a+Math.PI/2+rand(-.08,.08),life:.105,max:.105,
         size:rand(108,166),color:'#efffff'});
     }
   }
 }else if(r.phase==='reveal'){
   r.elapsed+=dt;r.releaseTimer-=dt;
   // Slow-motion reveal: hold the revealed pose, let the last orbit trails dissolve, then strike at exactly 1 second.
   const drift=Math.sin(r.elapsed*1.6)*.035;
   const a=r.revealAngle+drift;
   const radius=r.orbitRadius||sonicOrbitRadius(owner,target);
   owner.x=target.x+Math.cos(a)*radius;owner.y=target.y+Math.sin(a)*radius*.78;
   owner.facing=angleTo(owner,target);owner.aim=owner.facing;owner.turnLock=Math.max(0,r.releaseTimer);
   r.revealPulse+=dt;
   if(!target.player&&!r.aiDefenseChecked&&r.elapsed>=r.aiDefenseDelay){
     r.aiDefenseChecked=true;
     const level=target.aiLevel||aiDifficulty||'normal';
     const chance={easy:.2,normal:.42,hard:.68,hardcore:.84,extreme:.93,impossible:.98}[level]??.42;
     const canGuard=target.cdD<=0&&(target.hackLock||0)<=0&&(target.knock||0)<=0&&!target.fallen&&target.guard<=0;
     if(canGuard&&Math.random()<chance){
       // Record the successful input for this one-second reveal window; normal guard duration stays unchanged.
       r.blockedInput=true;target.chemGuardHits=0;target.chemGuardWindow=0;target.guard=.55;target.cdD=(target.i===10&&(target.dopingTimer||0)>0)?2.35:2.6;
       playSfx('defend',target.i);effects.push({x:target.x,y:target.y,ring:1,life:.3,max:.3,color:'#d8fffb',size:56});
     }
   }
   if(r.releaseTimer<=0)finishSonicRush(owner,target);
 }
 return true;
}

// 문태영: ARCHITECT CORE — 설계 구역을 표시한 뒤 네 개의 기둥과 연결 프레임을 조립해 타격한다.
const ARCHITECT_CAST_DURATION=1.48;
const ARCHITECT_CAST_RADIUS=88;
function startArchitectSpecial(owner,target,ai=false){
 if(!owner||owner.i!==11||!target||owner.fallen||target.fallen||owner.cdS>0||owner.architectCast)return false;
 const x=clamp(target.x,arena.x-arena.rx*.78,arena.x+arena.rx*.78);
 const y=clamp(target.y,arena.y-arena.ry*.72,arena.y+arena.ry*.72);
 owner.architectCast={x,y,elapsed:0,duration:ARCHITECT_CAST_DURATION,angle:angleTo(owner,target),ai:!!ai};
 owner.cdS=18;owner.prep=null;owner.attackKind='special';owner.attackAnim=.42;owner.flash=.72;owner.turnLock=.28;
 if(owner.player&&isTrackedPlayer(owner))matchTracking.specialUses++;
 owner.aim=owner.architectCast.angle;owner.facing=owner.aim;
 if(ai){owner.aiType='special';owner.aiState='casting';owner.aiTimer=ARCHITECT_CAST_DURATION;owner.warning=0;}
 playSfx('special',owner.i);
 effects.push({x,y,ring:1,life:.62,max:.62,color:'#a5f2f3',size:118});
 addBurst(x,y,'#a5f2f3',18,150);
 return true;
}
function updateArchitectSpecial(owner,target,dt){
 const cast=owner&&owner.architectCast;if(!cast)return false;
 cast.elapsed=Math.min(cast.duration,cast.elapsed+dt);
 if(cast.elapsed<cast.duration)return true;
 owner.architectCast=null;owner.prep=null;owner.attackKind='special';owner.attackAnim=.42;owner.flash=.85;
 effects.push({x:cast.x,y:cast.y,architectImpact:1,life:.82,max:.82,size:ARCHITECT_CAST_RADIUS*2.6});
 effects.push({x:cast.x,y:cast.y,ring:1,life:.72,max:.72,color:'#a5f2f3',size:ARCHITECT_CAST_RADIUS*2.35});
 addBurst(cast.x,cast.y,'#a5f2f3',48,360);
 addBurst(cast.x,cast.y,'#d9ffff',22,240);
 shake=Math.max(shake,13);hitStop=Math.max(hitStop,.10);screenFlash=Math.max(screenFlash,.16);
 if(target&&!target.fallen&&Math.hypot(target.x-cast.x,target.y-cast.y)<=ARCHITECT_CAST_RADIUS+target.r){
   if(target.guard>0){
     recordCombatBlock(target);target.guard=0;target.damage='BLOCK!';target.damageT=.82;playSfx('shieldBreak',target.i);
     effects.push({x:target.x,y:target.y,shieldBreak:1,life:.62,max:.62,size:54});
     addBurst(target.x,target.y,'#c9fbff',30,270);
     shake=Math.max(shake,9);hitStop=Math.max(hitStop,.07);
   }else{
     const damage=Math.max(7,Math.round(owner.atk*.36*(1-target.def/270)));
     recordCombatDamage(owner,target,damage);target.hp=Math.max(0,target.hp-damage);
     target.damage='-'+damage;target.damageT=1.02;target.flash=.28;
     const dx=target.x-cast.x,dy=target.y-cast.y,angle=Math.hypot(dx,dy)>.001?Math.atan2(dy,dx):cast.angle;
     target.nx=Math.cos(angle)*245;target.ny=Math.sin(angle)*245;target.knock=.40;
     playSfx('damage',target.i);
     addBurst(target.x,target.y,'#a5f2f3',26,250);
     effects.push({x:target.x,y:target.y,ring:1,life:.52,max:.52,color:'#d9ffff',size:78});
     shake=Math.max(shake,12);hitStop=Math.max(hitStop,.09);
     if(target.hp<=0)target.fallen=true;
   }
 }
 if(!owner.player){owner.aiType='attack';owner.aiState='recover';owner.aiTimer=.82;owner.warning=0;}
 return true;
}

function dnaStrike(a,b){
 if(!a||a.i!==0||a.name!==names[0]||!b||a.fallen||b.fallen||a.cdS>0)return;
 a.prep=null;a.dnaCharge=0;a.cdS=8;
 playSfx('special',a.i);const x=b.x,y=b.y,radius=62;
 const sx=a.x,sy=a.y;
 a.aim=angleTo(a,b);a.facing=a.aim;
 effects.push({x,y,dna:1,life:.95,max:.95,size:72});
 effects.push({x,y,dnaImpact:1,life:.88,max:.88,size:108});
 effects.push({x,y,ring:1,life:.72,max:.72,color:'#78f5a8',size:94});
 addBurst(x,y,'#68e99c',38,290);
 // Tiny cell-like bubbles radiate from the impact point.
 for(let k=0;k<10;k++){
   const ang=k*Math.PI*2/10,dist=rand(24,62);
   effects.push({x:x+Math.cos(ang)*dist,y:y+Math.sin(ang)*dist,cell:1,life:rand(.38,.68),max:.68,size:rand(5,9),color:'#9bffc0'});
 }
 shake=Math.max(shake,16);hitStop=Math.max(hitStop,.11);screenFlash=Math.max(screenFlash,.16);
 const dist=Math.hypot(b.x-x,b.y-y);
 if(dist<=radius+b.r){
   if(b.guard>0){
     recordCombatBlock(b);b.guard=0;b.damage='BLOCK!';b.damageT=.8;playSfx('shieldBreak',b.i);
     effects.push({x:b.x,y:b.y,shieldBreak:1,life:.62,max:.62,size:46});
     addBurst(x,y,'#8de3ff',30,250);
     effects.push({x,y,ring:1,life:.45,max:.45,color:'#8de3ff',size:52});
     shake=Math.max(shake,8);hitStop=Math.max(hitStop,.06);
   }else{
     const dmg=Math.max(4,Math.round(a.atk*.30*(1-b.def/270)));
     recordCombatDamage(a,b,dmg);b.hp=Math.max(0,b.hp-dmg);playSfx('damage',b.i);b.damage='-'+dmg;b.damageT=.95;
     const ang=angleTo(a,b);
     const power=225*(a.atk/80);
     b.nx=Math.cos(ang)*power;b.ny=Math.sin(ang)*power;b.knock=.43;
     b.flash=.2;
     addBurst(x,y,'#ffc45c',42,310);
     effects.push({x,y,ring:1,life:.62,max:.62,color:'#ffc45c',size:64});
     effects.push({x,y,star:1,life:.27,max:.27,color:'#fff0b5',size:36});
     shake=Math.max(shake,15);hitStop=Math.max(hitStop,.12);screenFlash=Math.max(screenFlash,.2);
     if(b.hp<=0)b.fallen=true;
   }
 }
} 

function rayArenaDistance(x,y,dx,dy){
 const ox=(x-arena.x)/arena.rx,oy=(y-arena.y)/arena.ry;
 const vx=dx/arena.rx,vy=dy/arena.ry;
 const A=vx*vx+vy*vy,B=2*(ox*vx+oy*vy),C=ox*ox+oy*oy-1;
 const disc=Math.max(0,B*B-4*A*C);
 const t=(-B+Math.sqrt(disc))/(2*A);
 return Math.max(0,t);
}

function teleportToFarthestEdge(a,b){
 if(!a||!b)return;
 const ox=a.x,oy=a.y;let bx=arena.x,by=arena.y,bd=-1;const rx=arena.rx*.94,ry=arena.ry*.94;
 for(let k=0;k<720;k++){const t=Math.PI*2*k/720,x=arena.x+Math.cos(t)*rx,y=arena.y+Math.sin(t)*ry,d=Math.hypot(x-b.x,y-b.y);if(d>bd){bd=d;bx=x;by=y;}}
 effects.push({x:ox,y:oy,cashVanish:1,life:.42,max:.42,size:58});
 a.x=bx;a.y=by;a.wx=bx;a.wy=by;a.wt=0;a.aim=angleTo(a,b);a.facing=a.aim;
 effects.push({x:bx,y:by,cashTeleport:1,life:.82,max:.82,size:94});
 for(let k=0;k<3;k++)effects.push({x:bx,y:by,ring:1,life:.72-k*.13,max:.72-k*.13,color:k===1?'#fff1b5':'#e8c66c',size:70+k*34});
 addBurst(bx,by,'#ffe6a0',34,260);shake=Math.max(shake,8);screenFlash=Math.max(screenFlash,.09);
}
function startBanknoteBurst(a,b){
 if(!a||!b||a.fallen||b.fallen||a.cdS>0||a.cashBurst)return false;
 teleportToFarthestEdge(a,b);a.cdS=15;const jackpot=Math.random()<.20;a.cashBurst={phase:'charging',charge:0,loaded:[],queue:[],fireTimer:0,jackpot};
 a.prep=a.player?'special':null;a.warning=3;a.attackKind='special';
 if(!a.player){a.aiType='special';a.aiState='warning';a.aiTimer=3;}playSfx('special',a.i);return true;
}
function launchBanknoteBurst(a){
 const q=a&&a.cashBurst;if(!q||q.phase!=='charging'||!q.loaded.length)return false;
 q.queue=q.loaded.map(n=>({...n}));for(let i=q.queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q.queue[i],q.queue[j]]=[q.queue[j],q.queue[i]];}
 q.phase='firing';q.fireTimer=0;a.prep=null;a.warning=0;if(!a.player){a.aiState='firing';a.aiTimer=0;}return true;
}
function finishBanknoteBurst(a){if(!a)return;a.cashBurst=null;a.prep=null;a.warning=0;a.cdS=Math.max(a.cdS||0,12);a.aiBillGuardTarget=null;if(!a.player){a.aiState='recover';a.aiType='attack';a.aiTimer=.8;}}
function cancelBanknoteBurst(a){if(!a||!a.cashBurst)return;a.cashBurst.queue.length=0;finishBanknoteBurst(a);}
function releaseBanknoteBurst(a,b){if(!a||a.i!==6||!a.cashBurst||a.cashBurst.phase!=='charging')return;if(!a.cashBurst.loaded.length){finishBanknoteBurst(a);a.prep=null;a.warning=0;if(!a.player){a.aiState='idle';a.aiTimer=.4;}return;}launchBanknoteBurst(a,b);}
function fireBanknote(a,b,q){
 if(!a||!b||!q||!q.queue.length||b.fallen)return false;const n=q.queue.shift(),angle0=angleTo(a,b),d=Math.max(1,distance(a,b)),willHit=Math.random()<.55;
 let angle=angle0;if(!willHit)angle+=(Math.random()<.5?-1:1)*(Math.asin(Math.min(.9,(b.r+23)/d))+.055);
 const dx=Math.cos(angle),dy=Math.sin(angle),sx=a.x+dx*23,sy=a.y-3+dy*23,maxDistance=rayArenaDistance(sx,sy,dx,dy);
 projectiles.push({banknote:true,owner:a,target:b,noteValue:n.value,noteColor:n.color,damage:n.damage,willHit,x:sx,y:sy,sx,sy,dx,dy,traveled:0,maxDistance,speed:980,life:Math.max(.2,maxDistance/980+.12),hit:false,spin:(Math.random()-.5)*.8});
 a.attackKind='special';a.attackAnim=.32;a.flash=.3;effects.push({x:sx,y:sy,cashMuzzle:1,noteValue:n.value,life:.42,max:.42,size:37});addBurst(sx,sy,n.color,15,170);shake=Math.max(shake,3);playSfx('special',a.i);return true;
}
function updateBanknoteBurst(a,b,dt){
 const q=a&&a.cashBurst;if(!q)return;if(a.fallen){a.cashBurst=null;a.prep=null;return;}if(!b||b.fallen||b.hp<=0){cancelBanknoteBurst(a);return;}
 if(q.phase==='charging'){q.charge=Math.min(3,q.charge+dt);effects.push({x:a.x,y:a.y,cashHolo:1,charge:q.charge,count:q.loaded.length,jackpot:q.jackpot,life:.09,max:.09,size:88});while(q.loaded.length<4&&q.charge+1e-7>=(q.loaded.length+1)*.75){const note={...(q.jackpot?banknoteTypes[0]:banknoteTypes[q.loaded.length])};q.loaded.push(note);
   const slot=q.loaded.length-1,side=slot%2===0?1:-1;
   effects.push({x:a.x,y:a.y-5,cashLoad:1,noteValue:note.value,
     fromX:a.x+side*7,fromY:a.y-5,
     toX:a.x+side*(29+slot*5),toY:a.y-31-slot*5,
     bendX:a.x+side*(39+slot*7),bendY:a.y-2-slot*4,
     spin:side*.55,life:.78,max:.78,size:34});
   addBurst(a.x+side*7,a.y-5,note.color,5,55);}if(q.charge>=3-1e-7){effects.push({x:a.x,y:a.y,cashHolo:1,charge:3,count:4,jackpot:q.jackpot,life:.28,max:.28,size:125});addBurst(a.x,a.y,'#ffe7a2',26,210);shake=Math.max(shake,7);screenFlash=Math.max(screenFlash,.08);launchBanknoteBurst(a);}}
 if(a.cashBurst===q&&q.phase==='firing'){q.fireTimer-=dt;if(q.fireTimer<=0){fireBanknote(a,b,q);if(!q.queue.length)finishBanknoteBurst(a);else q.fireTimer=.25;}}
}
function banknoteOnCourse(p,f){if(!p||!f||p.hit||p.life<=0)return false;const dx=f.x-p.x,dy=f.y-p.y,along=dx*p.dx+dy*p.dy,remaining=Math.max(0,p.maxDistance-p.traveled);if(along<0||along>remaining+22)return false;const px=p.x+p.dx*clamp(along,0,remaining),py=p.y+p.dy*clamp(along,0,remaining);return Math.hypot(f.x-px,f.y-py)<=f.r+19;}
function chooseIncomingBanknote(f){const q=projectiles.filter(p=>p.banknote&&p.target===f&&p.noteValue>=10000&&p.willHit&&banknoteOnCourse(p,f));q.sort((a,b)=>b.noteValue-a.noteValue);return q[0]||null;}
// AI가 이동 중인 돌도끼의 실제 궤적과 충돌 예상 거리를 읽도록 한다.
function projectileNearTarget(p,f,padding=19){
 if(!p||!f||p.hit||p.life<=0)return false;
 const dx=f.x-p.x,dy=f.y-p.y,along=dx*p.dx+dy*p.dy,remaining=Math.max(0,p.maxDistance-p.traveled);
 if(along< -8||along>remaining+22)return false;
 const px=p.x+p.dx*clamp(along,0,remaining),py=p.y+p.dy*clamp(along,0,remaining);
 return Math.hypot(f.x-px,f.y-py)<=f.r+padding;
}
// AI가 석주의 예고(상승)부터 돌진선까지 추적하고 실제 충돌 예상 시간을 계산한다.
function incomingYoungjaePillar(owner,target){
 const q=owner?.pillarCast;if(!q||!target)return null;
 if(q.phase==='rise'){
   const gap=distance({x:q.x,y:q.y},target);
   if(gap>Math.max(145,Number(q.maxDistance)||145)+target.r+90)return null;
   const remainingRise=Math.max(0,YOUNGJAE_PILLAR_RISE_TIME-(Number(q.elapsed)||0));
   return {phase:'rise',along:gap,lateral:0,timeToImpact:remainingRise+gap/YOUNGJAE_PILLAR_SPEED};
 }
 if(q.phase!=='rush')return null;
 const dx=target.x-q.x,dy=target.y-q.y,along=dx*q.dx+dy*q.dy,lateral=Math.abs(dx*q.dy-dy*q.dx),remaining=Math.max(0,q.maxDistance-q.traveled);
 if(along< -8||along>remaining+24||lateral>target.r+27)return null;
 return {phase:'rush',along,lateral,timeToImpact:Math.max(0,along)/YOUNGJAE_PILLAR_SPEED};
}

function launchCapitalWave(a,b){
 if(!a||!b||a.fallen||b.fallen)return false;
 const ang=angleTo(a,b),dx=Math.cos(ang),dy=Math.sin(ang);
 const range=rayArenaDistance(a.x,a.y,dx,dy);
 const baseDamage=Math.max(4,Math.round(a.atk*.30*(1-b.def/270)));
 a.aim=ang;a.facing=ang;a.attackKind='special';a.attackAnim=.42;a.flash=.5;playSfx('special',a.i);
 a.prep=null;a.powerCharge=0;a.cdS=8;
 projectiles.push({capitalWave:true,owner:a,target:b,x:a.x+dx*22,y:a.y+dy*22,sx:a.x+dx*22,sy:a.y+dy*22,dx,dy,traveled:0,maxDistance:range,speed:900,damage:baseDamage,life:1.5,hit:false});
 effects.push({x:a.x,y:a.y,ring:1,life:.55,max:.55,color:'#ff9b3d',size:78});
 addBurst(a.x+dx*20,a.y+dy*20,'#ff9b3d',28,220);
 shake=Math.max(shake,9);screenFlash=Math.max(screenFlash,.13);
 return true;
}
function cancelCapitalCharge(a){
 if(!a)return;
 a.prep=null;a.powerCharge=0;
}
function updateProjectiles(dt){
 for(const p of projectiles){
   if(p.life<=0)continue;
   if(p.chemOrb&&p.willHit&&p.target&&!p.target.fallen){
     const current=Math.atan2(p.dy,p.dx),desired=angleTo(p,p.target);
     const turn=clamp(angleDiff(desired,current),-7.5*dt,7.5*dt),steered=current+turn;
     p.dx=Math.cos(steered);p.dy=Math.sin(steered);
   }
   const step=Math.min(p.speed*dt,Math.max(0,p.maxDistance-p.traveled));
   const ox=p.potion?p.gx:p.x,oy=p.potion?p.gy:p.y;
   if(p.potion){
     p.gx+=p.dx*step;p.gy+=p.dy*step;p.traveled+=step;
     const progress=clamp(p.traveled/p.maxDistance,0,1);
     p.x=p.gx;p.y=p.gy-Math.sin(Math.PI*progress)*p.arcHeight;
   }else{p.x+=p.dx*step;p.y+=p.dy*step;p.traveled+=step;}
   p.life-=dt;
   if(p.chemOrb){
     effects.push({trail:1,x:p.x,y:p.y,color:'#FFEA70',life:.17,max:.17,size:5});
     const b=p.target;
     if(!p.hit&&p.willHit&&b&&!b.fallen&&b.hp>0){
       const vx=b.x-ox,vy=b.y-oy,along=clamp(vx*p.dx+vy*p.dy,0,step),cx=ox+p.dx*along,cy=oy+p.dy*along;
       if(Math.hypot(b.x-cx,b.y-cy)<=b.r+7){
         p.hit=true;p.life=0;
         effects.push({x:cx,y:cy,chemImpact:1,life:.30,max:.30,size:30});
         effects.push({x:cx,y:cy,ring:1,life:.30,max:.30,color:'#FFEA70',size:35});
         if(b.guard>0||(b.chemGuardWindow||0)>0){
           recordCombatBlock(b);
           // Once the first Kim orb is blocked, this guard action can absorb the rest of the 3.5-second volley.
           // The extension applies only to Kim's orbs; ordinary attacks still use the original guard timer.
           if(b.guard>0&&!(b.chemGuardWindow>0)){const burstRemaining=Math.max(0,Number(p.owner?.chemicalBurst?.remaining)||0);b.chemGuardWindow=Math.max(.85,Math.min(4.9,burstRemaining+.9));}
           b.chemGuardHits=(b.chemGuardHits||0)+1;
           if(b.chemGuardHits>=5){
             b.guard=0;b.chemGuardWindow=0;b.damage='GUARD BREAK';b.damageT=.8;b.chemGuardHits=0;
             playSfx('shieldBreak',b.i);
             effects.push({x:b.x,y:b.y,shieldBreak:1,life:.48,max:.48,size:43});
             addBurst(cx,cy,'#FFEA70',13,135);
           }else{
             b.damage=`BLOCK ${b.chemGuardHits}/5`;b.damageT=.48;
             playSfx('defend',b.i);addBurst(cx,cy,'#FFEA70',6,75);
           }
         }else{
           recordCombatDamage(p.owner,b,CHEM_ORB_DAMAGE);
           b.hp=Math.max(0,b.hp-CHEM_ORB_DAMAGE);b.damage='-1';b.damageT=.62;b.flash=.12;
           b.nx=p.dx*53.5;b.ny=p.dy*45.5;b.knock=.099;
           playSfx('damage',b.i);addBurst(cx,cy,'#FFEA70',8,86);
         }
         if(b.hp<=0)b.fallen=true;
       }
     }
     if(p.traveled>=p.maxDistance||p.life<=0){if(!p.hit)effects.push({x:p.x,y:p.y,ring:1,life:.18,max:.18,color:'#D9B56A',size:13});p.life=0;}
     continue;
   }
   if(p.ancientAxe){
     p.spin=(p.spin||0)+(p.spinSpeed||24)*dt;
     effects.push({trail:1,x:p.x,y:p.y,color:'#b5a58b',life:.20,max:.20,size:11});
     const b=p.target,ox=p.px??(p.x-p.dx*step),oy=p.py??(p.y-p.dy*step);
     if(!p.hit&&b&&!b.fallen){
       const vx=b.x-ox,vy=b.y-oy,along=clamp(vx*p.dx+vy*p.dy,0,step),cx=ox+p.dx*along,cy=oy+p.dy*along;
       if(Math.hypot(b.x-cx,b.y-cy)<=b.r+19){
         p.hit=true;p.life=0;const blocked=b.guard>0;
         effects.push({x:cx,y:cy,axeImpact:1,life:.62,max:.62,size:105});
         spawnStoneShards(cx,cy,blocked?10:17,blocked?170:260);
         if(blocked){
           // 돌도끼도 방어 성공 시 체력 피해를 주지 않고 방어 기록만 남긴다.
           recordCombatBlock(b);b.guard=0;b.damage='BLOCK!';b.damageT=.9;
           playSfx('shieldBreak',b.i);
           effects.push({x:b.x,y:b.y,shieldBreak:1,life:.55,max:.55,size:50});
         }else{
           recordCombatDamage(p.owner,b,p.damage);b.hp=Math.max(0,b.hp-p.damage);
           b.damage=`-${p.damage}`;b.damageT=1.05;b.flash=.28;b.nx=p.dx*305;b.ny=p.dy*210;b.knock=.48;playSfx('damage',b.i);
         }
         if(b.hp<=0)b.fallen=true;
         shake=Math.max(shake,17);hitStop=Math.max(hitStop,.12);screenFlash=Math.max(screenFlash,.18);
       }
     }
     if(p.traveled>=p.maxDistance||p.life<=0){if(!p.hit)effects.push({x:p.x,y:p.y,stoneDust:1,life:.25,max:.25,size:24});p.life=0;}
     continue;
   }
   if(p.potion){effects.push({trail:1,x:p.x,y:p.y,color:'#bd83ff',life:.2,max:.2,size:12});effects.push({x:p.x,y:p.y,vx:rand(-20,20),vy:rand(-20,20),life:.28,max:.28,color:'#e8d5ff',size:3});}
   else if(p.banknote)effects.push({trail:1,x:p.x,y:p.y,color:'#e8d9a0',life:.18,max:.18,size:7});
   else effects.push({trail:1,x:p.x,y:p.y,color:'#f47b35',life:.16,max:.16,size:13});
   if(p.banknote){
     const b=p.target;if(!p.hit&&p.willHit&&b&&!b.fallen){const vx=b.x-ox,vy=b.y-oy,along=clamp(vx*p.dx+vy*p.dy,0,step),cx=ox+p.dx*along,cy=oy+p.dy*along;if(Math.hypot(b.x-cx,b.y-cy)<=b.r+13){p.hit=true;p.life=0;effects.push({x:cx,y:cy,cashImpact:1,noteValue:p.noteValue,life:.72,max:.72,size:82});for(let k=0;k<3;k++)effects.push({x:cx,y:cy,ring:1,life:.62-k*.12,max:.62-k*.12,color:banknoteStyle(p.noteValue).color,size:58+k*38});addBurst(cx,cy,banknoteStyle(p.noteValue).color,34,290);shake=Math.max(shake,13);hitStop=Math.max(hitStop,.09);screenFlash=Math.max(screenFlash,.12);const canBlock=b.guard>0&&(!b.aiBillGuardTarget||b.aiBillGuardTarget===p||b.player);if(canBlock){recordCombatBlock(b);b.guard=0;b.aiBillGuardTarget=null;b.damage='BLOCK!';b.damageT=.8;playSfx('shieldBreak',b.i);effects.push({x:b.x,y:b.y,shieldBreak:1,life:.55,max:.55,size:45});addBurst(cx,cy,'#c8f2ff',18,180);}else{const dmg=Math.max(2,Math.round(p.damage*(1-b.def/320)));recordCombatDamage(p.owner,b,dmg);b.hp=Math.max(0,b.hp-dmg);b.damage='-'+dmg;b.damageT=.85;b.flash=.18;playSfx('damage',b.i);addBurst(cx,cy,'#e8c66c',18,175);if(b.hp<=0)b.fallen=true;}}}
     if(p.traveled>=p.maxDistance||p.life<=0){if(!p.hit)effects.push({x:p.x,y:p.y,cashMiss:1,life:.22,max:.22,size:16});p.life=0;}continue;
   }
   const b=p.target;
   if(!p.hit&&b&&!b.fallen){
     const vx=b.x-ox,vy=b.y-oy;
     const along=clamp(vx*p.dx+vy*p.dy,0,step);
     const cx=ox+p.dx*along,cy=oy+p.dy*along;
     const lateral=Math.hypot(b.x-cx,b.y-cy);
     if(lateral<=b.r+17){
       p.hit=true;p.life=0;
       const ix=cx,iy=cy;
       if(p.potion){
         effects.push({x:ix,y:iy,potionShatter:1,life:1.05,max:1.05,size:105});
         addBurst(ix,iy,'#bd83ff',54,390);
         for(let k=0;k<18;k++){const a=Math.random()*Math.PI*2,sp=rand(100,330);effects.push({x:ix,y:iy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rand(.48,.95),max:.95,color:k%3?'#d9b5ff':'#f2e7ff',size:rand(3,7),glassShard:1,angle:a});}
         for(let k=0;k<3;k++)effects.push({x:ix,y:iy,ring:1,life:.72-k*.15,max:.72-k*.15,color:k===1?'#e9d5ff':'#a64cff',size:135+k*45});
         shake=Math.max(shake,17);hitStop=Math.max(hitStop,.12);screenFlash=Math.max(screenFlash,.2);
         if(b.guard>0){recordCombatBlock(b);b.guard=0;b.damage='BLOCK!';b.damageT=.9;playSfx('shieldBreak',b.i);effects.push({x:ix,y:iy,shieldBreak:1,life:.65,max:.65,size:65});addBurst(ix,iy,'#b9f2ff',30,260);}
         else{recordCombatDamage(p.owner,b,p.damage);b.hp=Math.max(0,b.hp-p.damage);playSfx('damage',b.i);b.damage=`-${p.damage}`;b.damageT=1.15;b.flash=.25;b.nx=p.dx*170;b.ny=p.dy*170;b.knock=.25;if(b.hp<=0)b.fallen=true;}
         continue;
       }
       effects.push({x:ix,y:iy,marketImpact:1,life:.68,max:.68,size:62});
       if(b.guard>0){
         recordCombatBlock(b);b.guard=0;playSfx('shieldBreak',b.i);
         // 정주환의 캐피털 웨이브는 방어에 막혀도 의미 있는 관통 피해를 준다.
         const chip=p.capitalWave?Math.max(4,Math.round(p.damage*.45)):Math.max(1,Math.round(p.damage*.10));
         recordCombatDamage(p.owner,b,chip);b.hp=Math.max(0,b.hp-chip);playSfx('damage',b.i);b.damage='-'+chip;b.damageT=.85;
         addBurst(ix,iy,'#ffbd78',24,210);
         effects.push({x:ix,y:iy,ring:1,life:.4,max:.4,color:'#ffbd78',size:62});
         shake=Math.max(shake,8);hitStop=Math.max(hitStop,.055);
       }else{
         recordCombatDamage(p.owner,b,p.damage);b.hp=Math.max(0,b.hp-p.damage);playSfx('damage',b.i);b.damage='-'+p.damage;b.damageT=1;b.flash=.2;
         b.nx=p.dx*255;b.ny=p.dy*255;b.knock=.42;
         addBurst(ix,iy,'#ff9b3d',38,300);
         effects.push({x:ix,y:iy,ring:1,life:.58,max:.58,color:'#ff9b3d',size:92});
         effects.push({x:ix,y:iy,star:1,life:.3,max:.3,color:'#fff0cf',size:34});
         shake=Math.max(shake,14);hitStop=Math.max(hitStop,.1);screenFlash=Math.max(screenFlash,.18);
       }
       if(b.hp<=0)b.fallen=true;
     }
   }
   if(p.traveled>=p.maxDistance||p.life<=0)p.life=0;
 }
 projectiles=projectiles.filter(p=>p.life>0);
}
function defend(index=0){if(scene!=='battle')return;let p=F[index];if(!p)return;const sonicOwner=p.sonicLockedBy,sonicRush=sonicOwner?.sonicRush,sonicPhase=sonicRush?.phase;if(sonicPhase==='orbit')return;if((p.hackLock||0)>0||p.cdD>0||p.knock>0||p.fallen)return;if(isTrackedPlayer(p))matchTracking.defendUses++;p.aiBillGuardTarget=null;p.chemGuardHits=0;p.chemGuardWindow=0;p.guard=.55;if(sonicPhase==='reveal')sonicRush.blockedInput=true;p.cdD=(p.i===10&&(p.dopingTimer||0)>0)?2.35:2.6;playSfx('defend',p.i);}
function startDash(f,e,source='player'){
 if(scene!=='battle'||!f||!e||f.fallen||f.knock>0||(f.hackLock||0)>0||f.cdDash>0||(f.evadeTimer||0)>0||f.cashBurst||f.prep==='special')return false;
 // Do not allow a held basic-attack preparation to carry through a dash.
 if(f.prep==='attack')f.prep=null;
 const toward=Math.atan2(e.y-f.y,e.x-f.x);
 const preferred=f.dashSide===-1?-1:1;
 const candidates=[toward+preferred*Math.PI/2,toward-preferred*Math.PI/2];
 const edgeScore=angle=>{const px=f.x+Math.cos(angle)*40,py=f.y+Math.sin(angle)*40;const qx=(px-arena.x)/arena.rx,qy=(py-arena.y)/arena.ry;return qx*qx+qy*qy;};
 let angle=edgeScore(candidates[0])<=edgeScore(candidates[1])?candidates[0]:candidates[1];
 if(Math.abs(edgeScore(candidates[0])-edgeScore(candidates[1]))<.015)angle=candidates[0];
 f.dashSide=-preferred;
 // A short evasive sidestep: approximately 38-40 world units, not a long dash.
 f.evadeVx=Math.cos(angle)*220;f.evadeVy=Math.sin(angle)*220;
 f.evadeTimer=.18;f.cdDash=(f.i===10&&(f.dopingTimer||0)>0)?2.5:2.8;f.facing=angle;f.aim=angle;f.aiDashChecked=source==='ai';
 if(isTrackedPlayer(f))matchTracking.dashUses++;
 f.damage='DASH!';f.damageT=.42;f.flash=Math.max(f.flash||0,.22);
 addBurst(f.x,f.y,'#83eaff',13,145);
 effects.push({x:f.x,y:f.y,ring:1,life:.28,max:.28,color:'#83eaff',size:76});
 tone(245,.075,'triangle',.12,0,590);
 return true;
}
let siyulPointer=null;
function dispatchControl(action,phase,index,angle=null){onlineInput(action,phase,index,angle);}
function startSiyulPointer(index,e,btn){
 siyulPointer={pointerId:e.pointerId,index,startX:e.clientX,startY:e.clientY,angle:(F[index]?.siyulAim?.angle??F[index]?.aim??0),moved:false};
 try{btn?.setPointerCapture?.(e.pointerId);}catch(_){}
}
function moveSiyulPointer(e){
 if(!siyulPointer||siyulPointer.pointerId!==e.pointerId)return;
 const dx=e.clientX-siyulPointer.startX,dy=e.clientY-siyulPointer.startY,dist=Math.hypot(dx,dy);
 if(dist>=9){siyulPointer.moved=true;siyulPointer.angle=Math.atan2(dy,dx);dispatchControl('special','aim',siyulPointer.index,siyulPointer.angle);}
 e.preventDefault();
}
function finishSiyulPointer(e){
 if(!siyulPointer||siyulPointer.pointerId!==e.pointerId)return;
 const index=siyulPointer.index;siyulPointer=null;dispatchControl('special','release',index);
}
function cancelSiyulPointer(e){
 if(!siyulPointer||siyulPointer.pointerId!==e.pointerId)return;
 const index=siyulPointer.index;siyulPointer=null;dispatchControl('special','cancel',index);
}
window.addEventListener('pointermove',moveSiyulPointer,{passive:false});
window.addEventListener('pointerup',finishSiyulPointer);
window.addEventListener('pointercancel',cancelSiyulPointer);
function bind(btn,type){btn.addEventListener('pointerdown',e=>{e.preventDefault();unlockAudio();playSfx('button');prepare(type)});['pointerup','pointercancel'].forEach(ev=>btn.addEventListener(ev,e=>{e.preventDefault();release(type)}));}
bind(A,'attack');
S.addEventListener('pointerdown',e=>{e.preventDefault();try{S.setPointerCapture(e.pointerId);}catch(_){}unlockAudio();playSfx('button');if(F[0]?.i===7){dispatchControl('special','press',0);startSiyulPointer(0,e,S);}else dispatchControl('special','press',0);});
S.addEventListener('pointerup',e=>{e.preventDefault();if(siyulPointer&&siyulPointer.pointerId===e.pointerId)finishSiyulPointer(e);else if(F[0]?.i!==7)dispatchControl('special','release',0);});
S.addEventListener('pointercancel',e=>{e.preventDefault();if(siyulPointer&&siyulPointer.pointerId===e.pointerId)cancelSiyulPointer(e);else if(F[0]?.i!==7)dispatchControl('special','release',0);});
D.addEventListener('pointerdown',e=>{e.preventDefault();unlockAudio();playSfx('button');defend()});Dash.addEventListener('pointerdown',e=>{e.preventDefault();unlockAudio();playSfx('button');startDash(F[0],F[1],'player')});
twoButtons.forEach(({el,type,index})=>{
 el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(_){}unlockAudio();playSfx('button');if(type==='special'&&F[index]?.i===7){dispatchControl(type,'press',index);startSiyulPointer(index,e,el);}else dispatchControl(type,'press',index);});
 el.addEventListener('pointerup',e=>{e.preventDefault();if(type==='defend'||type==='dash')return;if(siyulPointer&&siyulPointer.pointerId===e.pointerId)finishSiyulPointer(e);else dispatchControl(type,'release',index);});
 el.addEventListener('pointercancel',e=>{e.preventDefault();if(type==='defend'||type==='dash')return;if(siyulPointer&&siyulPointer.pointerId===e.pointerId)cancelSiyulPointer(e);else if(type==='special'&&F[index]?.i===7)cancelSiyulAim(F[index]);else dispatchControl(type,'release',index);});
});

document.getElementById('onlineHostBtn').addEventListener('click',()=>{unlockAudio();createOnlineRoom();});
document.getElementById('onlineJoinBtn').addEventListener('click',()=>{unlockAudio();joinOnlineRoom();});
document.getElementById('onlineBackBtn').addEventListener('click',()=>finishOnlineLobby());
document.getElementById('onlineCopyBtn').addEventListener('click',async()=>{
 const code=onlineCode;if(!code)return;
 try{await navigator.clipboard.writeText(code);onlineStatus('방 코드가 복사되었습니다. 친구에게 공유하세요.');}
 catch(_){onlineStatus('복사가 차단되었습니다. 코드를 길게 눌러 직접 복사하세요.');}
});
onlineCodeInput?.addEventListener('input',()=>{onlineCodeInput.value=onlineCodeInput.value.replace(/\D/g,'').slice(0,6);});
onlineCodeInput?.addEventListener('keydown',e=>{if(e.key==='Enter')joinOnlineRoom();});
addEventListener('beforeunload',()=>{try{if(onlinePeer)onlinePeer.destroy();}catch(_){}});
// ===== 키보드 / 블루투스 키보드 공통 조작 =====
// 물리 키 코드(event.code)를 우선 사용해 한글/영문 입력 상태와 키보드 배열 차이에 덜 영향을 받게 합니다.
const cwKeyboardHeld=new Set(),cwKeyboardActions=new Map(),cwFishingHeld=new Set(),cwAimHeld=new Set();
let cwModeCursor=0,cwSelectCursor=0,cwOpponentModeCursor=0,cwOpponentCursor=0,cwDifficultyCursor=2,cwGridCursor=0,cwRankedCursor=0,cwMoreCursor=0,cwShopCursor=0,cwRosterCursor=0;
const cwFishingDirectionCodes={
 up:['ArrowUp','KeyW','arrowup','w'],down:['ArrowDown','KeyS','arrowdown','s'],
 left:['ArrowLeft','KeyA','arrowleft','a'],right:['ArrowRight','KeyD','arrowright','d']
};
function cwEventCode(e){return e.code||String(e.key||'').toLowerCase();}
function cwMatchesKey(e,codes,keys=[]){const code=cwEventCode(e),key=String(e.key||'').toLowerCase();return codes.includes(code)||keys.includes(key);}
function cwIsEditableTarget(target){return !!(target&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName||'')));}
function cwRefreshFishingDirections(){for(const [dir,codes] of Object.entries(cwFishingDirectionCodes))fishingKeys[dir]=codes.some(code=>cwFishingHeld.has(code));}
function cwFishingInteract(){
 if(scene!=='fishingMap')return false;
 const questDist=Math.hypot(fishingPlayer.x-283,fishingPlayer.y-267);
 const shopDist=Math.hypot(fishingPlayer.x-900,fishingPlayer.y-382);
 const pondDist=Math.hypot(fishingPlayer.x-520,fishingPlayer.y-273);
 if(questDist<92){fishingQuestOpen();return true;}
 if(shopDist<92){fishingShopMessage='판매할 희귀도를 선택하세요.';scene='fishingShop';playSfx('button');return true;}
 if(pondDist<286){fishingStart();return true;}
 return false;
}
function cwFishingBack(){
 if(scene==='fishingMap'){fishingKeys.up=fishingKeys.down=fishingKeys.left=fishingKeys.right=false;cwFishingHeld.clear();scene='fishingZones';return true;}
 if(scene==='fishingGame'){fishingMini=null;fishingReelDirection=0;fishingKeys.up=fishingKeys.down=false;scene='fishingMap';return true;}
 if(['fishingCodex','fishingNpc','fishingShop'].includes(scene)){scene='fishingMap';return true;}
 if(scene==='fishingZones'){title();return true;}
 return false;
}
function cwFishingResultConfirm(){
 if(scene!=='fishingGame'||!fishingMini||fishingMini.phase==='play')return false;
 if(fishingMini.phase==='failed'){fishingStart();return true;}
 fishingMini=null;fishingReelDirection=0;scene='fishingMap';return true;
}
function cwKeyboardPressAction(action,index,keyId){
 if(cwKeyboardActions.has(keyId))return;
 cwKeyboardActions.set(keyId,{action,index});
 onlineInput(action,'press',index);
}
function cwKeyboardDown(e){
 const code=cwEventCode(e),key=String(e.key||'').toLowerCase();
 // Escape is a consistent back key across the fishing sub-menus.
 if(cwMatchesKey(e,['Escape'],['escape'])){
   if(gameModal&&!gameModal.hidden){closeGameModal();e.preventDefault();return;}
   if(jfarmBack()){e.preventDefault();return;}
   if(cwFishingBack()){e.preventDefault();return;}
   // 경주가 진행 중일 때는 실수로 나가지 않도록 ESC를 잠시 막습니다.
   if(scene!=='title'&&scene!=='battle'&&scene!=='ending'&&!(scene==='race'&&raceState.phase==='running')){
     if(handleUniversalBack(25,25)){e.preventDefault();return;}
     const backScene={more:'title',shop:'title',wallet:'title',roster:'title',characterDetail:'roster',records:recordsReturnScene||'title',missions:'title',career:'title',codex:'title',bulkSimulation:'title',bulkResults:'title',mastery:'career',seasonRewards:'career',achievements:'career',characterAnalysis:'analysis'};
     if(backScene[scene]){scene=backScene[scene];e.preventDefault();return;}
   }
 }
 if(cwIsEditableTarget(e.target))return;
 if(scene==='jfarmZones'){const zi=cwMatchesKey(e,['Digit1','Numpad1'],['1'])?0:cwMatchesKey(e,['Digit2','Numpad2'],['2'])?1:cwMatchesKey(e,['Digit3','Numpad3'],['3'])?2:-1;if(zi>=0){jfarmEnterZone(jfarmZoneDefs[zi].id);e.preventDefault();return;}}
 if(scene==='jfarmMap'||scene==='jfarmInterior'){
   const quickIndex=scene==='jfarmMap'?['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8'].indexOf(e.code):-1;
   if(quickIndex>=0){const ids=jfarmHotbarItems();if(ids[quickIndex])jfarmEquip(ids[quickIndex]);e.preventDefault();return;}
   const dir=Object.entries({up:['ArrowUp','KeyW','arrowup','w'],down:['ArrowDown','KeyS','arrowdown','s'],left:['ArrowLeft','KeyA','arrowleft','a'],right:['ArrowRight','KeyD','arrowright','d']}).find(([,keys])=>keys.includes(code)||keys.includes(key));
   if(dir){jfarmKeys[dir[0]]=true;e.preventDefault();return;}
   if(cwMatchesKey(e,['KeyE','Space'],['e',' '])){if(scene==='jfarmInterior')jfarmHouseInteract();else jfarmInteract();e.preventDefault();return;}
   if(scene==='jfarmInterior')return;
   if(cwMatchesKey(e,['KeyI'],['i'])){scene='jfarmInventory';e.preventDefault();return;}
   if(cwMatchesKey(e,['KeyC'],['c'])){jfarm.codexZone=jfarm.activeZone;scene='jfarmCodex';e.preventDefault();return;}
 }
 if(scene==='jfarmInventory'||scene==='jfarmShop'||scene==='jfarmCodex'){
   if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){scene='jfarmMap';e.preventDefault();return;}
 }
 if(['jfarmCooking','jfarmRecipeBook','jfarmRecipeBoard','jfarmFridge','jfarmFoodMarket','jfarmRecipeBox'].includes(scene)&&cwMatchesKey(e,['Enter','Space'],['enter',' '])){jfarmHandleClick(860,480);e.preventDefault();return;}
 if(scene==='jfarmHome'&&cwMatchesKey(e,['Enter','Space'],['enter',' '])){jfarmEndDay();e.preventDefault();return;}
 if(scene==='fishingZones'){
   const zoneIndex=cwMatchesKey(e,['Digit1','Numpad1'],['1'])?0:cwMatchesKey(e,['Digit2','Numpad2'],['2'])?1:cwMatchesKey(e,['Digit3','Numpad3'],['3'])?2:-1;
   if(zoneIndex>=0){fishingEnterZone(fishingZones[zoneIndex].id);e.preventDefault();return;}
 }
 if(scene==='fishingMap'){
   const dir=Object.keys(cwFishingDirectionCodes).find(d=>cwFishingDirectionCodes[d].includes(code)||cwFishingDirectionCodes[d].includes(key));
   if(dir){cwFishingHeld.add(code);cwRefreshFishingDirections();e.preventDefault();return;}
   if(cwMatchesKey(e,['KeyE','Space'],['e',' '])){cwFishingInteract();e.preventDefault();return;}
   if(cwMatchesKey(e,['KeyC'],['c'])){fishingCodexZone=fishingZoneId;scene='fishingCodex';e.preventDefault();return;}
 }
 if(scene==='fishingGame'){
   if(fishingMini?.phase==='play'){
     const dir=['up','down'].find(d=>cwFishingDirectionCodes[d].includes(code)||cwFishingDirectionCodes[d].includes(key));
     if(dir){cwFishingHeld.add(code);cwRefreshFishingDirections();e.preventDefault();return;}
     if(cwMatchesKey(e,['Space'],[' '])){e.preventDefault();return;}
   }else if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){cwFishingResultConfirm();e.preventDefault();return;}
 }
 if(scene==='fishingCodex'){
   const zoneIndex=cwMatchesKey(e,['Digit1','Numpad1'],['1'])?0:cwMatchesKey(e,['Digit2','Numpad2'],['2'])?1:cwMatchesKey(e,['Digit3','Numpad3'],['3'])?2:-1;
   if(zoneIndex>=0){fishingCodexZone=fishingZones[zoneIndex].id;e.preventDefault();return;}
 }
 if(scene==='fishingNpc'&&cwMatchesKey(e,['Enter','Space'],['enter',' '])){fishingQuestAction();e.preventDefault();return;}
 if(scene==='fishingShop'){
   const sellIndex=cwMatchesKey(e,['Digit1','Numpad1'],['1'])?0:cwMatchesKey(e,['Digit2','Numpad2'],['2'])?1:cwMatchesKey(e,['Digit3','Numpad3'],['3'])?2:cwMatchesKey(e,['Digit4','Numpad4'],['4'])?3:-1;
   if(sellIndex>=0){fishingSellRarity(['일반','희귀','영웅','전설'][sellIndex]);e.preventDefault();return;}
   if(cwMatchesKey(e,['KeyA'],['a'])){fishingSellAll();e.preventDefault();return;}
 }
 if(scene==='race'){
   if(raceState.phase==='ready'){
     if(cwMatchesKey(e,['ArrowLeft','ArrowRight'],['arrowleft','arrowright'])){raceState.selected=clamp(raceState.selected+(cwMatchesKey(e,['ArrowLeft'],['arrowleft'])?-1:1),0,3);e.preventDefault();return;}
     if(cwMatchesKey(e,['Digit1','Numpad1'],['1'])){raceState.selected=0;e.preventDefault();return;}
     if(cwMatchesKey(e,['Digit2','Numpad2'],['2'])){raceState.selected=1;e.preventDefault();return;}
     if(cwMatchesKey(e,['Digit3','Numpad3'],['3'])){raceState.selected=2;e.preventDefault();return;}
     if(cwMatchesKey(e,['Digit4','Numpad4'],['4'])){raceState.selected=3;e.preventDefault();return;}
     if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){startHorseRace();e.preventDefault();return;}
   }else if(raceState.phase==='result'&&cwMatchesKey(e,['Enter','Space'],['enter',' '])){resetRace();e.preventDefault();return;}
 }
 // 시작 화면의 주요 메뉴와 연습 대전 준비 과정도 마우스 없이 조작할 수 있습니다.
 if(scene==='title'){
   if(cwMatchesKey(e,['Enter'],['enter',' '])){cwModeCursor=0;scene='modeSelect';e.preventDefault();return;}
   if(cwMatchesKey(e,['Digit1','Numpad1'],['1'])){cwModeCursor=0;scene='modeSelect';e.preventDefault();return;}
   if(cwMatchesKey(e,['Digit2','Numpad2'],['2'])){rosterScroll=0;cwRosterCursor=0;scene='roster';e.preventDefault();return;}
   if(cwMatchesKey(e,['Digit3','Numpad3'],['3'])){shopPage=0;cwShopCursor=0;scene='shop';e.preventDefault();return;}
   if(cwMatchesKey(e,['Digit4','Numpad4'],['4'])){ensureCareerWeek();scene='career';e.preventDefault();return;}
   if(cwMatchesKey(e,['Digit5','Numpad5'],['5'])){cwMoreCursor=0;scene='more';e.preventDefault();return;}
   if(cwMatchesKey(e,['Digit6','Numpad6'],['6'])||cwMatchesKey(e,['KeyF'],['f'])){fishingCodexZone='beginner';scene='fishingZones';e.preventDefault();return;}
   if(cwMatchesKey(e,['Digit7','Numpad7'],['7'])||cwMatchesKey(e,['KeyR'],['r'])){resetRace();scene='race';e.preventDefault();return;}
   if(cwMatchesKey(e,['Digit8','Numpad8'],['8'])){scene='wallet';e.preventDefault();return;}
   if(cwMatchesKey(e,['Digit9','Numpad9'],['9'])||cwMatchesKey(e,['KeyJ'],['j'])){jfarmEnsureData();scene='jfarmZones';e.preventDefault();return;}
   if(cwMatchesKey(e,['KeyK'],['k'])){jfarmKitchenEnsure();jfarm.kitchen.bookReturn='box';jfarm.kitchen.viewRecipeId=null;scene='jfarmRecipeBox';e.preventDefault();return;}
   if(cwMatchesKey(e,['KeyT'],['t'])){twoPlayerSelection();cwGridCursor=0;e.preventDefault();return;}
 }
 if(scene==='modeSelect'){
   if(cwMatchesKey(e,['ArrowLeft','ArrowRight'],['arrowleft','arrowright'])){cwModeCursor=clamp(cwModeCursor+(cwMatchesKey(e,['ArrowLeft'],['arrowleft'])?-1:1),0,3);e.preventDefault();return;}
   if(cwMatchesKey(e,['KeyT'],['t'])){twoPlayerSelection();cwGridCursor=0;e.preventDefault();return;}
   if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){
     if(cwModeCursor===0){gameMode='direct';selectScroll=0;cwSelectCursor=chosen=0;selection();}
     else if(cwModeCursor===1){gameMode='ranked';scene='rankedSelect';chosen=Math.max(0,Math.min(names.length-1,chosen));}
     else if(cwModeCursor===2){gameMode='simulation';simSelectScroll=0;simulationSelection();}
     else openOnlineLobby();
     e.preventDefault();return;
   }
 }
 if(scene==='select'){
   if(cwMatchesKey(e,['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],['arrowleft','arrowright','arrowup','arrowdown'])){
     let row=Math.floor(cwSelectCursor/3),col=cwSelectCursor%3;
     if(cwMatchesKey(e,['ArrowLeft'],['arrowleft']))col=Math.max(0,col-1);
     else if(cwMatchesKey(e,['ArrowRight'],['arrowright']))col=Math.min(2,col+1);
     else if(cwMatchesKey(e,['ArrowUp'],['arrowup']))row=Math.max(0,row-1);
     else row=Math.min(Math.ceil(names.length/3)-1,row+1);
     cwSelectCursor=Math.min(names.length-1,row*3+col);chosen=cwSelectCursor;
     selectScroll=clamp(Math.max(0,(Math.floor(cwSelectCursor/3)-2)*120),0,selectionScrollMax());e.preventDefault();return;
   }
   if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){chosen=cwSelectCursor;selectedOpponent=null;cwOpponentModeCursor=0;scene='opponentMode';e.preventDefault();return;}
 }
 if(scene==='opponentMode'){
   if(cwMatchesKey(e,['ArrowLeft','ArrowRight'],['arrowleft','arrowright'])){cwOpponentModeCursor=clamp(cwOpponentModeCursor+(cwMatchesKey(e,['ArrowLeft'],['arrowleft'])?-1:1),0,1);e.preventDefault();return;}
   if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){if(cwOpponentModeCursor===0){selectedOpponent=null;cwDifficultyCursor=2;scene='difficulty';}else{opponentSelectScroll=0;cwOpponentCursor=0;scene='opponentSelect';}e.preventDefault();return;}
 }
 if(scene==='vs'&&cwMatchesKey(e,['Enter','Space'],['enter',' '])){vsTime=0;e.preventDefault();return;}
 if(scene==='rankedSelect'){
   if(cwMatchesKey(e,['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],['arrowleft','arrowright','arrowup','arrowdown'])){
     let row=Math.floor(cwRankedCursor/2),col=cwRankedCursor%2;
     if(cwMatchesKey(e,['ArrowLeft'],['arrowleft']))col=Math.max(0,col-1);else if(cwMatchesKey(e,['ArrowRight'],['arrowright']))col=Math.min(1,col+1);
     else if(cwMatchesKey(e,['ArrowUp'],['arrowup']))row=Math.max(0,row-1);else row=Math.min(Math.ceil(names.length/2)-1,row+1);
     cwRankedCursor=Math.min(names.length-1,row*2+col);e.preventDefault();return;
   }
   if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){beginRankedMatch(cwRankedCursor);e.preventDefault();return;}
   if(cwMatchesKey(e,['KeyH'],['h'])){scene='rankedHistory';e.preventDefault();return;}
 }
 if(scene==='opponentSelect'){
   const available=names.map((_,i)=>i).filter(i=>i!==chosen);
   if(cwMatchesKey(e,['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],['arrowleft','arrowright','arrowup','arrowdown'])){
     let row=Math.floor(cwOpponentCursor/3),col=cwOpponentCursor%3;
     if(cwMatchesKey(e,['ArrowLeft'],['arrowleft']))col=Math.max(0,col-1);
     else if(cwMatchesKey(e,['ArrowRight'],['arrowright']))col=Math.min(2,col+1);
     else if(cwMatchesKey(e,['ArrowUp'],['arrowup']))row=Math.max(0,row-1);
     else row=Math.min(Math.ceil(available.length/3)-1,row+1);
     cwOpponentCursor=Math.min(available.length-1,row*3+col);
     opponentSelectScroll=clamp(Math.max(0,(Math.floor(cwOpponentCursor/3)-2)*126),0,opponentSelectScrollMax());e.preventDefault();return;
   }
   if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){if(available[cwOpponentCursor]!==undefined){selectedOpponent=available[cwOpponentCursor];cwDifficultyCursor=2;scene='difficulty';}e.preventDefault();return;}
 }
 if(['onlineSelect','twoSelect','simulationSelect'].includes(scene)){
   const maxIndex=names.length-1;
   if(cwMatchesKey(e,['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],['arrowleft','arrowright','arrowup','arrowdown'])){
     let row=Math.floor(cwGridCursor/3),col=cwGridCursor%3;
     if(cwMatchesKey(e,['ArrowLeft'],['arrowleft']))col=Math.max(0,col-1);else if(cwMatchesKey(e,['ArrowRight'],['arrowright']))col=Math.min(2,col+1);
     else if(cwMatchesKey(e,['ArrowUp'],['arrowup']))row=Math.max(0,row-1);else row=Math.min(Math.ceil(names.length/3)-1,row+1);
     cwGridCursor=Math.min(maxIndex,row*3+col);
     const scroll=Math.max(0,(Math.floor(cwGridCursor/3)-2)*120);
     if(scene==='onlineSelect')onlineSelectScroll=clamp(scroll,0,selectionScrollMax());
     else if(scene==='twoSelect')twoSelectScroll=clamp(scroll,0,selectionScrollMax());
     else simSelectScroll=clamp(scroll,0,selectionScrollMax());
     e.preventDefault();return;
   }
   if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){
     const idx=cwGridCursor;
     if(scene==='onlineSelect'&&onlineChosen===null){
       const other=onlineRole==='host'?onlineGuestPick:onlineHostPick;
       if(other!==idx){onlineChosen=idx;if(onlineRole==='host'){onlineHostPick=idx;if(onlineConn?.open)onlineConn.send({kind:'hostPick',index:idx});onlineStatus(onlineGuestPick===null?'내 캐릭터 선택 완료. 상대의 선택을 기다리는 중...':'상대 선택 확인 중...');tryStartOnlineMatch();}else if(onlineConn?.open){onlineConn.send({kind:'guestPick',index:idx});onlineStatus('캐릭터 선택 완료. 호스트가 전투를 시작합니다.');}}
     }else if(scene==='twoSelect'){
       if(twoFirst===null)twoFirst=idx;else if(idx===twoFirst){twoFirst=null;twoSecond=null;}else{twoSecond=idx;beginTwoPlayer();}
     }else if(scene==='simulationSelect'){
       if(simFirst===null)simFirst=idx;else if(idx!==simFirst){simSecond=idx;beginSimulation();}else simFirst=null;
     }
     e.preventDefault();return;
   }
 }
 if(scene==='difficulty'){
   if(cwMatchesKey(e,['ArrowLeft','ArrowRight'],['arrowleft','arrowright'])){cwDifficultyCursor=clamp(cwDifficultyCursor+(cwMatchesKey(e,['ArrowLeft'],['arrowleft'])?-1:1),0,PRACTICE_DIFFICULTY_CARDS.length-1);e.preventDefault();return;}
   if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){const picked=PRACTICE_DIFFICULTY_CARDS[cwDifficultyCursor];if(picked){aiDifficulty=picked.id;begin(false,selectedOpponent);}e.preventDefault();return;}
 }
 if(scene==='more'){
   if(cwMatchesKey(e,['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],['arrowleft','arrowright','arrowup','arrowdown'])){
     let row=Math.floor(cwMoreCursor/2),col=cwMoreCursor%2;
     if(cwMatchesKey(e,['ArrowLeft'],['arrowleft']))col=Math.max(0,col-1);else if(cwMatchesKey(e,['ArrowRight'],['arrowright']))col=Math.min(1,col+1);
     else if(cwMatchesKey(e,['ArrowUp'],['arrowup']))row=Math.max(0,row-1);else row=Math.min(3,row+1);
     cwMoreCursor=Math.min(6,row*2+col);e.preventDefault();return;
   }
   if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){const actions=['missions','analysis','codex','career','race','fishingZones','jfarmZones'];const target=actions[cwMoreCursor];if(target==='race')resetRace();if(target==='fishingZones')fishingCodexZone='beginner';if(target==='career')ensureCareerWeek();if(target==='analysis'){openMatchAnalysis('more');}else scene=target;e.preventDefault();return;}
 }
 if(scene==='shop'){
   if(cwMatchesKey(e,['PageUp'],['pageup'])){shopPage=Math.max(0,shopPage-1);cwShopCursor=0;e.preventDefault();return;}
   if(cwMatchesKey(e,['PageDown'],['pagedown'])){shopPage=Math.min(Math.ceil(shopItems.length/9)-1,shopPage+1);cwShopCursor=0;e.preventDefault();return;}
   if(cwMatchesKey(e,['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],['arrowleft','arrowright','arrowup','arrowdown'])){
     let row=Math.floor(cwShopCursor/3),col=cwShopCursor%3;
     if(cwMatchesKey(e,['ArrowLeft'],['arrowleft']))col=Math.max(0,col-1);else if(cwMatchesKey(e,['ArrowRight'],['arrowright']))col=Math.min(2,col+1);
     else if(cwMatchesKey(e,['ArrowUp'],['arrowup']))row=Math.max(0,row-1);else row=Math.min(2,row+1);
     cwShopCursor=row*3+col;e.preventDefault();return;
   }
   if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){shopAction(shopPage*9+cwShopCursor);e.preventDefault();return;}
 }
 if(scene==='wallet'){
   if(cwMatchesKey(e,['KeyS'],['s'])){saveNow();e.preventDefault();return;}
   if(cwMatchesKey(e,['KeyL'],['l'])){loadNow();e.preventDefault();return;}
 }
 if(scene==='roster'){
   if(cwMatchesKey(e,['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],['arrowleft','arrowright','arrowup','arrowdown'])){
     let row=Math.floor(cwRosterCursor/3),col=cwRosterCursor%3;
     if(cwMatchesKey(e,['ArrowLeft'],['arrowleft']))col=Math.max(0,col-1);else if(cwMatchesKey(e,['ArrowRight'],['arrowright']))col=Math.min(2,col+1);
     else if(cwMatchesKey(e,['ArrowUp'],['arrowup']))row=Math.max(0,row-1);else row=Math.min(Math.ceil(names.length/3)-1,row+1);
     cwRosterCursor=Math.min(names.length-1,row*3+col);rosterScroll=clamp(Math.max(0,(Math.floor(cwRosterCursor/3)-2)*118),0,rosterScrollMax());e.preventDefault();return;
   }
   if(cwMatchesKey(e,['Enter','Space'],['enter',' '])){detailCharacter=cwRosterCursor;scene='characterDetail';e.preventDefault();return;}
 }
 if(scene==='codex'){
   if(cwMatchesKey(e,['ArrowDown','PageDown'],['arrowdown','pagedown'])){codexScroll=Math.min(codexScrollMax(),codexScroll+90);e.preventDefault();return;}
   if(cwMatchesKey(e,['ArrowUp','PageUp'],['arrowup','pageup'])){codexScroll=Math.max(0,codexScroll-90);e.preventDefault();return;}
 }
 if(scene!=='battle'||gameMode==='simulation')return;
 const aimDirectionMap={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
 const aimVector=aimDirectionMap[code];
 if(aimVector){
   const specials=[...cwKeyboardActions.values()].filter(q=>q.action==='special'&&F[q.index]?.i===7);
   if(specials.length){
     cwAimHeld.add(code);
     let dx=0,dy=0;for(const k of cwAimHeld){const v=aimDirectionMap[k];if(v){dx+=v[0];dy+=v[1];}}
     if(dx||dy){const angle=Math.atan2(dy,dx);for(const q of specials)onlineInput('special','aim',q.index,angle);}
     e.preventDefault();return;
   }
 }
 if(e.repeat)return;
 let binding=null;
 if(gameMode==='twoPlayer'){
   // 로컬 2인 대전: 1P는 J/K/L/Shift, 2P는 1/2/3/4를 사용합니다.
   if(cwMatchesKey(e,['KeyJ'],['j']))binding={action:'attack',index:0};
   else if(cwMatchesKey(e,['KeyK'],['k']))binding={action:'defend',index:0};
   else if(cwMatchesKey(e,['KeyL'],['l']))binding={action:'special',index:0};
   else if(cwMatchesKey(e,['ShiftLeft','ShiftRight'],['shift']))binding={action:'dash',index:0};
   else if(cwMatchesKey(e,['Digit1','Numpad1'],['1']))binding={action:'attack',index:1};
   else if(cwMatchesKey(e,['Digit2','Numpad2'],['2']))binding={action:'defend',index:1};
   else if(cwMatchesKey(e,['Digit3','Numpad3'],['3']))binding={action:'special',index:1};
   else if(cwMatchesKey(e,['Digit4','Numpad4'],['4']))binding={action:'dash',index:1};
 }else{
   const index=gameMode==='online'&&onlineRole==='guest'?1:0;
   if(cwMatchesKey(e,['KeyJ'],['j']))binding={action:'attack',index};
   else if(cwMatchesKey(e,['KeyK'],['k']))binding={action:'defend',index};
   else if(cwMatchesKey(e,['KeyL'],['l']))binding={action:'special',index};
   else if(cwMatchesKey(e,['ShiftLeft','ShiftRight'],['shift']))binding={action:'dash',index};
 }
 if(binding){
   const keyId=code||key;if(cwKeyboardHeld.has(keyId))return;cwKeyboardHeld.add(keyId);
   unlockAudio();cwKeyboardPressAction(binding.action,binding.index,keyId);
   if(['attack','special'].includes(binding.action))e.preventDefault();else e.preventDefault();
 }
}
function cwKeyboardUp(e){
 const code=cwEventCode(e),key=String(e.key||'').toLowerCase();
 if(typeof cwAimHeld!=='undefined')cwAimHeld.delete(code);
 if(cwFishingHeld.has(code)){cwFishingHeld.delete(code);cwRefreshFishingDirections();}
 if(scene==='jfarmMap'||scene==='jfarmInterior'){const dir=Object.entries({up:['ArrowUp','KeyW','arrowup','w'],down:['ArrowDown','KeyS','arrowdown','s'],left:['ArrowLeft','KeyA','arrowleft','a'],right:['ArrowRight','KeyD','arrowright','d']}).find(([,keys])=>keys.includes(code)||keys.includes(key));if(dir)jfarmKeys[dir[0]]=false;}
 const active=cwKeyboardActions.get(code)||cwKeyboardActions.get(key);
 if(active){if(active.action!=='defend'&&active.action!=='dash')onlineInput(active.action,'release',active.index);cwKeyboardActions.delete(code);cwKeyboardActions.delete(key);}
 cwKeyboardHeld.delete(code);cwKeyboardHeld.delete(key);
}
function cwClearKeyboardState(){
 for(const [keyId,active] of cwKeyboardActions){if(active.action!=='defend'&&active.action!=='dash')onlineInput(active.action,'release',active.index);}
 cwKeyboardActions.clear();cwKeyboardHeld.clear();cwFishingHeld.clear();if(typeof cwAimHeld!=='undefined')cwAimHeld.clear();
 fishingKeys.up=fishingKeys.down=fishingKeys.left=fishingKeys.right=false;fishingReelDirection=0;jfarmKeys={up:false,down:false,left:false,right:false};jfarmJoystick.x=jfarmJoystick.y=0;
}
document.addEventListener('keydown',cwKeyboardDown,{capture:true});
document.addEventListener('keyup',cwKeyboardUp,{capture:true});
window.addEventListener('blur',()=>{cwClearKeyboardState();if(typeof cwResetTransientInput==='function')cwResetTransientInput();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cwClearKeyboardState();try{if(typeof jfarmSave==='function'&&typeof jfarm!=='undefined')jfarmSave();}catch(_){}}});
// 클릭 후 캔버스를 포커스하면 블루투스 키보드에서도 입력이 안정적으로 전달됩니다.
if(c){c.tabIndex=0;c.setAttribute('role','application');c.setAttribute('aria-label','청람 워리어즈 게임 화면. 키보드 J 공격, K 방어, L 특수 공격, Shift 대시.');c.addEventListener('pointerdown',()=>{try{c.focus({preventScroll:true});}catch(_){try{c.focus();}catch(__){}}},{passive:true});}
// J 피싱 전용 터치 입력: 왼쪽 가상 조이스틱, 낚시 중 위/아래 버튼 길게 누르기.
let cwCanvasPressFeedback=null;
function cwCanvasPoint(e){const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
function cwDrawCanvasPressFeedback(){
 if(!cwCanvasPressFeedback||cwCanvasPressFeedback.scene!==scene)return;
 const f=cwCanvasPressFeedback,age=performance.now()-f.at;
 if(!f.down&&age>230){cwCanvasPressFeedback=null;return;}
 const k=f.down?1:Math.max(0,1-age/230),radius=f.down?20:12+age*.07;
 g.save();g.globalAlpha=.20*k;g.fillStyle='#fff4d5';g.beginPath();g.arc(f.x,f.y,radius,0,Math.PI*2);g.fill();
 g.globalAlpha=.62*k;g.strokeStyle='#f4d995';g.lineWidth=1.5;g.beginPath();g.arc(f.x,f.y,radius+3,0,Math.PI*2);g.stroke();g.restore();
}
c.addEventListener('pointerdown',e=>{const p=cwCanvasPoint(e);cwCanvasPressFeedback={...p,scene,at:performance.now(),down:true,pointerId:e.pointerId};},{passive:true});
c.addEventListener('pointerup',e=>{if(cwCanvasPressFeedback&&cwCanvasPressFeedback.pointerId===e.pointerId){cwCanvasPressFeedback.down=false;cwCanvasPressFeedback.at=performance.now();}},{passive:true});
c.addEventListener('pointercancel',e=>{if(cwCanvasPressFeedback&&cwCanvasPressFeedback.pointerId===e.pointerId){cwCanvasPressFeedback.down=false;cwCanvasPressFeedback.at=performance.now()-180;}},{passive:true});
function fishingCanvasPoint(e){return cwCanvasPoint(e);}
function fishingUpdateJoystick(e){const p=fishingCanvasPoint(e);let dx=(p.x-94)/42,dy=(p.y-435)/42;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}fishingJoystick.x=dx;fishingJoystick.y=dy;}
function jfarmUpdateJoystick(e){const p=fishingCanvasPoint(e),cx=scene==='jfarmInterior'?88:57,cy=scene==='jfarmInterior'?480:476;let dx=(p.x-cx)/43,dy=(p.y-cy)/43;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}jfarmJoystick.x=dx;jfarmJoystick.y=dy;}
c.addEventListener('pointerdown',e=>{
 const p=fishingCanvasPoint(e);
 if((scene==='jfarmMap'&&p.x>=12&&p.x<=112&&p.y>=428&&p.y<=535)||(scene==='jfarmInterior'&&!jfarm.house.editMode&&p.x>=12&&p.x<=174&&p.y>=425&&p.y<=535)){jfarmJoystick.active=true;jfarmJoystick.pointerId=e.pointerId;jfarmUpdateJoystick(e);try{c.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();}
 else if(scene==='fishingMap'&&p.x>=22&&p.x<=168&&p.y>=365&&p.y<=505){fishingJoystick.active=true;fishingJoystick.pointerId=e.pointerId;fishingUpdateJoystick(e);try{c.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();}
 else if(scene==='fishingGame'&&fishingMini?.phase==='play'){
   if(p.x>=675&&p.x<=820&&p.y>=205&&p.y<=290)fishingReelDirection=-1;
   else if(p.x>=675&&p.x<=820&&p.y>=305&&p.y<=390)fishingReelDirection=1;
   if(fishingReelDirection!==0){try{c.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();}
 }else if((scene==='jfarmComputerShop'||scene==='jfarmShop')&&e.pointerType==='touch'){
   // Capture the complete tap so iPad Safari does not retarget the release
   // or drop it when the user's finger drifts a few pixels on a canvas button.
   try{c.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();
 }
},{passive:false});
c.addEventListener('pointermove',e=>{if(jfarmJoystick.active&&jfarmJoystick.pointerId===e.pointerId){jfarmUpdateJoystick(e);e.preventDefault();}else if(fishingJoystick.active&&fishingJoystick.pointerId===e.pointerId){fishingUpdateJoystick(e);e.preventDefault();}},{passive:false});
function fishingPointerRelease(e){if(jfarmJoystick.pointerId===e.pointerId){jfarmJoystick.active=false;jfarmJoystick.pointerId=null;jfarmJoystick.x=0;jfarmJoystick.y=0;}if(fishingJoystick.pointerId===e.pointerId){fishingJoystick.active=false;fishingJoystick.pointerId=null;fishingJoystick.x=0;fishingJoystick.y=0;}fishingReelDirection=0;}
c.addEventListener('pointerup',fishingPointerRelease);c.addEventListener('pointercancel',fishingPointerRelease);c.addEventListener('lostpointercapture',fishingPointerRelease);

// 터치/마우스 드래그 스크롤: 메인 캐릭터 가로 캐러셀과 선택 목록 세로 스크롤.
let canvasTouchStart=null;
c.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch')canvasTouchStart={x:e.clientX,y:e.clientY,id:e.pointerId};
}, {passive:true});
c.addEventListener('pointerup',e=>{
 if(e.pointerType!=='touch'||!canvasTouchStart||canvasTouchStart.id!==e.pointerId)return;
 const moved=Math.hypot(e.clientX-canvasTouchStart.x,e.clientY-canvasTouchStart.y);
 canvasTouchStart=null;
 if(moved<=18&&!(dragScroll&&dragScroll.moved)){
   unlockAudio();playSfx('button');
   // iPad Safari can deliver a synthetic click after a canvas pointer sequence.
   // Dispatch store taps directly so seed/order buttons never depend on that click.
   if(scene==='jfarmComputerShop'||scene==='jfarmShop'){
    const p=cwCanvasPoint(e);jfarmHandleClick(p.x,p.y);
   }else handleCanvasClick(e);
   suppressSyntheticClick();
 }
}, {passive:false});
c.addEventListener('pointercancel',()=>{canvasTouchStart=null;});
c.addEventListener('pointerdown',e=>{
 const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 let region=null;
 if(['select','twoSelect','simulationSelect','onlineSelect','roster','codex'].includes(scene)&&y>=100&&y<=465)region=scene;
 if(scene==='opponentSelect'&&y>=134&&y<=485)region=scene;
 if(region){
   dragScroll={region,startX:x,startY:y,lastX:x,lastY:y,moved:false,pointerId:e.pointerId};
   scrollRenderBoostUntil=performance.now()+250;
   try{c.setPointerCapture(e.pointerId);}catch(_){}
 }
});
c.addEventListener('pointermove',e=>{
 if(!dragScroll)return;
 const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 const dx=x-dragScroll.lastX,dy=y-dragScroll.lastY;
 if(Math.abs(x-dragScroll.startX)+Math.abs(y-dragScroll.startY)>5)dragScroll.moved=true;
 if(dragScroll.moved){
   scrollRenderBoostUntil=performance.now()+250;
   const key=dragScroll.region;
   if(key==='select')selectScroll=Math.max(0,Math.min(selectionScrollMax(),selectScroll-dy));
   if(key==='twoSelect')twoSelectScroll=Math.max(0,Math.min(selectionScrollMax(),twoSelectScroll-dy));
   if(key==='simulationSelect')simSelectScroll=Math.max(0,Math.min(selectionScrollMax(),simSelectScroll-dy));
   if(key==='onlineSelect')onlineSelectScroll=Math.max(0,Math.min(selectionScrollMax(),onlineSelectScroll-dy));
   if(key==='roster')rosterScroll=Math.max(0,Math.min(rosterScrollMax(),rosterScroll-dy));
   if(key==='codex')codexScroll=Math.max(0,Math.min(codexScrollMax(),codexScroll-dy));
   if(key==='opponentSelect')opponentSelectScroll=Math.max(0,Math.min(opponentSelectScrollMax(),opponentSelectScroll-dy));
 }
 dragScroll.lastX=x;dragScroll.lastY=y;
});
function finishDrag(e){
 if(dragScroll&&dragScroll.moved)suppressSyntheticClick();
 const id=dragScroll&&dragScroll.pointerId;
 dragScroll=null;
 if(id!==undefined){try{if(c.hasPointerCapture(id))c.releasePointerCapture(id);}catch(_){}}
}
c.addEventListener('pointerup',finishDrag);
c.addEventListener('pointercancel',finishDrag);
c.addEventListener('wheel',e=>{
 if(['select','twoSelect','simulationSelect','onlineSelect','roster','codex','opponentSelect'].includes(scene))scrollRenderBoostUntil=performance.now()+250;
 if(scene==='select'){selectScroll=Math.max(0,Math.min(selectionScrollMax(),selectScroll+e.deltaY*.7));e.preventDefault();}
 else if(scene==='twoSelect'){twoSelectScroll=Math.max(0,Math.min(selectionScrollMax(),twoSelectScroll+e.deltaY*.7));e.preventDefault();}
 else if(scene==='simulationSelect'){simSelectScroll=Math.max(0,Math.min(selectionScrollMax(),simSelectScroll+e.deltaY*.7));e.preventDefault();}
 else if(scene==='onlineSelect'){onlineSelectScroll=Math.max(0,Math.min(selectionScrollMax(),onlineSelectScroll+e.deltaY*.7));e.preventDefault();}
 else if(scene==='roster'){rosterScroll=Math.max(0,Math.min(rosterScrollMax(),rosterScroll+e.deltaY*.7));e.preventDefault();}
 else if(scene==='codex'){codexScroll=Math.max(0,Math.min(codexScrollMax(),codexScroll+e.deltaY*.7));e.preventDefault();}
 else if(scene==='opponentSelect'){opponentSelectScroll=Math.max(0,Math.min(opponentSelectScrollMax(),opponentSelectScroll+e.deltaY*.7));e.preventDefault();}
},{passive:false});
function handleCanvasClick(e){if(gameMode==='ranked'&&['select','opponentMode','opponentSelect','difficulty'].includes(scene))scene='rankedSelect';let r=c.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;if(handleUniversalBack(x,y))return;
 if(scene==='jfarmZones'||scene==='jfarmMap'||scene==='jfarmInventory'||scene==='jfarmShop'||scene==='jfarmCodex'||scene==='jfarmHome'||scene==='jfarmInterior'||scene==='jfarmComputerShop'||scene==='jfarmRecipeBox'||scene==='jfarmRecipeBook'||scene==='jfarmCooking'||scene==='jfarmRecipeBoard'||scene==='jfarmFridge'||scene==='jfarmFoodMarket'){jfarmHandleClick(x,y);}
 else if(scene==='title'){
   // Wallet / save-load shortcut.
   if(x>=735&&x<=950&&y>=10&&y<=72)scene='wallet';
   // Bottom navigation: Home · JFarm · Fighters · Store · More.
   else if(y>=490&&y<=540){
     const nav=clamp(Math.floor((x-18)/154),0,5);
     if(nav===0)title();
     else if(nav===1){jfarmEnsureData();scene='jfarmZones';}
     else if(nav===2){rosterScroll=0;scene='roster';}
     else if(nav===3){shopPage=0;scene='shop';}
     else if(nav===4)scene='more';
     else{jfarmKitchenEnsure();jfarm.kitchen.bookReturn='box';jfarm.kitchen.viewRecipeId=null;scene='jfarmRecipeBox';}
   }
   // Main battle call-to-action.
   else if(x>=45&&x<=450&&y>=300&&y<=385)scene='modeSelect';
   // Three featured destinations: JFarm · JFishing · Cheongram Derby.
   else if(y>=390&&y<=470&&x>=48&&x<=438){
     if(x<178){jfarmEnsureData();scene='jfarmZones';}
     else if(x<307){fishingCodexZone='beginner';scene='fishingZones';}
     else {resetRace();scene='race';}
   }
   // Fighter showcase: previous, roster, next.
   else if(x>=640&&x<=910&&y>=398&&y<=438){
     if(x>=645&&x<=681){chosen=(chosen-1+names.length)%names.length;playSfx('button');}
     else if(x>=848&&x<=880){chosen=(chosen+1)%names.length;playSfx('button');}
     else if(x>=881&&x<=910){rosterScroll=0;scene='roster';}
   }
 }
 else if(scene==='more'){
   if(x<180&&y<70)title();
   else if(x>=175&&x<=475&&y>=130&&y<=220)scene='missions';
   else if(x>=485&&x<=785&&y>=130&&y<=220)openMatchAnalysis('more');
   else if(x>=175&&x<=475&&y>=220&&y<=312)scene='codex';
   else if(x>=485&&x<=785&&y>=220&&y<=312){ensureCareerWeek();scene='career';}
   else if(x>=175&&x<=475&&y>=312&&y<=403){resetRace();scene='race';}
   else if(x>=485&&x<=785&&y>=312&&y<=403){fishingCodexZone='beginner';scene='fishingZones';}
   else if(x>=175&&x<=785&&y>=405&&y<=495){jfarmEnsureData();scene='jfarmZones';}
 }
 else if(scene==='fishingZones'){
   if(x<180&&y<72)title();
   else if(y>=410&&y<=465){const index=x<335?0:x<635?1:2;fishingEnterZone(fishingZones[index].id);}
 }
 else if(scene==='fishingMap'){
   if(x<180&&y<72)scene='fishingZones';
   else if(x>=800&&x<=950&&y<75){fishingCodexZone=fishingZoneId;scene='fishingCodex';}
   else if(x>=325&&x<=635&&y>=447&&y<=520){
     const pondDist=Math.hypot(fishingPlayer.x-520,fishingPlayer.y-273),questDist=Math.hypot(fishingPlayer.x-283,fishingPlayer.y-267),fishShopDist=Math.hypot(fishingPlayer.x-900,fishingPlayer.y-382);
     if(questDist<92){fishingQuestOpen();}
     else if(fishShopDist<92){fishingShopMessage='판매할 희귀도를 선택하세요.';scene='fishingShop';playSfx('button');}
     else if(pondDist<286)fishingStart();
   }
 }
 else if(scene==='fishingNpc'){
   if(x<180&&y<72)scene='fishingMap';
   else if(x>=235&&x<=725&&y>=415&&y<=470)fishingQuestAction();
 }
 else if(scene==='fishingCodex'){
   if(x<180&&y<72)scene='fishingMap';
   else if(y>=108&&y<=150){const index=Math.max(0,Math.min(2,Math.floor((x-120)/260)));fishingCodexZone=fishingZones[index].id;}
 }
 else if(scene==='fishingShop'){
   if(x<180&&y<72)scene='fishingMap';
   else if(x>=660&&x<=810&&y>=190&&y<=440){const index=Math.floor((y-194)/61);const rarity=['일반','희귀','영웅','전설'][index];if(rarity)fishingSellRarity(rarity);}
   else if(x>=340&&x<=620&&y>=448&&y<=500)fishingSellAll();
 }
 else if(scene==='fishingGame'){
   if(x<180&&y<72){fishingMini=null;fishingReelDirection=0;scene='fishingMap';}
   else if(fishingMini?.phase==='caught'&&x>=360&&x<=600&&y>=415&&y<=465){fishingMini=null;fishingReelDirection=0;scene='fishingMap';}
   else if(fishingMini?.phase==='failed'&&x>=360&&x<=600&&y>=415&&y<=465){fishingMini=null;fishingReelDirection=0;fishingStart();}
 }
 else if(scene==='wallet'&&x<180&&y<72)title();
 else if(scene==='wallet'&&x>=145&&x<=465&&y>=215&&y<=315){saveNow();}
 else if(scene==='wallet'&&x>=500&&x<=820&&y>=215&&y<=315){loadNow();}
 else if(scene==='wallet'&&x>=320&&x<=640&&y>=438&&y<=485){openDeveloperCodeDialog();}
 else if(scene==='shop'&&x<180&&y<72)title();
 else if(scene==='shop'&&y>=106&&y<=454){const col=Math.floor((x-25)/303),row=Math.floor((y-106)/120);if(col>=0&&col<3&&row>=0&&row<3&&y<=106+row*120+108)shopAction(shopPage*9+row*3+col);}
 else if(scene==='shop'&&y>=477&&y<=511){if(x>=330&&x<=390)shopPage=Math.max(0,shopPage-1);else if(x>=570&&x<=625)shopPage=Math.min(Math.ceil(shopItems.length/9)-1,shopPage+1);}
 else if(scene==='race'){
   if(x<180&&y<70&&raceState.phase!=='running'){title();}
   else if(raceState.phase==='ready'&&y>=78&&y<=145){const idx=Math.max(0,Math.min(3,Math.floor((x-36)/224)));raceState.selected=idx;}
   else if(raceState.phase==='ready'&&x>=650&&x<=910&&y>=405&&y<=485){startHorseRace();}
   else if(raceState.phase==='result'&&y>=465&&y<=530){if(x>=235&&x<475){resetRace();}else if(x>=490&&x<=730){title();}}
 }
 else if(scene==='roster'&&x<180&&y<70)title();
 else if(scene==='roster'&&y>100&&y<465){const col=x<330?0:(x<630?1:2),row=Math.round((y+rosterScroll-155)/118),cy=155+row*118-rosterScroll;detailCharacter=row*3+col;if(row>=0&&x>=40&&x<=920&&Math.abs(y-cy)<=50&&detailCharacter>=0&&detailCharacter<names.length)scene='characterDetail';}
 else if(scene==='characterDetail'&&x>=10&&x<=190&&y>=5&&y<=75){rosterScroll=0;scene='roster';}
 else if(scene==='records'&&x<180&&y<70)scene=recordsReturnScene||'title';
 else if((scene==='missions'||scene==='career'||scene==='codex'||scene==='bulkResults'||scene==='bulkSimulation'||scene==='more')&&x<180&&y<70)title();
 else if(scene==='missions'&&y>=105&&y<=480){const index=Math.floor((y-114)/91);if(index>=0&&index<dailyMissionDefs.length&&x>=745)claimMission(index);}
 else if(scene==='career'&&x>=680&&x<=800&&y>=35&&y<=82)scene='seasonRewards';
 else if(scene==='career'&&x>=805&&x<=925&&y>=35&&y<=82)scene='achievements';
 else if(scene==='career'&&x>=55&&x<=290&&y>=455&&y<=495)scene='mastery';
 else if(scene==='career'&&y>=247&&y<487&&x>=780){const index=Math.floor((y-247)/40);if(index>=0&&index<careerGoalDefs.length)claimCareerGoal(index);}
 else if(scene==='seasonRewards'&&y>=144&&y<=485&&((x>=357&&x<=451)||(x>=797&&x<=891))){const row=Math.floor((y-144)/57),col=x>=797?1:0,index=row*2+col;if(index>=0&&index<seasonRewardDefs.length)claimSeasonReward(index);}
 else if(scene==='analysis'&&x>=490&&x<700&&y>=475&&y<=520)scene='characterAnalysis';
 else if(scene==='analysis'&&x>=700&&x<=915&&y>=475&&y<=520)scene='rankedHistory';
 else if(scene==='codex'&&y>195&&y<465){/* 게임방법은 스크롤로 확인 */}
 else if(scene==='bulkSimulation'&&x>=330&&x<=630&&y>=115&&y<=185)runBulkSimulation();
 else if(scene==='bulkResults'&&x<180&&y<70)title();
 else if(scene==='modeSelect'&&y>190&&y<420){
   if(x<240){gameMode='direct';selectScroll=0;selection();}
   else if(x<480){gameMode='ranked';scene='rankedSelect';chosen=Math.max(0,Math.min(names.length-1,chosen));}
   else if(x<720){gameMode='simulation';simSelectScroll=0;simulationSelection();}
   else openOnlineLobby();
 }
 else if(scene==='rankedSelect'&&x>=55&&x<=275&&y>=456&&y<=485){
   scene='rankedHistory';
 }
 else if(scene==='rankedSelect'){
   const col=(x>=316&&x<=608)?0:((x>=622&&x<=914)?1:-1);
   const row=Math.floor((y-108)/55);
   const rowTop=108+row*55;
   const idx=row>=0&&row<Math.ceil(names.length/2)&&y>=rowTop&&y<=rowTop+49&&col>=0?row*2+col:-1;
   if(idx>=0&&idx<names.length){cwRankedCursor=idx;beginRankedMatch(idx);}
 }
 else if(scene==='onlineSelect'&&y>105&&y<460){
   const col=x<330?0:(x<630?1:2),row=Math.round((y+onlineSelectScroll-164)/120),idx=row*3+col,cy=164+row*120-onlineSelectScroll;
   if(row>=0&&x>=45&&x<=915&&Math.abs(y-cy)<=52&&idx>=0&&idx<names.length&&onlineChosen===null){
     const other=onlineRole==='host'?onlineGuestPick:onlineHostPick;
     if(other===idx){onlineStatus('상대와 다른 캐릭터를 선택하세요.');return;}
     onlineChosen=idx;
     if(onlineRole==='host'){
       onlineHostPick=idx;if(onlineConn?.open)onlineConn.send({kind:'hostPick',index:idx});
       onlineStatus(onlineGuestPick===null?'내 캐릭터 선택 완료. 상대의 선택을 기다리는 중...':'상대 선택 확인 중...');tryStartOnlineMatch();
     }else if(onlineConn?.open){
       onlineConn.send({kind:'guestPick',index:idx});onlineStatus('캐릭터 선택 완료. 호스트가 전투를 시작합니다.');
     }
   }
 }
 else if(scene==='twoSelect'&&y>105&&y<460){
   const col=x<330?0:(x<630?1:2),row=Math.round((y+twoSelectScroll-164)/120),idx=row*3+col,cy=164+row*120-twoSelectScroll;
   if(row>=0&&x>=45&&x<=915&&Math.abs(y-cy)<=52&&idx>=0&&idx<names.length){
     if(twoFirst===null){twoFirst=idx;}
     else if(idx===twoFirst){twoFirst=null;twoSecond=null;}
     else{twoSecond=idx;beginTwoPlayer();}
   }
 }
 else if(scene==='simulationSelect'&&y>105&&y<460){
   const col=x<330?0:(x<630?1:2),row=Math.round((y+simSelectScroll-164)/120),idx=row*3+col,cy=164+row*120-simSelectScroll;
   if(row>=0&&x>=45&&x<=915&&Math.abs(y-cy)<=52&&idx>=0&&idx<names.length){
     if(simFirst===null){simFirst=idx;}
     else if(idx!==simFirst){simSecond=idx;beginSimulation();}
     else simFirst=null;
   }
 }
 else if(scene==='battle'&&gameMode==='simulation'&&y>=62&&y<=104&&x>=440&&x<548){
   simulationSpeedOpen=!simulationSpeedOpen;
 }
 else if(scene==='battle'&&gameMode==='simulation'&&simulationSpeedOpen&&y>=62&&y<=104&&x>=548&&x<800){
   const speedIndex=Math.floor((x-548)/63);
   simulationSpeed=[0.5,1,1.5,2][speedIndex]||simulationSpeed;
 }
 else if(scene==='battle'&&gameMode==='simulation'&&x>=810&&y>=62&&y<=110){end(F[0].hp>=F[1].hp?F[0]:F[1]);}
 else if(scene==='select'&&y>105&&y<460){const col=x<330?0:(x<630?1:2);const row=Math.round((y+selectScroll-164)/120);const idx=row*3+col;const cy=164+row*120-selectScroll;if(row>=0&&x>=45&&x<=915&&Math.abs(y-cy)<=52&&idx>=0&&idx<names.length){chosen=idx;selectedOpponent=null;scene='opponentMode';}}
 else if(scene==='opponentMode'&&y>205&&y<390){if(x<480){selectedOpponent=null;scene='difficulty';}else{opponentSelectScroll=0;scene='opponentSelect';}}
 else if(scene==='opponentSelect'&&y>=134&&y<=485){const available=names.map((_,i)=>i).filter(i=>i!==chosen);const col=x>=53&&x<=317?0:(x>=348&&x<=612?1:(x>=643&&x<=907?2:-1)),row=Math.floor((y+opponentSelectScroll-136)/126),slot=row*3+col,cardCenter=187+row*126-opponentSelectScroll;if(col>=0&&row>=0&&row<Math.ceil(available.length/3)&&slot>=0&&slot<available.length&&Math.abs(y-cardCenter)<=51){selectedOpponent=available[slot];scene='difficulty';}}
 else if(scene==='difficulty'){
   // Practice difficulty selection uses the same card layout as difficultyScreen.
   // Only the visible select buttons start a match; all four IDs map directly to AI logic.
   const picked=PRACTICE_DIFFICULTY_CARDS.find(q=>x>=q.x-76&&x<=q.x+76&&y>=365&&y<=405);
   if(picked){aiDifficulty=picked.id;begin(false,selectedOpponent);}
 }
 else if(scene==='result'&&y>410&&y<500){
   if(gameMode==='online'){
     if(x<320){recordsReturnScene='result';scene='records';}
     else if(x<640)requestOnlineReselect();
     else finishOnlineLobby();
   }else if(x<320){if(gameMode==='direct'||gameMode==='ranked')openMatchAnalysis('result');else{recordsReturnScene='result';scene='records';}}
   else if(x<640){if(gameMode==='simulation')simulationSelection();else if(gameMode==='twoPlayer')twoPlayerSelection();else if(gameMode==='ranked')beginRankedMatch(chosen);else selection();}
   else title();
 }
}
c.addEventListener('click',e=>{if(suppressNextClick){suppressNextClick=false;if(suppressClickTimer)clearTimeout(suppressClickTimer);suppressClickTimer=null;return;}unlockAudio();playSfx('button');handleCanvasClick(e);});

function move(f,x,y,speed,dt){let dx=x-f.x,dy=y-f.y,l=Math.hypot(dx,dy);if(l>2){f.x+=dx/l*speed*dt;f.y+=dy/l*speed*dt;}}
function retreatAlongArena(f,e,speed,dt){
 const dx=f.x-e.x,dy=f.y-e.y,dist=Math.hypot(dx,dy)||1;
 const qx=(f.x-arena.x)/arena.rx,qy=(f.y-arena.y)/arena.ry,q=qx*qx+qy*qy;
 let vx=dx/dist,vy=dy/dist;
 if(q>.62){
   let nx=qx/(arena.rx),ny=qy/(arena.ry),nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;
   const tx=-ny,ty=nx,step=speed*dt;
   const score=sign=>Math.hypot(f.x+tx*sign*step-e.x,f.y+ty*sign*step-e.y);
   const sign=score(1)>=score(-1)?1:-1;
   vx=tx*sign*.88-nx*.48;vy=ty*sign*.88-ny*.48;
 }
 const vl=Math.hypot(vx,vy)||1;f.x+=vx/vl*speed*dt;f.y+=vy/vl*speed*dt;
 const ax=(f.x-arena.x)/arena.rx,ay=(f.y-arena.y)/arena.ry,after=ax*ax+ay*ay;
 if(after>.91){const pull=(after-.91)*.9;f.x+=(arena.x-f.x)*pull;f.y+=(arena.y-f.y)*pull;}
}
function wander(f,dt){f.wt-=dt;if(f.wt<=0||Math.hypot(f.x-f.wx,f.y-f.wy)<15){f.wx=rand(300,660);f.wy=rand(190,390);f.wt=rand(1,2.3);}move(f,f.wx,f.wy,f.spd*.55,dt);}
function ring(f){
 // 경기장 밖으로 밀려나도 탈락하지 않는다. 경계에 닿으면 안쪽으로 되돌리고
 // 바깥쪽 넉백 속도만 반사해 캐릭터가 화면 밖으로 사라지지 않게 한다.
 if(!f)return;
 const qx=(f.x-arena.x)/arena.rx,qy=(f.y-arena.y)/arena.ry,q=qx*qx+qy*qy;
 const limit=.94;
 if(q>limit){
   const scale=Math.sqrt(limit/q);
   f.x=arena.x+(f.x-arena.x)*scale;
   f.y=arena.y+(f.y-arena.y)*scale;
   if(f.knock>0){
     // 타원형 경기장 경계의 바깥쪽 법선 방향으로 넉백을 반사한다.
     let nx=(f.x-arena.x)/(arena.rx*arena.rx),ny=(f.y-arena.y)/(arena.ry*arena.ry);
     const nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;
     const outward=(f.nx||0)*nx+(f.ny||0)*ny;
     if(outward>0){
       f.nx=((f.nx||0)-1.35*outward*nx)*.62;
       f.ny=((f.ny||0)-1.35*outward*ny)*.62;
       f.knock=Math.min(f.knock,.22);
     }
   }
 }
}
// 기본 공격 버튼을 누르고 있는 준비 상태는 실제 타격이 아니다.
// 쉬움은 기존처럼 준비 동작에도 반응하고, 보통은 실제 사거리 안에서
// 상대가 자신을 정확히 겨누는 경우에만 위협으로 본다. 어려움 이상은
// 버튼을 누른 상태만으로 방어·대시를 소모하지 않고, 실제 공격 실행 시
// attack()의 정렬/사거리 판정에 따라 대응한다. 특수 공격 준비는 기존 판정을 유지한다.
function shouldTreatBasicAttackPrepAsThreat(defender,attacker,distanceNow,level){
 if(!attacker||!attacker.player||attacker.prep!=='attack')return true;
 if(level==='easy')return true;
 if(level==='normal'){
   const aimedAngle=Number.isFinite(attacker.facing)?attacker.facing:(Number.isFinite(attacker.aim)?attacker.aim:0);
   const angleToDefender=Math.atan2(defender.y-attacker.y,defender.x-attacker.x);
   const aimError=Math.abs(angleDiff(aimedAngle,angleToDefender));
   const actualReach=(Number(attacker.range)||0)+(Number(attacker.r)||0)+(Number(defender.r)||0)+10;
   return distanceNow<=actualReach&&aimError<.42;
 }
 return false;
}

function updateHardcoreMemory(f,e,dt){
 // Hard-core observes the opponent's actual combat choices. This only informs action selection;
 // it never changes the fighter's movement, attack speed, damage, or cooldowns.
 const keys=['attack','special','guard','approach','retreat','attackEvents','specialEvents','guardEvents','dashEvents'];
 if(!f.hcMemory)f.hcMemory={};
 const m=f.hcMemory,decay=Math.exp(-dt/7);
 for(const k of keys)m[k]=(Number.isFinite(m[k])?m[k]:0)*decay;
 f.hcObserveTimer=(f.hcObserveTimer||0)-dt;
 const dist=distance(f,e),warning=!e.player&&e.aiState==='warning';
 const actualAttack=(e.prep==='attack'&&!e.player)||(!e.player&&warning&&e.aiType==='attack')||(Number(e.attackAnim)||0)>.10;
 const state=e.guard>0?'guard':((e.evadeTimer||0)>0?'dash':((e.prep==='special'||(warning&&e.aiType==='special'))?'special':(actualAttack?'attack':'idle')));
 if(state!==f.hcLastObservedState){
   if(state==='attack')m.attackEvents++;
   else if(state==='special')m.specialEvents++;
   else if(state==='guard')m.guardEvents++;
   else if(state==='dash')m.dashEvents++;
   f.hcLastObservedState=state;
 }
 if(f.hcObserveTimer<=0){
   f.hcObserveTimer=.10;
   if(state==='attack')m.attack++;
   else if(state==='special')m.special+=1.25;
   else if(state==='guard')m.guard++;
   else if(state==='dash')m.dash+=.8;
   if(Number.isFinite(f.hcLastDistance)){
     const delta=dist-f.hcLastDistance;
     if(delta<-6)m.approach+=.7;
     else if(delta>6)m.retreat+=.7;
   }
   f.hcLastDistance=dist;
 }
 const total=Math.max(.001,m.attack+m.special+m.guard+m.approach+m.retreat+m.dash);
 const events=Math.max(.1,m.attackEvents+m.specialEvents+m.guardEvents+m.dashEvents);
 return {
   aggression:(m.attack+m.special)/total,
   guarding:m.guard/total,
   approaching:m.approach/total,
   retreating:m.retreat/total,
   dashing:m.dash/total,
   attackRate:m.attackEvents/events,
   specialRate:m.specialEvents/events,
   guardRate:m.guardEvents/events,
   dashRate:m.dashEvents/events,
   dist
 };
}
function hardcoreAbilityOpportunity(f,e,d,normalReach,specialReach,profile){
 // Read-only strategic scoring. The original skill handlers remain the sole authority for
 // activation, cooldown, wind-up, range, damage, recovery and hit resolution.
 if(!f||!e)return {valid:false,bonus:0};
 const selfHp=f.hp/Math.max(1,f.max);
 const guarding=e.guard>0;
 const recovering=e.knock>.06||e.aiState==='recover'||e.attackAnim>.10;
 const charging=!!e.prep||(!e.player&&e.aiState==='warning');
 const longCharge=charging&&e.aiType==='special'&&[0,3,4,6,11].includes(e.i);
 const defenseSpent=(e.cdD>0&&!guarding)||e.hackLock>0;
 const attackThreat=((e.prep==='attack'&&!e.player)||(!e.player&&e.aiState==='warning'&&e.aiType==='attack')||(Number(e.attackAnim)||0)>.10);
 const closeThreat=attackThreat&&d<normalReach+125;
 const guardHabit=Number(profile?.guardRate)||0;
 const dashHabit=Number(profile?.dashRate)||0;
 const retreatHabit=Number(profile?.retreating)||0;
 const approachHabit=Number(profile?.approaching)||0;
 const enemyCanDash=(e.cdDash||0)<=0&&(e.evadeTimer||0)<=0;
 const enemyOffBalance=recovering||e.knock>.15||e.fallen;
 const opponentPredictable=guardHabit>.25||dashHabit>.25||retreatHabit>.25||approachHabit>.30;
 let valid=false,bonus=0;
 switch(f.i){
  case 0: // 박정서: existing DNA area attack; avoid committing at point-blank danger.
   valid=d<=specialReach+18;
   bonus=(recovering?38:0)+(e.knock>.18?20:0)+(longCharge?25:0)+(d>250?14:0)
     +(!enemyCanDash?12:0)+(dashHabit>.26?14:0)
     -(closeThreat?26:0)-(retreatHabit>.48?8:0);
   break;
  case 1: // 문진우: existing gene-edit strike.
   valid=d<=specialReach+18;
   bonus=(recovering?35:0)+(defenseSpent?30:0)+(guarding?18:0)
     +(guardHabit>.22&&!guarding?20:0)+(enemyOffBalance?8:0);
   break;
  case 2: // 최마래: existing rush and three-hit combo.
   valid=d<=specialReach+18;
   bonus=(recovering?42:0)+(defenseSpent?32:0)+(guarding?26:0)
     +(guardHabit>.22?16:0)+(d>125?10:0)-(dashHabit>.48?14:0);
   break;
  case 3: // 정주환: existing charged capital wave.
   valid=d<=specialReach+18;
   bonus=(recovering?38:0)+(longCharge?28:0)+(d>250?22:0)
     +(!enemyCanDash?12:0)+(dashHabit>.26?12:0)-(closeThreat?30:0);
   break;
  case 4: // 김민성: existing 3-second hack. Prefer safe starts and defense-heavy targets.
   valid=d<=specialReach+18;
   bonus=(guarding?48:0)+(defenseSpent?28:0)+(guardHabit>.18?30:0)
     +(recovering?18:0)+(e.cdD>0?12:0)-(closeThreat?22:0);
   break;
  case 5: // 이승용: existing potion; use proactively while preserving its random outcome.
   valid=d<=specialReach+18;
   bonus=(selfHp<.62?48:(selfHp<.80?34:(selfHp<.92?16:0)))
     +(recovering?28:0)+(d>190?20:0)+(defenseSpent?10:0)-(closeThreat?16:0);
   break;
  case 6: // 최중호: existing teleport and four-banknote sequence.
   valid=d<=850;
   bonus=(d>250?38:0)+(recovering?34:0)+(defenseSpent?32:0)
     +(guardHabit>.20?24:0)+(dashHabit>.26?14:0)-(closeThreat?28:0);
   break;
  case 7: // 송시율: keep the original 58..168 range and unguarded-target condition.
   valid=d>=58&&d<=168&&!guarding&&(e.cdDash>0||dashHabit<.22);
   bonus=(recovering?44:0)+(defenseSpent?30:0)+(e.knock>.12?22:0)
     +(e.cdDash>0?18:0)+(dashHabit<.18?10:0)-(dashHabit>.38?18:0);
   break;
  case 9: // 허영재: keep the existing 390-unit max special range.
   valid=d<=390;
   bonus=(recovering?40:0)+(longCharge?26:0)+(d>180?24:0)
     +(guarding&&e.guard<.55?10:0)+(defenseSpent?12:0)
     +(dashHabit>.26?12:0)-(closeThreat?22:0);
   break;
  case 10: // 박찬우: existing doping trigger and cooldown remain unchanged.
   valid=(f.dopingTimer||0)<=0;
   bonus=(selfHp<.85?34:(selfHp<.96?20:12))+(recovering?12:0)+(d<300?12:0)
     +(enemyOffBalance?8:0);
   break;
  case 11: // 문태영: delayed area construction, best used against recovering or predictable opponents.
   valid=d<=360;
   bonus=(recovering?32:0)+(defenseSpent?20:0)+(guarding?12:0)
     +(opponentPredictable?16:0)+(d>120?10:0)-(closeThreat?10:0);
   break;
  case 12: // 이재유: close enough to trap the opponent in the Sonic orbit.
   valid=d<=290&&!e.sonicLockedBy&&(!guarding||e.cdD>0||recovering);
   bonus=(recovering?34:0)+(defenseSpent?20:0)+(d<205?26:0)+(e.cdD>0?22:0)+(guardHabit>.25?14:0)-(guarding?28:0);
   break;
  case 13: // 김현서: repeated low-damage catalyst orbs; favor a clear firing lane and spent defense.
   valid=d<=620;
   bonus=(recovering?24:0)+(defenseSpent?24:0)+(guarding?8:0)+(d>150?12:0)+(enemyOffBalance?10:0);
   break;
  default:
   valid=false;
 }
 if(opponentPredictable&&valid)bonus+=6;
 return {valid,bonus};
}
function chooseHardcoreAction(f,e,d,normalReach,specialReach,profile){
 // Hard-core selects better moments for the game's existing attacks and specials.
 // This function never moves a fighter or changes an attack's timing, range, damage, or cooldown.
 const hp=f.hp/Math.max(1,f.max),enemyHp=e.hp/Math.max(1,e.max);
 const enemyGuarding=e.guard>0;
 const enemyRecovering=e.knock>.06||e.aiState==='recover'||e.attackAnim>.10;
 const warning=!e.player&&e.aiState==='warning';
 const enemyAttack=(e.prep==='attack'&&!e.player)||(warning&&e.aiType==='attack')||(Number(e.attackAnim)||0)>.10;
 const enemySpecial=e.prep==='special'||(warning&&e.aiType==='special');
 const longEnemyCharge=enemySpecial&&[0,3,4,6].includes(e.i);
 const enemyDefenseUnavailable=(e.cdD>0&&!enemyGuarding)||e.hackLock>0||e.knock>.06;
 const enemyOffenseSpent=(e.cdA>.15&&e.cdS>.15&&!enemyAttack&&!enemySpecial);
 const closeThreat=enemyAttack&&d<normalReach+125;
 const incoming=projectiles.some(p=>p.target===f&&!p.hit&&(p.potion||p.ancientAxe||p.banknote||p.moneyWave||(p.chemOrb&&p.willHit)))||(e.i===9&&!!incomingYoungjaePillar(e,f));
 const tendency=profile||{guarding:0,retreating:0,approaching:0,aggression:.5,attackRate:0,specialRate:0,guardRate:0,dashRate:0};
 const canAct=!f.prep&&!f.fallen&&f.knock<=0&&!f.cashBurst&&!f.marare&&!f.pillarCast&&!f.summonCast&&!f.architectCast&&!(f.summon&&f.summon.hp>0);
 const inNormal=d<=normalReach+16;
 const normalImpactDelay=.30; // same difficult-AI attack wind-up
 const guardExpiresForNormal=enemyGuarding&&e.guard<=normalImpactDelay+.035;
 const guardBlocksNormal=enemyGuarding&&!guardExpiresForNormal;
 const targetEvadesNormal=(e.evadeTimer||0)>normalImpactDelay+.015;
 let attackScore=-Infinity,specialScore=-Infinity,kit={valid:false,bonus:0};

 // The AI recognizes punish windows: guard cooldown, hit-stun, recovery, and long charge moves.
 if(canAct&&f.cdA<=0&&inNormal&&!targetEvadesNormal){
   // Existing attack() consumes an active one-hit guard on contact. The planner must
   // therefore recognize a guarded opponent as a useful guard-break opportunity,
   // rather than waiting passively for the guard timer to expire.
   attackScore=70
     +(enemyRecovering?38:0)
     +(enemyDefenseUnavailable?24:0)
     +(enemyOffenseSpent?12:0)
     +(enemyHp<.18?10:0)
     +(longEnemyCharge&&d<normalReach+65?18:0)
     +(enemyAttack&&d<normalReach+55?12:0)
     +(enemyGuarding?25:0)
     +(enemyGuarding&&e.guard<=normalImpactDelay+.035?12:0)
     +(tendency.guardRate>.30&&!enemyGuarding?8:0)
     +(tendency.retreating>.30&&d<normalReach+10?5:0);
 }

 if(canAct&&f.cdS<=0&&f.i!==8){
   kit=hardcoreAbilityOpportunity(f,e,d,normalReach,specialReach,tendency);
   if(kit.valid){
     const longCommit=[0,3,4,6,11,12].includes(f.i);
     const windup=f.i===11?ARCHITECT_CAST_DURATION:(f.i===12?1.0:(f.i===7?1:(longCommit?3:.42)));
     const guardPersists=enemyGuarding&&e.guard>windup+.04;
     specialScore=94
       +(enemyRecovering?38:0)
       +(enemyDefenseUnavailable?24:0)
       +(enemyOffenseSpent?12:0)
       +(tendency.guarding*16)
       +(tendency.retreating*8)
       +(enemyHp<.18?8:0)
       +kit.bonus;
     if(e.cdD>0&&!enemyGuarding)specialScore+=16;
     if(guardPersists&&f.i!==2&&f.i!==4)specialScore-=46;
     if(longCommit&&!enemyRecovering&&!enemyDefenseUnavailable)specialScore-=24;
     if(longCommit&&(closeThreat||incoming))specialScore-=28;
     if(enemyAttack&&d<normalReach+55&&!longCommit)specialScore+=8;
     if(longEnemyCharge&&d<normalReach+65)specialScore+=8;
     if(f.i===0||f.i===3)specialScore+=(d>220?20:-16)+(enemyDefenseUnavailable?10:0);
     if(f.i===2)specialScore+=(d>125?12:0)+(enemyRecovering?8:0);
     if(f.i===4)specialScore+=(enemyRecovering||enemyDefenseUnavailable?28:8)-(closeThreat?12:0);
     if(f.i===5)specialScore+=(d>170?18:0)+(enemyRecovering?14:0)+(hp<.80?10:0);
     if(f.i===6)specialScore=Math.max(specialScore, (closeThreat||incoming)?74:(104+(d>230?12:0)+(enemyRecovering?8:0)));
     if(f.i===7)specialScore+=(enemyRecovering?20:0)+(e.cdD>0?14:0);
     if(f.i===9)specialScore+=(enemyRecovering?22:0)+(d>160?12:0)+(enemyDefenseUnavailable?8:0);
     if(f.i===10)specialScore=102+(hp<.65?12:0)+(enemyRecovering?6:0)+kit.bonus;
     if(f.i===11)specialScore+=(enemyRecovering?18:0)+(enemyDefenseUnavailable?12:0)+(d>150?8:0);
     if(f.i===12)specialScore+=(enemyRecovering?28:0)+(enemyDefenseUnavailable?22:0)+(d<205?18:-12)+(e.cdD>0?12:0)-(enemyGuarding?30:0);
     if(f.i===13)specialScore+=(enemyRecovering?14:0)+(enemyDefenseUnavailable?20:0)+(d>160?8:0);
     if(f.i===1)specialScore+=(enemyRecovering?16:0)+(e.cdD>0?12:0);
     if(f.i===7&&enemyGuarding)specialScore=-Infinity;
   }
 }

 // Guarded opponents are not an automatic reason to wait: an existing normal hit
 // can break their one-hit guard without changing the hit/damage rules.
 const strongKitWindow=kit.valid&&(kit.bonus>=24||enemyRecovering||enemyDefenseUnavailable);
 if(Number.isFinite(specialScore)&&(specialScore>=attackScore+2||(strongKitWindow&&specialScore>=attackScore-12)))return 'special';
 if(attackScore>-Infinity)return 'attack';
 return 'wait';
}
const fighterCountdownKeys=['guard','chemGuardWindow','cdA','cdD','cdS','cdDash','evadeTimer','turnLock','flash','warning','knock','damageT','attackAnim'];
function updateOne(f,e,dt){
 // Character identity is immutable: never let a restored/transient skill snapshot change another fighter's kit.
 if(Number.isInteger(f.characterId)&&f.characterId>=0&&f.characterId<names.length&&f.i!==f.characterId){f.i=f.characterId;f.name=names[f.characterId];f.color=colors[f.characterId];}
 const moveStartX=f.x,moveStartY=f.y;
 const level=f.aiLevel||aiDifficulty;
 const extreme=level==='extreme';
 const impossible=level==='impossible';
 const noTelegraph=extreme||impossible;
 const hardcore=level==='hardcore'||extreme||impossible;
 // Grand Master / Impossible recovers action cooldowns about 8% faster. All other AI cooldowns stay unchanged.
 const cooldownRate=(!f.player&&impossible)?1.08:1;

   // Charged special attacks persist through ordinary hit-stun.
  if(f.i===3&&!f.player&&f.aiType==='special'&&f.aiState==='warning'&&e.fallen){
   f.aiState='idle';f.aiType='attack';f.warning=0;f.aiTimer=rand(.45,.8);
 }
 const chemGuardWindowWasActive=(Number(f.chemGuardWindow)||0)>0;
 for(let k=0;k<fighterCountdownKeys.length;k++){
  const key=fighterCountdownKeys[k];
  const isActionCooldown=key==='cdA'||key==='cdD'||key==='cdDash'||key==='cdS';
  f[key]=Math.max(0,f[key]-dt*(isActionCooldown?cooldownRate:1));
 }
 if(chemGuardWindowWasActive&&f.chemGuardWindow<=0){f.chemGuardWindow=0;f.chemGuardHits=0;}
 // 익스트림과 불가능 AI는 공격 예고 UI를 표시하지 않는다. 내부 준비 시간과 캐릭터 고유 준비 동작은 유지한다.
 if(!f.player&&noTelegraph)f.warning=0;
 if(f.guard<=0)f.aiBillGuardTarget=null;
 if(f.fallen)return;
 if(f.i===11&&f.architectCast){updateArchitectSpecial(f,e,dt);ring(f);return;}
 if((f.characterId??f.i)===12&&f.sonicRush){updateSonicRush(f,e,dt);ring(f);return;}
 if(f.i===13&&f.chemicalBurst)updateChemicalBurst(f,e,dt);
 if(f.sonicLockedBy){f.turnLock=999;ring(f);return;}
 if(f.i===8){
   sanitizeCharacterSkillState(f,F.indexOf(f));
   // 조영신 AI는 전용 시간 역행 판단만 사용한다. 일반 특수 경고/후속 단계는 즉시 폐기한다.
   if(!f.player&&f.aiType==='special'){
     f.aiType='attack';f.aiState='idle';f.aiTimer=Math.max(.18,Number(f.aiTimer)||0);f.warning=0;f.prep=null;
   }
 }
 // 허영재는 석주가 솟아오르고 돌진하는 핵심 동작 중에만 공격 동작을 유지한다.
 // 석주가 부서진 뒤에는 후속 도끼 발사를 기다리는 동안에도 이동을 허용한다.
 if(f.i===9&&f.pillarCast){
   const pillarPhase=f.pillarCast.phase;
   if(pillarPhase==='rise'||pillarPhase==='rush'){
     if(f.prep==='special'||f.pillarCast.ai){
       f.knock=0;f.nx=0;f.ny=0;f.evadeTimer=0;
       retreatAlongArena(f,e,f.spd*.42,dt);
     }
     ring(f);return;
   }
 }
 // 송시율 AI의 1초 준비는 피격 경직 중에도 진행되며, 준비가 끝나면 공격을 실행한다.
 if(!f.player&&f.i===7&&f.aiType==='special'&&f.aiState==='warning'&&f.knock>0){
   f.aiTimer=Math.max(0,(f.aiTimer||0)-dt);
   f.siyulPrepTimer=clamp(1-f.aiTimer,0,1);
   if(f.aiTimer<=0&&!e.fallen){
     const strikeAngle=Number.isFinite(f.siyulAim?.angle)?f.siyulAim.angle:predictSiyulAimAngle(f,e,.06);
     executeSiyulStrike(f,e,strikeAngle);
     f.aiState='recover';f.aiType='attack';f.aiTimer=.76;f.warning=0;f.siyulAim=null;
   }
 }
 if(!f.player&&f.i===7&&f.aiType==='special'&&f.aiState==='warning'&&e.fallen){
   f.aiState='recover';f.aiType='attack';f.aiTimer=rand(.30,.46);f.warning=0;f.siyulAim=null;f.siyulPrepTimer=0;f.damage='CANCEL';f.damageT=.55;
 }
 const dx=e.x-f.x,dy=e.y-f.y,d=Math.hypot(dx,dy)||1;
 // updateOne 전체에서 공유하는 상대의 공격 준비 상태.
 // 하드코어 회복 단계에서 선언되지 않은 변수를 참조해 전투 루프가 멈추던 문제를 수정.
 const enemyMoneyWindup=e.i===6&&!!e.cashBurst&&e.cashBurst.phase==='charging';
 const enemyPreparing=((!!e.prep||(!e.player&&e.aiState==='warning')||(e.i===11&&!!e.architectCast))&&!enemyMoneyWindup);
 const desiredAngle=Math.atan2(dy,dx);
 if(f.i===8&&!f.player&&!timeRewind.active&&f.cdS<=0&&f.knock<=0&&!f.prep){
   f.rewindEvalTimer=(f.rewindEvalTimer||0)-dt;
   if(f.rewindEvalTimer<=0){f.rewindEvalTimer=.24;const target=findBestAIRewindTarget(F.indexOf(f),((f.aiLevel||aiDifficulty)==='hardcore'||(f.aiLevel||aiDifficulty)==='extreme'||(f.aiLevel||aiDifficulty)==='impossible'));if(target>=0){startTimeRewind(F.indexOf(f),true,target);return;}}
 }
 // 조영신은 시간 역행 전용 발동만 허용한다. 공통 AI 특수 경고가 복원되면 그 프레임에 폐기한다.
 if(f.i===8&&!f.player&&f.aiType==='special'&&f.aiState==='warning'&&!timeRewind.active){
   f.aiType='attack';f.aiState='idle';f.aiTimer=.22;f.warning=0;f.prep=null;
   f.dnaCharge=0;f.hackCharge=0;f.powerCharge=0;f.cashBurst=null;f.summonCast=null;
   ring(f);return;
 }
 if(f.i===9&&!f.player&&f.aiType==='special'&&f.aiState==='warning'&&!f.pillarCast){
   f.aiType='attack';f.aiState='idle';f.aiTimer=.18;f.warning=0;f.prep=null;
   startYoungjaePillar(f,e,true);ring(f);return;
 }
 if((f.turnLock||0)<=0&&!(f.i===7&&f.prep==='special')){f.aim=desiredAngle;f.facing=desiredAngle;}
 // 불가능은 기존 하드코어 전략과 방어 판단을 그대로 사용한다.
 const hcProfile=(!f.player&&hardcore)?updateHardcoreMemory(f,e,dt):null;
 const defenseChance=level==='easy'?.12:(level==='normal'?.34:(level==='hard'?.70:(level==='hardcore'?.84:(level==='extreme'?.90:(level==='impossible'?.94:.70)))));

 if(!f.player){
   // 해킹당한 동안에는 방어 상태를 강제로 해제합니다.
   if((f.hackLock||0)>0){f.guard=0;f.aiDefendChecked=true;}
   // 상대의 기본 공격 준비 신호는 난이도별 신뢰도에 따라 위협으로 분류합니다.
   const enemyAIWarning=!e.player&&e.aiState==='warning';
   const playerBasicPrepThreat=shouldTreatBasicAttackPrepAsThreat(f,e,d,level);
   const enemyDopingWindup=e.i===10&&(!!e.prep||enemyAIWarning);
   // 도핑은 상대를 공격하지 않는 자기 강화이므로 방어 위협으로 취급하지 않는다.
   // 이승용 특수기는 회복/피해가 무작위이므로 준비 동작만 보고 방어하지 않는다.
   // 실제 피해 포션 투사체가 자신을 향해 날아올 때만 위협으로 판단한다.
   const incomingDamagePotion=projectiles.find(p=>p.potion&&p.target===f&&!p.hit);
   const incomingBanknote=chooseIncomingBanknote(f);
   const incomingAncientAxe=projectiles.find(p=>p.ancientAxe&&p.target===f&&projectileNearTarget(p,f,19));
   const incomingChemicalOrb=projectiles.find(p=>p.chemOrb&&p.willHit&&p.target===f&&!p.hit&&projectileNearTarget(p,f,25));
   const incomingPillar=e.i===9?incomingYoungjaePillar(e,f):null;
   const enemyPotionWindup=(e.i===5&&(e.prep==='special'||(e.potionPending&&e.potionPending.target===f)||(!e.player&&e.aiState==='warning'&&e.aiType==='special')));
   const enemyArchitectBuild=e.i===11&&!!e.architectCast;
   const prepThreat=!!e.prep&&(!(e.player&&e.prep==='attack')||playerBasicPrepThreat);
   const enemyThreat=((prepThreat||enemyAIWarning||enemyArchitectBuild)&&!enemyPotionWindup&&!enemyMoneyWindup&&!enemyDopingWindup)||!!incomingDamagePotion||!!incomingBanknote||!!incomingAncientAxe||!!incomingChemicalOrb||!!incomingPillar;
   // Dash is reserved for ordinary attacks. A player's held basic-attack button is
   // only a feint/prepare signal above the difficulty threshold, never a confirmed swing.
   // Special attacks are deliberately never evaded with dash.
   const normalAttackThreat=!enemyMoneyWindup&&((e.prep==='attack'&&(!(e.player)||playerBasicPrepThreat))||(enemyAIWarning&&e.aiType==='attack'));
   const dashChance=level==='easy'?.035:(level==='normal'?.12:(hardcore?clamp(.82+(hcProfile?.attackRate||0)*.08,.82,.90):.22));
   const dashWindow=level==='easy'?.06:(level==='normal'?.11:(hardcore?clamp(.15+(hcProfile?.attackRate||0)*.02,.15,.17):.17));
   const incomingAngle=angleTo(e,f);
   const aimError=Math.abs(angleDiff(Number.isFinite(e.aim)?e.aim:e.facing,incomingAngle));
   const threatReach=e.range+e.r+f.r+34;
   const dashReady=((e.prep==='attack'&&(!(e.player)||playerBasicPrepThreat))||(enemyAIWarning&&e.aiType==='attack'&&e.aiTimer<=dashWindow))&&d<=threatReach+18&&aimError<.78;
   if(!normalAttackThreat)f.aiDashChecked=false;
   else if(dashReady&&!f.aiDashChecked&&f.cdDash<=0&&f.evadeTimer<=0&&f.guard<=0&&(e.hackLock||0)<=0){
     f.aiDashChecked=true;
     if(Math.random()<dashChance)startDash(f,e,'ai');
   }
   if(hardcore){if(enemyThreat&&!f.aiDefendChecked&&!f.hcReactPending){f.hcReactTimer=rand(level==='hardcore'?.09:(level==='extreme'?.07:.05),level==='hardcore'?.14:(level==='extreme'?.11:.08));f.hcReactPending=true;}if(enemyThreat&&f.hcReactPending)f.hcReactTimer=Math.max(0,(f.hcReactTimer||0)-dt);if(!enemyThreat){f.hcReactTimer=0;f.hcReactPending=false;}}
   if(!enemyThreat)f.aiDefendChecked=false;
   else if((e.hackLock||0)<=0&&!f.aiDefendChecked&&f.cdD<=0&&f.guard<=0&&f.knock<=0&&(f.evadeTimer||0)<=0){
     let ready=false,threatRange=f.range+f.r+e.r+42;
     if(incomingDamagePotion){
       const remaining=Math.max(0,incomingDamagePotion.maxDistance-incomingDamagePotion.traveled);
       ready=remaining<=incomingDamagePotion.speed*(hardcore?.30:(level==='hard'?.24:(level==='normal'?.19:.14)));
       threatRange=9999;
     }else if(incomingBanknote){
       const remaining=Math.max(0,(f.x-incomingBanknote.x)*incomingBanknote.dx+(f.y-incomingBanknote.y)*incomingBanknote.dy);
       ready=remaining<=incomingBanknote.speed*(hardcore?.34:(level==='hard'?.30:(level==='normal'?.25:.20)));
       threatRange=9999;
     }else if(incomingAncientAxe){
       const remaining=Math.max(0,(f.x-incomingAncientAxe.x)*incomingAncientAxe.dx+(f.y-incomingAncientAxe.y)*incomingAncientAxe.dy);
       ready=remaining<=incomingAncientAxe.speed*(hardcore?.48:(level==='hard'?.44:(level==='normal'?.38:.30)));
       threatRange=9999;
     }else if(incomingChemicalOrb){
       const remaining=Math.max(0,(f.x-incomingChemicalOrb.x)*incomingChemicalOrb.dx+(f.y-incomingChemicalOrb.y)*incomingChemicalOrb.dy);
       ready=remaining<=incomingChemicalOrb.speed*(hardcore?.32:(level==='hard'?.27:(level==='normal'?.22:.17)));
       threatRange=9999;
     }else if(incomingPillar){
       // 석주는 맞고 후속 도끼를 방어하도록 방어 쿨타임을 보존한다.
       ready=false;
       threatRange=9999;
     }else if(e.prep==='special'&&e.i===0){
       // DNA 장판은 넓은 범위이므로 충전 막바지에 미리 방어합니다.
       const charge=e.dnaCharge||0;
       ready=charge>=(level==='easy'?2.82:(level==='normal'?2.72:2.58));
       threatRange=245;
     }else if(e.prep==='special'&&e.i===3){
       const charge=e.powerCharge||0;
       ready=charge>=(level==='easy'?2.82:(level==='normal'?2.72:2.58));
       threatRange=390;
     }else if(e.prep==='special'&&e.i===7){
       ready=(e.siyulPrepTimer||0)>=.86;
       threatRange=190;
     }else if(e.prep){
       ready=true;
       threatRange=f.range+f.r+e.r+55;
     }else if(enemyArchitectBuild){
       const remaining=Math.max(0,e.architectCast.duration-e.architectCast.elapsed);
       const inside=Math.hypot(f.x-e.architectCast.x,f.y-e.architectCast.y)<=ARCHITECT_CAST_RADIUS+f.r;
       ready=inside&&remaining<=(hardcore?.27:(level==='normal'?.22:.18));
       threatRange=inside?9999:0;
     }else if(enemyAIWarning){
       // AI 경고 동작은 aiTimer로 타격 시점을 계산합니다.
       const special=e.aiType==='special';
       const isHackWindup=special&&e.i===4;
  // 해킹은 3초 충전이 끝나기 직전에 방어 타이밍을 맞춘다.
  // 난이도별 방어 지속시간 안에 충격이 들어오도록 판정 시점을 조정한다.
  const reactionWindow=isHackWindup
   ?(hardcore?clamp(1.02+(hcProfile?.specialRate||0)*.02,1.02,1.04):(level==='hard'?.82:(level==='normal'?.66:.48)))
   :(hardcore?(special?clamp(.30+(hcProfile?.specialRate||0)*.06,.30,.36):clamp(.42+(hcProfile?.attackRate||0)*.06,.42,.48)):(level==='hard'?.24:.14));
       ready=e.aiTimer<=reactionWindow;
       threatRange=special?(e.i===0?245:(e.i===3?390:180)):(f.range+f.r+e.r+48);
     }
     if(ready&&d<=threatRange&&(!hardcore||(f.hcReactTimer||0)<=0)){
       const isHackWarning=enemyAIWarning&&e.i===4&&e.aiType==='special';
       const youngjaeDefenseChance=incomingPillar
         ?(level==='easy'?.54:(level==='normal'?.80:(level==='hard'?.91:(level==='hardcore'?.88:(level==='extreme'?.92:(level==='impossible'?.95:.91))))))
         :(incomingAncientAxe?(level==='easy'?.44:(level==='normal'?.62:(level==='hard'?.72:(level==='hardcore'?.80:(level==='extreme'?.85:(level==='impossible'?.90:.72)))))):null);
       const billDefenseChance=incomingBanknote?Math.max(defenseChance,level==='easy'?.18:(level==='normal'?.62:(level==='hard'?.82:(level==='hardcore'?.88:(level==='extreme'?.92:(level==='impossible'?.95:.82)))))):(youngjaeDefenseChance??defenseChance);
       if(Math.random()<billDefenseChance){
         f.aiDefendChecked=true;f.aiBillGuardTarget=incomingBanknote||null;
         const impactWait=incomingPillar?incomingPillar.timeToImpact:(incomingAncientAxe?Math.max(0,((f.x-incomingAncientAxe.x)*incomingAncientAxe.dx+(f.y-incomingAncientAxe.y)*incomingAncientAxe.dy)/incomingAncientAxe.speed):0);
         f.chemGuardHits=0;f.chemGuardWindow=0;f.guard=incomingPillar?clamp(impactWait+.18,.68,1.55):(incomingAncientAxe?clamp(impactWait+.16,.58,1.05):((hardcore||level==='hard')?.95:(level==='normal'?.78:.62)));playSfx('defend',f.i);
         f.cdD=2.0;
       }else if(!isHackWarning){
         // 일반 공격은 기존처럼 한 번만 방어 판정을 한다.
         // 해킹은 충전 시간이 길고 마지막 순간까지 대응할 수 있으므로
         // 방어에 실패하면 다음 프레임에 다시 판단한다.
         f.aiDefendChecked=true;
       }
     }
   }
 }

 if(f.i===6&&f.cashBurst&&(f.cashBurst.phase==='charging'||f.cashBurst.phase==='firing')&&f.knock<=0){ring(f);return;}
 if(f.i===2&&f.marare){updateMarare(f,e,dt);ring(f);return;}
 if(f.knock>0){
   f.evadeTimer=0;f.x+=f.nx*dt;f.y+=f.ny*dt;
  }else if(f.evadeTimer>0){
   f.x+=f.evadeVx*dt;f.y+=f.evadeVy*dt;
  }else if(f.prep){
   if(f.i===7&&f.prep==='special'){ /* 정밀 찌르기 준비 중에는 제자리에서 3초간 집중한다. */ }
   else if(f.player&&f.i===0&&f.prep==='special'){
     // Automatically retreat from the opponent while charging DNA.
     const retreatSpeed=f.spd*1.08;
     retreatAlongArena(f,e,retreatSpeed,dt);
   }else if(f.i===3&&f.prep==='special'){if(e.fallen)cancelCapitalCharge(f);else if(f.knock<=0)retreatAlongArena(f,e,f.spd*1.08,dt);}else if(f.i===4&&f.prep==='special'){
     // Kim Min-seong slowly backs away while locking onto the opponent.
     retreatAlongArena(f,e,f.spd*.38,dt);
   }else if(f.i===6&&f.cashBurst){ /* 지폐 충전 중 정지 */ }
   else if(d>f.range*.82)move(f,e.x,e.y,f.spd*.92,dt);
 }else if(f.summonCast){
   /* 소환 준비 중에는 주문에 집중하며 위치를 유지한다. */
 }else if(f.player){
   wander(f,dt);
 }else{
   f.aiTimer-=dt;
   const normalReach=f.range+f.r+e.r;
   const specialReach=normalReach+18;
   const attackDistance=normalReach-5;
   const chaseScale=level==='easy'?.68:(level==='normal'?.88:1.12);
   const strafeScale=level==='easy'?.18:(level==='normal'?.28:.38);
   const specialChance=f.i===13?(level==='easy'?.20:(level==='normal'?.42:(level==='hard'?.60:(level==='hardcore'?.76:(level==='extreme'?.82:.86)))))
     :f.i===7
     ?(level==='easy'?.30:(level==='normal'?.60:(hardcore?.88:.82)))
     :f.i===12?(level==='easy'?.24:(level==='normal'?.48:(hardcore?.88:.78)))
     :f.i===11?(level==='easy'?.20:(level==='normal'?.46:(hardcore?.78:.68)))
     :f.i===9?(level==='easy'?.26:(level==='normal'?.54:(hardcore?.88:.78)))
     :(level==='easy'?.18:(level==='normal'?.42:(hardcore?clamp(.62+(hcProfile?.guarding||0)*.20-(hcProfile?.aggression||0)*.10,.48,.84):.72)));
   const thinkMin=level==='easy'?.38:(level==='normal'?.20:(hardcore?.025:.08));
   const thinkMax=level==='easy'?.62:(level==='normal'?.38:(hardcore?.065:.18));
   const attackWindup=level==='easy'?.62:(level==='normal'?.46:(level==='hard'?.30:(level==='hardcore'?.36:(level==='extreme'?.33:.30))));
   const specialWindup=(f.i===0||f.i===3)?3.0:(f.i===7?1.0:(level==='easy'?.72:(level==='normal'?.58:.42)));
   if(f.aiState==='warning'){
     // Aim continuously during wind-up; the hit check occurs at release.
     f.aim=desiredAngle;f.facing=desiredAngle;
     if(f.i===7&&f.aiType==='special'){
       const leadT=clamp((f.aiTimer||0)+.05,.06,.36);
       const aimAngle=predictSiyulAimAngle(f,e,leadT);
       f.aim=aimAngle;f.facing=aimAngle;f.siyulAim={active:true,angle:aimAngle};
       f.siyulPrepTimer=clamp(1-(f.aiTimer||0),0,1);
     }
     // 박정서 AI는 DNA 충전 중에도 가장자리에서 막히지 않도록 원형 경기장 경계를 따라 이동.
     if(f.aiType==='special'&&f.i===0)retreatAlongArena(f,e,f.spd*.72,dt);
     else if(f.aiType==='special'&&f.i===3)retreatAlongArena(f,e,f.spd*.72,dt);
     else if(f.aiType==='special'&&f.i===4){ retreatAlongArena(f,e,f.spd*.38,dt); }
     else if(f.aiType==='special'&&f.i===6){ /* 최중호 AI는 순간 이동 위치에서 장전 */ }
     else if(d>attackDistance)move(f,e.x,e.y,f.spd*(level==='easy'?.12:(level==='normal'?.22:.30)),dt);
     if(f.aiTimer<=0&&!(f.aiType==='special'&&(f.i===4||f.i===6))){
       if(f.aiType==='special'&&(f.characterId??f.i)===12){
         if(!startSonicRush(f,e,true)){f.prep=null;f.aiType='attack';f.aiState='idle';f.warning=0;f.aiTimer=.22;}
         else{f.aiState='recover';f.aiTimer=.82;f.warning=0;}
         ring(f);return;
       }
       if(f.aiType==='special'&&f.i===0)dnaStrike(f,e);
       else if(f.aiType==='special'&&f.i===2)startMarareAI(f,e);
       else if(f.aiType==='special'&&f.i===3)launchCapitalWave(f,e);
       else if(f.aiType==='special'&&f.i===5)throwPotion(f,e);
       else if(f.aiType==='special'&&f.i===7){
         // warning 중 마지막으로 계산한 예측 조준각을 실제 명중 판정에도 그대로 사용한다.
         const strikeAngle=Number.isFinite(f.siyulAim?.angle)?f.siyulAim.angle:predictSiyulAimAngle(f,e,.06);
         executeSiyulStrike(f,e,strikeAngle);
       }
       else if(f.aiType==='special'&&f.i===10){activateDoping(f);}
       else attack(f,e,f.aiType);
       f.aiState='recover';f.aiTimer=f.aiType==='special'?.76:.48;if(f.i===7)f.siyulAim=null;
     }
   }else if(f.aiState==='recover'){
     // 어려움/하드코어는 동일한 기존 회복 이동 규칙을 사용한다.
     if(d<105){
       const sideX=-Math.sin(desiredAngle)*f.aiSide,sideY=Math.cos(desiredAngle)*f.aiSide;
       move(f,f.x+sideX*75,f.y+sideY*75,f.spd*.42,dt);
     }else{
       move(f,e.x,e.y,f.spd*.52,dt);
     }
     if(f.aiTimer<=0){f.aiState='idle';f.aiTimer=rand(thinkMin,thinkMax);}
   }else{
     // 모든 AI 난이도는 동일한 추격/측면 이동 규칙을 사용한다.
     // 하드코어는 행동 선택만 더 정교하게 하며, 별도의 강제 이동 명령은 내리지 않는다.
     if(d>attackDistance){
       move(f,e.x,e.y,f.spd*chaseScale,dt);
     }else if(d<82){
       const sideX=-Math.sin(desiredAngle)*f.aiSide,sideY=Math.cos(desiredAngle)*f.aiSide;
       move(f,f.x+sideX*65,f.y+sideY*65,f.spd*strafeScale,dt);
     }else{
       const sideX=-Math.sin(desiredAngle)*f.aiSide,sideY=Math.cos(desiredAngle)*f.aiSide;
       move(f,f.x+sideX*30,f.y+sideY*30,f.spd*.20,dt);
     }
     f.aiDecision-=dt;
     if(f.aiDecision<=0){f.aiSide=Math.random()<.5?-1:1;f.aiDecision=rand(.55,1.05);}
     if(f.aiTimer<=0){
       if(hardcore){
         const plan=chooseHardcoreAction(f,e,d,normalReach,specialReach,hcProfile);
         f.hcPlan=plan;f.hcLastDecision=plan;f.hcDecisionAt=0;
         if(plan==='special'){
           if(f.i===13){startChemicalBurst(f,e,true);}
           else if(f.i===11){startArchitectSpecial(f,e,true);}
           else if((f.characterId??f.i)===12){if(!startSonicRush(f,e,true)){f.aiState='idle';f.aiType='attack';f.warning=0;f.aiTimer=.22;}}
           else if(f.i===10){activateDoping(f);f.aiState='recover';f.aiTimer=.32;}
           else if(f.i===9){startYoungjaePillar(f,e,true);}
           else if(f.i===8){
             // If the dedicated rewind evaluator found no worthwhile rewind, use a normal action instead.
             f.aiType='attack';f.aiState='idle';f.aiTimer=.22;f.warning=0;
           }
           else if(f.i===7){f.aiType='special';f.aiState='warning';f.aiTimer=1.0;f.warning=noTelegraph?0:f.aiTimer;f.siyulPrepTimer=0;f.siyulAim={active:true,angle:desiredAngle};}
           else{f.aiType='special';f.aiState='warning';f.aiTimer=(f.i===4||f.i===6)?3:specialWindup;f.warning=noTelegraph?0:f.aiTimer;if(f.i===6)startBanknoteBurst(f,e);}
         }else if(plan==='attack'){
           f.aiType='attack';f.aiState='warning';f.aiTimer=attackWindup;f.warning=noTelegraph?0:attackWindup;
         }else{
           // wait는 이동을 정지시키지 않는다. 위의 공통 이동 규칙은 매 업데이트 계속 적용된다.
           f.aiTimer=rand(thinkMin,thinkMax);
         }
       }else{
         const inNormal=d<=normalReach+16;
         const inSpecial=f.i===13?d<=620:((f.characterId??f.i)===12?d<=290:(f.i===11?d<=360:(f.i===10?(f.dopingTimer||0)<=0:(f.i===6?d<=850:(f.i===7?(d>=58&&d<=168&&e.guard<=0):(f.i===9?d<=390:d<=specialReach+18))))));
         if(f.i===13&&f.cdS<=0&&inSpecial&&Math.random()<specialChance){startChemicalBurst(f,e,true);}
         else if(f.i===11&&f.cdS<=0&&inSpecial&&Math.random()<specialChance){startArchitectSpecial(f,e,true);}
         else if((f.characterId??f.i)===12&&f.cdS<=0&&inSpecial&&Math.random()<specialChance){if(!startSonicRush(f,e,true)){f.aiState='idle';f.aiType='attack';f.warning=0;f.aiTimer=.22;}}
         else if(f.i===10&&f.cdS<=0&&inSpecial&&Math.random()<specialChance){activateDoping(f);f.aiState='recover';f.aiTimer=.32;}
         else if(f.i===9&&f.cdS<=0&&inSpecial&&!f.pillarCast&&Math.random()<specialChance){startYoungjaePillar(f,e,true);}
         else if(f.i===7&&f.cdS<=0&&inSpecial&&Math.random()<specialChance){
           f.aiType='special';f.aiState='warning';f.aiTimer=1.0;f.warning=noTelegraph?0:f.aiTimer;f.siyulPrepTimer=0;f.siyulAim={active:true,angle:desiredAngle};
         }else if(f.i!==8&&f.cdS<=0&&inSpecial&&(f.i===4||f.i===6||Math.random()<specialChance)){
           // 김민성 AI도 특수 버튼을 누르고 있는 것처럼 3초 충전한 뒤 해킹한다.
           f.aiType='special';f.aiState='warning';f.aiTimer=(f.i===4||f.i===6)?3:specialWindup;f.warning=noTelegraph?0:f.aiTimer;if(f.i===6)startBanknoteBurst(f,e);
         }else if(f.cdA<=0&&inNormal){
           f.aiType='attack';f.aiState='warning';f.aiTimer=attackWindup;f.warning=noTelegraph?0:attackWindup;
         }else if(f.cdD<=0&&e.prep&&e.i!==5&&d<normalReach+35){
           f.chemGuardHits=0;f.chemGuardWindow=0;f.guard=.58;f.cdD=2.6;playSfx('defend',f.i);f.aiTimer=.18;
         }else{
           f.aiTimer=rand(thinkMin,thinkMax);
         }
       }
     }
   }
 }

 // 모든 전투 캐릭터가 회복 아이템을 향해 이동한다.
 // 직접 플레이와 1 VS 1의 플레이어 캐릭터도 예외 없이 기본 속도로 아이템을 향한다.
 // 공격·방어 판단은 위에서 평소대로 처리하며, 아이템 이동은 방향만 보정한다.
 if(healingItem&&f.knock<=0&&(f.evadeTimer||0)<=0&&!f.fallen&&!f.prep&&!f.cashBurst&&!(f.i===2&&f.marare)){
   const ix=healingItem.x-f.x,iy=healingItem.y-f.y,id=Math.hypot(ix,iy)||1;
   if(id>f.r+17){
     const mx=f.x-moveStartX,my=f.y-moveStartY,ml=Math.hypot(mx,my);
     const blendX=ix/id*.75+(ml>0?mx/ml*.25:0);
     const blendY=iy/id*.75+(ml>0?my/ml*.25:0);
     const bl=Math.hypot(blendX,blendY)||1;
     f.x=moveStartX+blendX/bl*f.spd*dt;
     f.y=moveStartY+blendY/bl*f.spd*dt;
   }
 }
 // 평상시 이동은 가장자리에서 중앙으로 유도하고, 넉백은 경계에서 반사한다. 탈락 판정은 없다.
 if(f.knock<=0&&!f.fallen&&!f.cashBurst){
   const nx=(f.x-arena.x)/arena.rx,ny=(f.y-arena.y)/arena.ry;
   if(nx*nx+ny*ny>.88){f.x+=(arena.x-f.x)*dt*1.5;f.y+=(arena.y-f.y)*dt*1.5;}
 }
 ring(f);
}
function updateEffects(dt){
 // Stable in-place compaction preserves the previous filter/update order while avoiding
 // one freshly allocated array per frame on mobile browsers.
 let write=0;
 for(let read=0;read<effects.length;read++){
  const e=effects[read];
  if(!e||e.life<=0)continue;
  e.life-=dt;
  if(e.potionWarning&&e.owner&&!e.owner.fallen){e.x=e.owner.x+Math.cos(e.owner.aim||0)*24;e.y=e.owner.y-34+Math.sin(e.owner.aim||0)*8;}
  if(e.vx!==undefined){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=.91;e.vy*=.91;}
  effects[write++]=e;
 }
 effects.length=write;
 shake=Math.max(0,shake-dt*24);
}
function update(dt){if(timeRewind.active){updateTimeRewind(dt);return;}updateEffects(dt);updatePotionPending(dt);screenFlash=Math.max(0,screenFlash-dt);
 if(scene==='ending'){
   endingTimer=Math.max(0,endingTimer-dt);
   const loser=F.find(f=>f.fallen);
   if(loser)loser.fallProgress=Math.min(1,loser.fallProgress+dt/.48);
   if(endingTimer<=0)scene='result';
   return;
 }
 if(hitStop>0){hitStop=Math.max(0,hitStop-dt);return;}
 if(scene==='vs'){vsTime-=dt;if(vsTime<=0){scene='battle';resetRewindHistory();controls.hidden=(gameMode!=='direct'&&gameMode!=='ranked');twoControls.style.display=gameMode==='twoPlayer'?'flex':'none';startMatchClock();}return;}
 if(scene==='battle'&&matchTracking.active&&!matchTracking.startedAt)startMatchClock();
 if(scene.startsWith('jfarm')){jfarmUpdate(dt);return;}
 if(scene!=='battle')return;
 const player=F[0],opponent=F[1];
 // 프레임 사이 실제 위치 변화로 이동 속도를 추정한다. 송시율 AI의 예측 조준에만 사용한다.
 for(const f of F){
   if(!f)continue;
   if(Number.isFinite(f.aimTrackX)&&Number.isFinite(f.aimTrackY)&&dt>0){
     f.motionVx=clamp((f.x-f.aimTrackX)/dt,-520,520);
     f.motionVy=clamp((f.y-f.aimTrackY)/dt,-520,520);
   }else{f.motionVx=0;f.motionVy=0;}
   f.aimTrackX=f.x;f.aimTrackY=f.y;
 }
 for(let i=0;i<2;i++){
   const a=F[i],b=F[1-i];
   if(a&&a.i===0&&a.prep==='special'){
     a.dnaCharge=Math.min(3,a.dnaCharge+dt);
     if(a.dnaCharge>=3)dnaStrike(a,b);
   }
   if(a&&a.i===7&&a.prep==='special'&&!a.player){a.siyulPrepTimer=Math.min(1,(a.siyulPrepTimer||0)+dt);}
   if(a&&a.i===7&&a.prep==='special'&&a.player){a.siyulPrepTimer=Math.min(1,(a.siyulPrepTimer||0)+dt);if(a.siyulPrepTimer>=1&&!a.fallen&&!b?.fallen)executeSiyulStrike(a,b,a.siyulAim?.angle);}
   // 송시율의 1초 준비 동작은 피격/넉백으로 취소되지 않는다.
   if(a&&a.i===7&&a.prep==='special'&&(a.fallen||!b||b.fallen)){
     a.prep=null;a.siyulAim=null;
   }
 }

 updateDoping(F[0],dt);updateDoping(F[1],dt);
 updateOne(F[0],F[1],dt);if(timeRewind.active){updateTimeRewind(dt);return;}updateOne(F[1],F[0],dt);if(timeRewind.active){updateTimeRewind(dt);return;}
 updateYoungjaePillar(F[0],F[1],dt);updateYoungjaePillar(F[1],F[0],dt);
 updateAncientSummon(F[0],dt);updateAncientSummon(F[1],dt);
 for(let i=0;i<2;i++){
   const a=F[i],b=F[1-i];if(!a||a.fallen)continue;
   if(a.i===6&&a.cashBurst)updateBanknoteBurst(a,b,dt);
   b.hackLock=Math.max(0,(b.hackLock||0)-dt);
   const aiHack=!a.player&&a.i===4&&a.aiType==='special'&&a.aiState==='warning';
   const playerHack=a.i===4&&a.prep==='special';
   if(!aiHack&&!playerHack&&a.i===4&&a.hackCharge>0){a.hackCharge=0;a.hackTarget=null;}
   if(playerHack||aiHack){
     a.hackCharge=Math.min(3,(a.hackCharge||0)+dt);
     /* Hack is a committed lock-on: resist ordinary hit-stun while charging, but never move away. */
     if(a.knock>0){a.knock=0;a.nx=0;a.ny=0;}
     /* Hack lock-on does not move away from the target. */
     if(a.hackCharge>=3){
       if(playerHack)completeHack(a,b);
       else if(aiHack){completeHack(a,b);a.aiState='recover';a.aiTimer=.9;}
     }
   }
 }
 updateHealingItem(dt);
 // 정주환은 상대의 이번 프레임 공격 판정을 먼저 처리한 뒤 충전을 진행한다.
 for(let i=0;i<2;i++){
   const a=F[i],b=F[1-i];
   if(a&&a.i===3&&a.prep==='special'){if(b.fallen)cancelCapitalCharge(a);else{a.powerCharge=Math.min(3,a.powerCharge+dt);if(a.powerCharge>=3)launchCapitalWave(a,b);}}
 }
 updateProjectiles(dt);
 let a=F[0],b=F[1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=a.r+b.r+5;
 if(d<min){
   // 정확히 같은 좌표에 겹쳐도 항상 분리 방향을 정합니다.
   if(d<0.001){dx=1;dy=0;d=1;}
   let p=(min-d)/2;a.x-=dx/d*p;a.y-=dy/d*p;b.x+=dx/d*p;b.y+=dy/d*p;
 }
 ring(a);ring(b);if(a.fallen||a.hp<=0)end(b);else if(b.fallen||b.hp<=0)end(a);
 recordRewindSnapshot(dt);
}
function txt(t,x,y,size,color='#fff',align='center',weight=700){g.fillStyle=color;g.font=`${weight} ${size}px -apple-system, BlinkMacSystemFont, 'Noto Sans KR', sans-serif`;g.textAlign=align;g.fillText(t,x,y);}
function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
function button(x,y,w,h,t){g.fillStyle='#315477';g.strokeStyle='#9cc9ef';g.lineWidth=2;rr(x,y,w,h,12);g.fill();g.stroke();txt(t,x+w/2,y+h/2+7,21);}
function drawArenaUncached(){
 // 대형 토너먼트 경기장: 관중석, 전광판, 스포트라이트와 링을 레이어로 표현
 const arenaTheme=equippedCosmetic('arena')||economy.equippedItem;
 const neonArena=arenaTheme==='neon_arena';
 const bg=g.createLinearGradient(0,0,0,H);
 bg.addColorStop(0,neonArena?'#101b37':'#101a2b');bg.addColorStop(.55,neonArena?'#152b43':'#182536');bg.addColorStop(1,neonArena?'#080d20':'#080e18');
 g.fillStyle=bg;g.fillRect(0,0,W,H);

 // 원거리 관중석 실루엣과 층별 좌석
 g.fillStyle='#0a111d';g.beginPath();g.moveTo(0,105);g.lineTo(150,125);g.lineTo(330,142);g.lineTo(650,142);g.lineTo(830,125);g.lineTo(960,105);g.lineTo(960,285);g.lineTo(0,285);g.closePath();g.fill();
 for(let row=0;row<5;row++){
   const y=135+row*25;
   g.strokeStyle=row%2?'#35465b':'#26384e';g.lineWidth=3;
   g.beginPath();g.moveTo(18,y);g.quadraticCurveTo(480,y+48,942,y);g.stroke();
   for(let x=24;x<950;x+=17){
     const wobble=Math.sin(x*.071+row*1.8)*5;
     g.fillStyle=['#5c718a','#d1a65e','#5a9a9b','#a75c67','#7183b0'][(Math.floor(x/17)+row*3)%5];
     g.globalAlpha=.42+((Math.floor(x/17)+row)%4)*.09;
     g.fillRect(x,y+5+wobble,4,7);
   }
 }
 g.globalAlpha=1;

 // 대형 중앙 전광판
 g.fillStyle='#050a12';rr(342,78,276,75,12);g.fill();
 g.strokeStyle='#70869e';g.lineWidth=3;rr(342,78,276,75,12);g.stroke();
 const screen=g.createLinearGradient(342,78,618,153);
 screen.addColorStop(0,'#173b54');screen.addColorStop(.5,'#14283d');screen.addColorStop(1,'#4a263c');
 g.fillStyle=screen;rr(350,86,260,59,8);g.fill();
 txt('CHEONGRAM',480,111,17,'#f4f7fb','center',900);
 txt('WARRIORS  •  CHAMPIONSHIP',480,132,10,'#8fe2e3','center',800);

 // 경기장 상부 스포트라이트
 const spot=(x,y,r,color)=>{const grad=g.createRadialGradient(x,y,2,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'rgba(100,180,255,0)');g.fillStyle=grad;g.beginPath();g.moveTo(x-15,y);g.lineTo(x+r*.45,285);g.lineTo(x-r*.45,285);g.closePath();g.fill();};
 spot(95,58,230,'rgba(100,190,255,.18)');spot(865,58,230,'rgba(255,180,110,.16)');
 for(const x of [95,865]){
   g.fillStyle='#d9e8f5';g.fillRect(x-23,48,46,8);
   g.fillStyle='#7792aa';g.fillRect(x-29,43,58,5);
 }

 // 링 바깥 플랫폼과 경계 조명
 g.beginPath();g.ellipse(480,302,425,225,0,0,Math.PI*2);g.fillStyle='#101a27';g.fill();
 g.strokeStyle=neonArena?'#343b78':'#263d55';g.lineWidth=18;g.stroke();
 g.beginPath();g.ellipse(480,300,414,218,0,0,Math.PI*2);g.strokeStyle=neonArena?'#8b79ed':'#6c8298';g.lineWidth=5;g.stroke();
 g.beginPath();g.ellipse(480,296,405,210,0,0,Math.PI*2);g.strokeStyle=neonArena?'#68d8ee':'#9cc5d7';g.lineWidth=2;g.stroke();

 // 바닥면의 다각형 패널과 중심 문양
 const floor=g.createRadialGradient(480,275,25,480,300,440);
 floor.addColorStop(0,neonArena?'#485b84':'#536477');floor.addColorStop(.58,neonArena?'#303c66':'#35475a');floor.addColorStop(1,neonArena?'#151c36':'#172535');
 g.beginPath();g.ellipse(480,292,400,205,0,0,Math.PI*2);g.fillStyle=floor;g.fill();
 g.save();g.beginPath();g.ellipse(480,292,395,200,0,0,Math.PI*2);g.clip();
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   g.strokeStyle=i%2?'rgba(180,210,230,.10)':'rgba(225,190,125,.17)';
   g.lineWidth=2;g.beginPath();g.moveTo(480,292);g.lineTo(480+Math.cos(a)*430,292+Math.sin(a)*220);g.stroke();
 }
 for(let r=70;r<=350;r+=70){
   g.beginPath();g.ellipse(480,292,r,r*.52,0,0,Math.PI*2);
   g.strokeStyle=r===210?'rgba(255,210,130,.34)':'rgba(205,225,240,.12)';g.lineWidth=r===210?3:1.5;g.stroke();
 }
 g.restore();

 // 전면 관중석 난간과 하단 LED 광고 띠
 g.strokeStyle='#8298ad';g.lineWidth=5;g.beginPath();g.moveTo(0,488);g.quadraticCurveTo(480,530,960,488);g.stroke();
 g.strokeStyle='#42c6d2';g.lineWidth=3;g.beginPath();g.moveTo(18,500);g.quadraticCurveTo(480,540,942,500);g.stroke();
 g.fillStyle='#0b1420';rr(260,510,440,28,8);g.fill();
 txt('CHAMPIONSHIP ARENA  •  FIGHT WITH HONOR',480,529,11,'#8eb3c6','center',800);

 // 테마별 컬러 필터와 조명 문양. 충돌 판정과 경기장 크기는 바꾸지 않습니다.
 const arenaTints={arena_ice:'rgba(67,164,232,.20)',arena_forest:'rgba(44,165,91,.18)',arena_volcano:'rgba(229,75,42,.20)',arena_cosmic:'rgba(118,75,205,.22)',arena_desert:'rgba(209,151,63,.17)',arena_deepsea:'rgba(20,120,173,.21)',arena_royal:'rgba(160,72,123,.19)',neon_arena:'rgba(74,90,205,.13)'};
 if(arenaTints[arenaTheme]){g.save();g.globalCompositeOperation='source-atop';g.fillStyle=arenaTints[arenaTheme];g.fillRect(0,0,W,H);g.restore();}
 if(arenaTheme&&arenaTheme!=='neon_arena'){
   const themeColor=({arena_ice:'#9deaff',arena_forest:'#84e6a2',arena_volcano:'#ff815d',arena_cosmic:'#bb9aff',arena_desert:'#e9c27a',arena_deepsea:'#69d8ef',arena_royal:'#e8a7d2'})[arenaTheme];
   if(themeColor){g.save();g.globalAlpha=.32;g.strokeStyle=themeColor;g.lineWidth=3;g.beginPath();g.ellipse(480,296,408,213,0,0,Math.PI*2);g.stroke();g.globalAlpha=.16;for(let k=0;k<8;k++){const a=k*Math.PI/4;g.beginPath();g.arc(480+Math.cos(a)*360,292+Math.sin(a)*185,8+2*Math.sin(performance.now()/500+k),0,Math.PI*2);g.stroke();}g.restore();}
 }
 // 테마 고유의 경기장 바닥 장식. 링 경계와 충돌 판정 좌표는 전혀 바꾸지 않습니다.
 if(arenaTheme){
   const themeAccent=({neon_arena:'#6cf4e8',arena_ice:'#b8f4ff',arena_forest:'#8ee5a2',arena_volcano:'#ff9867',arena_cosmic:'#c8b0ff',arena_desert:'#f0cc82',arena_deepsea:'#71dff2',arena_royal:'#efc5e3'})[arenaTheme]||'#8cc8e0';
   g.save();g.beginPath();g.ellipse(480,292,394,198,0,0,Math.PI*2);g.clip();
   g.globalAlpha=.24;g.strokeStyle=themeAccent;g.fillStyle=themeAccent;g.lineWidth=1.5;
   if(arenaTheme==='neon_arena'){
     for(let x=120;x<850;x+=48){g.beginPath();g.moveTo(x,105);g.lineTo(480+(x-480)*.72,485);g.stroke();}
     for(let y=185;y<430;y+=35){g.beginPath();g.moveTo(95,y);g.quadraticCurveTo(480,y+36,865,y);g.stroke();}
     g.globalAlpha=.48;g.lineWidth=2;g.beginPath();g.ellipse(480,292,185,93,0,0,Math.PI*2);g.stroke();
   }else if(arenaTheme==='arena_ice'){
     for(const [cx,cy] of [[260,245],[700,245],[480,370]]){g.save();g.translate(cx,cy);for(let k=0;k<6;k++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,-20);g.lineTo(0,20);g.moveTo(0,-12);g.lineTo(-5,-17);g.moveTo(0,-12);g.lineTo(5,-17);g.stroke();}g.restore();}
     g.globalAlpha=.13;for(let k=0;k<30;k++){const px=(k*83)%780+90,py=(k*59)%360+120;g.beginPath();g.moveTo(px,py-4);g.lineTo(px+3,py+3);g.lineTo(px-3,py+3);g.closePath();g.stroke();}
   }else if(arenaTheme==='arena_forest'){
     for(let side of [-1,1]){for(let k=0;k<9;k++){const bx=480+side*(180+k*24),by=190+(k%4)*54;g.beginPath();g.moveTo(bx,by+16);g.quadraticCurveTo(bx+side*13,by,bx+side*5,by-18);g.stroke();g.beginPath();g.ellipse(bx+side*8,by-7,4,9,side*.55,0,Math.PI*2);g.fill();g.beginPath();g.ellipse(bx-side*4,by+3,4,8,-side*.6,0,Math.PI*2);g.fill();}}
     g.globalAlpha=.14;for(let k=0;k<7;k++){g.beginPath();g.arc(480,292,80+k*40,Math.PI*.1,Math.PI*.9);g.stroke();}
   }else if(arenaTheme==='arena_volcano'){
     const cracks=[[180,205,250,258,220,310],[725,195,660,250,700,330],[350,365,405,330,435,390],[610,365,560,325,525,390]];
     g.globalAlpha=.3;g.lineWidth=3;for(const c of cracks){g.beginPath();g.moveTo(c[0],c[1]);g.lineTo(c[2],c[3]);g.lineTo(c[4],c[5]);g.stroke();}
     g.globalAlpha=.16;for(let k=0;k<18;k++){const x=180+(k*41)%600,y=180+(k*67)%220;g.beginPath();g.arc(x,y,2+(k%3),0,Math.PI*2);g.fill();}
   }else if(arenaTheme==='arena_cosmic'){
     g.globalAlpha=.42;for(let k=0;k<54;k++){const x=105+(k*137)%750,y=130+(k*71)%330,r=k%7===0?2.3:1;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
     g.globalAlpha=.18;for(let k=0;k<3;k++){g.save();g.translate(480,292);g.rotate(-.25+k*.45);g.beginPath();g.ellipse(0,0,130+k*72,38+k*14,0,0,Math.PI*2);g.stroke();g.restore();}
   }else if(arenaTheme==='arena_desert'){
     g.globalAlpha=.22;for(let k=0;k<5;k++){g.lineWidth=2;g.beginPath();g.ellipse(480,292,90+k*55,43+k*24,0,Math.PI*.12,Math.PI*.88);g.stroke();}
     g.globalAlpha=.34;for(let k=0;k<8;k++){const x=155+k*94;g.beginPath();g.moveTo(x,165);g.lineTo(x+8,150);g.lineTo(x+16,165);g.stroke();}
   }else if(arenaTheme==='arena_deepsea'){
     for(let row=0;row<5;row++){g.globalAlpha=.16+row*.025;g.lineWidth=2;g.beginPath();for(let x=95;x<=865;x+=12){const y=190+row*46+Math.sin(x*.022+performance.now()/1700+row)*8;if(x===95)g.moveTo(x,y);else g.lineTo(x,y);}g.stroke();}
     g.globalAlpha=.3;for(let k=0;k<18;k++){const x=130+(k*113)%690,y=175+(k*47)%265,r=2+k%3;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();}
   }else if(arenaTheme==='arena_royal'){
     g.globalAlpha=.16;for(let x=160;x<830;x+=44){for(let y=170;y<430;y+=44){g.beginPath();g.moveTo(x,y-8);g.lineTo(x+8,y);g.lineTo(x,y+8);g.lineTo(x-8,y);g.closePath();g.stroke();}}
     g.globalAlpha=.34;g.lineWidth=2;g.beginPath();g.ellipse(480,292,240,122,0,0,Math.PI*2);g.stroke();
   }
   g.restore();
 }
 // 실제 전투 판정에 사용되는 링 경계는 기존과 동일하게 유지
 g.beginPath();g.ellipse(480,292,400,205,0,0,Math.PI*2);g.lineWidth=2;g.strokeStyle='rgba(220,235,245,.72)';g.stroke();
}

// 경기장 배경은 전투 중 변하지 않으므로 최초 1회만 렌더링하고 이후 프레임에서는 캐시를 재사용한다.
let arenaBackgroundCache = null;
function drawArena(){
  if (arenaBackgroundCache) {
    g.save();
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));
    g.filter = 'none';
    g.drawImage(arenaBackgroundCache, 0, 0, W, H);
    g.restore();
    return;
  }

  drawArenaUncached();
  try {
    const cache = document.createElement('canvas');
    cache.width = c.width;
    cache.height = c.height;
    const cacheContext = cache.getContext('2d');
    if (cacheContext) {
      cacheContext.drawImage(c, 0, 0);
      arenaBackgroundCache = cache;
    }
  } catch (error) {
    // 캐시 생성이 지원되지 않는 환경에서는 기존 방식으로 계속 그린다.
    arenaBackgroundCache = null;
  }
}

function equippedCosmetic(slot){
 const value=economy.equippedCosmetics&&economy.equippedCosmetics[slot];
 if(value)return value;
 if(slot==='arena'&&economy.equippedItem==='neon_arena'&&economy.ownedItems.includes('neon_arena'))return 'neon_arena';
 return null;
}
function drawShopCosmeticPreview(item,cx,cy){
 const color=item.color||'#e5c474',id=item.id;
 g.save();
 const halo=g.createRadialGradient(cx,cy,2,cx,cy,34);halo.addColorStop(0,color+'66');halo.addColorStop(.55,color+'18');halo.addColorStop(1,'rgba(4,12,22,0)');g.fillStyle=halo;g.beginPath();g.arc(cx,cy,34,0,Math.PI*2);g.fill();
 g.fillStyle='rgba(3,10,19,.92)';g.beginPath();g.arc(cx,cy,25,0,Math.PI*2);g.fill();
 g.strokeStyle='rgba(225,239,248,.18)';g.lineWidth=1;g.beginPath();g.arc(cx,cy,23.5,0,Math.PI*2);g.stroke();
 g.strokeStyle=color;g.lineWidth=1.4;g.shadowColor=color;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,8);g.beginPath();g.arc(cx,cy,21,0,Math.PI*2);g.stroke();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,0);
 if(item.slot==='hat'){
   g.fillStyle='#eec6a8';g.beginPath();g.arc(cx,cy+8,11.5,0,Math.PI*2);g.fill();
   g.fillStyle='#17283a';g.beginPath();g.arc(cx,cy+5,11.5,Math.PI,Math.PI*2);g.fill();
   g.fillStyle='#263b52';g.fillRect(cx-8,cy+9,16,3);
   drawCosmeticHatAt(cx,cy+1,id,1.03);
 }else if(item.slot==='aura'){
   drawCosmeticAuraAt(cx,cy+1,17,id);
   g.fillStyle='#263c52';g.beginPath();g.arc(cx,cy+1,7.5,0,Math.PI*2);g.fill();
   g.fillStyle='#f0c9aa';g.beginPath();g.arc(cx,cy-1,5.2,0,Math.PI*2);g.fill();
 }else if(item.slot==='frame'){
   const x=cx-16,y=cy-15,w=32,h=30;
   g.fillStyle='rgba(172,205,225,.12)';rr(x+3,y+3,w-6,h-6,3);g.fill();
   g.fillStyle='#eec6a8';g.beginPath();g.arc(cx,cy-2,4,0,Math.PI*2);g.fill();
   g.strokeStyle='#9bb4c7';g.lineWidth=2;g.beginPath();g.moveTo(cx-6,cy+8);g.quadraticCurveTo(cx,cy+1,cx+6,cy+8);g.stroke();
   g.strokeStyle=color;g.shadowColor=color;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,8);g.lineWidth=2.3;rr(x,y,w,h,4);g.stroke();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,0);
   if(id==='frame_crystal'||id==='frame_prism'){
     const palette=id==='frame_prism'?['#ff8fa8','#ffce7d','#8ee5d2','#8abaff','#d2a1ff']:[color,'#e9fcff'];
     for(let k=0;k<4;k++){g.fillStyle=palette[k%palette.length];g.beginPath();g.moveTo(x+4+k*6,y+1);g.lineTo(x+7+k*6,y+5);g.lineTo(x+4+k*6,y+8);g.lineTo(x+1+k*6,y+5);g.closePath();g.fill();}
   }else if(id==='frame_royal'){
     g.fillStyle='#ffe7a0';g.beginPath();g.moveTo(cx-7,y+2);g.lineTo(cx-5,y-3);g.lineTo(cx,y+1);g.lineTo(cx+5,y-3);g.lineTo(cx+7,y+2);g.closePath();g.fill();
   }else if(id==='frame_ember'){
     g.strokeStyle='#ffb07d';g.lineWidth=1.4;g.beginPath();g.moveTo(x+5,y+2);g.lineTo(x+8,y-2);g.lineTo(x+11,y+2);g.moveTo(x+w-5,y+2);g.lineTo(x+w-8,y-2);g.lineTo(x+w-11,y+2);g.stroke();
   }else if(id==='frame_neon'){
     g.setLineDash([3,3]);g.strokeStyle='#a2fff4';g.lineWidth=1;rr(x+4,y+4,w-8,h-8,2);g.stroke();g.setLineDash([]);
   }else if(id==='frame_ocean'){
     g.strokeStyle='#a9eaff';g.lineWidth=1;g.beginPath();g.arc(x+6,y+h-4,5,Math.PI,Math.PI*2);g.arc(x+17,y+h-4,5,Math.PI,Math.PI*2);g.stroke();
   }else if(id==='frame_void'){
     g.strokeStyle='#e0caff';g.lineWidth=1.5;g.beginPath();g.moveTo(x+3,y+7);g.lineTo(x+8,y+11);g.lineTo(x+5,y+15);g.moveTo(x+w-3,y+7);g.lineTo(x+w-8,y+11);g.lineTo(x+w-5,y+15);g.stroke();
   }else{
     g.fillStyle='#fff0ac';for(const dx of [-10,10]){g.beginPath();g.arc(cx+dx,y+4,1.6,0,Math.PI*2);g.fill();}
   }
 }else if(item.slot==='victory'){
   const t=performance.now()/1000;
   g.save();g.translate(cx,cy);g.strokeStyle=color;g.fillStyle=color;g.lineWidth=1.8;g.shadowColor=color;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,8);
   if(id==='victory_fireworks'){
     for(let b=0;b<2;b++){const ox=b?8:-8,oy=b?-5:5;for(let k=0;k<8;k++){const a=k*Math.PI/4+t*.08;g.beginPath();g.moveTo(ox+Math.cos(a)*4,oy+Math.sin(a)*4);g.lineTo(ox+Math.cos(a)*12,oy+Math.sin(a)*12);g.stroke();g.beginPath();g.arc(ox+Math.cos(a)*13,oy+Math.sin(a)*13,1,0,Math.PI*2);g.fill();}}
   }else if(id==='victory_lightning'){
     for(let side of [-1,1]){g.beginPath();g.moveTo(side*7,-14);g.lineTo(side*2,-5);g.lineTo(side*7,-2);g.lineTo(side*-1,12);g.stroke();}
   }else if(id==='victory_snow'){
     for(let k=0;k<6;k++){g.save();g.rotate(k*Math.PI/3);g.beginPath();g.moveTo(0,-14);g.lineTo(0,14);g.moveTo(0,-8);g.lineTo(-3,-11);g.moveTo(0,-8);g.lineTo(3,-11);g.moveTo(0,8);g.lineTo(-3,11);g.moveTo(0,8);g.lineTo(3,11);g.stroke();g.restore();}
   }else if(id==='victory_petals'){
     for(let k=0;k<5;k++){g.save();g.rotate(k*Math.PI*2/5+t*.08);g.fillStyle=color;g.beginPath();g.ellipse(0,-9,3.3,6,0,0,Math.PI*2);g.fill();g.restore();}g.fillStyle='#ffe59a';g.beginPath();g.arc(0,0,2.5,0,Math.PI*2);g.fill();
   }else if(id==='victory_rift'){
     g.lineWidth=3;g.beginPath();g.ellipse(0,0,8,14,t*.1,0,Math.PI*2);g.stroke();g.lineWidth=1;g.beginPath();g.ellipse(0,0,14,7,-t*.16,0,Math.PI*2);g.stroke();for(let k=0;k<4;k++){const a=k*Math.PI/2;g.beginPath();g.moveTo(Math.cos(a)*13,Math.sin(a)*13);g.lineTo(Math.cos(a)*17,Math.sin(a)*17);g.stroke();}
   }else if(id==='victory_solar'){
     g.beginPath();g.arc(0,0,8,0,Math.PI*2);g.stroke();for(let k=0;k<12;k++){const a=k*Math.PI/6;g.beginPath();g.moveTo(Math.cos(a)*11,Math.sin(a)*11);g.lineTo(Math.cos(a)*17,Math.sin(a)*17);g.stroke();}g.fillStyle='#fff0b1';g.beginPath();g.arc(0,0,3,0,Math.PI*2);g.fill();
   }else if(id==='victory_comets'){
     for(let k=0;k<3;k++){const y=(k-1)*7;g.globalAlpha=1-k*.22;g.beginPath();g.moveTo(-14,y+4);g.quadraticCurveTo(-1,y-3,9,y-4);g.stroke();g.fillStyle='#f4fbff';g.beginPath();g.arc(10,y-4,2,0,Math.PI*2);g.fill();}
   }else{
     for(let k=0;k<3;k++){g.globalAlpha=.8-k*.18;g.beginPath();g.ellipse(0,0,7+k*4,7+k*4,t*.15,0,Math.PI*2);g.stroke();}g.fillStyle='#fff0ae';g.beginPath();g.arc(0,0,2.5,0,Math.PI*2);g.fill();
   }
   g.restore();
 }else if(item.slot==='arena'){
   const palettes={neon_arena:['#132d4a','#3de1d1'],arena_ice:['#173b56','#b9f4ff'],arena_forest:['#183d35','#90e5a3'],arena_volcano:['#482a2d','#ff9862'],arena_cosmic:['#29254c','#c5a5ff'],arena_desert:['#57432e','#f0cb7b'],arena_deepsea:['#12394b','#70dcf0'],arena_royal:['#482b47','#f1c77a']};
   const p=palettes[id]||['#1c3045',color];
   const x=cx-19,y=cy-15;
   const bg=g.createLinearGradient(x,y,x+34,y+26);bg.addColorStop(0,p[0]);bg.addColorStop(1,'#08131f');g.fillStyle=bg;rr(x,y,38,30,5);g.fill();
   g.strokeStyle=p[1];g.lineWidth=1.6;g.beginPath();g.ellipse(cx,cy+5,16,7,0,0,Math.PI*2);g.stroke();g.lineWidth=1;g.beginPath();g.ellipse(cx,cy+5,11,4.5,0,0,Math.PI*2);g.stroke();
   g.fillStyle='rgba(210,232,245,.25)';for(let k=0;k<5;k++){g.beginPath();g.arc(x+4+k*6.5,y+4+(k%2),1.1,0,Math.PI*2);g.fill();}
   if(id==='arena_ice'){g.strokeStyle='#d6fbff';g.beginPath();g.moveTo(cx,cy-10);g.lineTo(cx,cy-4);g.moveTo(cx-3,cy-8);g.lineTo(cx+3,cy-6);g.stroke();}
   else if(id==='arena_forest'){g.strokeStyle='#9cf0aa';g.beginPath();g.moveTo(cx-10,cy-7);g.quadraticCurveTo(cx,cy-14,cx+10,cy-7);g.stroke();}
   else if(id==='arena_volcano'){g.strokeStyle='#ffb06d';g.beginPath();g.moveTo(cx-12,cy+8);g.lineTo(cx-5,cy+2);g.lineTo(cx,cy+7);g.lineTo(cx+7,cy);g.stroke();}
   else if(id==='arena_cosmic'){g.fillStyle='#fff2ba';for(let k=0;k<5;k++){const a=k*2.4;g.beginPath();g.arc(cx+Math.cos(a)*11,cy-7+Math.sin(a)*5,1,0,Math.PI*2);g.fill();}}
   else if(id==='arena_desert'){g.strokeStyle='#f5d996';g.beginPath();g.arc(cx,cy-5,7,Math.PI,Math.PI*2);g.stroke();}
   else if(id==='arena_deepsea'){g.strokeStyle='#9cefff';g.beginPath();g.moveTo(cx-12,cy-5);g.quadraticCurveTo(cx-5,cy-9,cx,cy-5);g.quadraticCurveTo(cx+6,cy-1,cx+12,cy-5);g.stroke();}
   else if(id==='arena_royal'){g.fillStyle='#ffe3a0';g.beginPath();g.moveTo(cx-5,cy-7);g.lineTo(cx-3,cy-11);g.lineTo(cx,cy-8);g.lineTo(cx+3,cy-11);g.lineTo(cx+5,cy-7);g.closePath();g.fill();}
   else {g.strokeStyle='#78fff1';g.beginPath();g.moveTo(cx-11,cy-7);g.lineTo(cx+11,cy-7);g.moveTo(cx-8,cy-10);g.lineTo(cx-8,cy-4);g.moveTo(cx+8,cy-10);g.lineTo(cx+8,cy-4);g.stroke();}
 }else if(item.slot==='title'){
   g.save();g.translate(cx,cy);
   g.fillStyle='rgba(7,17,30,.94)';rr(-16,-13,32,26,6);g.fill();
   g.strokeStyle=color;g.lineWidth=1.7;g.shadowColor=color;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,8);rr(-15,-12,30,24,5);g.stroke();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,0);
   g.fillStyle=color;g.beginPath();g.moveTo(0,-10);g.lineTo(8,-2);g.lineTo(0,7);g.lineTo(-8,-2);g.closePath();g.fill();
   g.fillStyle='#fff4cb';g.beginPath();g.arc(0,-2,2.2,0,Math.PI*2);g.fill();
   g.strokeStyle=color;g.lineWidth=1;g.beginPath();g.moveTo(-18,0);g.lineTo(-12,0);g.moveTo(12,0);g.lineTo(18,0);g.stroke();
   g.restore();
 }
 // Small top glint makes the product tile feel like a display case, not a flat icon.
 g.globalAlpha=.72;g.fillStyle='#fff';g.beginPath();g.arc(cx-13,cy-14,1.2,0,Math.PI*2);g.fill();g.globalAlpha=1;
 g.restore();
}
function drawCosmeticAuraAt(x,y,r,id,t=performance.now()/1000){
 if(!id)return;g.save();g.translate(x,y);g.lineCap='round';
 // 공통 광륜은 각 오라 고유 효과의 뒤쪽에만 얇게 깔려 입체감을 보탭니다.
 g.save();g.globalAlpha=.16;g.strokeStyle='#eaf8ff';g.lineWidth=1;g.beginPath();g.ellipse(0,0,r*.9,r*.58,t*.08,0,Math.PI*2);g.stroke();g.strokeStyle='#ffffff';g.globalAlpha=.08;g.beginPath();g.ellipse(0,0,r*1.04,r*.7,-t*.06,0,Math.PI*2);g.stroke();g.restore();
 if(id==='aura_flame'){
   for(let k=0;k<7;k++){const a=t*1.7+k*Math.PI*2/7,rr=r+Math.sin(t*5+k)*3;g.strokeStyle=k%2?'rgba(255,157,69,.8)':'rgba(255,92,52,.7)';g.shadowColor='#ff8a45';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));g.lineWidth=2.5;g.beginPath();g.arc(0,0,rr,a,a+.55);g.stroke();g.fillStyle='#ffd18a';g.beginPath();g.arc(Math.cos(a)*rr,Math.sin(a)*rr,2,0,Math.PI*2);g.fill();}
 }else if(id==='aura_ice'){
   g.shadowColor='#76e8ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(13));g.strokeStyle='rgba(139,235,255,.85)';g.lineWidth=2.3;g.beginPath();for(let k=0;k<6;k++){const a=t*.22+k*Math.PI/3,px=Math.cos(a)*r,py=Math.sin(a)*r;if(k===0)g.moveTo(px,py);else g.lineTo(px,py);}g.closePath();g.stroke();for(let k=0;k<6;k++){const a=t*.3+k*Math.PI/3;g.fillStyle='#d6fbff';g.beginPath();g.arc(Math.cos(a)*(r+5),Math.sin(a)*(r+5),2.2,0,Math.PI*2);g.fill();}
 }else if(id==='aura_lightning'){
   g.shadowColor='#ffe76e';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(14));g.strokeStyle='#ffe36b';g.lineWidth=2.4;for(let k=0;k<4;k++){const a=t*.8+k*Math.PI/2;g.beginPath();g.arc(0,0,r,a,a+.42);g.stroke();const px=Math.cos(a+.42)*r,py=Math.sin(a+.42)*r;g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(a+1)*7,py+Math.sin(a+1)*7);g.lineTo(px+Math.cos(a+.5)*12,py+Math.sin(a+.5)*12);g.stroke();}
 }else if(id==='aura_shadow'){
   g.shadowColor='#a77aff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(17));g.strokeStyle='rgba(172,132,255,.8)';g.lineWidth=3;g.setLineDash([8,5]);g.lineDashOffset=-t*18;g.beginPath();g.ellipse(0,0,r+Math.sin(t*3)*3,r*.82,0,0,Math.PI*2);g.stroke();g.setLineDash([]);g.fillStyle='rgba(110,76,170,.22)';g.beginPath();g.arc(0,0,r*.8,0,Math.PI*2);g.fill();
 }else if(id==='aura_rainbow'){
   const colors=['#ff7b8a','#ffbb65','#f5e77c','#6fe0a5','#6ecfff','#a88aff'];g.lineWidth=4;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(10));g.shadowColor='#fff';for(let k=0;k<6;k++){g.strokeStyle=colors[k];const a=t*.45+k*Math.PI/3;g.beginPath();g.arc(0,0,r,a,a+.75);g.stroke();}
 }else if(id==='aura_solar'){
   const pulse=1+Math.sin(t*2.8)*.035;g.scale(pulse,pulse);g.shadowColor='#ffd15e';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(19));g.strokeStyle='rgba(255,219,122,.9)';g.lineWidth=3;g.beginPath();g.arc(0,0,r*.88,t*.16,t*.16+Math.PI*1.72);g.stroke();g.strokeStyle='rgba(255,244,190,.68)';g.lineWidth=1.3;g.beginPath();g.arc(0,0,r*.99,-t*.12,-t*.12+Math.PI*1.5);g.stroke();
   for(let k=0;k<12;k++){const a=t*.12+k*Math.PI/6,inner=r*.9,outer=r*(1.08+(k%2)*.12);g.strokeStyle=k%2?'#fff0a6':'#f8b94f';g.lineWidth=k%2?2:3;g.beginPath();g.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);g.lineTo(Math.cos(a)*outer,Math.sin(a)*outer);g.stroke();}
 }else if(id==='aura_galaxy'){
   g.shadowColor='#b69bff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(17));for(let k=0;k<3;k++){g.save();g.rotate(t*(k%2?-.36:.24)+k*1.05);g.strokeStyle=['rgba(184,157,255,.85)','rgba(112,201,255,.72)','rgba(255,185,232,.65)'][k];g.lineWidth=2.4-k*.4;g.beginPath();g.ellipse(0,0,r*(.72+k*.13),r*(.28+k*.08),0,0,Math.PI*2);g.stroke();for(let j=0;j<5;j++){const a=j*Math.PI*2/5+ t*(.8+k*.1),px=Math.cos(a)*r*(.72+k*.13),py=Math.sin(a)*r*(.28+k*.08);g.fillStyle=j%2?'#d9d0ff':'#fff1a7';g.beginPath();g.arc(px,py,1.2+(j%3)*.5,0,Math.PI*2);g.fill();}g.restore();}
 }else if(id==='aura_dragon'){
   g.shadowColor='#49e6d0';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(17));for(let k=0;k<2;k++){g.save();g.rotate(t*(k?-.72:.54));g.strokeStyle=k?'rgba(126,255,226,.55)':'rgba(68,220,195,.9)';g.lineWidth=k?2:3;g.beginPath();g.ellipse(0,0,r*(.76+k*.1),r*(.42+k*.08),-.4,0,Math.PI*2);g.stroke();g.restore();}
   const a=-t*1.2,dx=Math.cos(a)*r*.9,dy=Math.sin(a)*r*.48;g.fillStyle='#76f5dc';g.beginPath();g.moveTo(dx-5,dy);g.quadraticCurveTo(dx+3,dy-10,dx+12,dy-4);g.lineTo(dx+5,dy+3);g.lineTo(dx+12,dy+9);g.lineTo(dx-2,dy+7);g.closePath();g.fill();g.fillStyle='#fff0a5';g.beginPath();g.arc(dx+4,dy-1,1.5,0,Math.PI*2);g.fill();
 }else if(id==='aura_sakura'){
   g.shadowColor='#ff9bc5';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(14));g.strokeStyle='rgba(255,177,211,.65)';g.lineWidth=2;g.setLineDash([5,7]);g.lineDashOffset=-t*13;g.beginPath();g.ellipse(0,0,r*.9,r*.64,t*.12,0,Math.PI*2);g.stroke();g.setLineDash([]);
   for(let k=0;k<13;k++){const a=t*.48+k*Math.PI*2/13,rr=r*(.72+.13*Math.sin(t*2+k));const px=Math.cos(a)*rr,py=Math.sin(a)*rr*.7;g.save();g.translate(px,py);g.rotate(t*1.7+k);g.fillStyle=k%2?'#ffd1e4':'#ff9fc9';for(let j=0;j<5;j++){g.rotate(Math.PI*2/5);g.beginPath();g.ellipse(0,-2.3,1.3,2.5,0,0,Math.PI*2);g.fill();}g.restore();}
 }else if(id==='aura_void'){
   g.shadowColor='#9c76ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(20));g.strokeStyle='rgba(176,137,255,.82)';g.lineWidth=3;g.beginPath();g.ellipse(0,0,r*.82,r*.68,t*.18,0,Math.PI*2);g.stroke();g.strokeStyle='rgba(56,29,104,.9)';g.lineWidth=5;g.beginPath();g.ellipse(0,0,r*.96,r*.78,-t*.15,0,Math.PI*2);g.stroke();
   for(let k=0;k<8;k++){const a=t*.65+k*Math.PI/4,px=Math.cos(a)*r*.9,py=Math.sin(a)*r*.7;g.strokeStyle=k%2?'#d7aaff':'#7552d6';g.lineWidth=2.6;g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(a+.4)*8,py+Math.sin(a+.4)*8);g.lineTo(px+Math.cos(a-.3)*13,py+Math.sin(a-.3)*13);g.stroke();}
 }else if(id==='aura_nature'){
   g.shadowColor='#8af2a0';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(15));g.strokeStyle='rgba(126,231,151,.8)';g.lineWidth=2;g.beginPath();g.ellipse(0,0,r*.79,r*.62,0,0,Math.PI*2);g.stroke();
   for(let k=0;k<9;k++){const a=t*.3+k*Math.PI*2/9,px=Math.cos(a)*r*.83,py=Math.sin(a)*r*.66;g.save();g.translate(px,py);g.rotate(a+Math.PI/2);g.fillStyle=k%2?'#9be8a2':'#53bb79';g.beginPath();g.ellipse(0,0,3.4,7,0,0,Math.PI*2);g.fill();g.strokeStyle='rgba(225,255,211,.8)';g.lineWidth=.8;g.beginPath();g.moveTo(0,-5);g.lineTo(0,5);g.stroke();g.restore();}
 }else if(id==='aura_prism'){
   g.shadowColor='#a6edff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(17));const pal=['#ff9dba','#ffd48b','#c8f69b','#84eadf','#92bdff','#d6a4ff'];for(let k=0;k<6;k++){g.save();g.rotate(t*.22+k*Math.PI/3);g.strokeStyle=pal[k];g.globalAlpha=.82;g.lineWidth=3;g.beginPath();g.ellipse(0,0,r*(.76+(k%2)*.09),r*(.5+(k%3)*.035),0,-.45,1.95);g.stroke();g.restore();}g.globalAlpha=1;
 }else if(id==='aura_meteor'){
   g.shadowColor='#ff9b62';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));for(let k=0;k<5;k++){const a=t*-.9+k*Math.PI*2/5,px=Math.cos(a)*r,py=Math.sin(a)*r*.68;g.strokeStyle='rgba(255,153,91,.72)';g.lineWidth=3;g.beginPath();g.moveTo(px-Math.cos(a)*12,py-Math.sin(a)*12);g.lineTo(px,py);g.stroke();g.fillStyle='#ffe0a1';g.beginPath();g.arc(px,py,2.8,0,Math.PI*2);g.fill();}
 }else if(id==='aura_toxic'){
   g.shadowColor='#b6ed69';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(14));g.strokeStyle='rgba(178,235,91,.75)';g.lineWidth=2.5;g.setLineDash([3,6]);g.lineDashOffset=-t*15;g.beginPath();g.ellipse(0,0,r*.86,r*.65,0,0,Math.PI*2);g.stroke();g.setLineDash([]);for(let k=0;k<9;k++){const a=t*.5+k*Math.PI*2/9,rr=r*(.55+.2*Math.sin(t*2+k));g.fillStyle=k%2?'#d7ff84':'#86d64d';g.globalAlpha=.7;g.beginPath();g.arc(Math.cos(a)*rr,Math.sin(a)*rr,2+Math.sin(t*3+k),0,Math.PI*2);g.fill();}g.globalAlpha=1;
 }else if(id==='aura_soundwave'){
   g.shadowColor='#70e8e8';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(14));for(let k=0;k<4;k++){const rr=r*(.45+k*.19)+Math.sin(t*4-k)*2;g.strokeStyle=`rgba(111,232,232,${.8-k*.13})`;g.lineWidth=2.3;g.beginPath();g.ellipse(0,0,rr,rr*.58,0,t*.3+k*.7,t*.3+k*.7+Math.PI*1.4);g.stroke();}
 }else if(id==='aura_bloodmoon'){
   g.shadowColor='#ed637e';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(17));g.strokeStyle='rgba(239,85,119,.88)';g.lineWidth=3;g.beginPath();g.arc(0,0,r*.82,t*.22,t*.22+Math.PI*1.7);g.stroke();g.fillStyle='rgba(80,15,39,.28)';g.beginPath();g.arc(0,0,r*.55,0,Math.PI*2);g.fill();for(let k=0;k<7;k++){const a=-t*.4+k*Math.PI*2/7;g.fillStyle='#ff9eaf';g.beginPath();g.arc(Math.cos(a)*r*.95,Math.sin(a)*r*.72,2,0,Math.PI*2);g.fill();}
 }else if(id==='aura_storm'){
   g.shadowColor='#a8caff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));for(let k=0;k<3;k++){const a=t*(k%2?-.8:.65)+k*2;g.strokeStyle=k?'rgba(145,194,255,.72)':'rgba(222,241,255,.85)';g.lineWidth=2.4;g.beginPath();g.ellipse(0,0,r*(.7+k*.13),r*(.42+k*.1),a,0,Math.PI*1.75);g.stroke();}for(let k=0;k<4;k++){const a=t*1.3+k*Math.PI/2,px=Math.cos(a)*r*.9,py=Math.sin(a)*r*.65;g.strokeStyle='#e4f5ff';g.lineWidth=2;g.beginPath();g.moveTo(px,py);g.lineTo(px+5,py-7);g.lineTo(px+1,py+1);g.stroke();}
 }else if(id==='aura_lunar'){
   g.shadowColor='#c9d8ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(17));g.strokeStyle='rgba(211,224,255,.9)';g.lineWidth=3;g.beginPath();g.arc(0,0,r*.77,t*.2,t*.2+Math.PI*1.45);g.stroke();for(let k=0;k<8;k++){const a=-t*.25+k*Math.PI/4;const px=Math.cos(a)*r*.93,py=Math.sin(a)*r*.68;g.fillStyle='#f3f2ff';g.beginPath();g.arc(px,py,1.5+(k%3)*.5,0,Math.PI*2);g.fill();}
 }else if(id==='aura_diamond'){
   g.shadowColor='#a7fff0';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));for(let k=0;k<4;k++){g.save();g.rotate(t*.22+k*Math.PI/4);g.strokeStyle=k%2?'rgba(167,255,240,.55)':'rgba(221,255,251,.9)';g.lineWidth=2.2;g.beginPath();g.moveTo(0,-r);g.lineTo(r*.72,0);g.lineTo(0,r);g.lineTo(-r*.72,0);g.closePath();g.stroke();g.restore();}
 }else if(id==='aura_comet'){
   g.shadowColor='#78caff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));for(let k=0;k<3;k++){const a=t*-.55+k*Math.PI*2/3,px=Math.cos(a)*r*.78,py=Math.sin(a)*r*.58;g.save();g.translate(px,py);g.rotate(a+Math.PI);g.strokeStyle='rgba(111,205,255,.7)';g.lineWidth=3;g.beginPath();g.moveTo(-15,0);g.quadraticCurveTo(-5,-6,0,0);g.stroke();g.fillStyle='#e4faff';g.beginPath();g.arc(0,0,3,0,Math.PI*2);g.fill();g.restore();}
 }
 g.restore();
}
function drawCosmeticHatAt(x,baseY,id,scale=1){
 if(!id)return;g.save();g.translate(x,baseY);g.scale(scale,scale);g.lineJoin='round';
 if(id==='hat_crown'){
   g.shadowColor='#f7d66d';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(9));g.fillStyle='#e7bd4e';g.strokeStyle='#fff0a5';g.lineWidth=1.5;g.beginPath();g.moveTo(-13,0);g.lineTo(-12,-13);g.lineTo(-5,-6);g.lineTo(0,-17);g.lineTo(6,-6);g.lineTo(13,-13);g.lineTo(12,0);g.closePath();g.fill();g.stroke();g.fillStyle='#8be2f4';g.beginPath();g.arc(0,-5,2,0,Math.PI*2);g.fill();
 }else if(id==='hat_cap'){
   g.fillStyle='#347fba';g.strokeStyle='#bceaff';g.lineWidth=1.4;g.beginPath();g.arc(0,-2,11,Math.PI,Math.PI*2);g.lineTo(12,0);g.quadraticCurveTo(4,5,-14,2);g.closePath();g.fill();g.stroke();g.fillStyle='#6bc8ed';g.beginPath();g.ellipse(4,1,13,2.5,0,0,Math.PI*2);g.fill();
 }else if(id==='hat_wizard'){
   g.fillStyle='#6553a5';g.strokeStyle='#d7c7ff';g.lineWidth=1.5;g.beginPath();g.moveTo(-12,1);g.lineTo(-2,-21);g.lineTo(11,1);g.closePath();g.fill();g.stroke();g.fillStyle='#f6dc7b';g.beginPath();g.arc(-1,-9,2.2,0,Math.PI*2);g.fill();g.fillStyle='#8c70d7';g.beginPath();g.ellipse(0,1,14,3.5,0,0,Math.PI*2);g.fill();
 }else if(id==='hat_horns'){
   g.fillStyle='#a94849';g.strokeStyle='#ffd0bc';g.lineWidth=1.4;g.beginPath();g.moveTo(-11,1);g.lineTo(-13,-11);g.quadraticCurveTo(-3,-8,-5,1);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(11,1);g.lineTo(13,-11);g.quadraticCurveTo(3,-8,5,1);g.closePath();g.fill();g.stroke();
 }else if(id==='hat_halo'){
   g.shadowColor='#fff0a4';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(11));g.strokeStyle='#ffeaa0';g.lineWidth=3;g.beginPath();g.ellipse(0,-12,12,4,0,0,Math.PI*2);g.stroke();g.strokeStyle='rgba(255,255,220,.6)';g.lineWidth=1;g.beginPath();g.ellipse(0,-12,16,6,0,0,Math.PI*2);g.stroke();
 }else if(id==='hat_samurai'){
   const m=g.createLinearGradient(0,-25,0,3);m.addColorStop(0,'#4d6f91');m.addColorStop(.55,'#1a334d');m.addColorStop(1,'#0d1d30');
   g.shadowColor='#6ccbd0';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(7));g.fillStyle=m;g.strokeStyle='#e7c77b';g.lineWidth=1.7;g.beginPath();g.moveTo(-15,2);g.lineTo(-13,-12);g.quadraticCurveTo(-8,-24,0,-22);g.quadraticCurveTo(9,-24,13,-12);g.lineTo(15,2);g.closePath();g.fill();g.stroke();
   g.fillStyle='#d9b65f';g.beginPath();g.moveTo(-8,-15);g.quadraticCurveTo(-18,-25,-22,-28);g.quadraticCurveTo(-17,-8,-7,-8);g.closePath();g.fill();g.beginPath();g.moveTo(8,-15);g.quadraticCurveTo(18,-25,22,-28);g.quadraticCurveTo(17,-8,7,-8);g.closePath();g.fill();
   g.fillStyle='#8fe8df';g.beginPath();g.moveTo(0,-24);g.lineTo(4,-14);g.lineTo(0,-8);g.lineTo(-4,-14);g.closePath();g.fill();
   g.strokeStyle='#fff0b8';g.lineWidth=1;g.beginPath();g.moveTo(-12,-4);g.lineTo(12,-4);g.stroke();
 }else if(id==='hat_phantom'){
   g.shadowColor='#a994ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(13));const q=g.createLinearGradient(-14,-24,12,5);q.addColorStop(0,'#9b8bd8');q.addColorStop(.45,'#51466f');q.addColorStop(1,'#211d38');g.fillStyle=q;g.strokeStyle='#d9caff';g.lineWidth=1.5;g.beginPath();g.moveTo(-15,2);g.quadraticCurveTo(-18,-20,0,-27);g.quadraticCurveTo(18,-20,15,2);g.quadraticCurveTo(0,-3,-15,2);g.fill();g.stroke();
   g.fillStyle='#251d42';g.beginPath();g.moveTo(-12,0);g.lineTo(-16,12);g.quadraticCurveTo(0,6,16,12);g.lineTo(12,0);g.closePath();g.fill();g.strokeStyle='#b7a8ee';g.beginPath();g.moveTo(-8,-11);g.quadraticCurveTo(0,-17,8,-11);g.stroke();g.fillStyle='#e8d8ff';g.beginPath();g.arc(0,-16,2,0,Math.PI*2);g.fill();
 }else if(id==='hat_celestial'){
   g.shadowColor='#8edfff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));g.fillStyle='#243b71';g.strokeStyle='#b9edff';g.lineWidth=1.6;g.beginPath();g.moveTo(-16,1);g.lineTo(-12,-13);g.lineTo(-7,-8);g.lineTo(0,-24);g.lineTo(7,-8);g.lineTo(12,-13);g.lineTo(16,1);g.closePath();g.fill();g.stroke();
   g.fillStyle='#fff0a2';g.beginPath();g.arc(0,-15,3,0,Math.PI*2);g.fill();g.fillStyle='#91dfff';for(let k=0;k<3;k++){g.beginPath();g.arc(-9+k*9,-4,1.5,0,Math.PI*2);g.fill();}g.strokeStyle='rgba(188,238,255,.8)';g.beginPath();g.ellipse(0,1,17,3,0,0,Math.PI*2);g.stroke();
 }else if(id==='hat_pirate'){
   const q=g.createLinearGradient(0,-20,0,5);q.addColorStop(0,'#293b57');q.addColorStop(1,'#101c2d');g.shadowColor='#d5b56f';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(6));g.fillStyle=q;g.strokeStyle='#dfc28a';g.lineWidth=1.6;g.beginPath();g.moveTo(-17,-1);g.quadraticCurveTo(-14,-22,0,-19);g.quadraticCurveTo(14,-22,17,-1);g.quadraticCurveTo(0,5,-17,-1);g.fill();g.stroke();g.fillStyle='#b9914f';g.beginPath();g.ellipse(0,2,21,4,0,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#f1e6ca';g.beginPath();g.arc(0,-9,5,0,Math.PI*2);g.fill();g.fillStyle='#2c3c54';g.beginPath();g.arc(0,-9,2.5,0,Math.PI*2);g.fill();g.strokeStyle='#f5d98a';g.lineWidth=1;g.beginPath();g.moveTo(-10,-13);g.lineTo(10,-13);g.stroke();
 }else if(id==='hat_royal'){
   const q=g.createLinearGradient(0,-29,0,3);q.addColorStop(0,'#fff0a0');q.addColorStop(.35,'#d69b3e');q.addColorStop(1,'#80502a');g.shadowColor='#f6cf70';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));g.fillStyle=q;g.strokeStyle='#fff0b6';g.lineWidth=1.8;g.beginPath();g.moveTo(-16,2);g.lineTo(-18,-16);g.lineTo(-7,-9);g.lineTo(0,-28);g.lineTo(7,-9);g.lineTo(18,-16);g.lineTo(16,2);g.closePath();g.fill();g.stroke();
   g.fillStyle='#a83250';g.beginPath();g.ellipse(0,-2,16,4,0,0,Math.PI*2);g.fill();g.fillStyle='#72dded';g.beginPath();g.moveTo(0,-20);g.lineTo(5,-13);g.lineTo(0,-7);g.lineTo(-5,-13);g.closePath();g.fill();g.fillStyle='#fff0a5';for(const xx of [-11,11]){g.beginPath();g.arc(xx,-5,1.8,0,Math.PI*2);g.fill();}
 }else if(id==='hat_cyber'){
   g.shadowColor='#54ffe7';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));const q=g.createLinearGradient(0,-19,0,5);q.addColorStop(0,'#4d728b');q.addColorStop(.5,'#172d42');q.addColorStop(1,'#0a1726');g.fillStyle=q;g.strokeStyle='#70fff0';g.lineWidth=1.7;g.beginPath();g.moveTo(-15,1);g.lineTo(-12,-14);g.lineTo(0,-20);g.lineTo(12,-14);g.lineTo(15,1);g.closePath();g.fill();g.stroke();g.fillStyle='#83fff3';g.globalAlpha=.85;rr(-12,-4,24,4,2);g.fill();g.globalAlpha=1;g.strokeStyle='#d4ffff';g.lineWidth=1;g.beginPath();g.moveTo(-8,-11);g.lineTo(8,-11);g.stroke();
 }else if(id==='hat_sakura'){
   g.shadowColor='#ff9fc9';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(10));g.fillStyle='#292a48';g.strokeStyle='#ffbad8';g.lineWidth=1.4;g.beginPath();g.arc(0,-3,12,Math.PI,Math.PI*2);g.lineTo(13,1);g.quadraticCurveTo(0,5,-13,1);g.closePath();g.fill();g.stroke();
   const flower=(fx,fy,scale)=>{g.save();g.translate(fx,fy);g.scale(scale,scale);for(let k=0;k<5;k++){g.rotate(Math.PI*2/5);g.fillStyle='#ffb4d2';g.beginPath();g.ellipse(0,-4,2.7,4.5,0,0,Math.PI*2);g.fill();}g.fillStyle='#ffe68f';g.beginPath();g.arc(0,0,1.8,0,Math.PI*2);g.fill();g.restore();};flower(8,-14,.8);flower(-7,-7,.55);g.strokeStyle='#9ce5c9';g.lineWidth=2;g.beginPath();g.moveTo(-15,0);g.lineTo(13,0);g.stroke();
 }else if(id==='hat_crystal'){
   g.shadowColor='#9bd5ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(13));g.fillStyle='#5c8fc4';g.strokeStyle='#e5f7ff';g.lineWidth=1.4;g.beginPath();g.moveTo(-13,1);g.lineTo(-8,-13);g.lineTo(-2,-4);g.lineTo(2,-23);g.lineTo(8,-5);g.lineTo(13,1);g.closePath();g.fill();g.stroke();g.fillStyle='#c9f5ff';g.beginPath();g.moveTo(2,-23);g.lineTo(5,-5);g.lineTo(0,-2);g.closePath();g.fill();
 }else if(id==='hat_oni'){
   g.fillStyle='#8e2f40';g.strokeStyle='#ffb28c';g.lineWidth=1.5;g.beginPath();g.moveTo(-13,1);g.lineTo(-17,-19);g.quadraticCurveTo(-5,-13,-6,1);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(13,1);g.lineTo(17,-19);g.quadraticCurveTo(5,-13,6,1);g.closePath();g.fill();g.stroke();g.fillStyle='#e9bb68';g.beginPath();g.ellipse(0,-2,13,4,0,0,Math.PI*2);g.fill();
 }else if(id==='hat_phoenix'){
   g.shadowColor='#ff9d58';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(14));for(let k=0;k<5;k++){g.fillStyle=k%2?'#e55b37':'#ffbd62';g.beginPath();g.moveTo(-8+k*4,2);g.quadraticCurveTo(-15+k*5,-13-k%2*5,-7+k*4,-22-k%3*3);g.quadraticCurveTo(1+k*2,-10,-2+k*4,2);g.fill();}g.fillStyle='#ffe59b';g.beginPath();g.arc(0,0,3,0,Math.PI*2);g.fill();
 }else if(id==='hat_frost'){
   g.shadowColor='#9ceeff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));g.fillStyle='#69b6d0';g.strokeStyle='#e0fbff';g.lineWidth=1.3;g.beginPath();g.moveTo(-14,1);g.lineTo(-10,-10);g.lineTo(-5,-4);g.lineTo(0,-19);g.lineTo(5,-4);g.lineTo(10,-10);g.lineTo(14,1);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(0,-7,2,0,Math.PI*2);g.fill();
 }else if(id==='hat_wing'){
   g.fillStyle='#d3e5f3';g.strokeStyle='#fff';g.lineWidth=1.2;for(let side of [-1,1]){g.beginPath();g.moveTo(side*2,0);g.quadraticCurveTo(side*13,-22,side*20,-14);g.quadraticCurveTo(side*15,-5,side*2,2);g.closePath();g.fill();g.stroke();for(let k=0;k<3;k++){g.beginPath();g.moveTo(side*(5+k*3),-3-k*2);g.lineTo(side*(15+k*2),-10-k*2);g.stroke();}}
 }else if(id==='hat_moon'){
   g.shadowColor='#c9d8ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));g.strokeStyle='#e4e8ff';g.lineWidth=3;g.beginPath();g.arc(0,-4,10,.15,Math.PI*1.85);g.stroke();g.fillStyle='#ffe89e';for(let k=0;k<3;k++){g.beginPath();g.arc(-11+k*11,-14-(k%2)*4,1.8,0,Math.PI*2);g.fill();}
 }else if(id==='hat_abyss'){
   g.shadowColor='#a98aff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(13));g.fillStyle='#29223f';g.strokeStyle='#c7a7ff';g.lineWidth=1.4;g.beginPath();g.moveTo(-13,1);g.lineTo(-17,-16);g.lineTo(-5,-9);g.lineTo(0,-21);g.lineTo(5,-9);g.lineTo(17,-16);g.lineTo(13,1);g.closePath();g.fill();g.stroke();g.fillStyle='#9a78e8';g.beginPath();g.arc(0,-5,3,0,Math.PI*2);g.fill();
 }else if(id==='hat_ranger'){
   g.fillStyle='#796047';g.strokeStyle='#d8c19b';g.lineWidth=1.4;g.beginPath();g.moveTo(-12,-1);g.lineTo(-9,-12);g.lineTo(9,-12);g.lineTo(12,-1);g.closePath();g.fill();g.stroke();g.beginPath();g.ellipse(0,0,16,3,0,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#75b88c';g.beginPath();g.moveTo(7,-8);g.quadraticCurveTo(18,-21,18,-7);g.quadraticCurveTo(13,-1,7,-8);g.fill();
 }
 g.restore();
}

function drawProfileCosmetics(x,y,w,h){
 const frameId=equippedCosmetic('frame');
 const frameColors={gold_frame:'#e7c66f',frame_crystal:'#9deaff',frame_royal:'#e8c06b',frame_ember:'#ff8b6b',frame_neon:'#6be9dc',frame_ocean:'#72bfff',frame_void:'#b18cff',frame_prism:'#d8b4ff'};
 const fc=frameColors[frameId];
 if(fc){
   const t=performance.now()/1000;
   g.save();g.shadowColor=fc;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,frameId==='frame_neon'?13:8);
   g.strokeStyle=fc;g.lineWidth=frameId==='gold_frame'?2.7:2.2;rr(x+1,y+1,w-2,h-2,12);g.stroke();
   g.shadowBlur=Math.min(cwActiveShadowBlurLimit,0);g.globalAlpha=.82;
   g.strokeStyle=fc;g.lineWidth=1;
   if(frameId==='gold_frame'){
     rr(x+5,y+5,w-10,h-10,9);g.stroke();
     for(const px of [x+12,x+w-12])for(const py of [y+12,y+h-12]){g.fillStyle='#fff0b0';g.beginPath();g.arc(px,py,2.1,0,Math.PI*2);g.fill();}
   }else if(frameId==='frame_crystal'||frameId==='frame_prism'){
     const pal=frameId==='frame_prism'?['#ff9fbe','#ffda8b','#8fe7d2','#8dbdff','#d1a4ff']:[fc,'#e4fdff'];
     for(let side=0;side<2;side++)for(let k=0;k<3;k++){
       const px=side?x+w-10-k*2:x+10+k*2,py=y+10+k*23;
       g.fillStyle=pal[(k+side*2)%pal.length];g.beginPath();g.moveTo(px,py-4);g.lineTo(px+4,py);g.lineTo(px,py+4);g.lineTo(px-4,py);g.closePath();g.fill();
     }
     if(frameId==='frame_prism'){g.globalAlpha=.6;g.lineWidth=1.2;g.strokeStyle='#fff';rr(x+4,y+4,w-8,h-8,9);g.stroke();}
   }else if(frameId==='frame_royal'){
     g.strokeStyle='#f8df9b';g.lineWidth=1.4;g.beginPath();g.moveTo(x+18,y+6);g.lineTo(x+25,y+12);g.lineTo(x+32,y+6);g.lineTo(x+39,y+12);g.lineTo(x+46,y+6);g.stroke();
     g.fillStyle='#fff0b4';g.beginPath();g.arc(x+w/2,y+8,2.3,0,Math.PI*2);g.fill();
     for(const px of [x+17,x+w-17]){g.fillStyle='#f6d98e';g.beginPath();g.arc(px,y+h-9,2,0,Math.PI*2);g.fill();}
   }else if(frameId==='frame_ember'){
     g.strokeStyle='#ffb07c';g.lineWidth=1.7;
     for(let side=0;side<2;side++){const sx=side?x+w-62:x+10,dir=side?-1:1;g.beginPath();g.moveTo(sx,y+h-7);g.quadraticCurveTo(sx+dir*13,y+h-22+Math.sin(t*3)*2,sx+dir*22,y+h-7);g.quadraticCurveTo(sx+dir*32,y+h-19+Math.cos(t*2)*2,sx+dir*42,y+h-7);g.stroke();}
   }else if(frameId==='frame_neon'){
     g.setLineDash([7,4]);g.lineWidth=1.1;g.strokeStyle='#a6fff4';rr(x+6,y+6,w-12,h-12,8);g.stroke();g.setLineDash([]);
     g.globalAlpha=.7;g.strokeStyle='#c5a0ff';g.beginPath();g.moveTo(x+8,y+17);g.lineTo(x+22,y+17);g.moveTo(x+w-22,y+h-17);g.lineTo(x+w-8,y+h-17);g.stroke();
   }else if(frameId==='frame_ocean'){
     g.strokeStyle='#a6e8ff';g.lineWidth=1.5;
     for(let row=0;row<2;row++){g.beginPath();g.moveTo(x+12,y+h-7-row*4);g.quadraticCurveTo(x+29,y+h-16-row*4,x+46,y+h-7-row*4);g.moveTo(x+w-46,y+h-7-row*4);g.quadraticCurveTo(x+w-29,y+h-16-row*4,x+w-12,y+h-7-row*4);g.stroke();}
     g.fillStyle='#d4f6ff';for(const px of [x+10,x+w-10]){g.beginPath();g.arc(px,y+12+Math.sin(t*2)*1.3,2,0,Math.PI*2);g.fill();}
   }else if(frameId==='frame_void'){
     g.setLineDash([3,5]);g.lineWidth=2;rr(x+5,y+5,w-10,h-10,9);g.stroke();g.setLineDash([]);
     for(let side=0;side<2;side++){const px=side?x+w-13:x+13;g.beginPath();g.moveTo(px,y+15);g.lineTo(px+(side?-6:6),y+24);g.lineTo(px,y+31);g.lineTo(px+(side?-5:5),y+39);g.stroke();}
   }
   g.restore();
 }
 const titleItem=shopItems.find(item=>item.id===equippedCosmetic('title'));
 if(titleItem){
   const tagColor=titleItem.color||'#e7c66f';g.save();
   const bx=x+17,by=y+h-19,bw=154,bh=15;
   g.shadowColor=tagColor;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,7);
   const ribbon=g.createLinearGradient(bx,by,bx+bw,by+bh);ribbon.addColorStop(0,'rgba(7,17,29,.98)');ribbon.addColorStop(.5,'rgba(20,34,49,.98)');ribbon.addColorStop(1,'rgba(7,17,29,.98)');g.fillStyle=ribbon;rr(bx,by,bw,bh,5);g.fill();
   g.strokeStyle=tagColor;g.lineWidth=1;rr(bx,by,bw,bh,5);g.stroke();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,0);
   g.fillStyle=tagColor;g.beginPath();g.moveTo(bx+8,by+3);g.lineTo(bx+12,by+7.5);g.lineTo(bx+8,by+12);g.lineTo(bx+4,by+7.5);g.closePath();g.fill();
   g.fillStyle='#fff0c1';g.beginPath();g.arc(bx+8,by+7.5,1.3,0,Math.PI*2);g.fill();
   txt(titleItem.titleText||titleItem.name,bx+84,by+10.3,7.1,tagColor,'center',950);
   g.restore();
 }
}
function drawVictoryCosmeticEffect(id,won){
 if(!id||!won)return;
 const t=performance.now()/1000;
 const palette={victory_glow:'#f2cf75',victory_fireworks:'#ffd36f',victory_lightning:'#8fe7ff',victory_snow:'#b8eaff',victory_petals:'#ffacd0',victory_rift:'#b99aff',victory_solar:'#ffe38b',victory_comets:'#82cfff'};
 const color=palette[id]||'#f2cf75';g.save();g.lineCap='round';g.lineJoin='round';g.globalAlpha=.86;g.strokeStyle=color;g.fillStyle=color;g.shadowColor=color;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,11);
 if(id==='victory_glow'){
   for(let k=0;k<4;k++){g.globalAlpha=.42-k*.075;g.lineWidth=k===0?3:1.3;g.beginPath();g.ellipse(480,248,116+k*25,39+k*12,t*.12,0,Math.PI*2);g.stroke();}
   for(let k=0;k<12;k++){const a=k*Math.PI/6+t*.04;g.globalAlpha=.65;g.beginPath();g.arc(480+Math.cos(a)*156,248+Math.sin(a)*61,1.8,0,Math.PI*2);g.fill();}
 }else if(id==='victory_fireworks'){
   const burst=(cx,cy,r,phase)=>{for(let k=0;k<14;k++){const a=k*Math.PI*2/14+phase,len=r*(.7+.3*Math.sin(t*2+k));g.globalAlpha=.5+.35*Math.sin(t*3+k);g.lineWidth=2;g.beginPath();g.moveTo(cx+Math.cos(a)*7,cy+Math.sin(a)*7);g.lineTo(cx+Math.cos(a)*len,cy+Math.sin(a)*len);g.stroke();g.beginPath();g.arc(cx+Math.cos(a)*(len+3),cy+Math.sin(a)*(len+3),1.7,0,Math.PI*2);g.fill();}};
   burst(255,205,43,t*.2);burst(705,205,43,-t*.18);burst(300,348,27,-t*.25);burst(660,348,27,t*.22);
 }else if(id==='victory_lightning'){
   for(let side of [-1,1]){
     for(let k=0;k<3;k++){const x=480+side*(300+k*23),y=182+k*77+Math.sin(t*4+k)*5;g.globalAlpha=.38+.22*Math.sin(t*5+k);g.lineWidth=2.5;g.beginPath();g.moveTo(x,y-35);g.lineTo(x-side*8,y-13);g.lineTo(x+side*4,y-4);g.lineTo(x-side*11,y+20);g.lineTo(x-side*5,y+8);g.lineTo(x+side*1,y+2);g.stroke();}
   }
   g.globalAlpha=.5;g.lineWidth=1.2;g.beginPath();g.moveTo(300,246);g.lineTo(340,228);g.lineTo(326,253);g.lineTo(354,264);g.moveTo(660,246);g.lineTo(620,228);g.lineTo(634,253);g.lineTo(606,264);g.stroke();
 }else if(id==='victory_snow'){
   for(let k=0;k<30;k++){
     const x=(k*71+Math.sin(t*.7+k)*13)%620+170,y=(k*47+t*22)%400+72,r=2+(k%3);
     g.globalAlpha=.38+.3*Math.sin(t*2+k);g.lineWidth=1.3;g.save();g.translate(x,y);g.rotate(t*.35+k);
     g.beginPath();g.moveTo(0,-r*2);g.lineTo(0,r*2);g.moveTo(-r*1.7,0);g.lineTo(r*1.7,0);g.moveTo(-r,-r);g.lineTo(r,r);g.moveTo(-r,r);g.lineTo(r,-r);g.stroke();g.restore();
   }
 }else if(id==='victory_petals'){
   for(let k=0;k<32;k++){
     const a=t*.45+k*Math.PI*2/32,rx=130+(k%5)*24,ry=56+(k%4)*18;
     const px=480+Math.cos(a)*rx,py=248+Math.sin(a)*ry;
     g.save();g.translate(px,py);g.rotate(a+t*1.3);g.globalAlpha=.45+.35*Math.sin(t*2+k);g.fillStyle=k%2?'#ffd6e7':'#ff9fc9';g.beginPath();g.ellipse(0,0,3.1,6.5,0,0,Math.PI*2);g.fill();g.restore();
   }
 }else if(id==='victory_rift'){
   for(const side of [-1,1]){
     const cx=480+side*310,cy=246;
     for(let k=0;k<3;k++){g.globalAlpha=.28+k*.11;g.lineWidth=2.2-k*.3;g.beginPath();g.ellipse(cx,cy,22+k*9,88+k*12,side*t*.13+k*.18,t*.2,t*.2+Math.PI*2);g.stroke();}
     for(let k=0;k<9;k++){const a=t*.5+k*Math.PI*2/9,px=cx+Math.cos(a)*58,py=cy+Math.sin(a)*92;g.globalAlpha=.6;g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(a+.6)*9,py+Math.sin(a+.6)*13);g.lineTo(px+Math.cos(a-.4)*15,py+Math.sin(a-.4)*18);g.stroke();}
   }
 }else if(id==='victory_solar'){
   const pulse=1+Math.sin(t*2.4)*.025;
   for(let k=0;k<3;k++){g.globalAlpha=.28-k*.05;g.lineWidth=2.4-k*.4;g.beginPath();g.ellipse(480,245,126*pulse+k*26,44*pulse+k*14,t*.06,0,Math.PI*2);g.stroke();}
   for(let k=0;k<28;k++){const a=k*Math.PI/14+t*.035,inner=158,outer=inner+(k%2?12:21);g.globalAlpha=.35+(k%3)*.12;g.lineWidth=k%2?1.4:2.4;g.beginPath();g.moveTo(480+Math.cos(a)*inner,245+Math.sin(a)*inner*.4);g.lineTo(480+Math.cos(a)*outer,245+Math.sin(a)*outer*.4);g.stroke();}
   g.fillStyle='#fff3bd';g.globalAlpha=.75;g.beginPath();g.arc(480,245,3+Math.sin(t*3),0,Math.PI*2);g.fill();
 }else if(id==='victory_comets'){
   for(let k=0;k<15;k++){
     const side=k%2?1:-1,phase=(t*.55+k*.19)%1,cx=480+side*(360-phase*170),cy=135+(k%5)*70+Math.sin(t*1.5+k)*9;
     g.globalAlpha=.42+.3*Math.sin(t*3+k);g.lineWidth=2+(k%2);g.beginPath();g.moveTo(cx-side*(26+k%4*5),cy-8);g.quadraticCurveTo(cx-side*12,cy-3,cx,cy);g.stroke();
     g.fillStyle='#f0fbff';g.beginPath();g.arc(cx,cy,2.1+(k%3)*.5,0,Math.PI*2);g.fill();
   }
 }
 g.restore();
}
function drawTimeRewindOverlay(){
 if(!timeRewind.active)return;
 const owner=F[timeRewind.ownerIndex];if(!owner)return;
 const phase=(timeRewind.visualTime||0)*3.2;
 const newest=rewindHistory[rewindHistory.length-1],current=rewindHistory[Math.max(0,Math.floor(timeRewind.cursor))];
 const backSeconds=Math.max(0,(newest?.time||0)-(current?.time||0));
 g.save();
 // A light temporal trace links the previous position to the restored position.
 const echoes=timeRewind.echoes||[];
 for(let i=0;i<echoes.length;i++){
   const q=echoes[i],f=F[i];if(!q||!f)continue;
   g.save();g.globalAlpha=.20;g.strokeStyle='#f3c9ed';g.shadowColor='#ff8be1';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(7));g.lineWidth=1.5;
   g.setLineDash([5,6]);g.lineDashOffset=-phase*12;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(f.x,f.y);g.stroke();g.setLineDash([]);g.restore();
 }
 // The clock floats over the character like a translucent hologram; no arena-wide tint is applied.
 g.save();g.translate(owner.x,owner.y-2);
 for(let k=0;k<2;k++){
   const r=71+k*8;
   g.globalAlpha=.22-k*.06;g.strokeStyle=k===0?'#ffd9f4':'#e9e0ff';g.lineWidth=k===0?1.8:1.1;
   g.setLineDash(k===0?[5,7]:[14,10]);g.lineDashOffset=-phase*(k===0?1.5:.9);
   g.beginPath();g.arc(0,0,r,phase*.12,phase*.12+Math.PI*1.72);g.stroke();
 }
 g.setLineDash([]);
 // Glass-like dial face, kept very transparent so the character remains visible.
 g.globalAlpha=.78;g.shadowColor='rgba(255,171,235,.28)';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(13));
 g.fillStyle='rgba(12,20,34,.18)';g.strokeStyle='rgba(255,230,250,.70)';g.lineWidth=1.8;
 g.beginPath();g.arc(0,0,61,0,Math.PI*2);g.fill();g.stroke();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));
 g.strokeStyle='rgba(255,230,250,.30)';g.lineWidth=1;
 g.beginPath();g.arc(0,0,54,0,Math.PI*2);g.stroke();
 // Fine minute marks and four readable hour marks.
 for(let i=0;i<48;i++){
   const a=i*Math.PI/24-Math.PI/2,major=i%4===0;
   const r1=major?48:52,r2=56;
   g.globalAlpha=major?.70:.30;g.strokeStyle=major?'#fff0fb':'#e6cde5';g.lineWidth=major?1.6:.8;
   g.beginPath();g.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);g.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);g.stroke();
 }
 g.globalAlpha=.82;g.fillStyle='#fff4fc';g.font='700 9px system-ui';g.textAlign='center';g.textBaseline='middle';
 [['12',0,-39],['3',39,0],['6',0,39],['9',-39,0]].forEach(([v,x,y])=>g.fillText(v,x,y));
 // Clock hands run counter-clockwise during the rewind.
 const minuteAngle=-phase*.72-Math.PI/2,secondAngle=-phase*2.25-Math.PI/2;
 g.lineCap='round';g.strokeStyle='rgba(255,245,253,.92)';g.lineWidth=3.2;
 g.beginPath();g.moveTo(0,4);g.lineTo(Math.cos(minuteAngle)*29,Math.sin(minuteAngle)*29);g.stroke();
 g.strokeStyle='rgba(255,128,218,.90)';g.lineWidth=1.8;
 g.beginPath();g.moveTo(0,7);g.lineTo(Math.cos(secondAngle)*45,Math.sin(secondAngle)*45);g.stroke();
 g.fillStyle='#fff';g.beginPath();g.arc(0,0,3.2,0,Math.PI*2);g.fill();
 g.restore();
 // Small status labels stay close to the clock rather than covering the arena.
 g.globalAlpha=.88;g.textAlign='center';g.textBaseline='alphabetic';g.font='900 10px system-ui';g.fillStyle='#fff1fb';
 g.shadowColor='rgba(255,111,213,.45)';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(7));g.fillText('TIME REWIND',owner.x,owner.y-83);
 g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));g.font='700 10px system-ui';g.fillStyle='rgba(255,238,250,.92)';
 g.fillText(`−${backSeconds.toFixed(1)}s`,owner.x,owner.y+82);
 g.restore();
}

function drawArchitectBlueprint(cast){
 if(!cast)return;
 const progress=clamp(cast.elapsed/cast.duration,0,1),t=performance.now()/1000;
 const rise=clamp((progress-.34)/.42,0,1),assemble=clamp((progress-.62)/.31,0,1);
 const x=cast.x,y=cast.y,r=ARCHITECT_CAST_RADIUS;
 g.save();g.translate(x,y);
 // Blueprint footprint and animated measurement rings.
 g.globalAlpha=.22+.42*(1-progress);
 g.strokeStyle='#a5f2f3';g.lineWidth=1.5;g.setLineDash([7,5]);g.lineDashOffset=-t*24;
 g.beginPath();g.ellipse(0,0,r*(.72+progress*.28),r*.48,0,0,Math.PI*2);g.stroke();
 g.beginPath();g.arc(0,0,r*(.50+.16*Math.sin(t*5)),0,Math.PI*2);g.stroke();g.setLineDash([]);
 g.globalAlpha=.24+.38*(1-progress);
 for(let k=-3;k<=3;k++){
   g.beginPath();g.moveTo(k*22,-r*.45);g.lineTo(k*22,r*.45);g.stroke();
   g.beginPath();g.moveTo(-r*.65,k*15);g.lineTo(r*.65,k*15);g.stroke();
 }
 // Four modular support columns rise from the marked corners.
 const points=[[-48,-30],[48,-30],[48,30],[-48,30]];
 points.forEach(([px,py],i)=>{
   const h=54*rise,offset=(1-rise)*18;
   g.save();g.translate(px,py+offset);
   g.globalAlpha=.35+.65*rise;
   const grad=g.createLinearGradient(-8,-h,8,0);grad.addColorStop(0,'#a5f2f3');grad.addColorStop(.45,'#174b66');grad.addColorStop(1,'#003153');
   g.fillStyle=grad;g.strokeStyle='#b9fbff';g.lineWidth=1.6;
   g.beginPath();g.moveTo(-7,0);g.lineTo(-7,-h+7);g.lineTo(-3,-h);g.lineTo(7,-h);g.lineTo(7,0);g.closePath();g.fill();g.stroke();
   g.strokeStyle='rgba(224,255,255,.88)';g.lineWidth=1;
   g.beginPath();g.moveTo(-3,-h+4);g.lineTo(-3,-4);g.moveTo(4,-h+5);g.lineTo(4,-4);g.stroke();
   g.fillStyle='#d9ffff';g.beginPath();g.arc(0,-h+3,2,0,Math.PI*2);g.fill();
   g.restore();
 });
 // Cross-beams slide in and lock the four columns into a single structure.
 if(assemble>0){
   g.globalAlpha=assemble;
   g.shadowColor='#a5f2f3';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(15));
   g.strokeStyle='#7edce8';g.lineWidth=7;g.lineCap='square';
   g.beginPath();g.moveTo(-48,-30-54*rise);g.lineTo(48,-30-54*rise);g.moveTo(48,30-54*rise);g.lineTo(-48,30-54*rise);g.stroke();
   g.strokeStyle='#e1ffff';g.lineWidth=1.5;g.beginPath();g.moveTo(-48,-34-54*rise);g.lineTo(48,-34-54*rise);g.stroke();
   g.fillStyle='#17445e';g.strokeStyle='#a5f2f3';g.lineWidth=2;
   g.beginPath();g.moveTo(-25,-63-54*rise);g.lineTo(-15,-75-54*rise);g.lineTo(15,-75-54*rise);g.lineTo(25,-63-54*rise);g.lineTo(15,-51-54*rise);g.lineTo(-15,-51-54*rise);g.closePath();g.fill();g.stroke();
   g.save();g.translate(0,-63-54*rise);g.rotate(t*2.8);
   g.strokeStyle='#d9ffff';g.lineWidth=2;g.beginPath();g.ellipse(0,0,17,7,0,0,Math.PI*2);g.stroke();
   g.rotate(Math.PI/2);g.strokeStyle='#69d4e1';g.beginPath();g.ellipse(0,0,17,7,0,0,Math.PI*2);g.stroke();
   g.fillStyle='#ffffff';g.beginPath();g.arc(0,0,4,0,Math.PI*2);g.fill();g.restore();
 }
 // Corner locking flashes and a compact architectural targeting label.
 if(progress<.98){
   g.globalAlpha=.7;g.fillStyle='#d9ffff';points.forEach(([px,py])=>{g.beginPath();g.arc(px,py,2.2+Math.sin(t*9)*.7,0,Math.PI*2);g.fill();});
   g.globalAlpha=.85;g.font='bold 9px system-ui';g.textAlign='center';g.fillText('ARCHITECTURE · '+Math.floor(progress*100)+'%',0,r*.72);
 }
 g.restore();
}


function drawSonicOrbitTrails(f){
 const r=f.sonicRush,target=r?.target;if(!r||r.phase!=='orbit'||!target)return;
 const radius=r.orbitRadius||sonicOrbitRadius(f,target),ry=radius*.78,phase=r.angle||0;
 g.save();g.translate(target.x,target.y);g.lineCap='round';g.lineJoin='round';
 // Several offset, smooth elliptical ribbons create one continuous high-speed orbit.
 const lanes=[
   {offset:-7,start:phase+.35,span:Math.PI*1.42,alpha:.17,width:17},
   {offset:2,start:phase-1.72,span:Math.PI*1.34,alpha:.24,width:10},
   {offset:10,start:phase+2.18,span:Math.PI*1.20,alpha:.16,width:6}
 ];
 for(const lane of lanes){
   g.globalAlpha=lane.alpha;g.strokeStyle=SONIC_TRAIL_COLOR;g.shadowColor=SONIC_TRAIL_COLOR;
   g.shadowBlur=Math.min(cwActiveShadowBlurLimit,18);g.lineWidth=lane.width;
   g.beginPath();g.ellipse(0,0,radius+lane.offset,ry+lane.offset*.78,0,lane.start,lane.start+lane.span);g.stroke();
   g.shadowBlur=0;g.globalAlpha=lane.alpha*.82;g.strokeStyle='#efffff';g.lineWidth=Math.max(1.2,lane.width*.16);
   g.beginPath();g.ellipse(0,0,radius+lane.offset,ry+lane.offset*.78,0,lane.start,lane.start+lane.span);g.stroke();
 }
 // Repeated tangent strokes are aligned with the direction of travel, not jagged like lightning.
 for(let k=0;k<13;k++){
   const a=phase-k*.34,x=Math.cos(a)*radius,y=Math.sin(a)*ry;
   const tx=-Math.sin(a),ty=Math.cos(a)*.78,n=Math.hypot(tx,ty)||1;
   const len=24+(k%4)*9,fade=1-k/15;
   g.save();g.translate(x,y);g.rotate(Math.atan2(ty/n,tx/n));g.globalAlpha=.08+fade*.16;
   g.strokeStyle=k%4===0?'#efffff':SONIC_TRAIL_COLOR;g.lineWidth=k%4===0?2:3.2;
   g.beginPath();g.moveTo(-len,0);g.quadraticCurveTo(-len*.38,-1.5,len*.12,0);g.stroke();g.restore();
 }
 g.restore();
}

function drawSonicRevealEchoes(f){
 const r=f.sonicRush;if(!r||r.phase!=='reveal')return;
 const progress=clamp(r.elapsed/SONIC_REVEAL_DURATION,0,1);
 g.save();
 for(let k=3;k>=1;k--){
   const offset=k*(5+progress*2),alpha=(1-progress)*(.085+(4-k)*.018);
   g.save();g.translate(f.x-Math.cos(f.facing||0)*offset,f.y-Math.sin(f.facing||0)*offset);
   g.globalAlpha=alpha;g.strokeStyle='#dffffb';g.lineWidth=2.2;g.shadowColor='#00D5C4';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,13);
   g.beginPath();g.arc(0,0,18,0,Math.PI*2);g.stroke();g.beginPath();g.arc(0,-23,11,0,Math.PI*2);g.stroke();
   g.beginPath();g.moveTo(-13,-2);g.lineTo(-22,7);g.moveTo(13,-2);g.lineTo(22,7);g.moveTo(-8,15);g.lineTo(-12,24);g.moveTo(8,15);g.lineTo(12,24);g.stroke();
   g.restore();
 }
 g.restore();
}

function drawF(f){if(f.fallen){
 const p=clamp(f.fallProgress||1,0,1),angle=(f.player?1:-1)*Math.PI*.48*p;
 g.save();g.translate(f.x,f.y+8*p);g.rotate(angle);
 g.globalAlpha=.28;g.fillStyle='#000';g.beginPath();g.ellipse(0,13,27,8,0,0,Math.PI*2);g.fill();
 g.globalAlpha=1;g.fillStyle='#777d83';g.strokeStyle='#c4c8cc';g.lineWidth=3;
 g.beginPath();g.arc(0,0,18,0,Math.PI*2);g.fill();g.stroke();
 g.fillStyle='#b5b8bb';g.beginPath();g.arc(0,-23,11,0,Math.PI*2);g.fill();
 g.strokeStyle='#aeb4b9';g.lineWidth=4;g.lineCap='round';
 g.beginPath();g.moveTo(8,2);g.lineTo(34,2);g.stroke();
 g.globalAlpha=.65;g.fillStyle='#d0d3d5';g.beginPath();g.ellipse(-4,4,7,3,-.3,0,Math.PI*2);g.fill();
 g.restore();return;
 }
 if(f.i===12&&f.sonicRush?.phase==='orbit'){drawSonicOrbitTrails(f);return;}
 if(f.i===11&&f.architectCast)drawArchitectBlueprint(f.architectCast);
 if(f.i===12&&f.sonicRush?.phase==='reveal')drawSonicRevealEchoes(f);
 if((f.hackLock||0)>0){
   const t=performance.now()/1000;g.save();g.translate(f.x,f.y);if(f.potionPending){const charge=1-f.potionPending.timer/2;g.rotate(-.08-.12*charge);}
   g.strokeStyle='#64ff72';g.fillStyle='#8aff8a';g.shadowColor='#35ff55';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(13));g.lineWidth=2;
   g.setLineDash([4,5]);g.lineDashOffset=-t*30;g.beginPath();g.ellipse(0,0,31+Math.sin(t*8)*3,39+Math.sin(t*8)*4,0,0,Math.PI*2);g.stroke();g.setLineDash([]);
   g.font='bold 9px monospace';g.textAlign='center';
   for(let k=0;k<7;k++){const x=Math.sin(t*2+k*2.4)*28,y=-48+((t*34+k*17)%96);g.fillText(k%2?'0101':'1010',x,y);}
    g.strokeStyle='#ff5265';g.shadowColor='#ff334f';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(16));g.lineWidth=3;
    g.beginPath();g.arc(0,-58,13,0,Math.PI*2);g.stroke();
    g.beginPath();g.moveTo(-8,-66);g.lineTo(8,-50);g.moveTo(8,-66);g.lineTo(-8,-50);g.stroke();
    g.font='bold 11px sans-serif';g.fillStyle='#ff6474';g.fillText('DEFENSE LOCKED',0,-80);
   g.restore();
 }
 if((f.evadeTimer||0)>0){
   const t=clamp(f.evadeTimer/.22,0,1);
   g.save();g.translate(f.x,f.y);g.globalAlpha=.28+.42*t;
   g.strokeStyle='#8cecff';g.shadowColor='#71e7ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));g.lineWidth=3;
   g.beginPath();g.ellipse(-Math.cos(f.facing||0)*18,4,30+8*(1-t),23,0,0,Math.PI*2);g.stroke();
   g.fillStyle='#b9f5ff';g.font='bold 9px system-ui';g.textAlign='center';g.fillText('DASH',0,-43);g.restore();
 }
 const showingRange=!!f.prep||f.warning>0;
 const capitalCharging=f.i===3&&((f.player&&f.prep==='special')||(!f.player&&f.aiType==='special'&&f.aiState==='warning'));
 const hacking=f.i===4&&((f.player&&f.prep==='special')||(!f.player&&f.aiType==='special'&&f.aiState==='warning'));
 const chemistryCharging=f.i===5&&((f.player&&f.prep==='special')||(!f.player&&f.aiType==='special'&&f.aiState==='warning'));
 const siyulAiming=f.i===7&&((f.prep==='special'&&f.siyulAim?.active)||(!f.player&&f.aiState==='warning'&&f.aiType==='special'));
 const banknoteCharging=f.i===6&&f.cashBurst&&f.cashBurst.phase==='charging',banknoteFiring=f.i===6&&f.cashBurst&&f.cashBurst.phase==='firing';
 if(siyulAiming){
   const t=performance.now()/1000,aimAngle=Number.isFinite(f.siyulAim?.angle)?f.siyulAim.angle:(Number.isFinite(f.aim)?f.aim:0);
   g.save();g.translate(f.x,f.y);g.rotate(aimAngle);
   const start=f.r*.85,length=144,width=18;
   g.shadowColor='#edf4ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));
   g.fillStyle='rgba(225,237,255,.23)';g.strokeStyle='rgba(235,244,255,.96)';g.lineWidth=2;
   g.beginPath();g.roundRect(start,-width/2,length,width,3);g.fill();g.stroke();
   g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));g.strokeStyle='rgba(255,255,255,.78)';g.lineWidth=1;
   g.setLineDash([7,5]);g.lineDashOffset=-t*22;g.beginPath();g.moveTo(start+7,0);g.lineTo(start+length-7,0);g.stroke();g.setLineDash([]);
   g.fillStyle='rgba(248,251,255,.95)';g.beginPath();g.moveTo(start+length,0);g.lineTo(start+length-11,-5);g.lineTo(start+length-11,5);g.closePath();g.fill();
   g.restore();
   const prepSeconds=f.player?clamp(f.siyulPrepTimer||0,0,1):clamp(1-(f.aiTimer||0),0,1);
   // Keep a compact overhead cue; the under-character preparation bar is intentionally removed.
   txt(`준비 · ${Math.max(0,1-prepSeconds).toFixed(1)}초`,f.x,f.y-66,10,'#f0f5ff','center',850);
 }
 if(banknoteCharging||banknoteFiring){
   const q=f.cashBurst,progress=banknoteCharging?clamp(q.charge/3,0,1):1,t=performance.now()/1000;
   const palette=q.jackpot?['#f4d34f','#f4d34f','#f4d34f','#f4d34f']:['#68c9ee','#f29a45','#42bd79','#f4d34f'];
   g.save();g.translate(f.x,f.y);
   // Clean circular charge indicator; remove the four rectangular loading slots and text.
   g.shadowColor='#e8c66c';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(15));
   g.strokeStyle=q.jackpot?'rgba(255,226,120,.52)':'rgba(255,225,155,.2)';g.lineWidth=q.jackpot?3.2:2;
   g.beginPath();g.arc(0,0,38+(q.jackpot?Math.sin(t*9)*2:0),0,Math.PI*2);g.stroke();
   g.strokeStyle='#ffe6a0';g.lineWidth=2.8;g.lineCap='round';
   g.beginPath();g.arc(0,0,38,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);g.stroke();
   for(let k=0;k<4;k++){
     const a=-Math.PI/2+k*Math.PI/2,loaded=k<q.loaded.length;
     const px=Math.cos(a)*38,py=Math.sin(a)*38;
     g.globalAlpha=loaded?1:.28;g.fillStyle=palette[k];g.shadowColor=palette[k];g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(loaded?13:4));
     g.beginPath();g.arc(px,py,loaded?4.8:3.2,0,Math.PI*2);g.fill();
   }
   g.globalAlpha=banknoteFiring?.9:.45;g.strokeStyle='#fff0bd';g.lineWidth=1.2;
   g.beginPath();g.arc(0,0,45, t*1.3,t*1.3+Math.PI*.55);g.stroke();
   g.restore();
 }
 if(chemistryCharging){
   const t=performance.now()/1000;
   g.save();g.translate(f.x,f.y);g.shadowColor='#b77aff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(20));
   g.strokeStyle='#c99aff';g.lineWidth=2.5;g.setLineDash([4,4]);g.lineDashOffset=-t*30;
   g.beginPath();g.arc(0,0,31+Math.sin(t*8)*4,0,Math.PI*2);g.stroke();g.setLineDash([]);
   for(let k=0;k<8;k++){const q=t*2+k*Math.PI/4;g.fillStyle=k%2?'#ff5265':'#bd83ff';g.beginPath();g.arc(Math.cos(q)*39,Math.sin(q)*28,2.5,0,Math.PI*2);g.fill();}
   g.restore();
 }

 if(hacking){
   const progress=clamp((f.hackCharge||0)/3,0,1),t=performance.now()/1000;
   g.save();g.translate(f.x,f.y);g.strokeStyle='#75ff83';g.shadowColor='#35ff55';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));g.lineWidth=2.5;
   g.setLineDash([5,4]);g.lineDashOffset=-t*35;g.beginPath();g.arc(0,0,28+progress*15,0,Math.PI*2*progress);g.stroke();g.setLineDash([]);
   g.fillStyle='#a4ff9b';g.font='bold 10px monospace';g.textAlign='center';g.fillText('HACK '+Math.floor(progress*100)+'%',0,-55);
   for(let k=0;k<5;k++)g.fillText(k%2?'0101':'1010',Math.cos(t*2+k)*38,Math.sin(t*2+k)*25);
   g.restore();
 }
 if(capitalCharging){
   const progress=f.player?clamp(f.powerCharge/3,0,1):clamp((3-f.aiTimer)/3,0,1);
   const pulse=1+Math.sin(performance.now()/100)*.06;
   g.save();g.globalAlpha=.25+.35*progress;
   const glow=g.createRadialGradient(f.x,f.y,4,f.x,f.y,48*pulse);
   glow.addColorStop(0,'#fff0cf');glow.addColorStop(.55,'#ff9b3d');glow.addColorStop(1,'#ff9b3d00');
   g.fillStyle=glow;g.beginPath();g.arc(f.x,f.y,48*pulse,0,Math.PI*2);g.fill();
   g.globalAlpha=.9;g.strokeStyle='#ffb36b';g.lineWidth=3;g.beginPath();g.arc(f.x,f.y,30,0,Math.PI*2*progress);g.stroke();
   txt(`INVEST ${Math.floor(progress*100)}%`,f.x,f.y-70,12,'#ffc18c');
   g.restore();
 }
 // Special moves have dedicated visual effects; hide the yellow sector for all of them.
  if(showingRange && f.prep!=='special' && !(!f.player&&f.aiType==='special')){
   const special=false;
   const opponent=F.find(other=>other!==f);const radius=f.range+f.r+(opponent?opponent.r:0);
   const half=special?.52:.39,base=opponent?Math.atan2(opponent.y-f.y,opponent.x-f.x):(Number.isFinite(f.facing)?f.facing:(Number.isFinite(f.aim)?f.aim:0));
   g.beginPath();g.moveTo(f.x,f.y);g.arc(f.x,f.y,radius,base-half,base+half);g.closePath();
   g.fillStyle=special?'#ffbd5930':(f.player?'#79d5ff30':'#ff777730');g.fill();
   g.setLineDash([7,6]);g.lineWidth=2;
   g.strokeStyle=special?'#ffbd59':(f.player?'#79d5ff':'#ff7777');
   g.beginPath();g.arc(f.x,f.y,radius,base-half,base+half);g.stroke();
   g.beginPath();g.moveTo(f.x,f.y);g.lineTo(f.x+Math.cos(base-half)*radius,f.y+Math.sin(base-half)*radius);
   g.moveTo(f.x,f.y);g.lineTo(f.x+Math.cos(base+half)*radius,f.y+Math.sin(base+half)*radius);g.stroke();g.setLineDash([]);
 }
 const dopingVisualScale=(f.dopingTimer||0)>0?1.30:1;
 const sonicRevealProgress=f.i===12&&f.sonicRush?.phase==='reveal'?clamp(f.sonicRush.elapsed/SONIC_REVEAL_DURATION,0,1):1;
 const sonicRevealAlpha=f.i===12&&f.sonicRush?.phase==='reveal'?.18+.82*(sonicRevealProgress*sonicRevealProgress*(3-2*sonicRevealProgress)):1;
 g.save();g.globalAlpha*=sonicRevealAlpha;g.translate(f.x,f.y);g.scale(dopingVisualScale,dopingVisualScale);g.translate(-f.x,-f.y);
 if(f.player)drawCosmeticAuraAt(f.x,f.y,34,equippedCosmetic('aura'));
 g.fillStyle='#0005';g.beginPath();g.ellipse(f.x,f.y+17,22,8,0,0,Math.PI*2);g.fill();
 // Park Jeong-seo's DNA awakening: a ground sigil, orbiting double helix,
 // and converging cell-like particles build visibly around the caster.
 const dnaAICharging=!f.player&&f.i===0&&f.aiType==='special'&&f.aiState==='warning';
 const dnaCharging=f.i===0&&(f.prep==='special'||dnaAICharging);
 if(dnaCharging){
   const t=performance.now()/1000;
   const charge=dnaAICharging?clamp((3-f.aiTimer)/3,0,1):clamp((f.dnaCharge||0)/3,0,1);
   const pulse=.5+.5*Math.sin(t*8);
   g.save();g.translate(f.x,f.y);
   // Ground-level biological research sigil.
   g.globalAlpha=.42+.35*charge;
   g.shadowColor='#59ff9d';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12+14*charge));
   g.strokeStyle='#74ffad';g.lineWidth=1.8+charge;
   g.setLineDash([5,4]);g.lineDashOffset=-t*24;
   g.beginPath();g.ellipse(0,15,34+charge*9,12+charge*3,0,0,Math.PI*2);g.stroke();
   g.setLineDash([]);
   for(let k=0;k<3;k++){
     const a=t*(1.2+k*.22)+k*Math.PI*2/3;
     g.globalAlpha=.35+.5*charge;
     g.fillStyle=k===1?'#caff78':'#73ffd0';
     g.beginPath();g.arc(Math.cos(a)*(28+charge*8),15+Math.sin(a)*9,2.2+charge,0,Math.PI*2);g.fill();
   }
   // Twin DNA strands spiral around the fighter.
   g.globalAlpha=.68+.28*charge;
   for(let strand=0;strand<2;strand++){
     g.beginPath();
     for(let j=0;j<=24;j++){
       const u=j/24, yy=-43+u*67;
       const phase=u*Math.PI*3.2+t*3.1;
       const xx=Math.sin(phase+strand*Math.PI)* (23+charge*7);
       if(j===0)g.moveTo(xx,yy);else g.lineTo(xx,yy);
     }
     g.strokeStyle=strand?'#a2f5ff':'#78ff9f';g.lineWidth=2.7+charge*1.2;
     g.shadowColor=strand?'#66eaff':'#50ff91';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(10+charge*12));g.stroke();
   }
   // Cross-links make the helix read clearly as DNA, not generic rings.
   g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(5));g.lineWidth=1.5;g.strokeStyle='rgba(210,255,220,.85)';
   for(let j=0;j<9;j++){
     const u=j/8,yy=-40+u*61,phase=u*Math.PI*3.2+t*3.1;
     const x1=Math.sin(phase)* (23+charge*7),x2=-x1;
     g.globalAlpha=.35+.55*charge;
     g.beginPath();g.moveTo(x1,yy);g.lineTo(x2,yy);g.stroke();
   }
   // Cell-like motes spiral inward as the charge grows.
   for(let k=0;k<12;k++){
     const a=t*(1.3+k*.025)+k*Math.PI*2/12;
     const rr=49-charge*13+Math.sin(t*5+k)*3;
     const px=Math.cos(a)*rr,py=-8+Math.sin(a)*rr*.62;
     g.globalAlpha=.35+.6*charge;
     g.fillStyle=k%3===0?'#e0ff9b':(k%3===1?'#83ffe0':'#a4efff');
     g.shadowColor=g.fillStyle;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(7+charge*8));
     g.beginPath();g.arc(px,py,1.7+charge*1.5,0,Math.PI*2);g.fill();
   }
   // Charge halo expands and brightens toward release.
   g.globalAlpha=.12+.2*charge+.08*pulse;
   const halo=g.createRadialGradient(0,-5,7,0,-5,39+charge*17);
   halo.addColorStop(0,'#baffd0');halo.addColorStop(.5,'#48ff9b');halo.addColorStop(1,'rgba(72,255,155,0)');
   g.fillStyle=halo;g.beginPath();g.arc(0,-5,39+charge*17,0,Math.PI*2);g.fill();
   g.restore();g.globalAlpha=1;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));
 }

 g.fillStyle=(f.i===6?'#171a20':f.i===7?'#f5f7fb':f.color);g.beginPath();g.arc(f.x,f.y,18,0,Math.PI*2);g.fill();g.strokeStyle=f.i===6?'#d9b75d':f.i===7?'#aebbd0':f.i===8?'#ffb4ec':f.i===9?'#f0dfbb':f.i===10?'#ff9aaa':f.i===11?'#a5f2f3':f.i===12?'#bafff8':f.i===13?'#E8C67A':'#e9f1f8';g.lineWidth=3;g.stroke();
 if(f.i===13){g.save();g.translate(f.x,f.y);g.strokeStyle='#FFEA70';g.lineWidth=1.5;g.shadowColor='#FFEA70';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,7);g.beginPath();g.arc(0,0,7,0,Math.PI*2);g.stroke();for(let k=0;k<3;k++){const a=-Math.PI/2+k*Math.PI*2/3;g.beginPath();g.moveTo(Math.cos(a)*7,Math.sin(a)*7);g.lineTo(Math.cos(a)*12,Math.sin(a)*12);g.stroke();g.beginPath();g.arc(Math.cos(a)*13,Math.sin(a)*13,2,0,Math.PI*2);g.fillStyle='#FFEA70';g.fill();}g.restore();}
 if(f.i===7){g.strokeStyle='#c4cedf';g.lineWidth=2;g.beginPath();g.moveTo(f.x-8,f.y+4);g.lineTo(f.x+8,f.y+4);g.stroke();g.fillStyle='#dbe3f0';g.beginPath();g.moveTo(f.x,f.y-13);g.lineTo(f.x+4,f.y-6);g.lineTo(f.x,f.y+1);g.lineTo(f.x-4,f.y-6);g.closePath();g.fill();}
 if(f.i===6){g.fillStyle='#d9b75d';g.beginPath();g.moveTo(f.x-5,f.y-13);g.lineTo(f.x,f.y-4);g.lineTo(f.x+5,f.y-13);g.lineTo(f.x+2,f.y+10);g.lineTo(f.x-2,f.y+10);g.closePath();g.fill();}
 if(f.i===11){g.strokeStyle='#a5f2f3';g.lineWidth=1.7;g.beginPath();g.moveTo(f.x-7,f.y-5);g.lineTo(f.x+7,f.y-5);g.lineTo(f.x+7,f.y+5);g.lineTo(f.x-7,f.y+5);g.closePath();g.stroke();g.beginPath();g.moveTo(f.x-7,f.y);g.lineTo(f.x+7,f.y);g.moveTo(f.x,f.y-5);g.lineTo(f.x,f.y+5);g.stroke();}
 
 g.fillStyle='#f5d7bd';g.beginPath();g.arc(f.x,f.y-23,11,0,Math.PI*2);g.fill();
 if(f.player)drawCosmeticHatAt(f.x,f.y-36,equippedCosmetic('hat'),.82);
 g.save();
 // Weapon direction is locked to the opponent's current bearing.
 // Earlier swing rotation could make the blade visibly point away from the target.
 // Song Siyul keeps his intentional reverse-aim special stance.
 const weaponOpponent=F.find(other=>other&&other!==f&&!other.isSummon);
 const weaponAim=(f.i===7&&f.siyulAim?.active&&Number.isFinite(f.siyulAim.angle))
   ?f.siyulAim.angle
   :(weaponOpponent?angleTo(f,weaponOpponent):(Number.isFinite(f.facing)?f.facing:(Number.isFinite(f.aim)?f.aim:0)));
 const swingDuration=f.attackKind==='special'?.42:.29;
 const rawSwing=f.attackAnim>0?clamp(1-f.attackAnim/swingDuration,0,1):0;
 const easedSwing=rawSwing*rawSwing*(3-2*rawSwing);
 const weaponThrust=f.attackAnim>0?Math.sin(easedSwing*Math.PI)*4.5:0;
 const shoulderX=f.x+Math.cos(weaponAim)*5;
 const shoulderY=f.y-5+Math.sin(weaponAim)*5;
 g.translate(shoulderX,shoulderY);g.rotate(weaponAim);
 if(weaponThrust)g.translate(weaponThrust,0);
 const siyulThrust=f.i===7&&f.attackKind==='special'&&f.attackAnim>0?Math.sin(clamp(1-f.attackAnim/.40,0,1)*Math.PI)*30:0;
 if(siyulThrust)g.translate(siyulThrust,0);
 const weaponGlow=f.flash>0?1:0;
 g.lineCap='round';g.lineJoin='round';
 if(f.i===0){
   // Park Jeong-seo: biotech DNA stylus — a green molecular research wand.
   g.shadowColor='#67f0a0';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?18:8));
   g.strokeStyle='#d8ffe8';g.lineWidth=5;
   g.beginPath();g.moveTo(7,0);g.lineTo(36,0);g.stroke();
   g.strokeStyle='#4be08b';g.lineWidth=3;
   g.beginPath();g.moveTo(12,-4);g.bezierCurveTo(19,-12,25,12,33,4);g.moveTo(12,4);g.bezierCurveTo(19,12,25,-12,33,-4);g.stroke();
   g.fillStyle='#aaffc9';g.beginPath();g.arc(37,0,5,0,Math.PI*2);g.fill();
   g.strokeStyle='#eafff1';g.lineWidth=2;g.beginPath();g.moveTo(4,-7);g.lineTo(4,7);g.stroke();
 }else if(f.i===1){
   // Moon Jin-woo: gene-editing ring emitter, a compact molecular-tech device.
   g.shadowColor='#57efff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?20:9));
   g.fillStyle='#163f5b';g.strokeStyle='#8cf6ff';g.lineWidth=2.5;
   g.beginPath();g.roundRect(7,-8,27,16,6);g.fill();g.stroke();
   g.strokeStyle='#c9ffff';g.lineWidth=2;
   g.beginPath();g.arc(35,0,9,-Math.PI*.8,Math.PI*.8);g.stroke();
   g.fillStyle='#59e9f4';g.beginPath();g.arc(19,0,3.5,0,Math.PI*2);g.fill();
   g.strokeStyle='#66eefa';g.beginPath();g.moveTo(11,-11);g.lineTo(18,-15);g.lineTo(25,-11);g.stroke();
 }else if(f.i===2){
   // Choi Ma-rae: pharmacy capsule baton with a split-color capsule head.
   g.shadowColor='#62efad';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?18:8));
   g.strokeStyle='#d8ffe8';g.lineWidth=5;g.beginPath();g.moveTo(7,0);g.lineTo(29,0);g.stroke();
   g.fillStyle='#f2fff8';g.strokeStyle='#3bd58d';g.lineWidth=2.5;
   g.beginPath();g.roundRect(25,-7,20,14,7);g.fill();g.stroke();
   g.save();g.beginPath();g.roundRect(25,-7,20,14,7);g.clip();
   g.fillStyle='#42d99a';g.fillRect(25,-7,10,14);g.restore();
   g.strokeStyle='#eafff3';g.lineWidth=1.5;g.beginPath();g.moveTo(35,-6);g.lineTo(35,6);g.stroke();
 }else if(f.i===3){
   // Jung Ju-hwan: executive briefcase-shaped command baton with a gold growth emblem.
   g.shadowColor='#ffbd62';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?20:9));
   g.fillStyle='#603b20';g.strokeStyle='#ffd28a';g.lineWidth=2.5;
   g.beginPath();g.roundRect(9,-10,30,20,4);g.fill();g.stroke();
   g.strokeStyle='#ffe6b6';g.lineWidth=2;g.beginPath();g.moveTo(17,-10);g.lineTo(17,-15);g.lineTo(31,-15);g.lineTo(31,-10);g.stroke();
   g.fillStyle='#ffcf70';g.beginPath();g.arc(24,0,4,0,Math.PI*2);g.fill();
   g.strokeStyle='#fff0c9';g.lineWidth=1.5;g.beginPath();g.moveTo(24,3);g.lineTo(24,-3);g.moveTo(21,0);g.lineTo(24,-3);g.lineTo(27,0);g.stroke();
 }else if(f.i===4){
   // Kim Min-seong: a compact silver cyber-computer with a luminous green hacking display.
   g.shadowColor='#66ff79';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?22:11));
   // open laptop screen
   g.fillStyle='#555e68';g.strokeStyle='#c8d1db';g.lineWidth=2.5;
   g.beginPath();g.roundRect(12,-20,29,23,3);g.fill();g.stroke();
   g.fillStyle='#071c16';g.strokeStyle='#6dff83';g.lineWidth=1.4;
   g.beginPath();g.roundRect(15,-17,23,16,1.8);g.fill();g.stroke();
   g.save();g.beginPath();g.roundRect(15,-17,23,16,1.8);g.clip();
   g.fillStyle='#82ff91';g.font='bold 4px monospace';g.textAlign='left';
   g.fillText('0101',17,-12);g.fillText('HACK',17,-7);g.fillText('1010',27,-12);
   g.strokeStyle='#48ff6a';g.lineWidth=.8;g.beginPath();g.moveTo(17,-4);g.lineTo(35,-4);g.stroke();g.restore();
   // keyboard/base
   g.fillStyle='#89939e';g.strokeStyle='#e2e8ef';g.lineWidth=1.7;
   g.beginPath();g.moveTo(9,4);g.lineTo(43,4);g.lineTo(48,10);g.lineTo(5,10);g.closePath();g.fill();g.stroke();
   g.strokeStyle='#d9e1e9';g.lineWidth=.7;
   for(let k=0;k<5;k++){g.beginPath();g.moveTo(12+k*6,6);g.lineTo(13+k*6,8);g.stroke();}
   g.fillStyle='#68ff7a';g.beginPath();g.arc(27,1,2,0,Math.PI*2);g.fill();
 }else if(f.i===5){
   // Lee Seung-yong: glowing purple triangular flask with a red healing reagent.
   g.shadowColor='#bd83ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?25:12));
   g.fillStyle='#7c4ca5';g.strokeStyle='#ead7ff';g.lineWidth=2.5;
   g.beginPath();g.moveTo(20,-19);g.lineTo(30,-19);g.lineTo(30,-8);g.lineTo(43,10);
   g.quadraticCurveTo(46,16,38,17);g.lineTo(10,17);g.quadraticCurveTo(3,16,7,9);
   g.lineTo(20,-8);g.closePath();g.fill();g.stroke();
   g.fillStyle='#ff4058';g.globalAlpha=.9;
   g.beginPath();g.moveTo(12,7);g.lineTo(39,7);g.lineTo(43,13);g.quadraticCurveTo(44,15,38,15);
   g.lineTo(11,15);g.quadraticCurveTo(7,14,9,11);g.closePath();g.fill();g.globalAlpha=1;
   g.strokeStyle='#f4eaff';g.lineWidth=2;g.beginPath();g.moveTo(19,-19);g.lineTo(31,-19);g.stroke();
   g.fillStyle='#d9b7ff';g.beginPath();g.arc(17,1,2.2,0,Math.PI*2);g.arc(34,-2,1.8,0,Math.PI*2);g.fill();
 }else if(f.i===6){g.shadowColor='#e0c16c';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?18:8));g.strokeStyle='#171a20';g.lineWidth=7;g.beginPath();g.moveTo(7,0);g.lineTo(42,0);g.stroke();g.strokeStyle='#d9b75d';g.lineWidth=2.3;g.beginPath();g.moveTo(12,-4);g.lineTo(12,4);g.moveTo(18,-3);g.lineTo(18,3);g.moveTo(34,-3);g.lineTo(34,3);g.stroke();g.fillStyle='#d9b75d';g.beginPath();g.moveTo(42,-4);g.lineTo(52,0);g.lineTo(42,4);g.closePath();g.fill();}else if(f.i===7){
   // Song Siyul: a slim silver rapier with a small swept guard.
   g.shadowColor='#eef3ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?22:10));g.strokeStyle='#f7f9ff';g.lineWidth=2.5;g.beginPath();g.moveTo(9,0);g.lineTo(54,0);g.stroke();
   g.strokeStyle='#9daec9';g.lineWidth=1.2;g.beginPath();g.moveTo(49,0);g.lineTo(59,-2);g.stroke();
   g.strokeStyle='#c5d0e4';g.lineWidth=3;g.beginPath();g.moveTo(14,-8);g.quadraticCurveTo(22,0,14,8);g.stroke();
   g.strokeStyle='#f4f7ff';g.lineWidth=3.8;g.beginPath();g.moveTo(6,0);g.lineTo(12,0);g.stroke();g.fillStyle='#d6deec';g.beginPath();g.arc(5,0,2.8,0,Math.PI*2);g.fill();
 }else if(f.i===8){
   // Jo Yeong-sin: Chronostick, a gyroscope staff with a bright magenta temporal core.
   const t=performance.now()/1000;g.shadowColor='#ff35c9';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?28:16));
   g.strokeStyle='#f9d6f2';g.lineWidth=4.5;g.beginPath();g.moveTo(7,0);g.lineTo(36,0);g.stroke();
   g.strokeStyle='#ff59d2';g.lineWidth=2;g.beginPath();g.moveTo(10,0);g.lineTo(37,0);g.stroke();
   g.save();g.translate(39,0);g.rotate(-t*2.8);g.strokeStyle='#ff8ce1';g.lineWidth=3;g.beginPath();g.ellipse(0,0,11,5,0,0,Math.PI*2);g.stroke();
   g.rotate(Math.PI/2);g.strokeStyle='#ffd5f5';g.lineWidth=2.3;g.beginPath();g.ellipse(0,0,11,5,0,0,Math.PI*2);g.stroke();
   g.fillStyle='#fff4fd';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(20));g.beginPath();g.arc(0,0,4.5,0,Math.PI*2);g.fill();g.restore();
 }else if(f.i===9){
   // 허영재의 기본 무기: 손잡이에 가죽을 감은 고대 석제 전투 도끼.
   g.shadowColor='#b8a98f';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?20:8));drawStoneAxe(.88);
 }else if(f.i===10){
   // 박찬우: 내부에 진홍색 액체가 보이는 투명한 주사기.
   g.shadowColor='#e60026';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?22:10));
   g.fillStyle='#edf5fa';g.strokeStyle='#ffffff';g.lineWidth=1.8;
   g.beginPath();g.roundRect(12,-7,29,14,3.5);g.fill();g.stroke();
   g.save();g.beginPath();g.roundRect(14,-4.5,24,9,2);g.clip();
   const bloodGrad=g.createLinearGradient(14,-4,38,4);bloodGrad.addColorStop(0,'#a50020');bloodGrad.addColorStop(.55,'#ed1237');bloodGrad.addColorStop(1,'#7c0018');
   g.fillStyle=bloodGrad;g.fillRect(14,-4.5,24,9);
   g.fillStyle='rgba(255,255,255,.42)';g.fillRect(16,-3.7,18,1.2);g.restore();
   g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?14:5));g.fillStyle='#dce8ef';g.strokeStyle='#ffffff';g.lineWidth=1.5;
   g.beginPath();g.roundRect(40,-4,7,8,1.5);g.fill();g.stroke();
   g.strokeStyle='#f5fbff';g.lineWidth=2;g.beginPath();g.moveTo(47,0);g.lineTo(59,0);g.stroke();
   g.strokeStyle='#a9bac8';g.lineWidth=1;g.beginPath();g.moveTo(57,0);g.lineTo(60,0);g.stroke();
   g.fillStyle='#d7e3eb';g.strokeStyle='#ffffff';g.lineWidth=1.3;
   g.beginPath();g.roundRect(7,-9,5,18,1.5);g.fill();g.stroke();
   g.strokeStyle='#e8f2f7';g.lineWidth=2.2;g.beginPath();g.moveTo(4,-10);g.lineTo(4,10);g.stroke();
   g.strokeStyle='#b9cbd6';g.lineWidth=1;g.beginPath();g.moveTo(9,-5);g.lineTo(9,5);g.stroke();
 }else if(f.i===11){
   // 문태영: ARCHITECT CORE — same detailed design, slightly reduced overall size.
   g.save();g.scale(.90,.90);
   const t=performance.now()/1000,deploy=f.architectCast?clamp(f.architectCast.elapsed/.42,0,1):0,frameSpread=23+deploy*12,frameEnd=52+deploy*14,spin=t*2.4+deploy*7;
   g.shadowColor='#a5f2f3';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?27:12));
   g.strokeStyle='#111d2a';g.lineWidth=10;g.beginPath();g.moveTo(5,0);g.lineTo(24,0);g.stroke();
   g.strokeStyle='#53758c';g.lineWidth=2;g.beginPath();g.moveTo(7,-3);g.lineTo(22,-3);g.moveTo(7,3);g.lineTo(22,3);g.stroke();
   const armor=g.createLinearGradient(12,-19,54,18);armor.addColorStop(0,'#17445e');armor.addColorStop(.48,'#003153');armor.addColorStop(1,'#071827');
   g.fillStyle=armor;g.strokeStyle='#6d93a8';g.lineWidth=2.2;
   g.beginPath();g.moveTo(13,-13);g.lineTo(25,-19);g.lineTo(49,-16);g.lineTo(59,-7);g.lineTo(59,7);g.lineTo(49,16);g.lineTo(25,19);g.lineTo(13,13);g.closePath();g.fill();g.stroke();
   g.fillStyle='rgba(165,242,243,.12)';g.strokeStyle='#6d93a8';g.lineWidth=1.2;
   g.beginPath();g.moveTo(21,-13);g.lineTo(29,-(frameSpread-3));g.lineTo(frameEnd,-(frameSpread-3));g.lineTo(frameEnd-5,-10);g.lineTo(34,-8);g.closePath();g.fill();g.stroke();
   g.beginPath();g.moveTo(21,13);g.lineTo(29,frameSpread-3);g.lineTo(frameEnd,frameSpread-3);g.lineTo(frameEnd-5,10);g.lineTo(34,8);g.closePath();g.fill();g.stroke();
   g.strokeStyle='#9cb6c6';g.lineWidth=4;g.lineCap='square';
   g.beginPath();g.moveTo(20,-13);g.lineTo(29,-frameSpread);g.lineTo(frameEnd,-frameSpread);g.moveTo(20,13);g.lineTo(29,frameSpread);g.lineTo(frameEnd,frameSpread);g.stroke();
   g.strokeStyle='#003153';g.lineWidth=2.2;g.beginPath();g.moveTo(27,-(frameSpread-3));g.lineTo(frameEnd-2,-(frameSpread-3));g.moveTo(27,frameSpread-3);g.lineTo(frameEnd-2,frameSpread-3);g.stroke();
   g.save();g.translate(40,0);g.rotate(spin);
   g.strokeStyle='#a5f2f3';g.lineWidth=2.5;g.beginPath();g.ellipse(0,0,12,8,0,0,Math.PI*2);g.stroke();
   g.rotate(Math.PI/2.8);g.strokeStyle='#d6ffff';g.lineWidth=2;g.beginPath();g.ellipse(0,0,11,7,0,0,Math.PI*2);g.stroke();
   g.rotate(-Math.PI/2.1);g.strokeStyle='#62c6d5';g.lineWidth=1.8;g.beginPath();g.ellipse(0,0,10,6,0,0,Math.PI*2);g.stroke();
   g.fillStyle='#eaffff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(weaponGlow?24:12));g.beginPath();g.arc(0,0,4.5+Math.sin(t*7)*.6,0,Math.PI*2);g.fill();
   g.strokeStyle='rgba(165,242,243,.75)';g.lineWidth=1;g.beginPath();g.moveTo(-17,0);g.lineTo(-7,0);g.moveTo(7,0);g.lineTo(17,0);g.stroke();g.restore();
   g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));g.fillStyle='#a5f2f3';
   for(let k=0;k<4;k++){g.beginPath();g.arc(17+k*9,-10,1.3,0,Math.PI*2);g.fill();g.beginPath();g.arc(17+k*9,10,1.3,0,Math.PI*2);g.fill();}
   g.strokeStyle='#a5f2f3';g.lineWidth=1.1;g.beginPath();g.moveTo(53,-5);g.lineTo(57,-2);g.lineTo(57,2);g.lineTo(53,5);g.stroke();
   g.restore();

 }else if(f.i===12){
   // 이재유: TWIN EDGE — 몸에 밀착되는 소형 접이식 쌍날 블레이드.
   // 무기의 정체성은 유지하면서 기존보다 약 10% 키운 컴팩트한 크기로 표시한다.
   const deploy=f.attackAnim>0?clamp(1-f.attackAnim/.34,0,1):1;
   g.save();g.scale(.66,.66);
   g.shadowColor='#00D5C4';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,weaponGlow?15:5);
   for(const side of [-1,1]){
     g.save();
     g.translate(13,side*10);
     g.rotate(side*.065);
     // Compact carbon-fiber grip and mechanical locking collar.
     const grip=g.createLinearGradient(0,-4,0,4);grip.addColorStop(0,'#56616a');grip.addColorStop(.45,'#202b31');grip.addColorStop(1,'#11191e');
     g.fillStyle=grip;g.strokeStyle='#aab6bd';g.lineWidth=1.5;
     g.beginPath();g.roundRect(-4,-3.8,15,7.6,2.2);g.fill();g.stroke();
     g.strokeStyle='#7f8c94';g.lineWidth=1;
     for(let k=0;k<3;k++){g.beginPath();g.moveTo(-2+k*4,-2.5);g.lineTo(-2+k*4,2.5);g.stroke();}
     // Compact hexagonal hinge, not a rotating rotor.
     g.fillStyle='#303b42';g.strokeStyle='#d5e0e4';g.lineWidth=1.6;
     g.beginPath();g.moveTo(10,-5.5);g.lineTo(16,-5);g.lineTo(19.5,0);g.lineTo(16,5);g.lineTo(10,5.5);g.lineTo(6.5,0);g.closePath();g.fill();g.stroke();
     g.fillStyle='#00D5C4';g.beginPath();g.arc(13,0,2.1,0,Math.PI*2);g.fill();
     // Short, tapered single-edge blade with a folding spine.
     const blade=g.createLinearGradient(17,-6,48,6);blade.addColorStop(0,'#424e56');blade.addColorStop(.3,'#c9d3d8');blade.addColorStop(.75,'#f0f5f6');blade.addColorStop(1,'#829099');
     g.fillStyle=blade;g.strokeStyle='#f4fbfc';g.lineWidth=1.55;
     g.beginPath();g.moveTo(17,-4.3);g.lineTo(42,-4.8);g.lineTo(49,0);g.lineTo(42,4.8);g.lineTo(17,3.7);g.closePath();g.fill();g.stroke();
     // Dark spine and one narrow turquoise energy channel.
     g.strokeStyle='#27343a';g.lineWidth=2;g.beginPath();g.moveTo(19,-2.7);g.lineTo(41,-3);g.lineTo(46,0);g.stroke();
     g.strokeStyle='#00D5C4';g.lineWidth=1.8;g.shadowColor='#00D5C4';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,9);
     g.beginPath();g.moveTo(20,1);g.lineTo(41,1);g.lineTo(46,0);g.stroke();
     // Short mechanical slide rail and locking pin.
     g.shadowBlur=0;g.strokeStyle='#677780';g.lineWidth=1;g.beginPath();g.moveTo(19,4.4);g.lineTo(34,4.4);g.stroke();
     g.fillStyle='#dfe8eb';g.beginPath();g.arc(16,0,1.2,0,Math.PI*2);g.fill();
     g.restore();
   }
   // Small linear energy glints reinforce speed without enlarging the silhouette.
   if(f.attackAnim>0){g.strokeStyle='rgba(0,213,196,.8)';g.lineWidth=2;g.beginPath();g.moveTo(29,-15);g.lineTo(39,-15);g.moveTo(29,15);g.lineTo(39,15);g.stroke();}
   g.restore();
 }else if(f.i===13){
   // 김현서: compact chemical-reaction launcher, redesigned to suit the stick-figure scale.
   g.save();g.scale(.82,.82);
   const metal=g.createLinearGradient(8,-18,58,12);metal.addColorStop(0,'#E5C69A');metal.addColorStop(.28,'#A67C52');metal.addColorStop(.62,'#65452D');metal.addColorStop(1,'#2E2A27');
   g.shadowColor='#FFEA70';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,weaponGlow?17:6);
   // Ivory grip and a flexible catalyst feed tube.
   g.strokeStyle='#7B4F35';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(11,7);g.quadraticCurveTo(20,21,33,15);g.quadraticCurveTo(38,12,37,4);g.stroke();
   g.strokeStyle='#D7B998';g.lineWidth=1.5;g.beginPath();g.moveTo(11,7);g.quadraticCurveTo(20,21,33,15);g.stroke();
   g.fillStyle='#E9DFC9';g.strokeStyle='#6A513D';g.lineWidth=2;g.beginPath();g.moveTo(6,-3);g.lineTo(15,-4);g.lineTo(18,13);g.quadraticCurveTo(12,17,7,12);g.closePath();g.fill();g.stroke();
   // Upper receiver and compact triangular truss.
   g.fillStyle=metal;g.strokeStyle='#E0C69F';g.lineWidth=1.8;g.beginPath();g.roundRect(10,-15,50,12,3);g.fill();g.stroke();
   g.fillStyle='#382F29';g.strokeStyle='#B99163';g.lineWidth=1.2;g.beginPath();g.moveTo(17,-3);g.lineTo(22,-11);g.lineTo(29,-3);g.lineTo(36,-11);g.lineTo(43,-3);g.lineTo(50,-11);g.lineTo(55,-3);g.closePath();g.fill();g.stroke();
   g.strokeStyle='#D5B184';g.lineWidth=2;g.beginPath();g.moveTo(17,-12);g.lineTo(55,-12);g.moveTo(17,-2);g.lineTo(55,-2);g.stroke();
   // Central reactor chamber with a visible golden compression core.
   g.fillStyle='#46372A';g.strokeStyle='#D6B17B';g.lineWidth=1.8;g.beginPath();g.roundRect(25,-5,22,12,3);g.fill();g.stroke();
   const core=g.createRadialGradient(36,1,1,36,1,8);core.addColorStop(0,'#FFFBE2');core.addColorStop(.35,'#FFEA70');core.addColorStop(1,'rgba(255,174,45,.12)');
   g.fillStyle=core;g.shadowColor='#FFEA70';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,weaponGlow?23:11);g.beginPath();g.arc(36,1,6,0,Math.PI*2);g.fill();
   g.shadowBlur=0;g.strokeStyle='#E9D1A4';g.lineWidth=1;g.beginPath();g.arc(36,1,8,-.8,2.35);g.stroke();
   // Lower catalyst pressure canister and front chemical-laser outlet.
   g.fillStyle='#795638';g.strokeStyle='#D6B17B';g.lineWidth=1.4;g.beginPath();g.roundRect(20,8,30,7,3);g.fill();g.stroke();
   g.fillStyle='#C9B18B';g.beginPath();g.roundRect(48,-10,9,7,2);g.fill();g.stroke();
   g.fillStyle='#FFEA70';g.shadowColor='#FFEA70';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,weaponGlow?15:5);g.beginPath();g.arc(59,-7,2.2,0,Math.PI*2);g.fill();
   g.strokeStyle='#E1C79D';g.lineWidth=1.2;g.beginPath();g.moveTo(14,-17);g.lineTo(55,-17);g.moveTo(13,17);g.lineTo(19,17);g.stroke();
   g.restore();
 }

 g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));g.restore();
 if(f.attackAnim>0){
   g.save();g.globalAlpha=.72*(f.attackAnim/(f.attackKind==='special'?.38:.29));
   const trailColors=['#67e99a','#65eefa','#73e6a8','#ffc36d','#75ff83','#bd83ff','#e8c66c','#f1f5ff','#ff35c9','#D8C39A','#E60026','#a5f2f3'];
   g.strokeStyle=trailColors[f.i]||'#eaf7ff';g.lineWidth=f.attackKind==='special'?8:5;
   g.beginPath();g.arc(f.x,f.y,43,f.aim-.72,f.aim+.72);g.stroke();g.restore();
 }
 g.restore();
 if((f.dopingTimer||0)>0){
   const t=performance.now()/1000,remain=f.dopingTimer;
   g.save();g.translate(f.x,f.y);g.globalAlpha=.72+.18*Math.sin(t*11);
   g.shadowColor='#ff304d';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(20));g.strokeStyle='#ff5268';g.lineWidth=2.4;
   g.beginPath();g.ellipse(0,12,31+Math.sin(t*7)*3,13+Math.sin(t*7)*1.5,0,0,Math.PI*2);g.stroke();
   g.globalAlpha=.62;g.setLineDash([5,4]);g.lineDashOffset=-t*28;g.beginPath();g.ellipse(0,12,39,17,0,0,Math.PI*2);g.stroke();g.setLineDash([]);
   g.restore();
   txt(`도핑 ${remain.toFixed(1)}초`,f.x,f.y-78,10,'#ff8291','center',900);
 }
 let by=f.y-((f.dopingTimer||0)>0?65:49),ratio=clamp(f.hp/f.max,0,1);g.fillStyle='#111820';g.fillRect(f.x-24,by,48,6);g.fillStyle=ratio>.55?'#42cf78':ratio>.25?'#f2c94c':'#ed5555';g.fillRect(f.x-24,by,48*ratio,6);
 if(f.warning>0&&!(f.i===6&&f.cashBurst)&&(f.player||((f.aiLevel||aiDifficulty)!=='extreme'&&(f.aiLevel||aiDifficulty)!=='impossible'))){txt('!',f.x,by-7-Math.sin((.35-f.warning)*25)*3,25,'#ff4242');txt(f.aiType==='special'&&!f.player?'SPECIAL':'ATTACK',f.x,by-23,11,f.aiType==='special'&&!f.player?'#ffc85a':'#ff9999');}
 if(f.guard>0||(f.chemGuardWindow||0)>0){
   const pulse=1+Math.sin(performance.now()/75)*.045;
   g.save();g.translate(f.x,f.y);g.scale(pulse,pulse);
   // Smooth circular energy shield with layered rings and a soft inner glow.
   const r=34;
   g.shadowColor=f.guard>0?'#54cfff':'#FFEA70';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(20));
   const glow=g.createRadialGradient(0,0,5,0,0,r+5);
   glow.addColorStop(0,'rgba(105,225,255,.04)');
   glow.addColorStop(.72,'rgba(65,190,255,.15)');
   glow.addColorStop(1,'rgba(65,190,255,.22)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
   g.strokeStyle=f.guard>0?'#b9f4ff':'#FFEA70';g.lineWidth=3;
   g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
   g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));g.strokeStyle='rgba(224,251,255,.82)';g.lineWidth=1.35;
   g.beginPath();g.arc(0,0,r-5,0,Math.PI*2);g.stroke();
   g.strokeStyle='rgba(91,218,255,.72)';g.lineWidth=2;
   g.beginPath();g.arc(0,0,r+4,-Math.PI*.82,Math.PI*.82);g.stroke();
   g.fillStyle='rgba(218,250,255,.9)';
   for(let k=0;k<8;k++){const a=k*Math.PI/4;g.beginPath();g.arc(Math.cos(a)*(r-1),Math.sin(a)*(r-1),1.6,0,Math.PI*2);g.fill();}
   g.restore();
   if((f.chemGuardWindow||0)>0&&(f.chemGuardHits||0)>0)txt(`구체 방어 ${f.chemGuardHits}/5`,f.x,f.y+58,9,'#FFEA70','center',850);
 }
 if(f.damageT>0)txt(f.damage,f.x,f.y-63,17,f.damage==='BLOCK!'?'#8bd8ff':'#fff');
}
function drawEffects(){
 for(const e of effects){
  // Effects outside the visible canvas (including generous glow margin) cannot contribute pixels.
  if(Number.isFinite(e.x)&&Number.isFinite(e.y)&&(e.x < -260 || e.x > W+260 || e.y < -260 || e.y > H+260))continue;
  let alpha=clamp(e.life/e.max,0,1);g.save();g.globalAlpha=alpha;
  if(e.stoneShard){
   g.translate(e.x,e.y);g.rotate((e.rotation||0)+(1-alpha)*(e.spin||0));
   g.fillStyle=e.color||'#988d79';g.strokeStyle='#413d35';g.lineWidth=1.5;
   g.beginPath();g.moveTo(-e.size*.72,-e.size*.35);g.lineTo(-e.size*.12,-e.size);g.lineTo(e.size*.82,-e.size*.38);g.lineTo(e.size*.56,e.size*.62);g.lineTo(-e.size*.42,e.size*.8);g.closePath();g.fill();g.stroke();
  }
  else if(e.stoneCrack||e.stoneShock||e.stoneDust||e.stoneImpact||e.axeImpact||e.axeLaunch){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.32+.78*t);
   const glow=g.createRadialGradient(0,0,2,0,0,r*1.35);
   glow.addColorStop(0,e.stoneImpact||e.axeImpact?'rgba(225,213,190,.78)':'rgba(187,169,137,.45)');
   glow.addColorStop(.55,'rgba(135,119,95,.25)');glow.addColorStop(1,'rgba(90,78,61,0)');
   g.fillStyle=glow;g.beginPath();g.ellipse(0,0,r*1.35,r*.72,0,0,Math.PI*2);g.fill();
   g.strokeStyle='#c5b89e';g.shadowColor='#c6b89a';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));g.lineWidth=e.stoneImpact||e.axeImpact?3:2;
   for(let k=0;k<(e.stoneImpact||e.axeImpact?4:3);k++){const a=k*Math.PI/2+t*1.2;g.beginPath();g.arc(0,0,r*(.38+k*.16),a,a+Math.PI*(.42+.08*k));g.stroke();}
  }
  else if(e.sonicTrail){
   g.translate(e.x,e.y);g.rotate(e.angle||0);const r=e.size,c=e.color||'#00D5C4',b=e.bend||0,l=e.lean||0,w=e.width||20;
   // Smooth tapered motion ribbon: a clean continuous stroke with a restrained icy highlight.
   g.lineCap='round';g.lineJoin='round';g.shadowColor=c;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,19);
   g.strokeStyle='rgba(0,213,196,.23)';g.lineWidth=w;g.beginPath();
   g.moveTo(-r*.82,r*(.035+l));g.quadraticCurveTo(-r*.08,r*(-.045+b),r*.82,r*(.012+l));g.stroke();
   g.shadowBlur=0;g.strokeStyle=c;g.lineWidth=w*.46;g.beginPath();
   g.moveTo(-r*.74,r*(.02+l));g.quadraticCurveTo(-r*.04,r*(-.025+b),r*.70,r*(.008+l));g.stroke();
   g.globalAlpha*=.82;g.strokeStyle='#efffff';g.lineWidth=1.8;g.beginPath();
   g.moveTo(-r*.54,r*(.012+l));g.quadraticCurveTo(-r*.02,r*(-.018+b),r*.50,r*(.004+l));g.stroke();
  }
  else if(e.sonicBurstLine){
   g.translate(e.x,e.y);g.rotate(e.angle||0);const r=e.size,c=e.color||'#00D5C4',white=e.color==='#efffff';
   // Straight, high-speed streaks radiate from the orbit without the kinked lightning silhouette.
   const grad=g.createLinearGradient(-r*.9,0,r*.9,0);
   grad.addColorStop(0,'rgba(0,213,196,0)');grad.addColorStop(.18,white?'rgba(239,255,255,.18)':'rgba(0,213,196,.16)');
   grad.addColorStop(.72,white?'rgba(239,255,255,.8)':'rgba(0,213,196,.72)');grad.addColorStop(1,'rgba(239,255,255,0)');
   g.lineCap='round';g.shadowColor=c;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,16);
   g.strokeStyle=grad;g.lineWidth=white?7:11;g.beginPath();g.moveTo(-r*.88,0);g.lineTo(r*.88,0);g.stroke();
   g.shadowBlur=0;g.strokeStyle='#efffff';g.globalAlpha*=white?.8:.58;g.lineWidth=white?1.8:1.25;
   g.beginPath();g.moveTo(-r*.62,0);g.lineTo(r*.66,0);g.stroke();
  }
  else if(e.sonicReveal){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.45+.55*t),c=e.color||'#00D5C4';
   // The orbit contracts into a few smooth afterimage sweeps as the real fighter appears.
   g.lineCap='round';g.lineJoin='round';g.strokeStyle=c;g.shadowColor=c;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,16);
   for(let k=0;k<3;k++){
     const a=k*Math.PI*.66+t*.7,rr=r*(.64+k*.12);
     g.globalAlpha*=.72;g.lineWidth=3.4-k*.55;g.beginPath();
     g.ellipse(0,0,rr,rr*.42,a,a+.78,a+2.2);g.stroke();
   }
   g.shadowBlur=0;g.strokeStyle='#efffff';g.lineWidth=1.6;g.beginPath();
   g.moveTo(-r*.52,-r*.08);g.quadraticCurveTo(0,-r*.2,r*.44,r*.04);g.stroke();
  }
  else if(e.sonicSlash){
   g.lineCap='round';g.lineJoin='round';g.shadowColor=e.color||'#00D5C4';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,38);
   g.strokeStyle='rgba(0,213,196,.38)';g.lineWidth=28;g.beginPath();g.moveTo(e.fromX,e.fromY);g.quadraticCurveTo((e.fromX+e.x)/2,(e.fromY+e.y)/2-18,e.x,e.y);g.stroke();
   g.strokeStyle=e.color||'#00D5C4';g.lineWidth=13;g.beginPath();g.moveTo(e.fromX,e.fromY);g.quadraticCurveTo((e.fromX+e.x)/2,(e.fromY+e.y)/2-18,e.x,e.y);g.stroke();
   g.strokeStyle='#f4ffff';g.lineWidth=3;g.beginPath();g.moveTo(e.fromX,e.fromY);g.lineTo(e.x,e.y);g.stroke();
  }
  else if(e.sonicBurst||e.sonicFlash||e.sonicImpact){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.35+1.2*t);
   g.shadowColor=SONIC_TRAIL_COLOR;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,24);
   g.strokeStyle=e.sonicImpact?'#efffff':'#00D5C4';g.lineWidth=e.sonicImpact?5:3;
   for(let k=0;k<5;k++){const a=k*Math.PI*.4+t*2.4;g.beginPath();g.arc(0,0,r*(.38+k*.13),a,a+Math.PI*.72);g.stroke();}
   if(e.sonicImpact){g.fillStyle='rgba(0,213,196,.22)';g.beginPath();g.arc(0,0,r*.8,0,Math.PI*2);g.fill();}
  }
  else if(e.architectImpact){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.24+1.08*t);
   const glow=g.createRadialGradient(0,0,2,0,0,r*1.2);glow.addColorStop(0,'rgba(226,255,255,.82)');glow.addColorStop(.34,'rgba(105,220,232,.48)');glow.addColorStop(1,'rgba(0,49,83,0)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,r*1.2,0,Math.PI*2);g.fill();
   g.strokeStyle='#a5f2f3';g.shadowColor='#a5f2f3';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(25));g.lineWidth=3.2;
   for(let k=0;k<3;k++){const rr=r*(.35+k*.24);g.beginPath();g.ellipse(0,0,rr,rr*.58,t*1.8+k*.6,0,Math.PI*2);g.stroke();}
   g.strokeStyle='rgba(235,255,255,.92)';g.lineWidth=2;
   for(let k=0;k<4;k++){const a=k*Math.PI/2+t*.35;g.beginPath();g.moveTo(Math.cos(a)*r*.22,Math.sin(a)*r*.22);g.lineTo(Math.cos(a)*r*1.15,Math.sin(a)*r*.72);g.stroke();}
  }
  else if(e.timeStart||e.timeBurst){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(e.timeBurst?.30+1.10*t:.22+.72*t);
   g.shadowColor='#ff35c9';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(e.timeBurst?34:24));g.strokeStyle=e.timeBurst?'#ffd4f4':'#ff8be3';g.lineWidth=e.timeBurst?4:2.8;
   for(let k=0;k<4;k++){
     const radius=r*(.34+k*.23),direction=e.timeBurst?1:-1,offset=performance.now()/1000*direction*(1.2+k*.25);
     g.globalAlpha*=.88;g.beginPath();g.ellipse(0,0,radius,radius*(.58+k*.08),offset,offset,offset+Math.PI*(1.35+k*.12));g.stroke();
   }
   g.globalAlpha*=.85;g.fillStyle='#fff0fb';
   for(let k=0;k<16;k++){const a=k*Math.PI/8+(e.timeBurst?1:-1)*t*2.4,rr=r*(.55+.38*Math.sin(k*4+t*5));g.beginPath();g.arc(Math.cos(a)*rr,Math.sin(a)*rr*.68,1.2+2*t,0,Math.PI*2);g.fill();}
  }
  else if(e.cashVanish){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.25+1.05*t);g.strokeStyle='#f3d88c';g.lineWidth=3;g.shadowColor='#e7bd5e';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(20));
   for(let k=0;k<3;k++){g.beginPath();g.ellipse(0,0,r*(.45+k*.24),r*(.2+k*.12),t*1.8+k,0,Math.PI*2);g.stroke();}
   for(let k=0;k<10;k++){const a=k*Math.PI/5+t*3;g.fillStyle='#ffe7a8';g.beginPath();g.arc(Math.cos(a)*r*.72,Math.sin(a)*r*.42,2.5*(1-t),0,Math.PI*2);g.fill();}
  }
  else if(e.cashTeleport){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.45+.85*t);g.strokeStyle='#ffe7a2';g.lineWidth=3;g.shadowColor='#e5bd60';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(25));
   g.beginPath();g.ellipse(0,9,r,r*.3,0,0,Math.PI*2);g.stroke();
   for(let k=0;k<3;k++){g.globalAlpha*=.8;g.beginPath();g.arc(0,0,r*(.34+k*.22),-Math.PI*.8+t*2+k*.5,Math.PI*.8+t*2+k*.5);g.stroke();}
   g.fillStyle='rgba(255,226,151,.18)';g.beginPath();g.ellipse(0,0,r*.55,r*.7,0,0,Math.PI*2);g.fill();
  }
  else if(e.silverBlink){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.38+1.2*t);
   const glow=g.createRadialGradient(0,0,2,0,0,r*1.45);glow.addColorStop(0,'rgba(255,255,255,.7)');glow.addColorStop(.35,'rgba(214,228,255,.34)');glow.addColorStop(1,'rgba(165,190,235,0)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,r*1.45,0,Math.PI*2);g.fill();
   g.strokeStyle='#f5f8ff';g.lineWidth=2.5;g.shadowColor='#d7e5ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(21));g.beginPath();g.ellipse(0,8,r,r*.31,0,0,Math.PI*2);g.stroke();
   g.strokeStyle='#b8c9e5';g.lineWidth=1.6;for(let k=0;k<4;k++){const a=k*Math.PI/2+t*2.2;g.beginPath();g.arc(0,0,r*(.42+k*.08),a,a+Math.PI*.48);g.stroke();}
   for(let k=0;k<8;k++){const a=k*Math.PI/4+t*2.5,rr=r*(.55+.25*Math.sin(t*7+k));g.fillStyle=k%2?'#ffffff':'#b9c9e4';g.beginPath();g.arc(Math.cos(a)*rr,Math.sin(a)*rr*.62,1.8*(1-t*.3),0,Math.PI*2);g.fill();}
  }
  else if(e.siyulStreak){
   g.translate(e.x,e.y);g.rotate(e.angle||0);const t=1-alpha;
   g.shadowColor='#eef5ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));
   const grad=g.createLinearGradient(-e.size*.52,0,e.size*.52,0);grad.addColorStop(0,'rgba(190,210,240,0)');grad.addColorStop(.5,'rgba(248,252,255,.92)');grad.addColorStop(1,'rgba(190,210,240,0)');
   g.strokeStyle=grad;g.lineWidth=4+5*t;g.beginPath();g.moveTo(-e.size*.52,0);g.lineTo(e.size*.52,0);g.stroke();
   g.strokeStyle='rgba(255,255,255,.82)';g.lineWidth=1.2;g.beginPath();g.moveTo(-e.size*.38,-5);g.lineTo(e.size*.42,-5);g.stroke();
  }
  else if(e.siyulImpact){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.34+.92*t);
   const glow=g.createRadialGradient(0,0,1,0,0,r*1.25);glow.addColorStop(0,'rgba(255,255,255,.88)');glow.addColorStop(.26,'rgba(226,238,255,.58)');glow.addColorStop(1,'rgba(170,195,230,0)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,r*1.25,0,Math.PI*2);g.fill();
   g.strokeStyle='#f7fbff';g.lineWidth=3.2;g.shadowColor='#e3eeff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(24));g.beginPath();g.arc(0,0,r*.72,-.8+t*1.3,Math.PI*1.75+t*1.3);g.stroke();
   g.strokeStyle='rgba(255,255,255,.94)';g.lineWidth=2.1;
   for(let k=0;k<8;k++){const a=k*Math.PI/4+t*.45,inner=r*(.3+.07*Math.sin(k*2)),outer=r*(.75+.25*(1-t));g.beginPath();g.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);g.lineTo(Math.cos(a)*outer,Math.sin(a)*outer);g.stroke();}
  }
  else if(e.cashHolo){
   const t=clamp(e.charge/3,0,1),rot=(1-t)*Math.PI*(e.jackpot?4.2:2.4),rx=e.size*(e.jackpot?1.02:.78+t*.18),ry=e.size*(e.jackpot?.36:.25+t*.08);
   g.translate(e.x,e.y);
   // Jackpot mode uses a larger, brighter gold-only finance seal.
   g.shadowColor=e.jackpot?'#fff0a0':'#e9bd55';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(e.jackpot?32:22));g.strokeStyle=e.jackpot?'rgba(255,235,155,.98)':'rgba(255,220,125,.9)';g.lineWidth=e.jackpot?3.4:2.4;
   g.beginPath();g.ellipse(0,15,rx,ry,0,0,Math.PI*2);g.stroke();
   if(e.jackpot){g.globalAlpha*=.8;g.lineWidth=2;g.beginPath();g.ellipse(0,15,rx*1.13,ry*1.18,0,-rot,Math.PI*1.7-rot);g.stroke();}
   g.globalAlpha*=.62;g.lineWidth=1.2;g.beginPath();g.ellipse(0,15,rx*.78,ry*.72,0,rot,rot+Math.PI*1.65);g.stroke();
   g.globalAlpha*=.8;g.strokeStyle='#fff0b0';g.beginPath();g.ellipse(0,-3,rx*.55,ry*.72,rot*.18,rot,rot+Math.PI*1.25);g.stroke();
   // Four radial markers fill clockwise as the charge advances.
   for(let k=0;k<4;k++){
     const a=-Math.PI/2+k*Math.PI/2,filled=k<e.count;
     const px=Math.cos(a)*rx*.72,py=-12+Math.sin(a)*ry*.72;
     g.globalAlpha=filled?.95:.32;g.fillStyle=filled?(e.jackpot?'#f4d34f':banknoteTypes[k].color):'#ffe9a3';
     g.shadowColor=g.fillStyle;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(filled?15:5));
     g.beginPath();g.arc(px,py,filled?4.5:2.5,0,Math.PI*2);g.fill();
   }
   // Loaded bills orbit around the fighter in the matching denomination colors.
   for(let k=0;k<e.count;k++){
     const note=e.jackpot?banknoteTypes[0]:banknoteTypes[k];
     const a=rot+k*Math.PI*2/Math.max(1,e.count),px=Math.cos(a)*rx*.66,py=-12+Math.sin(a)*ry*.7;
     g.save();g.translate(px,py);g.rotate(a*.18+rot*.15);g.shadowColor=note.color;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(e.jackpot?23:14));
     drawBanknote(0,0,note.value,e.jackpot?.58:.48,0,.96);g.restore();
   }
   // A narrow vertical beam signals that the character is controlling the hologram.
   g.globalAlpha*=.38;g.strokeStyle='#ffe7a2';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-8);g.lineTo(0,-e.size*.78);g.stroke();
  }
  else if(e.cashLoad){
   const t=clamp((1-alpha)/.78,0,1),ease=1-Math.pow(1-t,3),u=1-ease;
   const x=u*u*e.fromX+2*u*ease*e.bendX+ease*ease*e.toX;
   const y=u*u*e.fromY+2*u*ease*e.bendY+ease*ease*e.toY;
   const n=banknoteStyle(e.noteValue),scale=.34+.66*ease;
   g.translate(x,y);g.rotate((1-ease)*e.spin+Math.sin(t*Math.PI)*.12);
   g.shadowColor=n.color;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));
   drawBanknote(0,0,e.noteValue,scale,0,alpha);
   // A few small glints follow the card, without a harsh line connecting it to the body.
   g.globalAlpha*=.7*(1-t*.45);g.fillStyle=n.light;
   for(let k=0;k<3;k++){const a=t*5+k*2.1;g.beginPath();g.arc(Math.cos(a)*(9+k*5),Math.sin(a)*(5+k*3),1.2,0,Math.PI*2);g.fill();}
  }
  else if(e.cashMuzzle||e.cashImpact||e.cashMiss){
   g.translate(e.x,e.y);const n=banknoteStyle(e.noteValue||1000),t=1-alpha,r=e.size*(e.cashImpact?.35+1.25*t:.35+.65*t);
   g.strokeStyle=e.cashMiss?'#d8d0a8':n.light;g.lineWidth=e.cashImpact?4:2.5;g.shadowColor=n.color;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(e.cashImpact?28:17));
   g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
   if(e.cashImpact){g.globalAlpha*=.55;g.fillStyle=n.color;g.beginPath();g.arc(0,0,r*.62,0,Math.PI*2);g.fill();g.globalAlpha*=.8;for(let k=0;k<8;k++){const a=k*Math.PI/4+t;g.beginPath();g.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);g.lineTo(Math.cos(a)*r*1.35,Math.sin(a)*r*1.35);g.stroke();}}
  }
  else if(e.healPickup){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.35+1.15*t);
   const glow=g.createRadialGradient(0,0,2,0,0,r);
   glow.addColorStop(0,'rgba(238,255,240,.95)');glow.addColorStop(.3,'rgba(80,255,125,.72)');glow.addColorStop(1,'rgba(50,255,100,0)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
   g.strokeStyle='#baffc8';g.lineWidth=2.5;g.shadowColor='#4cff7c';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(20));
   for(let k=0;k<3;k++){g.beginPath();g.arc(0,0,r*(.4+k*.22),-.8+t*2+k,.8+t*2+k);g.stroke();}
   g.font='bold 20px sans-serif';g.textAlign='center';g.fillStyle='#effff2';g.fillText('+',0,-r*.55);
  }else if(e.healText){
   g.translate(e.x,e.y-22*(1-alpha));g.font='bold 18px sans-serif';g.textAlign='center';
   g.lineWidth=3;g.strokeStyle='#087d36';g.strokeText('+10%',0,0);g.fillStyle='#caffd4';g.fillText('+10%',0,0);
  }else if(e.potionWarning){
   const remain=Math.max(0,e.life),charge=1-remain/2;
   g.translate(e.x,e.y);
   // A small purple glint gathers around the flask; no text or countdown.
   const pulse=.65+.35*Math.sin((2-remain)*13);
   g.globalAlpha=(.25+.55*charge)*pulse;
   const r=13+charge*13;
   const glow=g.createRadialGradient(0,0,1,0,0,r*2.1);
   glow.addColorStop(0,'rgba(224,185,255,.9)');
   glow.addColorStop(.35,'rgba(165,91,235,.55)');
   glow.addColorStop(1,'rgba(128,55,190,0)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,r*2.1,0,Math.PI*2);g.fill();
   g.strokeStyle='#dfc0ff';g.lineWidth=1.5+charge*1.2;g.shadowColor='#b66aff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(7+charge*13));
   g.beginPath();g.arc(0,0,r,-.9,.9);g.stroke();
   if(charge>.65){g.globalAlpha*=.7;g.fillStyle='#f0dcff';g.beginPath();g.arc(0,0,2+charge*2,0,Math.PI*2);g.fill();}
  }else if(e.potionHeal){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.45+.8*t);
   const glow=g.createRadialGradient(0,0,2,0,0,r);
   glow.addColorStop(0,'rgba(255,245,245,.82)');glow.addColorStop(.28,'rgba(255,55,82,.62)');glow.addColorStop(1,'rgba(255,35,65,0)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
   g.strokeStyle='#ffb8c2';g.lineWidth=3;g.shadowColor='#ff3154';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(22));
   for(let k=0;k<3;k++){g.beginPath();g.arc(0,0,r*(.42+k*.23),-.9+t*2+k,.9+t*2+k);g.stroke();}
   g.font='bold 23px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));g.fillText('♥',0,-r*.72);
  }else if(e.potionShatter){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.35+.9*t);
   const glow=g.createRadialGradient(0,0,2,0,0,r);
   glow.addColorStop(0,'rgba(244,226,255,.95)');glow.addColorStop(.25,'rgba(177,90,255,.7)');glow.addColorStop(1,'rgba(107,35,190,0)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
   g.strokeStyle='#e8caff';g.lineWidth=2.5;g.shadowColor='#b66aff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(20));
   for(let k=0;k<12;k++){const a=k*Math.PI/6+t*.35,rr=r*(.45+.25*Math.sin(k*3+t*8));g.beginPath();g.moveTo(Math.cos(a)*rr*.25,Math.sin(a)*rr*.25);g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);g.stroke();}
  }else if(e.glassShard){
   g.translate(e.x,e.y);g.rotate(e.angle||0);g.fillStyle='#eadbff';g.strokeStyle='#a96aff';g.lineWidth=1.2;g.shadowColor='#c58aff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(10));
   g.beginPath();g.moveTo(-e.size,0);g.lineTo(-e.size*.15,-e.size*.65);g.lineTo(e.size,0);g.lineTo(e.size*.1,e.size*.45);g.closePath();g.fill();g.stroke();
  }else if(e.systemHack){
   g.translate(e.x,e.y);const t=1-alpha,r=e.size*(.35+.8*t);
   const grad=g.createRadialGradient(0,0,2,0,0,r);grad.addColorStop(0,'rgba(150,255,150,.75)');grad.addColorStop(.45,'rgba(40,255,80,.28)');grad.addColorStop(1,'rgba(0,180,35,0)');
   g.fillStyle=grad;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
   g.strokeStyle='#8dff91';g.lineWidth=2.5;g.shadowColor='#35ff55';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));
   for(let k=0;k<4;k++){g.save();g.rotate(t*2+k*Math.PI/2);g.strokeRect(-r*.55,-r*.55,r*1.1,r*1.1);g.restore();}
   g.font='bold 14px monospace';g.textAlign='center';g.fillStyle='#caffc9';g.fillText('SYSTEM HACKED',0,-r*.7);
  }else if(e.shieldBreak){
   g.translate(e.x,e.y);
   const t=1-alpha;
   g.strokeStyle='#b9f2ff';g.fillStyle='rgba(91,202,255,.28)';
   g.lineWidth=2.5;g.shadowColor='#55d8ff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(14));
   // Eight curved pieces fly outward, echoing the circular shield silhouette.
   for(let k=0;k<8;k++){
     const a=k*Math.PI/4+t*.55;
     const dist=7+t*e.size*1.35;
     const x=Math.cos(a)*dist,y=Math.sin(a)*dist;
     g.save();g.translate(x,y);g.rotate(a);
     g.beginPath();g.arc(0,0,13,-.34,.34);g.stroke();
     g.beginPath();g.moveTo(10,-4);g.quadraticCurveTo(17,0,10,4);g.closePath();g.fill();g.stroke();
     g.restore();
   }
   g.globalAlpha*=.72;
   g.beginPath();g.arc(0,0,12+t*34,0,Math.PI*2);g.stroke();
  }else if(e.geneEdit){
   g.translate(e.x,e.y);
   const t=1-alpha,spread=e.size*(.28+.72*t);
   // Floating nucleotide fragments orbit a central gene-editing flash.
   const glow=g.createRadialGradient(0,0,2,0,0,spread*.72);
   glow.addColorStop(0,'rgba(205,255,255,.9)');glow.addColorStop(.35,'rgba(65,230,220,.48)');glow.addColorStop(1,'rgba(35,160,210,0)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,spread*.72,0,Math.PI*2);g.fill();
   g.rotate(t*2.8);
   for(let k=0;k<8;k++){
     const ang=k*Math.PI/4,rad=spread*(.42+.12*Math.sin(t*8+k));
     const x=Math.cos(ang)*rad,y=Math.sin(ang)*rad;
     g.save();g.translate(x,y);g.rotate(ang);
     g.fillStyle=k%2?'#b9ffff':'#48dcd8';g.shadowColor='#64ffff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));
     g.fillRect(-5,-2,10,4);g.fillRect(-2,-7,4,14);
     g.restore();
   }
   // Short paired strands evoke a gene sequence, not a full-screen DNA model.
   g.strokeStyle='#d8ffff';g.lineWidth=2.5;g.shadowColor='#5ff5ed';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(10));
   for(let strand=0;strand<2;strand++){
     g.beginPath();
     for(let j=0;j<=16;j++){
       const u=j/16,yy=(u-.5)*spread*.95,xx=Math.sin(u*Math.PI*4+(strand?Math.PI:0))*11;
       if(j===0)g.moveTo(xx,yy);else g.lineTo(xx,yy);
     }
     g.stroke();
   }
  }else if(e.dnaImpact){
   g.translate(e.x,e.y);
   const t=1-alpha,r=e.size*(.45+.55*t);
   // Expanding green bio-energy halo with small cell-like membrane rings.
   const glow=g.createRadialGradient(0,0,3,0,0,r);
   glow.addColorStop(0,'rgba(230,255,235,.82)');glow.addColorStop(.32,'rgba(91,245,151,.48)');glow.addColorStop(1,'rgba(38,190,105,0)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
   g.strokeStyle='#b8ffd0';g.lineWidth=2;g.shadowColor='#59f29b';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));
   for(let k=0;k<7;k++){
     const ang=k*Math.PI*2/7,rad=r*(.48+.12*Math.sin(t*9+k));
     g.beginPath();g.arc(Math.cos(ang)*rad,Math.sin(ang)*rad,5+2*Math.sin(t*10+k),0,Math.PI*2);g.stroke();
   }
  }else if(e.cell){
   g.strokeStyle=e.color||'#9bffc0';g.lineWidth=2;g.shadowColor=e.color||'#9bffc0';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(9));
   g.beginPath();g.arc(e.x,e.y,e.size*(.65+.35*alpha),0,Math.PI*2);g.stroke();
   g.globalAlpha*=.65;g.beginPath();g.arc(e.x-1,e.y-1,e.size*.28,0,Math.PI*2);g.fillStyle='#eaffef';g.fill();
  }else if(e.pharmaImpact){
   // Pharmacy-themed burst: capsule silhouettes and molecular rings.
   g.translate(e.x,e.y);
   const t=1-alpha,r=e.size*(.35+.65*t);
   const glow=g.createRadialGradient(0,0,2,0,0,r);
   glow.addColorStop(0,'rgba(220,255,239,.88)');
   glow.addColorStop(.42,'rgba(82,224,164,.42)');
   glow.addColorStop(1,'rgba(42,160,125,0)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
   g.strokeStyle='#baffdc';g.lineWidth=2;g.shadowColor='#65f0b0';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(13));
   for(let k=0;k<3;k++){
     const a=k*Math.PI*2/3+t*1.2,rad=r*(.48+.08*Math.sin(t*8+k));
     g.beginPath();g.arc(Math.cos(a)*rad,Math.sin(a)*rad,5+2*alpha,0,Math.PI*2);g.stroke();
   }
   g.save();g.rotate(t*2.4);
   for(let k=0;k<2;k++){
     g.save();g.rotate(k*Math.PI/2);
     g.fillStyle='rgba(239,255,247,.92)';g.strokeStyle='#43d99a';g.lineWidth=2;
     g.beginPath();g.roundRect(-15,-5,30,10,5);g.fill();g.stroke();
     g.beginPath();g.moveTo(0,-4);g.lineTo(0,4);g.stroke();
     g.fillStyle='#48d69a';g.beginPath();g.roundRect(-14,-4,13,8,4);g.fill();
     g.restore();
   }
   g.restore();
  }else if(e.marketImpact){
   // Business-themed burst: rising performance bars, an upward trend arrow and coins.
   g.translate(e.x,e.y);
   const t=1-alpha,r=e.size*(.35+.65*t);
   const glow=g.createRadialGradient(0,0,2,0,0,r);
   glow.addColorStop(0,'rgba(255,246,205,.9)');
   glow.addColorStop(.4,'rgba(255,184,76,.46)');
   glow.addColorStop(1,'rgba(221,126,35,0)');
   g.fillStyle=glow;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
   g.strokeStyle='#ffe4a3';g.fillStyle='rgba(255,193,91,.82)';
   g.lineWidth=2.5;g.shadowColor='#ffb347';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(15));
   const base=9+10*t;
   for(let k=0;k<4;k++){
     const h=(8+k*5)*(0.7+0.3*t),x=-21+k*12;
     g.fillRect(x,base-h,7,h);
     g.strokeRect(x,base-h,7,h);
   }
   g.beginPath();g.moveTo(-23,-12);g.lineTo(-7,-19);g.lineTo(4,-15);g.lineTo(21,-29);
   g.lineTo(14,-29);g.moveTo(21,-29);g.lineTo(20,-21);g.stroke();
   for(let k=0;k<3;k++){
     const a=k*Math.PI*2/3+t*1.5,dist=r*(.72+.12*Math.sin(t*9+k));
     const x=Math.cos(a)*dist,y=Math.sin(a)*dist;
     g.beginPath();g.arc(x,y,4+alpha*2,0,Math.PI*2);g.fill();g.stroke();
     g.beginPath();g.moveTo(x-1.5,y);g.lineTo(x+1.5,y);g.moveTo(x,y-2);g.lineTo(x,y+2);g.stroke();
   }
  }else if(e.powerWave){
   g.translate(e.x,e.y);g.rotate(e.angle||0);
   g.fillStyle='#f47b35';g.shadowColor='#ff9b3d';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));
   g.beginPath();g.moveTo(0,-13);g.lineTo(e.length,0);g.lineTo(0,13);g.closePath();g.fill();
   g.strokeStyle='#ffe2bd';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(e.length,0);g.stroke();
  }else if(e.trail){
   g.fillStyle=e.color;g.beginPath();g.arc(e.x,e.y,e.size*(.45+.55*alpha),0,Math.PI*2);g.fill();
   g.strokeStyle='#fff4a8';g.globalAlpha=alpha*.55;g.lineWidth=2;g.beginPath();g.arc(e.x,e.y,e.size*alpha,0,Math.PI*2);g.stroke();
  }else if(e.vx!==undefined){
   g.fillStyle=e.color;g.beginPath();g.arc(e.x,e.y,e.size*alpha,0,Math.PI*2);g.fill();
  }else if(e.ring!==undefined){
   let r=e.size*(1-e.life/e.max);g.strokeStyle=e.color;g.lineWidth=e.ring?5:3;
   g.beginPath();g.arc(e.x,e.y,r,0,Math.PI*2);g.stroke();
  }else if(e.slash){
   g.translate(e.x,e.y);g.rotate(e.angle||0);
   g.strokeStyle=e.color;g.lineWidth=e.size>55?15:10;g.lineCap='round';
   g.beginPath();g.arc(0,0,e.size,-.78,.78);g.stroke();
   g.strokeStyle='#ffffffaa';g.lineWidth=2;g.beginPath();g.arc(0,0,e.size-8,-.70,.70);g.stroke();
  }else if(e.dna){
   g.translate(e.x,e.y);
   const fade=alpha,top=-e.size*(1-fade*.25),bottom=e.size*(1-fade*.25);
   g.lineWidth=5;g.lineCap='round';
   for(let strand=0;strand<2;strand++){
     g.beginPath();
     for(let j=0;j<=24;j++){
       const t=j/24,yy=top+(bottom-top)*t;
       const xx=Math.sin(t*Math.PI*5+(strand?Math.PI:0))*27;
       if(j===0)g.moveTo(xx,yy);else g.lineTo(xx,yy);
     }
     g.strokeStyle=strand?'#b7ffd0':'#45d987';g.stroke();
   }
   g.strokeStyle='#eafff1';g.lineWidth=2;
   for(let j=0;j<=12;j++){
     const t=j/12,yy=top+(bottom-top)*t;
     const x1=Math.sin(t*Math.PI*5)*27,x2=Math.sin(t*Math.PI*5+Math.PI)*27;
     g.beginPath();g.moveTo(x1,yy);g.lineTo(x2,yy);g.stroke();
   }
  }else if(e.star){
   g.translate(e.x,e.y);g.rotate((1-alpha)*1.8);g.strokeStyle=e.color;g.lineWidth=4;
   for(let k=0;k<4;k++){g.rotate(Math.PI/4);g.beginPath();g.moveTo(-e.size,0);g.lineTo(e.size,0);g.stroke();}
  }
  g.restore();
 }
 for(const p of projectiles){
   if(p.chemOrb){
     g.save();g.translate(p.x,p.y);g.rotate((p.spin||0)+p.traveled*.025);
     g.strokeStyle='rgba(166,124,82,.85)';g.lineWidth=1.1;g.beginPath();g.ellipse(0,0,7.5,3.1,0,0,Math.PI*2);g.stroke();
     const orb=g.createRadialGradient(-1.5,-1.7,0.5,0,0,6.5);orb.addColorStop(0,'#FFFFFF');orb.addColorStop(.28,'#FFF9C9');orb.addColorStop(.62,'#FFEA70');orb.addColorStop(1,'rgba(255,174,45,.12)');
     g.fillStyle=orb;g.shadowColor='#FFEA70';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,17);g.beginPath();g.arc(0,0,5.2,0,Math.PI*2);g.fill();
     g.shadowBlur=Math.min(cwActiveShadowBlurLimit,0);g.fillStyle='#fffdf0';g.beginPath();g.arc(-1.4,-1.7,1.2,0,Math.PI*2);g.fill();
     g.restore();continue;
   }
   if(p.ancientAxe){
     g.save();g.translate(p.x,p.y);
     const angle=Math.atan2(p.dy,p.dx);g.rotate(angle+(p.spin||0));
     g.strokeStyle='rgba(183,164,134,.42)';g.lineWidth=5;g.beginPath();g.moveTo(-40,0);g.lineTo(-15,0);g.stroke();
     g.shadowColor='#c5b99f';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(17));drawStoneAxe(1.12);g.restore();continue;
   }
   if(p.potion){
     g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(p.dy,p.dx)+p.traveled*.018);
     g.shadowColor='#b56cff';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(24));
     g.fillStyle='#70429a';g.strokeStyle='#f1ddff';g.lineWidth=2.5;
     g.beginPath();g.moveTo(-8,-12);g.lineTo(8,-12);g.lineTo(8,-5);g.lineTo(17,10);g.quadraticCurveTo(19,15,12,16);g.lineTo(-12,16);g.quadraticCurveTo(-19,15,-17,10);g.lineTo(-8,-5);g.closePath();g.fill();g.stroke();
     g.fillStyle='#a65cff';g.globalAlpha=.92;g.beginPath();g.moveTo(-15,6);g.lineTo(15,6);g.lineTo(18,12);g.quadraticCurveTo(18,15,12,15);g.lineTo(-12,15);g.quadraticCurveTo(-18,15,-17,11);g.closePath();g.fill();
     g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.moveTo(-8,-12);g.lineTo(8,-12);g.stroke();g.restore();continue;
   }
   if(p.banknote){g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(p.dy,p.dx)+Math.sin(p.traveled*.035)*(p.spin||.4));drawBanknote(0,0,p.noteValue,1.05,0,1);g.restore();continue;}
   // Continuous orange energy beam extending in a perfectly straight line from the fighter.
   g.save();
   g.lineCap='round';
   g.shadowColor='#ff8a2b';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(28));
   g.strokeStyle='rgba(244,123,53,.42)';g.lineWidth=34;
   g.beginPath();g.moveTo(p.sx,p.sy);g.lineTo(p.x,p.y);g.stroke();
   g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(18));g.strokeStyle='#f47b35';g.lineWidth=21;
   g.beginPath();g.moveTo(p.sx,p.sy);g.lineTo(p.x,p.y);g.stroke();
   g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(10));g.strokeStyle='#ffd08a';g.lineWidth=10;
   g.beginPath();g.moveTo(p.sx,p.sy);g.lineTo(p.x,p.y);g.stroke();
   g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(8));g.strokeStyle='#fff4d8';g.lineWidth=4;
   g.beginPath();g.moveTo(p.sx,p.sy);g.lineTo(p.x,p.y);g.stroke();
   g.translate(p.x,p.y);
   g.rotate(Math.atan2(p.dy,p.dx));
   g.fillStyle='#fff0cf';g.shadowColor='#ff9b3d';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(24));
   g.beginPath();g.ellipse(0,0,18,12,0,0,Math.PI*2);g.fill();
   g.restore();
 }
}

function lobbyBack(label='메인 화면'){button(24,18,145,42,'← '+label);}
function universalBackButton(){
 const needsBack=['modeSelect','rankedSelect','rankedHistory','simulationSelect','twoSelect','onlineSelect','select','opponentMode','opponentSelect','difficulty','vs','result','analysis','characterAnalysis','seasonRewards','achievements'];
 if(!needsBack.includes(scene))return;
 g.save();
 g.fillStyle='rgba(7,18,30,.9)';rr(22,16,150,44,11);g.fill();
 g.strokeStyle='rgba(170,205,225,.72)';g.lineWidth=1.6;rr(22,16,150,44,11);g.stroke();
 txt('← 뒤로가기',97,44,16,'#f2f7fb','center',800);
 g.restore();
}
function handleUniversalBack(x,y){
 if(x<180&&y<72){
  if(scene==='wallet'||scene==='race'||scene==='shop')title();
  else if(scene==='modeSelect')title();
  else if(scene==='onlineSelect'){try{if(onlineConn?.open)onlineConn.send({kind:'leave'});}catch(_){}resetOnlineSession();scene='modeSelect';gameMode='direct';}
  else if(scene==='rankedSelect'){scene='modeSelect';gameMode='direct';F=[];projectiles=[];effects=[];}
  else if(scene==='rankedHistory')scene='rankedSelect';
  else if(scene==='analysis')scene=analysisReturnScene;
  else if(scene==='characterAnalysis')scene='analysis';
  else if(scene==='seasonRewards'||scene==='achievements')scene='career';
  else if(scene==='simulationSelect'||scene==='twoSelect'||scene==='select')scene='modeSelect';
  else if(scene==='opponentMode')scene=gameMode==='ranked'?'rankedSelect':'select';
  else if(scene==='opponentSelect')scene=gameMode==='ranked'?'rankedSelect':'opponentMode';
  else if(scene==='difficulty')scene=gameMode==='ranked'?'rankedSelect':(selectedOpponent===null?'opponentMode':'opponentSelect');
  else if(scene==='vs'){
   if(gameMode==='ranked')scene='rankedSelect';
   else if(gameMode==='simulation')simulationSelection();
   else if(gameMode==='twoPlayer')twoPlayerSelection();
   else if(gameMode==='online')requestOnlineReselect();
   else scene='difficulty';
  }
  else if(scene==='mastery')scene='career';
  else if(scene==='result'||scene==='career')title();
  else return false;
  return true;
 }
 return false;
}

function characterRosterScreen(){
 g.fillStyle='#101c2a';g.fillRect(0,0,W,H);
 txt('CHARACTER ROSTER',480,52,30,'#f4f8fc');txt('캐릭터를 선택하면 전투 정보와 기술 설명을 볼 수 있어요.',480,82,14,'#b8c8d7');
 g.save();g.beginPath();g.rect(35,100,890,365);g.clip();
 for(let i=0;i<names.length;i++){
  const col=i%3,row=Math.floor(i/3),x=180+col*300,y=155+row*118-rosterScroll,s=stats[i];
  g.fillStyle='#1d3042';g.strokeStyle=i===cwRosterCursor?'#f4d98a':colors[i];g.lineWidth=i===cwRosterCursor?4:2;rr(x-140,y-50,280,100,13);g.fill();g.stroke();
  g.fillStyle=colors[i];g.beginPath();g.arc(x-108,y-2,19,0,Math.PI*2);g.fill();
  txt(names[i],x-80,y-19,18,'#fff','left',900);
  txt(majors[i]+' · '+weaponNames[i],x-80,y+3,9.5,'#bdd0de','left',650);
  txt(`HP ${s.hp} ATK ${attackStatText(i)} DEF ${s.def} SPD ${s.spd}`,x-80,y+25,9.3,'#e8c979','left',650);
  txt('상세 정보  ›',x+126,y+40,9.5,'#a9dce7','right',800);
 }
 g.restore();lobbyBack();
}
function characterDetailScreen(){
 const i=Number.isInteger(detailCharacter)&&detailCharacter>=0&&detailCharacter<names.length?detailCharacter:0,s=stats[i];g.fillStyle='#101c2a';g.fillRect(0,0,W,H);lobbyBack('캐릭터 목록');
 g.fillStyle='#1b3044';g.strokeStyle=colors[i];g.lineWidth=3;rr(115,105,730,350,20);g.fill();g.stroke();
 g.fillStyle=colors[i];g.beginPath();g.arc(235,245,66,0,Math.PI*2);g.fill();
 g.fillStyle='#f1c9a9';g.beginPath();g.arc(235,220,27,0,Math.PI*2);g.fill();
 txt(names[i],340,155,34,'#fff','left',1000);txt(i===7?majors[i]:majors[i]+' 전공',340,190,19,colors[i],'left',900);
 txt('전용 무기: '+weaponNames[i],340,232,17,'#f4d58c','left',800);
 txt(`HP ${s.hp}   공격 ${attackStatText(i)}   방어 ${s.def}   속도 ${s.spd}`,340,270,16,'#e9f1f6','left');
 const lines=characterLore[i].match(/.{1,31}/g)||[characterLore[i]];
 lines.forEach((line,j)=>txt(line,340,316+j*25,15,'#c4d3df','left',500));
 txt('특수 기술',340,395,15,'#f2ce79','left',900);
 txt(['DNA 낙하 · 3초 충전 후 생물학적 에너지 공격','유전자 편집 · 분자 에너지 기반 정밀 타격','아드레날린 러시 · 대시 후 연속 공격','성장 전략 빔 · 3초 충전 후 강력한 에너지 발사','시스템 해킹 · 3초 해킹 후 방어 3.2초 차단','시약 포션 · 회복 또는 피해 포션을 무작위 투척','지폐 공세 · 3초 장전 후 최대 4장 연속 발사','정밀 찌르기 · 1초 준비 후 직사각형 범위 공격','시간 역행 · 버튼을 누르는 동안 전투 전체를 되감고 놓으면 재개','고대 석주의 진격 · 석주로 밀어낸 뒤 회전하는 돌도끼 투척','도핑 · 12초 동안 공격력, 이동 속도, 최대 HP 30% 증가','아키텍처: 절대 설계 · 설계 구역에 네 개의 구조 기둥과 연결 프레임을 조립해 광역 타격','음속의 소닉 · 최대 4초 선회 후 1초 공개 구간에서 결정타','압축 구체 연사 · 4초간 탭 발사, 구체당 1 피해와 90% 명중, 방어 5회까지 차단'][i],340,423,14,'#fff','left',600);
}

let analysisReturnScene='result',recordsReturnScene='title';
function openMatchAnalysis(returnScene='result'){analysisReturnScene=returnScene;scene='analysis';}
function matchAnalysisScreen(){
 const a=economy.matchAnalysis,tot=a.totals,last=a.last,accuracy=tot.normalAttempts?Math.round(tot.normalHits/tot.normalAttempts*100):0,winRate=tot.matches?Math.round(tot.wins/tot.matches*100):0;
 g.fillStyle='#0c1724';g.fillRect(0,0,W,H);g.fillStyle='rgba(8,18,30,.96)';rr(18,12,924,516,18);g.fill();g.strokeStyle='rgba(121,164,187,.48)';g.lineWidth=1.5;rr(18,12,924,516,18);g.stroke();
 txt('MATCH PERFORMANCE',480,40,11,'#e7c779','center',950);txt('경기 분석',480,75,30,'#f4f8fb','center',1000);
 const cardData=[['총 경기',tot.matches,'#78bde9'],['승률',winRate+'%','#83dfb2'],['일반 공격 적중률',accuracy+'%','#e7c779'],['평균 점수',tot.matches?((tot.gradePoints/tot.matches).toFixed(0)+'점'):'—','#c49af0']];
 cardData.forEach((q,i)=>{const x=38+i*226;g.fillStyle='rgba(26,45,63,.92)';rr(x,100,210,66,10);g.fill();g.strokeStyle='rgba(126,161,183,.28)';rr(x,100,210,66,10);g.stroke();txt(q[0],x+16,123,10,'#9fb7c7','left',700);txt(String(q[1]),x+16,151,22,q[2],'left',950);});
 // Latest match details.
 g.fillStyle='rgba(24,43,60,.94)';rr(38,180,430,285,13);g.fill();g.strokeStyle='rgba(132,166,186,.34)';rr(38,180,430,285,13);g.stroke();
 txt('최근 경기 상세',60,208,16,'#f3f7fa','left',900);
 if(last){
  txt(`${names[last.characterIndex]}  VS  ${names[last.opponentIndex]}`,60,237,13,'#dce7ed','left',850);
  txt(last.won?'승리':'패배',445,237,13,last.won?'#80e0af':'#eea1a1','right',900);
  const detail=[['경기 시간',`${Math.floor(last.durationMs/60000)}분 ${Math.floor(last.durationMs/1000)%60}초`],['일반 공격 적중률',`${last.normalAccuracy}%  (${last.normalHits}/${last.normalAttempts})`],['특수 공격 사용',`${last.specialUses}회`],['방어 사용 / 성공',`${last.defendUses}회 / ${last.blocks}회`],['대시 사용 / 회피 성공',`${last.dashUses}회 / ${last.dashDodges}회`],['가한 피해 / 받은 피해',`${last.damageDealt} / ${last.damageTaken}`]];
  detail.forEach((q,i)=>{const y=271+i*27;txt(q[0],62,y,11,'#a9bfce','left',650);txt(q[1],445,y,12,'#f1f5f8','right',800);});
  drawTrophyBadge(100,431,34,last.grade==='S'?'#f2cd72':last.grade==='A'?'#8bd8c2':'#a9bed0',false);txt(`경기 등급  ${last.grade}  ·  ${last.score}점`,150,437,14,'#f5d78b','left',900);
 }else{txt('아직 기록된 경기가 없습니다.',253,320,17,'#c4d2dc','center',800);txt('연습 대전 또는 경쟁전을 완료하면 분석이 저장됩니다.',253,350,11,'#8fa7b8','center',650);}
 // Aggregate defensive and offensive stats.
 g.fillStyle='rgba(24,43,60,.94)';rr(488,180,434,285,13);g.fill();g.strokeStyle='rgba(132,166,186,.34)';rr(488,180,434,285,13);g.stroke();
 txt('누적 플레이 분석',510,208,16,'#f3f7fa','left',900);
 const aggregate=[['일반 공격',`${tot.normalHits} / ${tot.normalAttempts} 적중`],['특수 공격 사용',`${tot.specialUses}회`],['방어 성공',`${tot.blocks}회`],['대시 회피 성공',`${tot.dashDodges}회`],['누적 피해량',`${tot.damageDealt.toLocaleString('ko-KR')}`],['누적 전투 시간',`${Math.floor(tot.durationMs/60000)}분`]];
 aggregate.forEach((q,i)=>{const y=248+i*31;txt(q[0],512,y,11,'#a9bfce','left',650);txt(q[1],898,y,13,'#edf4f8','right',850);if(i<aggregate.length-1){g.strokeStyle='rgba(130,160,180,.17)';g.beginPath();g.moveTo(510,y+10);g.lineTo(900,y+10);g.stroke();}});
 txt('최근 기록',512,445,10,'#9fb7c7','left',750);const recent=a.history.slice(0,2);recent.forEach((m,i)=>{const y=445+i*15;txt(`${m.won?'승':'패'} · ${names[m.characterIndex]} vs ${names[m.opponentIndex]} · ${m.grade} ${m.score}점`,898,y+13,9,m.won?'#8fe0b5':'#e7a4a4','right',700);});

 button(500,484,195,30,'전투원별 분석');button(710,484,195,30,'경쟁전 기록 보기');
}


function characterAnalysisScreen(){
 const data=economy.matchAnalysis.characters||[];
 g.fillStyle='#0c1724';g.fillRect(0,0,W,H);g.fillStyle='rgba(8,18,30,.96)';rr(18,12,924,516,18);g.fill();g.strokeStyle='rgba(121,164,187,.48)';g.lineWidth=1.5;rr(18,12,924,516,18);g.stroke();
 txt('FIGHTER PERFORMANCE',480,40,11,'#e7c779','center',950);txt('전투원별 분석',480,75,30,'#f4f8fb','center',1000);
 txt('캐릭터별 누적 기록 · 경쟁전과 연습 대전 포함',480,99,11,'#9fb7c7','center',700);
 for(let i=0;i<names.length;i++){
  const col=i<4?0:1,row=i<4?i:i-4,x=38+col*446,y=119+row*94,w=430,h=82;
  const a=normalizeAnalysisBucket(data[i]),acc=a.normalAttempts?Math.round(a.normalHits/a.normalAttempts*100):0,wr=a.matches?Math.round(a.wins/a.matches*100):0;
  g.fillStyle='rgba(24,43,60,.94)';rr(x,y,w,h,11);g.fill();g.strokeStyle=colors[i];g.lineWidth=1.4;rr(x,y,w,h,11);g.stroke();
  g.fillStyle=colors[i];g.beginPath();g.arc(x+29,y+29,16,0,Math.PI*2);g.fill();txt(String(i+1),x+29,y+34,12,'#102033','center',950);
  txt(names[i],x+55,y+27,15,'#f4f7fa','left',900);txt(`${a.matches}경기  ·  ${a.wins}승 ${a.losses}패  ·  승률 ${wr}%`,x+55,y+48,10,'#c3d2dd','left',700);
  txt(`공격 적중 ${acc}%  ·  방어 ${a.blocks}회  ·  대시 회피 ${a.dashDodges}회`,x+55,y+67,10,'#a8bdca','left',650);
 }
 const total=data.reduce((n,a)=>n+(Number(a?.matches)||0),0);
 if(!total)txt('아직 기록이 없습니다. 전투를 완료하면 캐릭터별 기록이 쌓입니다.',480,490,12,'#91aabc','center',650);
}

function careerScreen(){
 ensureCareerWeek();
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#172c43');bg.addColorStop(1,'#0a1421');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(10,22,36,.94)';rr(18,12,924,516,18);g.fill();g.strokeStyle='rgba(209,177,101,.52)';g.lineWidth=1.5;rr(18,12,924,516,18);g.stroke();
 txt('CHUNGRAM  ·  SEASON 01',480,39,12,'#f0cf7d','center',950);txt('시즌 여정',480,72,29,'#f5f8fc','center',1000);
 txt(`이번 주 도전  ·  ${economy.career.weekKey} 시작`,480,94,10,'#9db6c9','center',650);lobbyBack();
 button(686,48,112,28,'시즌 보상');button(808,48,112,28,'업적');
 const cdata=economy.career,need=careerXPForNext(cdata.level),pct=cdata.level>=50?1:Math.min(1,cdata.xp/need);
 const top=g.createLinearGradient(35,108,925,190);top.addColorStop(0,'#274a61');top.addColorStop(.55,'#20364e');top.addColorStop(1,'#483a54');g.fillStyle=top;rr(35,108,890,86,14);g.fill();g.strokeStyle='#6d8ba0';g.lineWidth=1;rr(35,108,890,86,14);g.stroke();
 g.fillStyle='#f0cd78';g.beginPath();g.arc(82,151,27,0,Math.PI*2);g.fill();txt(String(cdata.level),82,158,22,'#26354a','center',1000);
 txt('PLAYER LEVEL',125,132,10,'#b9d0df','left',900);txt(`시즌 레벨 ${cdata.level}${cdata.level>=50?' · MAX':''}`,125,154,17,'#fff','left',950);
 txt(cdata.level>=50?'최고 레벨 달성':`${cdata.xp.toLocaleString('ko-KR')} / ${need.toLocaleString('ko-KR')} XP`,125,174,10,'#d2e0e9','left',700);
 g.fillStyle='#132638';rr(360,153,430,12,6);g.fill();g.fillStyle='#e9c76e';rr(360,153,430*pct,12,6);g.fill();
 txt(`총 누적 ${cdata.totalXp.toLocaleString('ko-KR')} XP`,790,132,10,'#d2e0e9','right',750);txt('레벨업 보상은 자동 지급',790,174,9,'#f3d993','right',650);
 // Lifetime progress panel.
 g.fillStyle='rgba(25,45,64,.92)';rr(35,207,270,296,13);g.fill();g.strokeStyle='#46647b';rr(35,207,270,296,13);g.stroke();
 txt('나의 플레이 기록',58,235,16,'#f4f7fa','left',900);txt('누적',280,235,10,'#9eb5c6','right',700);
 const stats=[['전투 완료',cdata.totalStats.battles,'#77bde9'],['전투 승리',cdata.totalStats.wins,'#80dfae'],['물고기 포획',cdata.totalStats.catches,'#71d5c8'],['희귀 이상 포획',cdata.totalStats.rareCatches,'#c39bf0'],['새로운 어종 발견',cdata.totalStats.discoveries,'#f0cb77'],['낚시 의뢰 완료',cdata.totalStats.quests,'#e7a98c']];
 stats.forEach((it,i)=>{const y=277+i*34;g.fillStyle=it[2];g.beginPath();g.arc(62,y-4,4,0,Math.PI*2);g.fill();txt(it[0],76,y,12,'#d9e5ec','left',700);txt(Number(it[1]||0).toLocaleString('ko-KR'),280,y,14,'#fff','right',900);if(i<stats.length-1){g.strokeStyle='rgba(125,154,174,.17)';g.beginPath();g.moveTo(58,y+12);g.lineTo(282,y+12);g.stroke();}});
 button(58,459,225,30,'캐릭터 숙련도 보기');
 // Weekly mission board.
 g.fillStyle='rgba(25,45,64,.92)';rr(320,207,605,296,13);g.fill();g.strokeStyle='#46647b';rr(320,207,605,296,13);g.stroke();
 txt('주간 도전',345,235,16,'#f4f7fa','left',900);txt('완료 후 보상을 눌러 수령하세요',900,235,10,'#a9bfce','right',650);
 careerGoalDefs.forEach((def,i)=>{const y=247+i*40,progress=careerGoalProgress(def),claimed=cdata.claimed.includes(def.id),complete=progress>=def.target;g.fillStyle=claimed?'rgba(58,83,96,.55)':complete?'rgba(42,91,70,.5)':'rgba(12,28,43,.72)';rr(338,y,570,35,8);g.fill();g.strokeStyle=claimed?'#61798a':complete?'#68c99a':'#3a5369';g.lineWidth=1;rr(338,y,570,35,8);g.stroke();txt(def.title,351,y+14,11,'#f2f6fa','left',850);txt(def.desc,351,y+27,9,'#a9bdca','left',600);const barX=590,barY=y+13,barW=155;g.fillStyle='#31485a';rr(barX,barY,barW,6,3);g.fill();g.fillStyle=complete?'#70dba5':'#69b9df';rr(barX,barY,barW*progress/def.target,6,3);g.fill();txt(`${progress}/${def.target}`,758,y+21,10,'#dce8ef','right',800);g.fillStyle=claimed?'#40505e':complete?'#28734f':'#34495c';rr(790,y+5,104,25,7);g.fill();g.strokeStyle=claimed?'#71818c':complete?'#7be0aa':'#60788b';rr(790,y+5,104,25,7);g.stroke();txt(claimed?'수령 완료':complete?`받기 · ${def.coins}J`:`${def.xp} XP`,842,y+21,9,claimed?'#bdc8d0':complete?'#eafff1':'#c3d2dc','center',900);});
 if(cdata.lastNotice)txt(cdata.lastNotice,622,494,9,'#f1d486','center',700);
 txt('주간 도전은 매주 월요일(한국 시간)에 초기화됩니다. 누적 레벨과 플레이 기록은 유지됩니다.',622,518,9,'#8ea8bb','center',600);
}


function seasonRewardsScreen(){
 const c=economy.career,need=careerXPForNext(c.level),pct=c.level>=50?1:Math.min(1,c.xp/need);
 g.fillStyle='#0c1724';g.fillRect(0,0,W,H);g.fillStyle='rgba(8,18,30,.96)';rr(18,12,924,516,18);g.fill();g.strokeStyle='rgba(207,174,105,.46)';g.lineWidth=1.5;rr(18,12,924,516,18);g.stroke();
 txt('SEASON 01  ·  REWARD TRACK',480,42,11,'#e8c878','center',950);txt('시즌 보상',480,76,29,'#f5f8fb','center',1000);
 txt(`시즌 레벨 ${c.level}  ·  ${c.level>=50?'최고 레벨':`${c.xp} / ${need} XP`}`,480,105,12,'#c5d5df','center',800);
 g.fillStyle='#1a2d40';rr(130,116,700,10,5);g.fill();g.fillStyle='#e7c36f';rr(130,116,700*pct,10,5);g.fill();
 seasonRewardDefs.forEach((def,i)=>{const col=i%2,row=Math.floor(i/2),x=44+col*440,y=144+row*57,claimed=c.seasonClaims.includes(def.id),unlocked=c.level>=def.level;
  g.fillStyle=claimed?'rgba(46,72,73,.75)':unlocked?'rgba(39,79,66,.92)':'rgba(24,42,57,.9)';rr(x,y,420,48,9);g.fill();g.strokeStyle=claimed?'#547e76':unlocked?'#72d7a7':'#435a6d';g.lineWidth=1.2;rr(x,y,420,48,9);g.stroke();
  drawTrophyIcon(x+24,y+24,23,claimed?'#84c9aa':unlocked?'#e8c779':'#728697',false);
  txt(`레벨 ${def.level}`,x+48,y+19,10,'#9fb7c7','left',700);txt(def.label,x+48,y+36,12,'#f2f6f8','left',850);
  g.fillStyle=claimed?'#415961':unlocked?'#287b59':'#344958';rr(x+313,y+10,94,28,7);g.fill();txt(claimed?'획득 완료':unlocked?'받기':'잠김',x+360,y+29,10,claimed?'#b9d8cc':unlocked?'#fff':'#aab9c4','center',900);
 });
 txt(`획득한 시즌 칭호 ${c.unlockedTitles.length}개  ·  보상은 이 기기에 안전하게 저장됩니다.`,480,506,10,'#91a9b9','center',650);
}
function seasonAchievementsScreen(){
 const c=economy.career;refreshCareerAchievements();
 g.fillStyle='#0c1724';g.fillRect(0,0,W,H);g.fillStyle='rgba(8,18,30,.96)';rr(18,12,924,516,18);g.fill();g.strokeStyle='rgba(207,174,105,.46)';g.lineWidth=1.5;rr(18,12,924,516,18);g.stroke();
 txt('CAREER ACHIEVEMENTS',480,42,11,'#e8c878','center',950);txt('업적',480,76,29,'#f5f8fb','center',1000);
 txt(`달성 ${c.achievements.length} / ${careerAchievementDefs.length}`,480,105,12,'#c3d2de','center',750);
 careerAchievementDefs.forEach((def,i)=>{const col=i%2,row=Math.floor(i/2),x=46+col*440,y=132+row*88,done=c.achievements.includes(def.id);
  g.fillStyle=done?'rgba(36,76,65,.9)':'rgba(24,42,57,.9)';rr(x,y,418,74,11);g.fill();g.strokeStyle=done?'#72d6a6':'#435a6d';g.lineWidth=1.3;rr(x,y,418,74,11);g.stroke();
  drawTrophyIcon(x+31,y+35,27,done?'#e8c879':'#708797',false);txt(def.title,x+58,y+29,14,'#f1f5f8','left',900);txt(def.desc,x+58,y+51,10,'#aabdc9','left',650);txt(done?'달성':'진행 중',x+386,y+42,10,done?'#8fe3b7':'#829aaa','right',850);
 });
}

function masteryScreen(){
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#172c43');bg.addColorStop(1,'#0a1421');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(10,22,36,.94)';rr(18,12,924,516,18);g.fill();g.strokeStyle='rgba(209,177,101,.52)';g.lineWidth=1.5;rr(18,12,924,516,18);g.stroke();
 txt('CHARACTER MASTERY',480,42,12,'#f0cf7d','center',950);txt('캐릭터 숙련도',480,76,29,'#f5f8fc','center',1000);
 button(24,18,145,42,'← 시즌 여정');
 txt('전투에 사용한 캐릭터는 경험치를 얻습니다. 숙련도 보상은 능력치를 바꾸지 않는 기록형 칭호입니다.',480,99,10,'#9db6c9','center',650);
 for(let i=0;i<names.length;i++){
  const col=i%2,row=Math.floor(i/2),x=35+col*450,y=120+row*99,m=economy.career.mastery[i]||{level:1,xp:0,totalXp:0,games:0,wins:0},need=careerMasteryNeed(m.level),pct=m.level>=10?1:Math.min(1,m.xp/need),accent=colors[i];
  g.fillStyle='rgba(25,45,64,.94)';rr(x,y,430,88,12);g.fill();g.strokeStyle=accent;g.lineWidth=1.6;rr(x,y,430,88,12);g.stroke();
  g.fillStyle=accent;g.beginPath();g.arc(x+34,y+34,19,0,Math.PI*2);g.fill();txt(String(i+1),x+34,y+40,15,'#142434','center',950);
  txt(names[i],x+64,y+26,16,'#f7f9fc','left',900);txt(majors[i],x+64,y+44,10,accent,'left',700);
  const title=m.level>=10?'전설':m.level>=7?'정예':m.level>=4?'숙련':'수련';txt(`${title} · Lv.${m.level}`,x+410,y+26,12,'#f2d58e','right',900);
  txt(`전투 ${m.games}회  ·  승리 ${m.wins}회`,x+64,y+67,10,'#b9cbd7','left',650);
  g.fillStyle='#15283a';rr(x+250,y+54,154,8,4);g.fill();g.fillStyle=accent;rr(x+250,y+54,154*pct,8,4);g.fill();
  txt(m.level>=10?'MAX':`${m.xp}/${need} XP`,x+404,y+72,9,'#d4e1e9','right',700);
 }
 txt('레벨 4 · 숙련  /  레벨 7 · 정예  /  레벨 10 · 전설 칭호',480,520,10,'#9db4c4','center',650);
}

function recordsScreen(){
 g.fillStyle='#101923';g.fillRect(0,0,W,H);txt('MATCH RECORD',480,55,32,'#f5f8fc');txt('최근 대전 결과 · 최대 100경기 저장',480,82,14,'#b8c8d7');lobbyBack();
 if(!matchHistory.length){txt('아직 기록된 경기가 없습니다.',480,265,21,'#c5d2df');txt('직접 플레이를 완료하면 승자와 패자가 자동으로 기록됩니다.',480,300,14,'#90a7ba');return;}
 txt('대전',120,130,13,'#91b4c8','left',900);txt('승자',500,130,13,'#91b4c8','left',900);txt('패자',665,130,13,'#91b4c8','left',900);txt('날짜',820,130,13,'#91b4c8','left',900);
 matchHistory.slice(0,9).forEach((m,i)=>{let y=165+i*37;g.fillStyle=i%2?'#17283a':'#203448';rr(65,y-20,830,30,7);g.fill();txt(m.a+'  vs  '+m.b,120,y,13,'#e8f0f6','left');txt(m.winner,500,y,13,'#82e2a9','left',800);txt(m.loser,665,y,13,'#f0a0a0','left');txt(m.date,820,y,10,'#aebfce','left');});
}
function missionScreen(){
 ensureDailyReset();g.fillStyle='#101923';g.fillRect(0,0,W,H);txt('DAILY MISSIONS',480,55,30,'#f5f8fc');txt(`오늘의 J코인 보상 · 보유 ${economy.coins.toLocaleString('ko-KR')}J`,480,82,13,'#e9c979');lobbyBack();
 dailyMissionDefs.forEach((m,i)=>{const y=145+i*91,progress=missionProgress(m),claimed=economy.daily.claimed.includes(m.id),complete=progress>=m.target;g.fillStyle='#1c3042';rr(120,y-31,720,72,12);g.fill();g.strokeStyle=claimed?'#607789':(complete?'#68d9a5':'#3b5268');g.lineWidth=1.5;rr(120,y-31,720,72,12);g.stroke();txt(m.title,150,y-6,17,'#fff','left',850);txt(`${progress} / ${m.target}`,730,y-6,13,'#f0cd78','right',800);g.fillStyle='#344b5f';rr(150,y+9,550,7,4);g.fill();g.fillStyle='#64d9a3';rr(150,y+9,550*(progress/m.target),7,4);g.fill();g.fillStyle=claimed?'#394b5c':(complete?'#28694e':'#344b5f');rr(755,y-19,70,37,8);g.fill();txt(claimed?'완료':(complete?'받기':`${m.reward}J`),790,y+5,12,claimed?'#b7c4ce':(complete?'#fff':'#e9c979'),'center',900);});
 txt('보상을 받으면 J코인에 즉시 추가됩니다. 매일 자정 미션이 초기화됩니다.',480,525,11,'#9db2c4');
}

let shopPage=0;
const shopItems=[
 // HEADGEAR · 각 아이템은 서로 다른 전용 도형으로 전투원에게 표시됩니다.
 {id:'hat_crown',name:'황금 왕관',desc:'전투원 머리 위에 빛나는 왕관',price:1450,slot:'hat',category:'모자',icon:'♛',color:'#f2cf69'},
 {id:'hat_cap',name:'스트리트 캡',desc:'가볍고 편안한 블루 캡',price:650,slot:'hat',category:'모자',icon:'▰',color:'#72c7ef'},
 {id:'hat_wizard',name:'별마법사 모자',desc:'별가루가 흩날리는 뾰족 모자',price:1900,slot:'hat',category:'모자',icon:'✦',color:'#b99aff'},
 {id:'hat_horns',name:'드래곤 뿔',desc:'작은 붉은 용의 뿔 장식',price:1400,slot:'hat',category:'모자',icon:'♢',color:'#f07869'},
 {id:'hat_halo',name:'천상의 링',desc:'머리 위를 천천히 도는 후광',price:2600,slot:'hat',category:'모자',icon:'◯',color:'#ffe99a'},
 {id:'hat_samurai',name:'천룡 사무라이 투구',desc:'남청색 철편과 금빛 용뿔 장식',price:4200,slot:'hat',category:'모자',icon:'兜',color:'#e5b85f'},
 {id:'hat_phantom',name:'팬텀 후드',desc:'보랏빛 그림자 천과 은빛 테두리',price:3700,slot:'hat',category:'모자',icon:'◈',color:'#b9a1ff'},
 {id:'hat_celestial',name:'성운 왕관',desc:'별가루 보석이 박힌 공중 왕관',price:5600,slot:'hat',category:'모자',icon:'✧',color:'#9ad9ff'},
 {id:'hat_pirate',name:'폭풍 해적모',desc:'깊은 바다색 챙과 황금 장식',price:2900,slot:'hat',category:'모자',icon:'☠',color:'#d9bd83'},
 {id:'hat_royal',name:'제국 황제관',desc:'붉은 벨벳과 다층 금세공 장식',price:7100,slot:'hat',category:'모자',icon:'♛',color:'#f2ca66'},
 {id:'hat_cyber',name:'네온 사이버 바이저',desc:'발광 라인이 흐르는 미래형 헤드기어',price:4800,slot:'hat',category:'모자',icon:'▰',color:'#65e7e0'},
 {id:'hat_sakura',name:'벚꽃 무녀 장식',desc:'분홍 꽃잎과 옥빛 비녀 장식',price:3400,slot:'hat',category:'모자',icon:'✿',color:'#ff9fc9'},
 {id:'hat_crystal',name:'수정 첨탑',desc:'청보라 수정이 빛나는 삼중 머리 장식',price:5200,slot:'hat',category:'모자',icon:'♦',color:'#9bd5ff'},
 {id:'hat_oni',name:'적귀 오니 가면',desc:'붉은 뿔과 금빛 무늬의 전투 가면',price:6100,slot:'hat',category:'모자',icon:'鬼',color:'#ff786f'},
 {id:'hat_phoenix',name:'불사조 깃장식',desc:'불꽃 깃털 두 장이 위로 솟는 장식',price:6800,slot:'hat',category:'모자',icon:'♨',color:'#ffb45e'},
 {id:'hat_frost',name:'빙하 서리관',desc:'얼음 송곳과 서리 보석으로 만든 관',price:5700,slot:'hat',category:'모자',icon:'❉',color:'#9ceeff'},
 {id:'hat_wing',name:'천공의 날개관',desc:'양옆으로 펼쳐지는 은빛 날개 장식',price:7400,slot:'hat',category:'모자',icon:'⌁',color:'#e4efff'},
 {id:'hat_moon',name:'월광 비녀',desc:'초승달과 작은 별이 이어진 은장식',price:3900,slot:'hat',category:'모자',icon:'☾',color:'#c7c5ff'},
 {id:'hat_abyss',name:'심연의 투구',desc:'검은 금속 뿔과 보랏빛 중심석',price:8200,slot:'hat',category:'모자',icon:'⛧',color:'#a98aff'},
 {id:'hat_ranger',name:'황야의 레인저',desc:'가죽 챙과 청록색 깃털 장식',price:3100,slot:'hat',category:'모자',icon:'➶',color:'#a9d69b'},

 // AURAS · 전투 중 캐릭터 주위를 순환하는 전용 애니메이션입니다.
 {id:'aura_flame',name:'화염 오라',desc:'주황빛 불꽃이 몸 주위를 감쌈',price:2200,slot:'aura',category:'오라',icon:'✹',color:'#ff9857'},
 {id:'aura_ice',name:'빙결 오라',desc:'푸른 얼음 결정이 반짝임',price:2100,slot:'aura',category:'오라',icon:'❄',color:'#8ceaff'},
 {id:'aura_lightning',name:'번개 오라',desc:'노란 전류가 번쩍이는 효과',price:2750,slot:'aura',category:'오라',icon:'ϟ',color:'#f9e36f'},
 {id:'aura_shadow',name:'심연 오라',desc:'보랏빛 그림자가 일렁임',price:3100,slot:'aura',category:'오라',icon:'◉',color:'#b28aff'},
 {id:'aura_rainbow',name:'무지개 오라',desc:'여러 색의 빛이 원형으로 회전',price:3750,slot:'aura',category:'오라',icon:'✧',color:'#f5a8e8'},
 {id:'aura_solar',name:'태양왕의 광휘',desc:'금빛 태양륜과 살아 움직이는 광선',price:6200,slot:'aura',category:'오라',icon:'☼',color:'#ffd66d'},
 {id:'aura_galaxy',name:'은하 성운',desc:'별과 성운 띠가 캐릭터 주위를 공전',price:7600,slot:'aura',category:'오라',icon:'✦',color:'#b89bff'},
 {id:'aura_dragon',name:'청룡의 기운',desc:'청록빛 용의 궤적이 몸을 휘감음',price:8400,slot:'aura',category:'오라',icon:'龍',color:'#65e5d2'},
 {id:'aura_sakura',name:'만개한 벚꽃',desc:'꽃잎이 소용돌이치며 흩날리는 오라',price:4600,slot:'aura',category:'오라',icon:'✿',color:'#ffacd0'},
 {id:'aura_void',name:'차원의 균열',desc:'보랏빛 균열과 검은 에너지 링',price:9100,slot:'aura',category:'오라',icon:'◉',color:'#a78aff'},
 {id:'aura_nature',name:'고대 정령',desc:'잎사귀와 초록빛 생명 입자가 순환',price:5100,slot:'aura',category:'오라',icon:'❧',color:'#82e69a'},
 {id:'aura_prism',name:'프리즘 왕관광',desc:'다층 유리빛 링이 색을 굴절시킴',price:6900,slot:'aura',category:'오라',icon:'◇',color:'#9cecff'},
 {id:'aura_meteor',name:'유성 폭풍',desc:'불타는 유성 조각이 빠르게 공전',price:7900,slot:'aura',category:'오라',icon:'☄',color:'#ffad73'},
 {id:'aura_toxic',name:'맹독 안개',desc:'형광 독안개와 기포가 피어오름',price:5900,slot:'aura',category:'오라',icon:'☣',color:'#b6ed69'},
 {id:'aura_soundwave',name:'공명 파동',desc:'여러 겹의 음파 링이 퍼져 나감',price:6300,slot:'aura',category:'오라',icon:'≋',color:'#7de6e6'},
 {id:'aura_bloodmoon',name:'혈월의 맹세',desc:'붉은 달빛 고리와 검은 파편',price:8700,slot:'aura',category:'오라',icon:'●',color:'#ed637e'},
 {id:'aura_storm',name:'폭풍의 심장',desc:'회전하는 바람 고리와 전기 불꽃',price:9300,slot:'aura',category:'오라',icon:'⚡',color:'#9fb9ff'},
 {id:'aura_lunar',name:'달빛 유영',desc:'은빛 초승달과 작은 별들이 떠다님',price:6500,slot:'aura',category:'오라',icon:'☾',color:'#c9d8ff'},
 {id:'aura_diamond',name:'다이아몬드 실드',desc:'각진 보석 궤도가 빛을 반사',price:9800,slot:'aura',category:'오라',icon:'◇',color:'#a7fff0'},
 {id:'aura_comet',name:'혜성의 꼬리',desc:'푸른 혜성 궤적과 잔광 입자',price:8200,slot:'aura',category:'오라',icon:'☄',color:'#78caff'},

 // PROFILE FRAMES · 메인 화면의 선택 캐릭터 정보판에 적용됩니다.
 {id:'gold_frame',name:'골드 프로필 프레임',desc:'메인 화면 캐릭터 정보판을 금빛으로',price:650,slot:'frame',category:'프로필 프레임',icon:'✦',color:'#d6b45f'},
 {id:'frame_crystal',name:'수정 프로필 프레임',desc:'차가운 수정 테두리와 보석 모서리',price:2200,slot:'frame',category:'프로필 프레임',icon:'◇',color:'#91eaff'},
 {id:'frame_royal',name:'왕실 문장 프레임',desc:'왕실 문장과 금빛 모서리 장식',price:3600,slot:'frame',category:'프로필 프레임',icon:'♛',color:'#f3cb70'},
 {id:'frame_ember',name:'홍염 프로필 프레임',desc:'붉은 불꽃 선이 흐르는 테두리',price:3100,slot:'frame',category:'프로필 프레임',icon:'♨',color:'#ff8a69'},
 {id:'frame_neon',name:'사이버 네온 프레임',desc:'청록과 보라빛이 교차하는 발광선',price:4200,slot:'frame',category:'프로필 프레임',icon:'▣',color:'#75eee5'},
 {id:'frame_ocean',name:'심해 진주 프레임',desc:'파도 문양과 푸른 진주 장식',price:2800,slot:'frame',category:'프로필 프레임',icon:'◉',color:'#70bfff'},
 {id:'frame_void',name:'공허의 균열 프레임',desc:'보랏빛 균열이 모서리를 감싸는 프레임',price:5300,slot:'frame',category:'프로필 프레임',icon:'✧',color:'#b58aff'},
 {id:'frame_prism',name:'프리즘 프레임',desc:'빛의 색이 흐르는 다층 테두리',price:4800,slot:'frame',category:'프로필 프레임',icon:'◇',color:'#d5aaff'},

 // VICTORY EFFECTS · 승리 결과 화면에만 장식 효과를 표시합니다.
 {id:'victory_glow',name:'승리 축하 이펙트',desc:'승리 화면에 금빛 원형 효과 추가',price:900,slot:'victory',category:'승리 연출',icon:'◉',color:'#d6b45f'},
 {id:'victory_fireworks',name:'챔피언 불꽃놀이',desc:'승리 화면 양쪽에 황금 불꽃이 터짐',price:3900,slot:'victory',category:'승리 연출',icon:'✺',color:'#ffd36f'},
 {id:'victory_lightning',name:'천둥의 피날레',desc:'푸른 번개가 승리 문구를 감쌈',price:4500,slot:'victory',category:'승리 연출',icon:'ϟ',color:'#8fe7ff'},
 {id:'victory_snow',name:'설원의 축복',desc:'승리 화면에 빛나는 눈 결정이 내림',price:3300,slot:'victory',category:'승리 연출',icon:'❄',color:'#b8eaff'},
 {id:'victory_petals',name:'벚꽃 피날레',desc:'분홍 꽃잎이 화면 가장자리를 회전',price:3500,slot:'victory',category:'승리 연출',icon:'✿',color:'#ffacd0'},
 {id:'victory_rift',name:'차원 균열 연출',desc:'보랏빛 포털과 에너지 파편 등장',price:5200,slot:'victory',category:'승리 연출',icon:'◈',color:'#b99aff'},
 {id:'victory_solar',name:'태양의 대관식',desc:'승리 순간 태양빛 광륜이 펼쳐짐',price:5700,slot:'victory',category:'승리 연출',icon:'☼',color:'#ffe38b'},
 {id:'victory_comets',name:'혜성 세리머니',desc:'푸른 혜성 궤적이 양쪽을 가로지름',price:4900,slot:'victory',category:'승리 연출',icon:'☄',color:'#82cfff'},

 // ARENA THEMES · 전투 경기장 배경의 색감과 조명을 바꿉니다.
 {id:'neon_arena',name:'네온 아레나 테마',desc:'전투 경기장의 조명과 문양 변경',price:1300,slot:'arena',category:'경기장 테마',icon:'★',color:'#70d2ae'},
 {id:'arena_ice',name:'빙하 제국 경기장',desc:'서리빛 링과 청백색 관중석 조명',price:3900,slot:'arena',category:'경기장 테마',icon:'❄',color:'#8edfff'},
 {id:'arena_forest',name:'고대 숲 경기장',desc:'에메랄드 조명과 생명의 문양',price:4200,slot:'arena',category:'경기장 테마',icon:'❧',color:'#8be1a5'},
 {id:'arena_volcano',name:'화산 심장 경기장',desc:'용암빛 링과 붉은 열기 조명',price:4900,slot:'arena',category:'경기장 테마',icon:'♨',color:'#ff8c63'},
 {id:'arena_cosmic',name:'성운 우주 경기장',desc:'우주 보랏빛과 별빛 전광판',price:6200,slot:'arena',category:'경기장 테마',icon:'✦',color:'#b8a2ff'},
 {id:'arena_desert',name:'황금 사막 콜로세움',desc:'모래빛 석재와 황금빛 조명',price:3600,slot:'arena',category:'경기장 테마',icon:'☀',color:'#e9c27a'},
 {id:'arena_deepsea',name:'심해 아쿠아 돔',desc:'짙은 바다빛 링과 해류 조명',price:5300,slot:'arena',category:'경기장 테마',icon:'〰',color:'#65cce8'},
 {id:'arena_royal',name:'황실 결전장',desc:'자주빛 관중석과 왕실 금장 조명',price:5800,slot:'arena',category:'경기장 테마',icon:'♛',color:'#e6bd72'},

 // TITLES · 메인 화면 선택 캐릭터 정보판에 칭호로 표시됩니다.
 {id:'champion_title',name:'챔피언 칭호',desc:'메인 화면 프로필에 챔피언 칭호 표시',price:1700,slot:'title',category:'칭호',icon:'◆',color:'#d6b45f',titleText:'CHAMPION'},
 {id:'title_legend',name:'전설의 투사',desc:'프로필에 전설 칭호를 표시',price:4200,slot:'title',category:'칭호',icon:'♜',color:'#d9b4ff',titleText:'LEGEND'},
 {id:'title_immortal',name:'불멸의 전사',desc:'프로필에 불멸 칭호를 표시',price:6800,slot:'title',category:'칭호',icon:'∞',color:'#9deaff',titleText:'IMMORTAL'},
 {id:'title_storm',name:'폭풍의 지배자',desc:'프로필에 폭풍 칭호를 표시',price:5100,slot:'title',category:'칭호',icon:'ϟ',color:'#a9c8ff',titleText:'STORM LORD'},
 {id:'title_guardian',name:'청람의 수호자',desc:'프로필에 수호자 칭호를 표시',price:4600,slot:'title',category:'칭호',icon:'⬡',color:'#7fe0c5',titleText:'GUARDIAN'},
 {id:'title_royal',name:'황실의 계승자',desc:'프로필에 황실 계승자 칭호를 표시',price:6100,slot:'title',category:'칭호',icon:'♛',color:'#f2cf79',titleText:'ROYAL HEIR'},
 {id:'title_ace',name:'청람 에이스',desc:'프로필에 에이스 칭호를 표시',price:3300,slot:'title',category:'칭호',icon:'✦',color:'#8ce6ff',titleText:'ACE'},
 {id:'title_shadow',name:'그림자 군주',desc:'프로필에 그림자 군주 칭호를 표시',price:5700,slot:'title',category:'칭호',icon:'◈',color:'#b49aff',titleText:'SHADOW'}
];
function shopItemEquipped(item){return !!item.slot&&equippedCosmetic(item.slot)===item.id;}
function setSingleCosmeticSlot(slot,itemId){
 const prefixes={hat:'hat_',aura:'aura_',frame:'frame_',victory:'victory_',arena:'arena_',title:'title_'};
 const legacyIds={frame:['gold_frame'],victory:['victory_glow'],arena:['neon_arena'],title:['champion_title']};
 if(!Object.prototype.hasOwnProperty.call(prefixes,slot))return false;
 if(itemId!==null&&(!(String(itemId).startsWith(prefixes[slot])||(legacyIds[slot]||[]).includes(itemId))||!economy.ownedItems.includes(itemId)))return false;
 if(!economy.equippedCosmetics)economy.equippedCosmetics={hat:null,aura:null,frame:null,victory:null,arena:null,title:null};
 economy.equippedCosmetics[slot]=economy.equippedCosmetics[slot]===itemId?null:itemId;
 if(slot==='arena'){economy.equippedItem=null;arenaBackgroundCache=null;}
 return true;
}
function shopAction(index){
 const item=shopItems[index];if(!item)return;
 const owned=economy.ownedItems.includes(item.id);
 if(!owned&&economy.coins<item.price){openGameModal({title:'J코인이 부족합니다',message:`${item.name}을(를) 구매하려면 ${item.price.toLocaleString('ko-KR')}J가 필요합니다.\n현재 보유 코인: ${economy.coins.toLocaleString('ko-KR')}J`,showCancel:false});return;}
 if(!owned){economy.coins-=item.price;economy.ownedItems.push(item.id);}
 if(item.slot){
   const wasEquipped=shopItemEquipped(item);
   if(!setSingleCosmeticSlot(item.slot,item.id))return;
   if(wasEquipped&&item.slot==='arena')arenaBackgroundCache=null;
 }
 saveEconomy();playSfx('button');
}
function shopScreen(){
 g.fillStyle='#080f19';g.fillRect(0,0,W,H);
 const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#152f45');bg.addColorStop(.42,'#101d2c');bg.addColorStop(1,'#21182f');g.fillStyle=bg;g.fillRect(0,0,W,H);
 // Soft ambient display lights.
 for(let k=0;k<5;k++){
   const x=90+k*195,y=120+(k%2)*210,r=95;
   const haze=g.createRadialGradient(x,y,2,x,y,r);haze.addColorStop(0,k%2?'rgba(111,202,214,.055)':'rgba(227,184,100,.055)');haze.addColorStop(1,'rgba(5,12,20,0)');g.fillStyle=haze;g.fillRect(x-r,y-r,r*2,r*2);
 }
 const head=g.createLinearGradient(0,0,W,98);head.addColorStop(0,'#24536b');head.addColorStop(.48,'#26384f');head.addColorStop(1,'#57334e');g.fillStyle=head;g.fillRect(0,0,W,96);
 g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,94,W,2);
 g.fillStyle='rgba(255,255,255,.045)';g.fillRect(0,0,W,1);
 txt('J COIN  /  COLLECTION',480,20,8,'#c5d9e5','center',900);
 txt('J COIN SHOP',480,49,28,'#f8fbff','center',1000);
 txt('나만의 전투원을 완성하는 프리미엄 꾸미기 컬렉션',480,73,11,'#c9dce7','center',750);
 const ownedCount=shopItems.filter(it=>economy.ownedItems.includes(it.id)).length;
 const equippedCount=['hat','aura','frame','victory','arena','title'].filter(slot=>!!equippedCosmetic(slot)).length;
 g.fillStyle='rgba(5,13,24,.82)';rr(699,14,226,38,11);g.fill();g.strokeStyle='rgba(242,207,119,.58)';g.lineWidth=1.1;rr(699,14,226,38,11);g.stroke();
 g.fillStyle='#f2ce78';g.beginPath();g.arc(717,33,6,0,Math.PI*2);g.fill();g.fillStyle='#fff1bd';g.beginPath();g.arc(715,31,2,0,Math.PI*2);g.fill();
 txt(`보유 J  ${economy.coins.toLocaleString('ko-KR')}`,817,38,14,'#f6d984','center',950);
 lobbyBack();
 const pageSize=9,start=shopPage*pageSize,items=shopItems.slice(start,start+pageSize);
 const tierFor=price=>price>=7000?{name:'신화',color:'#f3c66f',fill:'rgba(243,198,111,.14)'}:price>=4800?{name:'전설',color:'#d8a9ff',fill:'rgba(216,169,255,.13)'}:price>=3000?{name:'영웅',color:'#a9a0ff',fill:'rgba(169,160,255,.13)'}:price>=1500?{name:'희귀',color:'#7ed5e5',fill:'rgba(126,213,229,.13)'}:{name:'일반',color:'#a7c8d8',fill:'rgba(167,200,216,.12)'};
 items.forEach((it,i)=>{
   const col=i%3,row=Math.floor(i/3),x=25+col*303,y=106+row*120,w=290,h=108;
   const owned=economy.ownedItems.includes(it.id),equipped=shopItemEquipped(it),tier=tierFor(it.price),focused=i===cwShopCursor;
   g.save();
   // Layered card shell and subtle depth.
   g.shadowColor='rgba(0,0,0,.34)';g.shadowBlur=8;g.shadowOffsetY=3;
   const card=g.createLinearGradient(x,y,x+w,y+h);card.addColorStop(0,equipped?'#284f54':'#263f54');card.addColorStop(.48,'#192e43');card.addColorStop(1,'#101e30');
   g.fillStyle=card;rr(x,y,w,h,13);g.fill();g.shadowBlur=0;g.shadowOffsetY=0;
   g.strokeStyle=focused?'#f7e2a0':(equipped?it.color:tier.color+'88');g.lineWidth=focused?3:(equipped?2.1:1.05);rr(x+.5,y+.5,w-1,h-1,13);g.stroke();
   g.strokeStyle='rgba(255,255,255,.075)';g.lineWidth=1;rr(x+4,y+4,w-8,h-8,10);g.stroke();
   // Color rail and corner glints.
   const rail=g.createLinearGradient(x+8,y+9,x+8,y+h-9);rail.addColorStop(0,it.color);rail.addColorStop(1,it.color+'44');g.fillStyle=rail;rr(x+8,y+10,3,h-20,2);g.fill();
   g.fillStyle=it.color+'99';g.beginPath();g.arc(x+w-12,y+12,1.4,0,Math.PI*2);g.fill();
   drawShopCosmeticPreview(it,x+45,y+54);
   // Metadata hierarchy.
   txt(it.category||'꾸미기',x+81,y+19,8,it.color,'left',900);
   g.fillStyle=tier.fill;rr(x+161,y+9,43,15,5);g.fill();g.strokeStyle=tier.color+'77';g.lineWidth=.7;rr(x+161,y+9,43,15,5);g.stroke();
   txt(tier.name,x+182.5,y+20,7,tier.color,'center',950);
   txt(it.name,x+81,y+43,12.2,'#f7f9fc','left',950);
   // Keep the description inside its own clipped column even for long product names.
   g.save();g.beginPath();g.rect(x+80,y+47,124,17);g.clip();txt(it.desc,x+81,y+62,8,'#b9cad6','left',600);g.restore();
   const slotLabel={hat:'머리 장식',aura:'전투 오라',frame:'프로필 꾸미기',victory:'승리 연출',arena:'경기장 테마',title:'프로필 칭호'}[it.slot]||'꾸미기';
   if(equipped){
     g.fillStyle='rgba(110,225,169,.12)';rr(x+81,y+76,92,14,4);g.fill();
     txt('✓ 장착 중',x+127,y+86,8,'#9cf0c2','center',900);
   }else if(owned){txt(`보유 중 · ${slotLabel}`,x+81,y+86,7.8,'#9bc9dd','left',750);}
   else{
     g.fillStyle='rgba(240,202,119,.10)';rr(x+81,y+76,78,14,4);g.fill();
     txt('J COIN ITEM',x+120,y+86,7,'#f0ce84','center',850);
   }
   // Action button remains in the same hit area for existing touch controls.
   const btn=g.createLinearGradient(x+207,y+36,x+207,y+74);btn.addColorStop(0,equipped?'#3b8b68':owned?'#3d7694':'#8b6b37');btn.addColorStop(1,equipped?'#286248':owned?'#294f6d':'#5e482c');
   g.fillStyle=btn;rr(x+207,y+36,74,38,8);g.fill();
   g.strokeStyle=equipped?'#a8f3c8':owned?'#9cd9f2':'#e8c77d';g.lineWidth=1;rr(x+207.5,y+36.5,73,37,8);g.stroke();
   txt(equipped?'장착 중':owned?'장착':'구매',x+244,y+52,9.5,'#fff','center',950);
   if(!owned)txt(`${it.price.toLocaleString('ko-KR')} J`,x+244,y+67,8.5,'#ffefc3','center',850);
   else if(equipped){g.fillStyle='#bdffda';g.beginPath();g.arc(x+270,y+14,3,0,Math.PI*2);g.fill();}
   else txt('보유 아이템',x+244,y+67,7,'#d2e8f2','center',700);
   g.restore();
 });
 const pageCount=Math.ceil(shopItems.length/pageSize);
 // Footer keeps page navigation prominent and shows collection progress.
 g.fillStyle='rgba(6,15,25,.72)';rr(25,477,910,36,10);g.fill();g.strokeStyle='rgba(125,159,179,.22)';g.lineWidth=1;rr(25,477,910,36,10);g.stroke();
 g.fillStyle=shopPage>0?'#315d78':'#243646';rr(337,478,48,33,9);g.fill();txt('‹',361,502,23,shopPage>0?'#fff':'#71818c','center',850);
 g.fillStyle='#20394e';rr(398,478,164,33,9);g.fill();g.strokeStyle='rgba(147,181,201,.5)';rr(398,478,164,33,9);g.stroke();txt(`${shopPage+1}  /  ${pageCount}`,480,500,13,'#f5f8fc','center',950);
 g.fillStyle=shopPage<pageCount-1?'#315d78':'#243646';rr(575,478,48,33,9);g.fill();txt('›',599,502,23,shopPage<pageCount-1?'#fff':'#71818c','center',850);
 txt(`컬렉션 ${ownedCount}/${shopItems.length} 보유  ·  꾸미기 슬롯 ${equippedCount}/6 장착`,480,529,9.5,'#b4c8d5','center',800);
}
function walletScreen(){
 g.fillStyle='#101923';g.fillRect(0,0,W,H);
 txt('J COIN DATA',480,55,32,'#f5f8fc');
 txt(`${economy.coins.toLocaleString('ko-KR')}J`,480,125,52,'#f3d477','center',1000);
 txt('게임 데이터는 자동 저장되며, 백업 파일로 따로 보관할 수도 있습니다.',480,165,13,'#b9c9d7');
 lobbyBack();
 button(170,230,270,72,'백업 파일 저장하기');
 button(520,230,270,72,'백업 파일 불러오기');
 g.fillStyle='#1b2d40';rr(150,350,660,78,12);g.fill();g.strokeStyle='#49677e';g.lineWidth=1;rr(150,350,660,78,12);g.stroke();
 txt('저장 상태',185,379,13,'#9db7c9','left',800);
 txt(saveMessage,185,406,14,'#e9f1f6','left',700);
 button(330,438,300,47,'개발자 코드 입력');
 txt('iPad에서 탭이 복원되지 않을 수 있으니 백업 파일을 파일 앱에 보관해 주세요.',480,514,10,'#8fa6b8','center',650);
}
function openDeveloperCodeDialog(){
 openGameModal({title:'개발자 코드 입력',message:'코드를 입력하면 보너스 J 코인을 받을 수 있습니다.\n코드는 계정 저장 데이터에서 한 번만 사용할 수 있습니다.',inputValue:'',confirmLabel:'코드 적용',onConfirm:redeemDeveloperCode});
}
function redeemDeveloperCode(raw){
 const code=String(raw??'').trim();
 if(code!=='20151208'){openGameModal({title:'코드가 올바르지 않습니다',message:'입력한 개발자 코드를 다시 확인해 주세요.',showCancel:false});return;}
 if(!Array.isArray(economy.redeemedCodes))economy.redeemedCodes=[];
 if(!economy.developerCodeRewards||typeof economy.developerCodeRewards!=='object'||Array.isArray(economy.developerCodeRewards))economy.developerCodeRewards={};
 const targetReward=1000000;
 // 구버전에서 이미 100J를 받은 계정은 차액만 추가해 총 보상을 정확히 1,000,000J로 맞춘다.
 const recorded=Number(economy.developerCodeRewards[code]);
 const previouslyRedeemed=economy.redeemedCodes.includes(code);
 const previousReward=Number.isFinite(recorded)&&recorded>=0?Math.floor(recorded):(previouslyRedeemed?100:0);
 const grant=Math.max(0,targetReward-previousReward);
 if(grant<=0){openGameModal({title:'이미 사용한 코드입니다',message:'이 개발자 코드의 보상 1,000,000J를 이미 모두 받았습니다.',showCancel:false});return;}
 if(!previouslyRedeemed)economy.redeemedCodes.push(code);
 economy.developerCodeRewards[code]=targetReward;
 economy.coins+=grant;saveEconomy();playSfx('button');
 const detail=previousReward>0?`기존 보상에 ${grant.toLocaleString('ko-KR')}J를 추가 지급했습니다.\n총 개발자 코드 보상: 1,000,000J`:'보너스 1,000,000J가 지급되었습니다!';
 openGameModal({title:'개발자 코드 적용 완료',message:detail+'\n현재 보유 코인: '+economy.coins.toLocaleString('ko-KR')+'J',showCancel:false});
}

const raceHorses=[
 {name:'번개',color:'#d9a441',mane:'#573222',silk:'#f2cf67',style:'초반 스퍼트',number:'01'},
 {name:'질풍',color:'#a9c4d3',mane:'#263b4d',silk:'#62b9e8',style:'꾸준한 선행',number:'02'},
 {name:'흑풍',color:'#443b3a',mane:'#17151a',silk:'#b69be8',style:'막판 추입',number:'03'},
 {name:'별빛',color:'#b96b62',mane:'#542a36',silk:'#f28d9b',style:'끈질긴 추격',number:'04'}
];
function resetRace(){
 raceState={phase:'ready',selected:0,bet:0,elapsed:0,countdown:0,winner:-1,finishTimes:[null,null,null,null],progress:[0,0,0,0],form:[0,0,0,0],surgePhase:[0,0,0,0],stamina:[1,1,1,1],photoTimer:0,payout:0,settled:false,message:'출전할 말을 선택하고 무료 기록 경주를 시작하세요.'};
}
function startHorseRace(){
 if(raceState.phase!=='ready')return;
 raceState.bet=0;
 raceState.payout=0;
 raceState.settled=false;
 raceState.phase='running';
 raceState.elapsed=0;
 raceState.countdown=3.2;
 raceState.winner=-1;
 raceState.finishTimes=[null,null,null,null];
 raceState.progress=[0,0,0,0];
 // 각 경주마다 컨디션과 주력 타이밍이 달라져 우승마를 미리 고정하지 않는다.
 raceState.form=Array.from({length:4},()=>rand(-.06,.06));
 raceState.surgePhase=Array.from({length:4},()=>rand(0,Math.PI*2));
 raceState.stamina=[1,1,1,1];
 raceState.photoTimer=0;
 raceState.raceDuration=23.2+Math.random()*1.5;
 raceState.lastLead=-1;
 raceState.leadChanges=0;
 raceState.liveCall='출발 게이트 입장 · 출발 준비!';
 raceState.callTimer=0;
 raceState.message='출발 게이트 입장 · 출발 준비!';
}
function finishHorseRace(){
 if(raceState.phase!=='running'||raceState.settled)return;
 raceState.phase='result';
 raceState.settled=true;
 // 동시 결승 통과는 finishTimes가 더 빠른 말이 우승한다.
 const order=[0,1,2,3].sort((a,b)=>{
   const ta=raceState.finishTimes[a]??Infinity,tb=raceState.finishTimes[b]??Infinity;
   return ta-tb;
 });
 raceState.winner=order[0];
 const firstTime=raceState.finishTimes[order[0]]??raceState.elapsed;
 const secondTime=raceState.finishTimes[order[1]];
 raceState.finishGap=secondTime===null||secondTime===undefined?null:Math.max(0,secondTime-firstTime);
 raceState.progress[raceState.winner]=1;
 raceState.payout=0;
 raceState.message=raceState.winner===raceState.selected
   ? '선택한 말이 1위로 결승선을 통과했습니다!'
   : `${raceHorses[raceState.selected].name}은 이번 경주에서 완주했습니다.`;
}
function updateHorseRace(dt){
 if(raceState.phase!=='running')return;
 if(raceState.countdown>0){
   raceState.countdown=Math.max(0,raceState.countdown-dt);
   if(raceState.countdown===0)raceState.message='출발! 네 마리의 말이 뛰쳐나갑니다!';
   return;
 }
 // 첫 말이 결승선을 통과한 뒤에도 다른 말들이 실제 속도로 결승까지 달린다.
 const winnerAlreadyCrossed=raceState.winner>=0;
 if(winnerAlreadyCrossed)raceState.photoTimer+=dt;
 const frameStart=raceState.elapsed;
 raceState.elapsed+=dt;
 const crossedThisFrame=[];
 const styles=[
   {early:.025,middle:-.012,late:-.004}, // 번개: 초반 선두형
   {early:.004,middle:.006,late:-.012}, // 질풍: 꾸준한 선행형
   {early:-.024,middle:-.004,late:.040}, // 흑풍: 막판 추입형
   {early:-.005,middle:.014,late:-.014} // 별빛: 끈질긴 추격형
 ];
 for(let i=0;i<4;i++){
   if(raceState.finishTimes[i]!==null)continue;
   const p=raceState.progress[i];
   // 경주 흐름: 출발 가속 → 초반 자리싸움 → 중반 페이스 조절 → 마지막 스퍼트.
   const startBoost=p<.13?-.10+(p/.13)*.12:0;
   const early= p<.38 ? styles[i].early*(1-p*.7):0;
   const middle= p>=.30&&p<.76 ? styles[i].middle:0;
   const late= p>=.68 ? styles[i].late*Math.min(1,(p-.68)/.24):0;
   const phase=raceState.elapsed*.52+raceState.surgePhase[i];
   const rhythm=Math.sin(phase)*.055+Math.sin(phase*1.83+i)*.032;
   // 순간적인 스퍼트와 숨 고르기가 반복되어 순위가 실제로 바뀐다.
   const kick=Math.pow(Math.max(0,Math.sin(raceState.elapsed*.79+raceState.surgePhase[i]*1.7)),8)*.28;
   const fatigue=p>.52?-(p-.52)*.055:0;
   const finalKick=p>.88?(.045+((p-.88)/.12)*.065):0;
   const factor=Math.max(.78,Math.min(1.25,1+raceState.form[i]+startBoost+early+middle+late+rhythm+kick+fatigue+finalKick));
   const speed=(1/(raceState.raceDuration||24))*factor;
   const rawNext=p+dt*speed;
   const next=Math.min(1,rawNext);
   raceState.progress[i]=next;
   raceState.stamina[i]=Math.max(.15,1-p*.55);
   if(next>=1){
     raceState.progress[i]=1;
     // 프레임 안에서 결승선을 통과한 정확한 시각을 계산해 말 번호 순서 편향을 없앤다.
     const fraction=dt>0?Math.max(0,Math.min(1,(1-p)/(rawNext-p))):1;
     raceState.finishTimes[i]=frameStart+dt*fraction;
     crossedThisFrame.push(i);
   }
 }
 if(!winnerAlreadyCrossed&&crossedThisFrame.length){
   crossedThisFrame.sort((a,b)=>raceState.finishTimes[a]-raceState.finishTimes[b]);
   raceState.winner=crossedThisFrame[0];
   raceState.photoTimer=Math.max(0,raceState.elapsed-raceState.finishTimes[raceState.winner]);
   raceState.message=`${raceHorses[raceState.winner].name} 선두로 결승선 통과! 사진 판독 중…`;
 }
 // 첫 말이 들어온 직후에도 0.85초 동안 추격마의 결승 통과를 보여준다.
 if(raceState.winner>=0&&raceState.photoTimer>=.85)finishHorseRace();
 // 순위가 실제로 바뀌었는지 기록해 중계 문구에 반영한다.
 if(raceState.winner<0){
   const leader=raceState.progress.indexOf(Math.max(...raceState.progress));
   raceState.callTimer=Math.max(0,(raceState.callTimer||0)-dt);
   if(raceState.lastLead!==-1&&leader!==raceState.lastLead){
     raceState.leadChanges++;
     if(raceState.callTimer<=0){
       raceState.liveCall=`${raceHorses[leader].name}가 추월! 선두가 바뀝니다!`;
       raceState.callTimer=2.6;
     }
   }
   raceState.lastLead=leader;
 }
}
function drawHorse(x,y,scale,color,phase=0,number='01',mane='#39251f',silk='#f0d27e'){
 g.save();g.translate(x,y);g.scale(scale,scale);
 const stride=Math.sin(phase)*5.2, lift=Math.cos(phase*2)*1.7;
 const outline='#17232b', body=color;
 // Ground shadow and a fine accent below the hooves.
 g.fillStyle='rgba(8,14,18,.28)';g.beginPath();g.ellipse(0,20,34,5.2,0,0,Math.PI*2);g.fill();
 // Tail: slim, flowing silhouette.
 g.strokeStyle=mane;g.lineWidth=4.2;g.lineCap='round';g.beginPath();g.moveTo(-25,-7);g.bezierCurveTo(-36,-8,-40,-19,-44,-24);g.bezierCurveTo(-43,-13,-39,-3,-29,1);g.stroke();
 g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1.1;g.beginPath();g.moveTo(-27,-7);g.quadraticCurveTo(-37,-12,-40,-20);g.stroke();
 // Far legs first, with compact hooves.
 const leg=(sx,sy,ex,ey,fx,fy,dark=false)=>{
   g.strokeStyle=dark?'#26313a':'#303a40';g.lineWidth=4.2;g.lineCap='round';g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(sx+(ex-sx)*.45+stride*.18,sy+5,ex,ey);g.lineTo(fx,fy);g.stroke();
   g.strokeStyle='#141d24';g.lineWidth=5.3;g.beginPath();g.moveTo(fx-2.3,fy+1.2);g.lineTo(fx+3.5,fy+1.2);g.stroke();
   g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=.8;g.beginPath();g.moveTo(sx+1,sy+2);g.lineTo(ex,ey);g.stroke();
 };
 leg(-18,1,-21+stride*.65,13+lift,-23+stride*.65,18+lift,true);
 leg(11,2,15-stride*.55,13-lift,17-stride*.55,18-lift,true);
 // Main torso, slightly athletic and compact.
 const grad=g.createLinearGradient(-18,-20,14,17);grad.addColorStop(0,'#ffffff22');grad.addColorStop(.32,body);grad.addColorStop(1,'#111b22');
 g.fillStyle=grad;g.strokeStyle=outline;g.lineWidth=2.1;g.lineJoin='round';
 g.beginPath();g.moveTo(-31,-7);g.quadraticCurveTo(-28,-18,-12,-19);g.quadraticCurveTo(7,-21,22,-10);g.quadraticCurveTo(30,-4,25,7);g.quadraticCurveTo(18,15,1,14);g.quadraticCurveTo(-18,15,-28,7);g.quadraticCurveTo(-34,1,-31,-7);g.closePath();g.fill();g.stroke();
 // Shoulder and neck blend into a narrow, forward-facing head.
 g.fillStyle=grad;g.strokeStyle=outline;g.lineWidth=2;
 g.beginPath();g.moveTo(13,-12);g.quadraticCurveTo(20,-20,23,-32);g.quadraticCurveTo(27,-41,37,-40);g.quadraticCurveTo(43,-38,42,-31);g.quadraticCurveTo(40,-25,34,-23);g.quadraticCurveTo(31,-15,28,-5);g.quadraticCurveTo(20,-4,13,-12);g.closePath();g.fill();g.stroke();
 g.beginPath();g.moveTo(37,-36);g.quadraticCurveTo(45,-38,48,-33);g.quadraticCurveTo(49,-29,44,-27);g.lineTo(37,-29);g.closePath();g.fill();g.stroke();
 // Mane follows the neck; two understated spikes give the head a crisp profile.
 g.fillStyle=mane;g.strokeStyle=outline;g.lineWidth=1.4;g.beginPath();g.moveTo(15,-14);g.quadraticCurveTo(19,-27,23,-34);g.lineTo(21,-42);g.lineTo(29,-37);g.lineTo(33,-44);g.lineTo(36,-38);g.quadraticCurveTo(29,-29,28,-17);g.quadraticCurveTo(22,-13,15,-14);g.closePath();g.fill();g.stroke();
 // Ears and a small, clear eye.
 g.fillStyle=mane;g.beginPath();g.moveTo(31,-39);g.lineTo(29,-49);g.lineTo(36,-41);g.closePath();g.fill();g.stroke();
 g.fillStyle='#f4ead2';g.beginPath();g.arc(40,-34,1.6,0,Math.PI*2);g.fill();
 g.fillStyle=outline;g.beginPath();g.arc(40.2,-34,0.8,0,Math.PI*2);g.fill();
 // Bridle, reins and breast strap.
 g.strokeStyle='#d9c6a0';g.lineWidth=1.25;g.beginPath();g.moveTo(45,-31);g.quadraticCurveTo(34,-20,20,-12);g.quadraticCurveTo(15,-8,11,-5);g.stroke();
 g.strokeStyle='#26313a';g.lineWidth=1.7;g.beginPath();g.moveTo(31,-22);g.quadraticCurveTo(32,-8,24,2);g.stroke();
 // Saddle cloth with the runner number in a clean, small plate.
 g.fillStyle=silk;g.strokeStyle=outline;g.lineWidth=1.5;g.beginPath();g.moveTo(-8,-17);g.lineTo(12,-16);g.lineTo(17,-2);g.lineTo(-4,2);g.closePath();g.fill();g.stroke();
 g.fillStyle='#13212b';g.font='900 7px system-ui';g.textAlign='center';g.fillText(number,4,-6);
 // Near legs, with a restrained gallop animation.
 leg(-16,7,-20-stride*.75,15-lift,-22-stride*.75,19-lift,false);
 leg(17,5,21+stride*.8,14+lift,23+stride*.8,19+lift,false);
 // Compact jockey: tucked posture, color-coded silk and helmet.
 g.fillStyle=silk;g.strokeStyle=outline;g.lineWidth=1.5;g.beginPath();g.moveTo(-5,-18);g.lineTo(2,-29);g.lineTo(15,-26);g.lineTo(18,-17);g.lineTo(7,-12);g.closePath();g.fill();g.stroke();
 g.strokeStyle=outline;g.lineWidth=2.2;g.beginPath();g.moveTo(11,-21);g.lineTo(22,-24);g.stroke();
 g.fillStyle='#d9b38f';g.strokeStyle=outline;g.lineWidth=1.2;g.beginPath();g.arc(7,-33,5.3,0,Math.PI*2);g.fill();g.stroke();
 g.fillStyle=silk;g.strokeStyle=outline;g.lineWidth=1.2;g.beginPath();g.arc(7,-35,5.4,Math.PI,Math.PI*2);g.lineTo(13,-34);g.quadraticCurveTo(7,-31,2,-34);g.closePath();g.fill();g.stroke();
 g.strokeStyle='#e8d5ad';g.lineWidth=1;g.beginPath();g.moveTo(16,-19);g.lineTo(24,-11);g.stroke();
 g.restore();
}
function drawRacecourse(progresses,phase){
 // Grass apron and grandstand
 const apron=g.createLinearGradient(0,155,0,365);apron.addColorStop(0,'#315b43');apron.addColorStop(.5,'#244b39');apron.addColorStop(1,'#17372e');
 g.fillStyle=apron;rr(26,154,908,211,30);g.fill();
 g.fillStyle='#24364a';rr(58,157,844,34,8);g.fill();
 g.fillStyle='#344e64';rr(65,162,830,22,5);g.fill();
 // Crowd and stadium lights
 for(let row=0;row<2;row++)for(let i=0;i<76;i++){
   const xx=72+i*10.8, yy=166+row*9;
   g.fillStyle=['#d9b16c','#9fc6d5','#d98978','#b7a7da','#e8e6d9'][(i*7+row*3)%5];
   g.beginPath();g.arc(xx,yy,1.25+(i%3)*.25,0,Math.PI*2);g.fill();
 }
 [80,880].forEach(xx=>{g.strokeStyle='#6e8291';g.lineWidth=3;g.beginPath();g.moveTo(xx,160);g.lineTo(xx,125);g.stroke();g.fillStyle='#f8e5a9';g.shadowColor='#ffe6a2';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(13));g.beginPath();g.arc(xx,123,5,0,Math.PI*2);g.fill();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));});
 // Main dirt track
 const track=g.createLinearGradient(0,188,0,350);track.addColorStop(0,'#b8794f');track.addColorStop(.5,'#945b3c');track.addColorStop(1,'#76452f');
 g.fillStyle=track;rr(43,187,874,164,23);g.fill();
 g.strokeStyle='#e8d8b9';g.lineWidth=3;rr(43,187,874,164,23);g.stroke();
 // Lane separators and track marks
 for(let i=1;i<4;i++){const yy=187+i*41;g.strokeStyle='rgba(250,232,202,.42)';g.lineWidth=1.1;g.setLineDash([11,9]);g.beginPath();g.moveTo(62,yy);g.lineTo(897,yy);g.stroke();g.setLineDash([]);}
 // Moving distance chevrons make the long straight feel like a live broadcast camera.
 const drift=((raceState.elapsed||0)*42)%96;
 for(let i=-1;i<11;i++){
   const xx=95+i*96-drift;
   g.fillStyle='rgba(255,225,191,.10)';g.fillRect(xx,194,18,2);
   g.fillRect(xx+28,235,14,2);g.fillRect(xx+52,276,18,2);g.fillRect(xx+24,317,16,2);
 }
 // Subtle lane distance markers at regular intervals.
 for(let i=0;i<8;i++){
   const xx=120+i*104-drift*.55;
   g.fillStyle='rgba(245,225,196,.16)';g.fillRect(xx,190,2,160);
 }
 // Start gate
 g.fillStyle='#314452';rr(72,191,17,156,3);g.fill();g.strokeStyle='#cad4d8';g.lineWidth=2;g.strokeRect(72,191,17,156);
 for(let i=0;i<4;i++){g.strokeStyle='#e0e7e8';g.lineWidth=1;g.beginPath();g.moveTo(74,201+i*39);g.lineTo(87,201+i*39);g.stroke();}
 // Finish line and checkerboard post
 g.fillStyle='#fff';g.fillRect(873,190,11,160);for(let i=0;i<8;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#1c2630':'#f7f5e9';g.fillRect(873+j*5.5,190+i*20,5.5,10);}
 g.fillStyle='#d8b65f';g.fillRect(866,183,3,173);g.fillRect(887,183,3,173);
 // Trackside signs
 g.fillStyle='#152739';rr(410,193,140,19,5);g.fill();txt('CHEONGRAM DERBY',480,207,9,'#f2d58b','center',900);
 const laneY=[210,251,292,333];
 for(let i=0;i<4;i++){
   const p=progresses?.[i]??0.025;
   const x=104+Math.max(0,Math.min(1,p))*744;
   // Runner number plate on the outer edge
   g.fillStyle='rgba(18,29,38,.68)';rr(49,laneY[i]-11,20,20,5);g.fill();
   txt(String(i+1),59,laneY[i]+4,10,'#fff','center',900);
   drawHorse(x,laneY[i]+Math.sin((raceState.elapsed||0)*3.1+i*1.7)*((raceState.phase==='running'&&raceState.countdown<=0)?1.7:.35),.88,raceHorses[i].color,(raceState.elapsed||0)*(raceState.progress[i]>.82?19:14)+i*1.35,raceHorses[i].number,raceHorses[i].mane,raceHorses[i].silk);
   if(phase==='result'&&raceState.winner===i){g.fillStyle='#ffe08a';g.font='900 11px system-ui';g.textAlign='right';g.fillText('WINNER',850,laneY[i]-11);}
 }
 // Turf highlights around course
 g.strokeStyle='rgba(171,214,155,.32)';g.lineWidth=1;g.beginPath();g.moveTo(46,359);g.lineTo(914,359);g.stroke();
}function raceScreen(){
 ensureDailyReset();
 const readyPhase=raceState.phase==='ready';
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#14263a');bg.addColorStop(1,'#081522');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.strokeStyle='rgba(220,185,108,.48)';g.lineWidth=1.4;rr(15,10,930,520,20);g.stroke();
 if(raceState.phase==='running'){g.fillStyle='rgba(65,82,94,.75)';rr(25,16,130,38,9);g.fill();g.strokeStyle='#718594';rr(25,16,130,38,9);g.stroke();txt('경주 진행 중',90,41,13,'#c2d0d9','center',800);}else button(25,16,130,38,'← 메인 화면');
 txt('청람 더비',480,37,27,'#fff2d0','center',1000);
 txt('CHEONGRAM TURF CUP  ·  제 01 경주  ·  1,800m',480,59,10,'#a9c4d5','center',800);
 g.fillStyle='rgba(24,53,48,.9)';rr(746,16,190,38,10);g.fill();g.strokeStyle='#78b89b';rr(746,16,190,38,10);g.stroke();
 txt('무료 기록 경주',841,40,13,'#bff0d4','center',900);
 // Four entrants, each with its own number, jockey silks and racing style.
 for(let i=0;i<4;i++){
   const x=36+i*224,selected=raceState.selected===i;
   g.fillStyle=selected?'rgba(91,73,36,.92)':'rgba(10,25,39,.9)';rr(x,80,212,59,10);g.fill();
   g.strokeStyle=selected?'#f2d17b':'#476176';g.lineWidth=selected?2.2:1;rr(x,80,212,59,10);g.stroke();
   g.fillStyle=selected?'#f0ce72':'#7893a8';g.beginPath();g.arc(x+23,109,14,0,Math.PI*2);g.fill();
   txt(String(i+1),x+23,114,12,'#1a2731','center',950);
   drawHorse(x+62,113,.43,raceHorses[i].color,0,raceHorses[i].number,raceHorses[i].mane,raceHorses[i].silk);
   txt(raceHorses[i].name,x+91,105,14,'#fff','left',900);
   txt(raceHorses[i].style,x+91,123,9,selected?'#ffe7a6':'#9fb5c6','left',650);
 }
 const progress=readyPhase?[.018,.018,.018,.018]:raceState.progress;
 drawRacecourse(progress,raceState.phase==='running'?'running':raceState.phase);
 if(readyPhase){
   g.fillStyle='rgba(4,14,25,.94)';rr(40,378,880,137,15);g.fill();g.strokeStyle='#78b89b';g.lineWidth=1.5;rr(40,378,880,137,15);g.stroke();
   txt('FREE RACE · 기록 경주',62,402,9,'#9de0bc','left',900);
   txt('출전할 말',62,431,11,'#9db5c7','left',700);
   txt(`${raceHorses[raceState.selected].name}  ·  ${raceHorses[raceState.selected].style}`,62,458,17,'#fff','left',900);
   txt('코인 사용 없이 경주를 관람하고 기록에 도전하세요.',370,425,12,'#c6d4df','left',750);
   txt('1~4번 또는 위쪽 말 카드를 눌러 출전 말을 선택할 수 있어요.',370,448,10,'#9fb4c4','left',650);
   g.fillStyle='#1b4b3b';rr(370,463,285,28,8);g.fill();g.strokeStyle='#7bc69b';rr(370,463,285,28,8);g.stroke();
   txt('코인 사용 없음  ·  무료 경주',512,482,10,'#baf0d1','center',850);
   button(674,414,220,58,'기록 경주 시작  ▶');
   txt('말의 순위와 결승 기록을 확인하는 감상형 경주입니다.',480,515,9,'#b7c8d5','center',650);
 }else if(raceState.phase==='running'){
   g.fillStyle='rgba(4,14,25,.95)';rr(70,378,820,137,15);g.fill();g.strokeStyle='#b99656';g.lineWidth=1.5;rr(70,378,820,137,15);g.stroke();
   txt('LIVE · CHEONGRAM TURF CUP',480,397,10,'#e2c77f','center',900);
   if(raceState.countdown>0){
     const count=Math.max(1,Math.ceil(raceState.countdown));
     txt(count===1?'출발 준비!':`출발까지 ${count}`,480,435,25,'#fff2c8','center',1000);
     txt('게이트가 열리면 1,800m 대접전이 시작됩니다.',480,462,12,'#c6d4df','center',700);
   }else{
     const order=[0,1,2,3].sort((a,b)=>raceState.progress[b]-raceState.progress[a]);
     const leadIndex=order[0],secondIndex=order[1];
     const gap=Math.max(0,Math.round((raceState.progress[leadIndex]-raceState.progress[secondIndex])*1800));
     const pct=Math.max(...raceState.progress);
     let raceCall=pct<.16?'초반 출발! 네 마리 모두 선두를 노립니다!':pct<.42?'초반 자리싸움이 치열합니다. 선두가 계속 바뀝니다!':pct<.70?'중반 승부! 뒤에서 추격마들이 속도를 올립니다!':pct<.88?'마지막 코너 진입! 선두와 추격마의 간격이 좁혀집니다!':'마지막 직선! 결승선까지 한순간도 방심할 수 없습니다!';
     if(pct>=.94)raceCall='결승선 코앞! 끝까지 알 수 없는 접전입니다!';
     if(raceState.callTimer>0&&raceState.liveCall)raceCall=raceState.liveCall;
     if(raceState.winner>=0)raceCall='사진 판독 중! 결승선 통과 순서를 확인합니다!';
     txt(raceCall,480,427,16,'#fff','center',950);
     txt(`${raceHorses[leadIndex].name} 선두  ·  ${raceHorses[secondIndex].name} ${gap<=20?'바짝 추격':`약 ${gap}m 차이`}  ·  선두 교체 ${raceState.leadChanges||0}회`,480,454,13,'#ffe2a0','center',900);
     g.fillStyle='#263d4f';rr(190,477,580,9,4);g.fill();
     g.fillStyle='#e6c16b';rr(190,477,580*pct,9,4);g.fill();
     txt(pct>.94?'PHOTO FINISH · 사진 판독 구간':`${Math.round(pct*1800).toLocaleString('ko-KR')}m / 1,800m`,480,500,9,pct>.94?'#ffe6a4':'#c3d2dc','center',800);
   }
 }else{
   const winHorse=raceHorses[raceState.winner];
   g.fillStyle='rgba(4,14,25,.96)';rr(105,380,750,134,15);g.fill();g.strokeStyle='#e9ca75';g.lineWidth=1.8;rr(105,380,750,134,15);g.stroke();
   txt('경기 종료',480,398,18,'#ffe19a','center',950);
   txt(`${winHorse.name} 우승!`,480,422,17,'#fff','center',900);
   if(raceState.finishGap!==null&&raceState.finishGap!==undefined)txt(`2위와 ${raceState.finishGap.toFixed(2)}초 차이 · ${raceState.finishGap<.18?'사진 판독급 접전':'치열한 승부'}`,480,438,10,'#c5d4df','center',750);
   if(raceState.winner===raceState.selected){
     txt('선택한 말이 우승했어요! 훌륭한 경주 기록입니다.',480,454,12,'#ffe08a','center',950);
   }else{
     txt(`${raceHorses[raceState.selected].name}도 결승선을 통과했습니다. 다음 경주를 확인해 보세요.`,480,454,11,'#c6d7e2','center',850);
   }
   button(250,482,205,29,'다음 경주');button(505,482,205,29,'메인 화면');
 }
}

function codexScreen(){
 g.fillStyle='#101923';g.fillRect(0,0,W,H);
 txt('게임방법',480,42,30,'#f5f8fc');txt('기본 조작 · 캐릭터별 추천 전략',480,67,13,'#b8c8d7');lobbyBack();
 // 기본 조작 패널
 g.fillStyle='#1b2d40';g.strokeStyle='#6f9bb8';g.lineWidth=1.5;rr(35,82,890,78,12);g.fill();g.stroke();
 txt('기본 조작',55,105,15,'#8fd9e8','left',800);
 txt('공격: 사거리 안에서 사용     방어: 상대 공격 타이밍에 맞춰 사용',55,128,13,'#eef4f8','left',650);
 txt('키보드: J 공격 · K 방어 · Shift 대시 · L 특수  |  J피싱: WASD/방향키 이동 · E 상호작용 · C 도감 · W/S 포획 조절',55,148,9.5,'#b9c9d7','left',600);
 const tips=[
  ['DNA 낙하 · 3초 충전','상대와 거리를 벌린 뒤 충전을 마치고 범위 공격을 적중시키세요.'],
  ['유전자 편집 · 정밀 타격','상대의 움직임을 읽고 타이밍을 맞추세요. 방어에 막혀도 효과가 발생할 수 있습니다.'],
  ['아드레날린 대시 · 연속 공격','빠른 이동 속도로 접근해 대시 후 연속 공격을 이어 가세요.'],
  ['캐피털 웨이브 · 3초 충전','체력과 방어를 활용해 버티고, 거리를 조절하며 충전하세요.'],
  ['시스템 해킹 · 3초 유지','성공하면 3.2초간 상대 방어를 차단합니다.'],
  ['랜덤 포션 · 회복 또는 피해','회복/피해가 무작위로 선택됩니다. 피해 포션은 준비 후 투척됩니다.'],
  ['지폐 공세 · 3초 장전','가장 먼 경기장 가장자리로 이동해 최대 4장을 연속 발사합니다. 비싼 지폐일수록 피해가 큽니다.'],
  ['정밀 찌르기 · 1초 준비','준비 중 피격되어도 취소되지 않습니다. 상대의 움직임을 읽고 직사각형 범위로 찌릅니다.'],
  ['TIME REWIND · 시간 역행','특수 공격 버튼을 누르는 동안 전투 전체가 과거로 되돌아갑니다. 원하는 시점에 놓으면 그때부터 다시 싸웁니다. AI는 유리한 과거 시점을 판단해 사용합니다.'],
  ['고대 석주의 진격 · 연계 공격','특수 공격을 누르면 뒤로 물러나며 석주를 솟게 합니다. 석주가 돌진해 상대를 밀어내고, 버튼을 놓으면 회전하는 돌도끼를 던집니다.']
 ];
 g.save();g.beginPath();g.rect(35,170,890,310);g.clip();
 for(let i=0;i<names.length;i++){
   const col=i%2,row=Math.floor(i/2),x=255+col*450,y=220+row*100-codexScroll;
   g.fillStyle='#1c3042';g.strokeStyle=colors[i];g.lineWidth=2;rr(x-205,y-42,410,84,12);g.fill();g.stroke();
   g.fillStyle=colors[i];g.beginPath();g.arc(x-174,y-10,15,0,Math.PI*2);g.fill();
   txt(String(i+1),x-174,y-5,13,'#101923','center',900);
   txt(names[i],x-149,y-17,16,'#ffffff','left',800);
   txt(majors[i]+' · '+weaponNames[i],x-149,y+3,11,colors[i],'left',700);
   txt(tips[i][0],x-149,y+23,12,'#eef4f8','left',700);
   txt(tips[i][1],x-149,y+40,10,'#b9c9d7','left',500);
 }
 g.restore();
 txt('아래로 스크롤해 모든 캐릭터의 운용법을 확인하세요.',480,505,11,'#90a9bc','center',600);
}
function bulkSimulationScreen(){
 g.fillStyle='#101923';g.fillRect(0,0,W,H);txt('MATCHUP BALANCE SIMULATOR',480,45,27,'#f5f8fc');lobbyBack();
 txt('모든 1대1 대결을 같은 횟수로 실행해 캐릭터별 상성을 확인합니다.',480,83,14,'#bdcbd8');
 button(350,103,260,48,`매치업별 200회 · 총 ${(names.length*(names.length-1)/2*200).toLocaleString('ko-KR')}경기 실행`);
 txt('어려움 AI · 양쪽 시작 위치 교대 · 실제 공격/방어/특수기/링아웃 로직',480,170,11,'#8fa8ba');
 if(bulkStats){
   txt(`완료 ${bulkStats.completed.toLocaleString()}경기 · 업데이트 ${bulkStats.totalFrames.toLocaleString()}회 · 시간 초과 ${bulkStats.timeouts}회`,480,205,13,'#9ee6c1');
   const cols=[54,365,676];
   for(let c=0;c<3;c++)for(let r=0;r<12;r++){
     const idx=c*12+r,entry=bulkStats.perPair[idx];if(!entry)continue;
     const x=cols[c],y=226+r*22;
     const pct=entry.rate,color=pct>=45&&pct<=55?'#65d69a':(pct<35||pct>65?'#ef7777':'#e9c46a');
     txt(`${names[entry.a]} vs ${names[entry.b]}  ${pct.toFixed(1)}:${(100-pct).toFixed(1)}`,x,y,9.5,color,'left',800);
   }
   txt('각 줄은 왼쪽 캐릭터 : 오른쪽 캐릭터의 승률입니다.',480,510,10,'#9db2c4');
 }
}
function titleScreen(){
 // CHUNGRAM WARRIORS · arena-style home screen. Gameplay systems remain untouched.
 const pulse=.5+.5*Math.sin(performance.now()/620);
 const accent=colors[chosen];
 g.fillStyle='#070d18';g.fillRect(0,0,W,H);
 const bg=g.createLinearGradient(0,0,960,540);
 bg.addColorStop(0,'#101f31');bg.addColorStop(.48,'#0a1422');bg.addColorStop(1,'#080e19');
 g.fillStyle=bg;g.fillRect(0,0,W,H);
 // Stadium atmosphere, angled panels and subtle arena grid.
 const haze=g.createRadialGradient(700,240,12,700,240,390);
 haze.addColorStop(0,'rgba(51,146,164,.20)');haze.addColorStop(.55,'rgba(31,81,105,.08)');haze.addColorStop(1,'rgba(4,10,18,0)');
 g.fillStyle=haze;g.fillRect(0,0,W,H);
 g.save();g.globalAlpha=.16;g.strokeStyle='#5b9db1';g.lineWidth=1;
 for(let i=-2;i<16;i++){
   g.beginPath();g.moveTo(i*90,80);g.lineTo(i*90-170,490);g.stroke();
 }
 for(let y=110;y<480;y+=46){g.beginPath();g.moveTo(0,y);g.lineTo(960,y);g.stroke();}
 g.restore();
 g.fillStyle='rgba(5,12,22,.54)';g.beginPath();g.moveTo(0,0);g.lineTo(520,0);g.lineTo(420,540);g.lineTo(0,540);g.closePath();g.fill();
 g.fillStyle='rgba(49,118,139,.07)';g.beginPath();g.moveTo(545,0);g.lineTo(960,0);g.lineTo(960,490);g.lineTo(760,540);g.closePath();g.fill();
 // Fine frame around the full game viewport.
 g.strokeStyle='rgba(133,184,199,.28)';g.lineWidth=1;rr(9,8,942,524,17);g.stroke();

 // Top brand + player resources.
 g.fillStyle='rgba(4,11,20,.88)';rr(22,16,916,53,13);g.fill();
 g.strokeStyle='rgba(120,164,181,.28)';g.lineWidth=1;rr(22,16,916,53,13);g.stroke();
 g.save();g.translate(49,42);
 g.shadowColor='#e3bd68';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(12));
 g.fillStyle='#d7b45f';g.beginPath();g.moveTo(0,-19);g.lineTo(17,-9);g.lineTo(14,11);g.lineTo(0,20);g.lineTo(-14,11);g.lineTo(-17,-9);g.closePath();g.fill();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));
 g.fillStyle='#18283a';txt('CW',0,4,11,'#18283a','center',1000);g.restore();
 txt('청람 워리어즈',77,38,16,'#f5f7fb','left',950);
 txt('CHUNGRAM FIGHTING LEAGUE  ·  SEASON 01',77,54,8,'#8baebe','left',750);
 // Persistent, clearly readable build marker on the home screen.
 g.fillStyle='rgba(37,57,72,.92)';rr(650,24,78,36,10);g.fill();g.strokeStyle='rgba(123,170,190,.62)';g.lineWidth=1;rr(650.5,24.5,77,35,9);g.stroke();
 txt('VERSION',689,36,6.5,'#9db7c4','center',800);txt(APP_VERSION,689,51,12,'#f2d58e','center',950);
 // J coin wallet shortcut.
 g.fillStyle='rgba(25,39,52,.88)';rr(744,24,126,36,10);g.fill();
 g.strokeStyle='rgba(219,184,103,.65)';rr(744,24,126,36,10);g.stroke();
 g.fillStyle='#e7c36f';g.beginPath();g.arc(762,42,9,0,Math.PI*2);g.fill();
 txt('J',762,46,10,'#463515','center',1000);
 txt(`${Math.floor(economy.coins).toLocaleString('ko-KR')} J`,778,47,13,'#fff0bf','left',950);
 g.fillStyle='rgba(25,39,52,.88)';rr(879,24,48,36,10);g.fill();
 g.strokeStyle='rgba(137,170,190,.55)';rr(879,24,48,36,10);g.stroke();
 // save icon
 g.strokeStyle='#c7d6df';g.lineWidth=1.7;rr(895,33,16,17,2);g.stroke();g.fillStyle='#c7d6df';g.fillRect(899,33,8,5);g.strokeRect(899,42,8,7);

 // LEFT: bold title and unmistakable primary action.
 g.fillStyle='rgba(105,207,202,.12)';rr(52,103,190,24,7);g.fill();
 g.fillStyle='#71d5cb';g.fillRect(62,110,4,10);
 txt('THE ARENA IS OPEN',76,120,10,'#a5e8df','left',900);
 txt('CHUNGRAM',52,177,40,'#f2f6f9','left',1000);
 txt('WARRIORS',52,222,43,'#e7c16e','left',1000);
 g.fillStyle='#6fcfc6';g.fillRect(55,239,54,3);
 txt('나만의 전사를 선택하고',55,267,15,'#e5edf2','left',750);
 txt('청람의 최강자를 가려라.',55,289,15,'#a9c1cf','left',750);
 // Primary play button with layered gold bevel.
 g.save();g.shadowColor='rgba(230,188,93,.48)';g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(19+10*pulse));
 const playGrad=g.createLinearGradient(55,308,55,378);playGrad.addColorStop(0,'#f6d98d');playGrad.addColorStop(.48,'#e6bd68');playGrad.addColorStop(1,'#bd9146');
 g.fillStyle=playGrad;rr(54,309,385,70,13);g.fill();g.restore();
 g.strokeStyle='#ffe7a9';g.lineWidth=1.4;rr(54,309,385,70,13);g.stroke();
 g.fillStyle='rgba(255,255,255,.18)';rr(61,315,371,15,7);g.fill();
 // crossed-blades symbol
 g.save();g.translate(91,345);g.strokeStyle='#3b2b15';g.lineWidth=3.2;g.lineCap='round';
 g.beginPath();g.moveTo(-10,-11);g.lineTo(10,11);g.moveTo(10,-11);g.lineTo(-10,11);g.stroke();
 g.beginPath();g.moveTo(-13,-14);g.lineTo(-8,-9);g.moveTo(13,-14);g.lineTo(8,-9);g.stroke();g.restore();
 txt('대전 모드 선택',123,349,22,'#30230f','left',1000);
 txt('PRACTICE  /  RANKED  ›',123,367,9,'#5a431d','left',900);
 // Three featured side activities: JFarm, JFishing and Cheongram Derby.
 // All icons are drawn from Canvas primitives; no image assets are embedded.
 const farmLevel=(typeof jfarm!=='undefined'&&jfarm)?(jfarm.farmLevel||1):1;
 const activityCards=[
  {x:54,w:121,title:'J팜',sub:`농장 Lv.${farmLevel}`,kind:'farm',accent:'#a8d883'},
  {x:183,w:121,title:'J피싱',sub:'낚시 탐험',kind:'fish',accent:'#83d8d2'},
  {x:312,w:121,title:'청람 더비',sub:'경주 기록',kind:'derby',accent:'#e5c27b'}
 ];
 for(const card of activityCards){
  // Simple flat panels: one shared surface, thin outline and a restrained icon accent.
  g.fillStyle='#142334';rr(card.x,395,121,70,9);g.fill();
  g.strokeStyle='#354b5e';g.lineWidth=1;rr(card.x+.5,395.5,120,69,8);g.stroke();
  g.fillStyle=card.accent;rr(card.x+9,408,3,42,1.5);g.fill();
  g.save();g.translate(card.x+29,424);g.lineCap='round';g.lineJoin='round';g.strokeStyle=card.accent;g.fillStyle='rgba(255,255,255,.06)';g.lineWidth=2;
  if(card.kind==='farm'){
   g.beginPath();g.moveTo(0,12);g.lineTo(0,-7);g.stroke();g.beginPath();g.moveTo(0,-1);g.quadraticCurveTo(-15,-15,-15,-4);g.quadraticCurveTo(-10,5,0,-1);g.fill();g.stroke();g.beginPath();g.moveTo(0,-5);g.quadraticCurveTo(14,-19,15,-7);g.quadraticCurveTo(11,1,0,-5);g.fill();g.stroke();
  }else if(card.kind==='fish'){
   g.beginPath();g.ellipse(-1,0,11,6,0,0,Math.PI*2);g.fill();g.stroke();g.beginPath();g.moveTo(9,0);g.lineTo(17,-7);g.lineTo(17,7);g.closePath();g.fill();g.stroke();g.beginPath();g.arc(-5,-1,1.2,0,Math.PI*2);g.fill();
  }else{
   g.beginPath();g.moveTo(-12,10);g.lineTo(-7,-5);g.lineTo(0,10);g.lineTo(7,-5);g.lineTo(12,10);g.stroke();g.beginPath();g.arc(0,-10,3,0,Math.PI*2);g.fill();
  }
  g.restore();
  txt(card.title,card.x+48,423,card.kind==='derby'?12:14,'#f4f6f5','left',900);
  txt(card.sub,card.x+48,444,8.5,'#9eb1bd','left',700);
  g.fillStyle=card.accent;g.fillRect(card.x+48,452,25,2);
 }
 txt('매일 새로운 도전이 기다립니다.',56,477,10,'#7897a9','left',650);
 txt(APP_VERSION,930,484,8,'#718797','right',600);

 // RIGHT: illuminated fighter showcase.
 g.fillStyle='rgba(5,14,25,.64)';rr(488,85,446,392,17);g.fill();
 g.strokeStyle='rgba(105,180,190,.35)';g.lineWidth=1.2;rr(488,85,446,392,17);g.stroke();
 // Header strip.
 g.fillStyle='rgba(19,43,59,.78)';rr(505,99,411,31,8);g.fill();
 g.fillStyle='#62d0c2';g.beginPath();g.arc(522,114,4,0,Math.PI*2);g.fill();
 txt('FIGHTER SHOWCASE',535,118,10,'#c4e4e5','left',900);
 txt(`NO. ${String(chosen+1).padStart(2,'0')}  /  ${names.length}`,899,118,9,'#a6bac9','right',800);
 // Backlight and concentric arena rings.
 const glow=g.createRadialGradient(710,251,8,710,251,190);
 glow.addColorStop(0,'rgba(93,205,197,.25)');glow.addColorStop(.55,'rgba(56,127,150,.11)');glow.addColorStop(1,'rgba(5,14,25,0)');
 g.fillStyle=glow;g.fillRect(510,132,405,238);
 g.save();g.translate(710,251);g.rotate(-.15);
 for(let i=0;i<3;i++){
   g.strokeStyle=`rgba(105,208,202,${.26-i*.055})`;g.lineWidth=i===0?2:1;
   g.beginPath();g.ellipse(0,0,94+i*25,123+i*25,0,0,Math.PI*2);g.stroke();
 }
 g.setLineDash([4,9]);g.strokeStyle='rgba(216,188,115,.36)';g.lineWidth=1;
 g.beginPath();g.ellipse(0,0,151,177,0,0,Math.PI*2);g.stroke();g.setLineDash([]);
 g.restore();
 // Floor plate.
 const floor=g.createRadialGradient(710,347,3,710,347,185);
 floor.addColorStop(0,'rgba(97,191,189,.32)');floor.addColorStop(1,'rgba(7,18,31,0)');
 g.fillStyle=floor;g.beginPath();g.ellipse(710,353,182,50,0,0,Math.PI*2);g.fill();
 g.strokeStyle='rgba(113,207,203,.55)';g.lineWidth=2;g.beginPath();g.ellipse(710,355,120,24,0,0,Math.PI*2);g.stroke();
 g.strokeStyle='rgba(229,191,111,.32)';g.lineWidth=1;g.beginPath();g.ellipse(710,355,154,34,0,0,Math.PI*2);g.stroke();
 // Fighter model, using the same selected-character cosmetics as before.
 g.save();g.translate(710,246);g.scale(1.52,1.52);
 drawCosmeticAuraAt(0,5,73,equippedCosmetic('aura'));
 g.shadowColor=accent;g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(25+9*pulse));
 g.fillStyle='rgba(4,12,22,.64)';g.beginPath();g.ellipse(0,91,61,15,0,0,Math.PI*2);g.fill();g.shadowBlur=Math.min(cwActiveShadowBlurLimit,(0));
 g.fillStyle='#182c3e';rr(-31,43,24,48,8);g.fill();rr(7,43,24,48,8);g.fill();g.fillStyle='#0b1725';rr(-38,82,36,12,5);g.fill();rr(3,82,36,12,5);g.fill();
 g.fillStyle=chosen===6?'#171a20':accent;g.beginPath();g.moveTo(-36,-18);g.lineTo(36,-18);g.lineTo(30,49);g.quadraticCurveTo(0,61,-30,49);g.closePath();g.fill();
 g.fillStyle='#d9e7ef';g.beginPath();g.moveTo(-12,-15);g.lineTo(0,10);g.lineTo(12,-15);g.lineTo(7,34);g.lineTo(-7,34);g.closePath();g.fill();
 g.fillStyle='#253c50';rr(-45,-12,16,40,7);g.fill();rr(29,-12,16,40,7);g.fill();
 g.fillStyle='#f1c9a9';g.beginPath();g.arc(0,-43,24,0,Math.PI*2);g.fill();g.fillStyle='#182738';g.beginPath();g.arc(0,-51,25,Math.PI,Math.PI*2);g.lineTo(22,-43);g.quadraticCurveTo(0,-58,-22,-39);g.closePath();g.fill();
 g.fillStyle='#172333';g.fillRect(-9,-43,4,3);g.fillRect(6,-43,4,3);drawCosmeticHatAt(0,-68,equippedCosmetic('hat'),1.25);
 g.restore();
 // Selected fighter information plate.
 g.fillStyle='rgba(4,13,24,.96)';rr(510,378,402,82,12);g.fill();
 g.strokeStyle='rgba(123,177,188,.55)';g.lineWidth=1;rr(510,378,402,82,12);g.stroke();
 g.fillStyle=accent;rr(510,378,5,82,2);g.fill();
 txt('ACTIVE FIGHTER',529,397,8,'#7fcfc8','left',900);
 txt(names[chosen],529,423,19,'#fff','left',950);
 txt(majors[chosen],529,442,10,'#a9c6d2','left',700);
 drawProfileCosmetics(510,378,402,82);
 const st=stats[chosen];
 const statItems=[['HP',st.hp],['ATK',st.atk],['DEF',st.def],['SPD',st.spd]];
 for(let i=0;i<4;i++){
   const sx=690+i*39;
   g.fillStyle='rgba(33,53,69,.82)';rr(sx,395,35,47,7);g.fill();
   txt(statItems[i][0],sx+17.5,410,8,'#8ea9b8','center',800);
   txt(i===1?attackStatText(chosen):String(statItems[i][1]),sx+17.5,431,12,i===1?'#f0ca77':'#f0f5f8','center',950);
 }
 // Explicit previous / next / roster controls; no overlap with fighter stats.
 g.fillStyle='rgba(34,58,73,.96)';rr(650,405,27,27,7);g.fill();g.strokeStyle='#91b8c6';rr(650,405,27,27,7);g.stroke();
 txt('‹',663.5,425,19,'#f4f8fa','center',900);
 g.fillStyle='rgba(34,58,73,.96)';rr(852,405,27,27,7);g.fill();g.strokeStyle='#91b8c6';rr(852,405,27,27,7);g.stroke();
 txt('›',865.5,425,19,'#f4f8fa','center',900);
 g.fillStyle='rgba(34,58,73,.96)';rr(882,405,24,27,7);g.fill();g.strokeStyle='#91b8c6';rr(882,405,24,27,7);g.stroke();
 txt('☷',894,423,14,'#f4f8fa','center',900);
 txt('전사 목록',894,449,8,'#8db5c1','right',700);
 // Bottom navigation: five destinations, one quiet strip rather than a wall of buttons.
 g.fillStyle='rgba(3,10,19,.96)';rr(18,491,924,43,11);g.fill();
 g.strokeStyle='rgba(120,158,176,.32)';g.lineWidth=1;rr(18,491,924,43,11);g.stroke();
 const tabs=[['⌂','홈'],['♧','J팜'],['♙','전사'],['▣','상점'],['•••','더보기'],['♨','요리']];
 for(let i=0;i<tabs.length;i++){
   const x=95+i*154,active=i===0;
   if(active){g.fillStyle='rgba(229,190,105,.15)';rr(x-56,495,112,35,8);g.fill();g.fillStyle='#e7c16e';rr(x-56,495,3,35,2);g.fill();}
   txt(tabs[i][0],x-18,517,14,active?'#f0cb76':'#8ca6b7','center',900);
   txt(tabs[i][1],x+14,517,9.5,active?'#f6dda1':'#c1d0da','center',active?900:700);
 }
}
function moreMenuScreen(){
 g.fillStyle='#101c29';g.fillRect(0,0,W,H);txt('더보기',480,62,30,'#f5f8fc','center',950);txt('청람의 다양한 기록과 콘텐츠',480,88,12,'#9fb6c7','center',650);lobbyBack();
 const items=[
  {x:185,y:137,w:280,h:78,t:'오늘의 임무',d:'일일 도전과 보상',c:'#78b9f1',s:'missions'},
  {x:495,y:137,w:280,h:78,t:'경기 분석',d:'공격·방어·전투 성과',c:'#e9c36e',s:'analysis'},
  {x:185,y:229,w:280,h:78,t:'게임 방법',d:'조작법과 캐릭터 공략',c:'#c19ae9',s:'codex'},
  {x:495,y:229,w:280,h:78,t:'시즌 여정',d:`Lv. ${economy.career?.level||1} · 주간 도전`,c:'#f0ce78',s:'career'},
  {x:185,y:321,w:280,h:78,t:'청람 더비',d:'경주 기록 도전',c:'#e5bb60',s:'race'},
  {x:495,y:321,w:280,h:78,t:'J 피싱',d:'물고기 수집과 낚시 의뢰',c:'#65cbb0',s:'fishingZones'},
  {x:185,y:413,w:590,h:78,t:'J팜  ·  농장 생활',d:'농작물 재배 · 수확 · 농장 경영',c:'#9bc777',s:'jfarmZones'}
 ];
 items.forEach((q,i)=>{g.fillStyle='rgba(7,18,31,.91)';rr(q.x,q.y,q.w,q.h,13);g.fill();g.strokeStyle=i===cwMoreCursor?'#f3d98c':q.c;g.lineWidth=i===cwMoreCursor?3.5:1.5;rr(q.x,q.y,q.w,q.h,13);g.stroke();g.fillStyle=q.c;g.beginPath();g.arc(q.x+26,q.y+q.h/2,10,0,Math.PI*2);g.fill();txt(i===6?'♧':'›',q.x+26,q.y+q.h/2+4,i===6?16:18,'#13251d','center',950);txt(q.t,q.x+49,q.y+31,i===6?18:15,'#f5f8fc','left',900);txt(q.d,q.x+49,q.y+51,9.5,'#a9bfce','left',650);});
}
function rankedSelectScreen(){
 ensureCompetitiveRoster();
 g.fillStyle='#0d1723';g.fillRect(0,0,W,H);
 const glow=g.createRadialGradient(700,150,10,700,150,470);glow.addColorStop(0,'rgba(205,164,84,.12)');glow.addColorStop(1,'rgba(8,18,29,0)');g.fillStyle=glow;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(7,16,27,.95)';rr(18,12,924,516,18);g.fill();g.strokeStyle='rgba(205,174,105,.48)';g.lineWidth=1.5;rr(18,12,924,516,18);g.stroke();
 txt('CHUNGRAM  ·  COMPETITIVE ARENA',480,39,11,'#e5c578','center',950);
 txt('경쟁전',480,72,29,'#f5f8fc','center',1000);
 txt('전사를 선택하면 상대와 AI 난이도가 자동으로 결정됩니다.',480,96,11,'#b8c9d5','center',700);
 // Left season summary.
 g.fillStyle='rgba(24,39,54,.94)';rr(34,119,262,378,14);g.fill();g.strokeStyle='rgba(220,187,111,.55)';g.lineWidth=1.3;rr(34,119,262,378,14);g.stroke();
 const totalTrophies=economy.competitive.characters.reduce((a,r)=>a+(Number(r.trophies)||0),0);
 const topIndex=economy.competitive.characters.reduce((best,r,i,arr)=>r.bestTrophies>arr[best].bestTrophies?i:best,0);
 const bestRec=competitiveRecord(topIndex),bestLeague=competitiveLeague(bestRec.trophies);
 txt('나의 경쟁 기록',54,151,16,'#f5f7fa','left',900);
 drawTrophyBadge(165,211,82,'#e9c36c',true);
 txt(totalTrophies.toLocaleString('ko-KR'),165,267,25,'#f7e2a5','center',1000);
 txt('전체 보유 트로피',165,287,10,'#aabcca','center',700);
 g.strokeStyle='rgba(141,169,187,.22)';g.beginPath();g.moveTo(53,306);g.lineTo(277,306);g.stroke();
 const statY=326;
 txt('총 경기',58,statY,11,'#9fb4c3','left',700);txt(`${economy.competitive.totalMatches}`,269,statY,15,'#f5f8fb','right',900);
 txt('승리',58,statY+28,11,'#9fb4c3','left',700);txt(`${economy.competitive.totalWins}`,269,statY+28,15,'#85e0b2','right',900);
 txt('패배',58,statY+56,11,'#9fb4c3','left',700);txt(`${economy.competitive.totalLosses}`,269,statY+56,15,'#f09b9b','right',900);
 txt('승률',58,statY+84,11,'#9fb4c3','left',700);txt(formatRecordRate(economy.competitive.totalWins,economy.competitive.totalMatches),269,statY+84,15,'#f5f8fb','right',900);
 g.strokeStyle='rgba(141,169,187,.22)';g.beginPath();g.moveTo(53,418);g.lineTo(277,418);g.stroke();
 txt('최고 기록 캐릭터',58,440,10,'#9fb4c3','left',700);
 txt(`${names[topIndex]} · ${bestRec.bestTrophies}`,269,440,11,bestLeague.color,'right',900);
 button(55,456,220,29,'최근 경기 기록');
 // Compact two-column cards: all 14 fighters, including Kim Hyunseo, are listed.
 const cardX=[316,622],firstY=108,rowStep=55,w=292,h=49;
 for(let i=0;i<names.length;i++){
  const col=i%2,row=Math.floor(i/2),x=cardX[col],y=firstY+row*rowStep;
  const rec=competitiveRecord(i),league=competitiveLeague(rec.trophies),selected=chosen===i;
  g.fillStyle=selected?'rgba(43,72,67,.98)':'rgba(25,42,57,.96)';rr(x,y,w,h,10);g.fill();
  g.strokeStyle=i===cwRankedCursor?'#f3d98c':(selected?'#83e4b4':league.color);g.lineWidth=i===cwRankedCursor?3.5:(selected?2.6:1.3);rr(x,y,w,h,10);g.stroke();
  g.fillStyle=colors[i];g.beginPath();g.arc(x+24,y+17,12.5,0,Math.PI*2);g.fill();
  g.fillStyle='rgba(255,255,255,.82)';g.beginPath();g.arc(x+24,y+12,5,0,Math.PI*2);g.fill();
  txt(names[i],x+47,y+15,12.5,'#f6f8fa','left',900);
  txt(league.name,x+47,y+29,8.5,league.color,'left',850);
  txt(`${rec.wins}승 ${rec.losses}패 · 최고 ${rec.bestTrophies}`,x+47,y+42,8,'#a9bdca','left',650);
  drawTrophyIcon(x+w-81,y+16,20,league.color,false);
  txt(rec.trophies.toLocaleString('ko-KR'),x+w-57,y+21,12.5,'#f8e2a4','left',950);
  g.fillStyle=selected?'#3b9b71':'rgba(255,255,255,.08)';rr(x+w-88,y+29,76,15,5);g.fill();
  txt('경쟁 시작',x+w-50,y+40,8,selected?'#ffffff':'#d9e4eb','center',850);
 }
 txt('연습 대전은 트로피에 반영되지 않습니다. 경쟁전에서는 승리 +8 / 패배 -5.',620,507,9,'#91aaba','center',650);
}

function rankedHistoryScreen(){
 g.fillStyle='#0d1723';g.fillRect(0,0,W,H);
 g.fillStyle='rgba(7,16,27,.96)';rr(18,12,924,516,18);g.fill();g.strokeStyle='rgba(205,174,105,.46)';g.lineWidth=1.4;rr(18,12,924,516,18);g.stroke();
 txt('COMPETITIVE  ·  MATCH LOG',480,42,11,'#e5c578','center',950);
 txt('최근 경쟁전 기록',480,77,29,'#f5f8fc','center',1000);
 txt(`누적 ${economy.competitive.totalMatches}경기  ·  ${economy.competitive.totalWins}승 ${economy.competitive.totalLosses}패`,480,103,12,'#b7c8d4','center',700);
 const heads=[['경기 일시',85],['대전',340],['결과',575],['트로피',738],['AI',870]];
 heads.forEach(([label,x])=>txt(label,x,143,11,'#9fb6c6','center',850));
 const list=economy.competitive.history.slice(0,7);
 if(!list.length){drawTrophyBadge(480,260,80,'#d7b66b',false);txt('아직 경쟁전 기록이 없습니다.',480,333,18,'#dce6ed','center',850);txt('경쟁전에서 첫 경기를 완료하면 여기에 기록됩니다.',480,360,12,'#91a9b9','center',650);}
 else list.forEach((m,i)=>{
  const y=161+i*43;g.fillStyle=i%2?'rgba(28,47,64,.72)':'rgba(20,36,52,.9)';rr(43,y,874,37,8);g.fill();
  const date=m.timestamp?new Date(m.timestamp):null;const dateText=date&&!Number.isNaN(date.getTime())?`${date.getMonth()+1}/${date.getDate()} ${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`:'—';
  txt(dateText,85,y+23,10,'#afbfca','center',650);txt(`${names[m.characterIndex]||'전사'} vs ${names[m.opponentIndex]||'상대'}`,340,y+23,12,'#edf3f7','center',800);
  txt(m.won?'승리':'패배',575,y+23,11,m.won?'#7fe0ae':'#f0a1a1','center',900);drawTrophyIcon(681,y+18,20,m.change>0?'#eac56e':(m.change<0?'#a9b8c4':'#d5dce2'),false);
  txt(`${m.change>0?'+':''}${m.change} · ${m.after}`,738,y+23,12,m.change>0?'#f3d58c':(m.change<0?'#efaaaa':'#d7e1e8'),'center',850);
  const diff=m.difficulty==='easy'?'쉬움':m.difficulty==='normal'?'보통':m.difficulty==='hard'?'어려움':m.difficulty==='extreme'?'익스트림':m.difficulty==='impossible'?'불가능':'하드코어';txt(diff,870,y+23,10,'#bacbd5','center',700);
 });
 txt('경쟁 기록은 이 기기에 저장됩니다. 다른 기기와 공유되는 전 세계 랭킹은 아직 제공하지 않습니다.',480,500,10,'#839cac','center',600);
}

function modeSelectScreen(){
 g.fillStyle='#101923';g.fillRect(0,0,W,H);
 txt('게임 모드 선택',480,135,42,'#f3f7fb');
 const cards=[{x:120,title:'연습 대전',sub:'상대·난이도 직접 선택 · 트로피 없음',color:'#4b9be8',icon:'PRACTICE MATCH'},{x:360,title:'경쟁전',sub:'전사별 트로피 · 자동 상대·난이도',color:'#e8bd55',icon:'RANKED MATCH'},{x:600,title:'시뮬레이션',sub:'AI vs AI 관전',color:'#49c58a',icon:'AI VS AI'},{x:840,title:'온라인 대전',sub:'다른 기기와 실시간 대전',color:'#58d6bd',icon:'ONLINE MATCH'}];
 for(const q of cards){g.fillStyle='#202e3b';g.strokeStyle=q.color;g.lineWidth=(cards.indexOf(q)===cwModeCursor)?5:3;rr(q.x-108,210,216,190,16);g.fill();g.stroke();txt(q.icon,q.x,268,16,q.color);txt(q.title,q.x,322,21,'#fff');txt(q.sub,q.x,356,11,'#c4d0dc');}
 txt('연습 대전은 상대와 난이도를 직접 고릅니다. 경쟁전은 캐릭터를 고르면 바로 시작됩니다.',480,465,13,'#b8c5d3');
 txt('경쟁전 승리 +8 / 패배 -5 · 기록은 이 기기에 저장됩니다.',480,490,11,'#74cbb7');
}
function onlineSelectScreen(){
 g.fillStyle='#111b26';g.fillRect(0,0,W,H);
 txt('ONLINE MATCH · CHARACTER SELECT',480,42,29,'#f3f7fb');
 const remote=onlineRole==='host'?onlineGuestPick:onlineHostPick;
 const roleLabel=onlineRole==='host'?'HOST · 내 캐릭터 선택':'GUEST · 내 캐릭터 선택';
 txt(roleLabel,480,75,15,'#7de0c2');
 txt(remote===null?'상대의 선택을 기다리거나 내 캐릭터를 선택하세요.':`상대 선택: ${names[remote]} · 다른 캐릭터를 선택하세요.`,480,98,13,'#c5d2df');
 g.save();g.beginPath();g.rect(35,105,890,355);g.clip();
 for(let i=0;i<names.length;i++){
   const col=i%3,row=Math.floor(i/3),x=180+col*300,y=164+row*120-onlineSelectScroll,st=stats[i];
   const isMine=onlineChosen===i,isRemote=remote===i;
   g.fillStyle=isMine?'#2c493e':(isRemote?'#253f52':'#202e3b');
   g.strokeStyle=i===cwGridCursor?'#f3d98c':(isMine?'#65e3a2':(isRemote?'#84c9ed':colors[i]));g.lineWidth=i===cwGridCursor?5:((isMine||isRemote)?4:2);
   rr(x-135,y-52,270,104,13);g.fill();g.stroke();
   g.fillStyle=colors[i];g.beginPath();g.arc(x-105,y+1,18,0,Math.PI*2);g.fill();
   g.fillStyle='#f5d7bd';g.beginPath();g.arc(x-105,y-27,10,0,Math.PI*2);g.fill();
   txt(names[i],x-78,y-16,18,'#fff','left',900);
   txt(`HP ${st.hp}  ATK ${attackStatText(i)}`,x-78,y+8,10.5,'#c8d4df','left',600);
   txt(`DEF ${st.def}  SPD ${st.spd}`,x-78,y+25,10.5,'#c8d4df','left',600);
   txt(isMine?'내 캐릭터':(isRemote?'상대 캐릭터':'선택하기'),x+67,y+39,10.5,isMine?'#65e3a2':(isRemote?'#84c9ed':'#dbe5ee'),'right',800);
 }
 g.restore();
 drawCharacterScrollBar(917,112,335,onlineSelectScroll,selectionScrollMax());
 txt(onlineChosen===null?'목록을 위아래로 밀어 캐릭터를 선택하세요.':`${names[onlineChosen]} 선택 완료 · ${onlineRole==='host'?'상대 선택 대기 중':'호스트 응답 대기 중'}`,480,500,13,'#b8c5d3');
}
function simulationSelectScreen(){
 g.fillStyle='#111b26';g.fillRect(0,0,W,H);
 txt('시뮬레이션 캐릭터 선택',480,48,34,'#f3f7fb');
 txt('대결할 캐릭터 2명을 차례로 선택하세요.',480,80,16,'#b8c5d3');
 g.save();g.beginPath();g.rect(35,105,890,355);g.clip();
 for(let i=0;i<names.length;i++){
   const col=i%3,row=Math.floor(i/3),x=180+col*300,y=164+row*120-simSelectScroll,s=stats[i];
   const chosenNow=simFirst===i;
   g.fillStyle=chosenNow?'#2c493e':'#202e3b';g.strokeStyle=i===cwGridCursor?'#f3d98c':(chosenNow?'#65e3a2':colors[i]);g.lineWidth=i===cwGridCursor?5:(chosenNow?4:2);
   rr(x-135,y-52,270,104,13);g.fill();g.stroke();
   g.fillStyle=colors[i];g.beginPath();g.arc(x-105,y+1,18,0,Math.PI*2);g.fill();
   g.fillStyle='#f5d7bd';g.beginPath();g.arc(x-105,y-27,10,0,Math.PI*2);g.fill();
   txt(names[i],x-78,y-16,18,'#fff','left',900);
   txt(`HP ${s.hp}  ATK ${attackStatText(i)}`,x-78,y+8,10.5,'#c8d4df','left',600);
   txt(`DEF ${s.def}  SPD ${s.spd}`,x-78,y+25,10.5,'#c8d4df','left',600);
   txt(chosenNow?'첫 번째 선택 완료':(simFirst===null?'첫 번째로 선택':'두 번째로 선택'),x+67,y+39,10.5,chosenNow?'#65e3a2':'#dbe5ee','right',800);
 }
 g.restore();
 drawCharacterScrollBar(917,112,335,simSelectScroll,selectionScrollMax());
 txt(simFirst===null?'목록을 위아래로 밀어 첫 번째 캐릭터를 선택하세요.':`${names[simFirst]} 선택됨 · 목록을 움직여 다른 캐릭터를 선택하세요.`,480,500,13,'#b8c5d3');
}
function twoPlayerSelectScreen(){
 g.fillStyle='#111b26';g.fillRect(0,0,W,H);
 txt('1 VS 1 · 캐릭터 선택',480,42,32,'#f3f7fb');
 txt(twoFirst===null?'1P 캐릭터를 선택하세요.':`${names[twoFirst]} 선택 완료 · 이제 2P 캐릭터를 선택하세요.`,480,76,15,'#c5d2df');
 g.save();g.beginPath();g.rect(35,105,890,355);g.clip();
 for(let i=0;i<names.length;i++){
   const col=i%3,row=Math.floor(i/3),x=180+col*300,y=164+row*120-twoSelectScroll,s=stats[i];
   const selected=twoFirst===i||twoSecond===i;
   g.fillStyle=selected?'#2c493e':'#202e3b';g.strokeStyle=i===cwGridCursor?'#f3d98c':(selected?'#65e3a2':colors[i]);g.lineWidth=i===cwGridCursor?5:(selected?4:2);
   rr(x-135,y-52,270,104,13);g.fill();g.stroke();
   g.fillStyle=colors[i];g.beginPath();g.arc(x-105,y+1,18,0,Math.PI*2);g.fill();
   g.fillStyle='#f5d7bd';g.beginPath();g.arc(x-105,y-27,10,0,Math.PI*2);g.fill();
   txt(names[i],x-78,y-16,18,'#fff','left',900);
   txt(`HP ${s.hp}  ATK ${attackStatText(i)}`,x-78,y+8,10.5,'#c8d4df','left',600);
   txt(`DEF ${s.def}  SPD ${s.spd}`,x-78,y+25,10.5,'#c8d4df','left',600);
   txt(twoFirst===i?'1P 선택':(twoSecond===i?'2P 선택':(twoFirst===null?'1P로 선택':'2P로 선택')),x+67,y+39,10.5,selected?'#65e3a2':'#dbe5ee','right',800);
 }
 g.restore();
 drawCharacterScrollBar(917,112,335,twoSelectScroll,selectionScrollMax());
 txt('목록을 위아래로 밀어 두 번째 전사도 선택하세요.',480,500,12,'#aebfce','center',550);
}
function selectScreen(){
 g.fillStyle='#111b26';g.fillRect(0,0,W,H);
 txt('1 VS 1 · 캐릭터 선택',480,48,34,'#f3f7fb');
 txt('1P 캐릭터를 선택하세요.',480,80,15,'#b8c5d3');
 g.save();g.beginPath();g.rect(35,105,890,355);g.clip();
 for(let i=0;i<names.length;i++){
   const col=i%3,row=Math.floor(i/3),x=180+col*300,y=164+row*120-selectScroll,s=stats[i];
   g.fillStyle='#202e3b';g.strokeStyle=colors[i];g.lineWidth=i===cwSelectCursor?5:2;
   rr(x-135,y-52,270,104,13);g.fill();g.stroke();
   g.fillStyle=colors[i];g.beginPath();g.arc(x-105,y+1,18,0,Math.PI*2);g.fill();
   g.fillStyle='#f5d7bd';g.beginPath();g.arc(x-105,y-27,10,0,Math.PI*2);g.fill();
   txt(names[i],x-78,y-16,18,'#fff','left',900);
   txt(`HP ${s.hp}  ATK ${attackStatText(i)}`,x-78,y+8,10.5,'#c8d4df','left',600);
   txt(`DEF ${s.def}  SPD ${s.spd}`,x-78,y+25,10.5,'#c8d4df','left',600);
   txt('1P로 선택',x+67,y+39,10.5,'#dbe5ee','right',800);
 }
 g.restore();
 drawCharacterScrollBar(917,112,335,selectScroll,selectionScrollMax());
 txt('목록을 위아래로 밀어 모든 캐릭터를 확인하세요.',480,500,14,'#b8c5d3','center',600);
}
function opponentModeScreen(){
 g.fillStyle='#111b26';g.fillRect(0,0,W,H);
 txt('대결 상대 결정',480,105,40,'#f3f7fb');
 txt(`${names[chosen]} 선택 완료`,480,150,20,colors[chosen]);
 const cards=[{x:265,title:'랜덤',sub:`나를 제외한 ${names.length-1}명 중 무작위 선택`,color:'#4b9be8',icon:'?'},{x:695,title:'대결 상대 선택하기',sub:'원하는 캐릭터를 직접 선택',color:'#b68be8',icon:'VS'}];
 for(let qi=0;qi<cards.length;qi++){const q=cards[qi];g.fillStyle='#202e3b';g.strokeStyle=q.color;g.lineWidth=qi===cwOpponentModeCursor?5:3;rr(q.x-190,205,380,190,18);g.fill();g.stroke();txt(q.icon,q.x,260,42,q.color);txt(q.title,q.x,315,q.title.length>10?22:30,'#fff');txt(q.sub,q.x,350,14,'#c4d0dc');}
 txt('상대 결정 방식을 선택하세요.',480,455,16,'#b8c5d3');
}
function opponentSelectScreen(){
 g.fillStyle='#111b26';g.fillRect(0,0,W,H);
 txt('대결 상대 선택',480,75,36,'#f3f7fb');
 txt(`내 캐릭터: ${names[chosen]}`,480,112,18,colors[chosen]);
 const available=names.map((_,i)=>i).filter(i=>i!==chosen);
 const maxScroll=opponentSelectScrollMax();opponentSelectScroll=clamp(opponentSelectScroll,0,maxScroll);
 g.save();g.beginPath();g.rect(42,134,876,351);g.clip();
 available.forEach((idx,j)=>{
   const col=j%3,row=Math.floor(j/3),x=185+col*295,y=187+row*126-opponentSelectScroll,s=stats[idx];
   g.fillStyle='#202e3b';g.strokeStyle=colors[idx];g.lineWidth=j===cwOpponentCursor?5:2.2;rr(x-132,y-51,264,102,12);g.fill();g.stroke();
   g.fillStyle=colors[idx];g.beginPath();g.arc(x-101,y-12,16,0,Math.PI*2);g.fill();
   g.fillStyle='#f5d7bd';g.beginPath();g.arc(x-101,y-33,9,0,Math.PI*2);g.fill();
   txt(names[idx],x-76,y-19,14,'#fff','left',900);
   txt(majors[idx]+' · '+weaponNames[idx],x-76,y+1,8.7,'#c8d4df','left',600);
   txt(`HP ${s.hp}  ATK ${attackStatText(idx)}  DEF ${s.def}  SPD ${s.spd}`,x-76,y+22,8.6,'#e6d39a','left',600);
   g.fillStyle=colors[idx];rr(x+52,y+29,69,18,5);g.fill();txt('선택',x+86,y+42,9.5,'#101720','center',900);
 });
 g.restore();
 if(maxScroll>0){
   const trackY=143,trackH=329,thumbH=Math.max(62,trackH*trackH/(trackH+maxScroll));
   g.fillStyle='rgba(255,255,255,.13)';rr(920,trackY,4,trackH,2);g.fill();
   g.fillStyle='rgba(180,207,225,.78)';rr(920,trackY+(trackH-thumbH)*(opponentSelectScroll/maxScroll),4,thumbH,2);g.fill();
 }
 txt('목록을 위아래로 밀어 다른 상대를 확인하세요.',480,510,12,'#b8c5d3');
}
const PRACTICE_DIFFICULTY_CARDS=[
 {id:'easy',x:120,color:'#39bd70',title:'쉬움',sub:'EASY',lines:['느린 반응','낮은 공격 빈도','방어와 회피가 드묾']},
 {id:'normal',x:360,color:'#e8bd35',title:'보통',sub:'NORMAL',lines:['균형 잡힌 반응','상황에 맞는 공격','가끔 방어와 회피']},
 {id:'hard',x:600,color:'#ef5555',title:'어려움',sub:'HARD',lines:['빠른 추격과 판단','적극적인 공격','기존 어려움 AI']},
 {id:'hardcore',x:840,color:'#a98aff',title:'하드코어',sub:'HARDCORE',lines:['상대 행동을 분석','공격 시점을 예측','상황에 따라 전략 변경']}
];
function difficultyScreen(){
 g.fillStyle='#111b26';g.fillRect(0,0,W,H);
 txt('AI 난이도 선택',480,72,38,'#f3f7fb');
 txt(`${names[chosen]} 선택 완료`,480,108,17,colors[chosen]);
 for(const q of PRACTICE_DIFFICULTY_CARDS){
  const x=q.x;
  g.fillStyle='#202e3b';g.strokeStyle=q.color;g.lineWidth=PRACTICE_DIFFICULTY_CARDS.indexOf(q)===cwDifficultyCursor?5:3;rr(x-108,145,216,275,16);g.fill();g.stroke();
  g.fillStyle=q.color;g.beginPath();g.arc(x,190,12,0,Math.PI*2);g.fill();
  txt(q.title,x,238,25,q.color);txt(q.sub,x,262,12,'#d8e2ec');
  q.lines.forEach((line,i)=>txt(line,x,302+i*25,11.8,'#e4ebf2'));
  g.fillStyle=q.color;rr(x-76,365,152,40,9);g.fill();
  txt('선택하고 시작',x,391,13,q.id==='hardcore'?'#171323':'#101720');
 }
 txt('원하는 난이도를 선택하세요.',480,463,13,'#b8c5d3','center',900);
}
function portrait(x,y,f){g.fillStyle=f.color;g.beginPath();g.arc(x,y,54,0,7);g.fill();g.fillStyle='#f5d7bd';g.beginPath();g.arc(x,y-70,31,0,7);g.fill();}
function vsScreen(){g.fillStyle='#111923';g.fillRect(0,0,W,H);let t=clamp((2.2-vsTime)/1.2,0,1),x1=-100+370*t,x2=1060-370*t;portrait(x1,260,F[0]);portrait(x2,260,F[1]);txt('VS',480,275,68,'#f5d06f');txt(F[0].name,x1,355,25);txt(F[1].name,x2,355,25);if(vsTime<.65)txt('FIGHT!',480,440,48,'#ffdf72');}
function cwSetText(el,value){if(el){const next=String(value);if(el.textContent!==next)el.textContent=next;}}
function cwSetStyle(el,name,value){if(el&&el.style[name]!==value)el.style[name]=value;}
function cwSetDisabled(el,value){if(el&&el.disabled!==!!value)el.disabled=!!value;}
function cwSetAttr(el,name,value){if(el&&el.getAttribute(name)!==String(value))el.setAttribute(name,String(value));}
function cwSetClass(el,name,value){if(el&&el.classList.contains(name)!==!!value)el.classList.toggle(name,!!value);}

function syncDirectHackButton(){
 if(!D)return;
 const locked=!!(F[0]&&(F[0].hackLock||0)>0);
 cwSetDisabled(D,locked);
 cwSetStyle(D,'background',locked?'#56313a':'');
 cwSetStyle(D,'borderColor',locked?'#ff6474':'');
 cwSetStyle(D,'boxShadow',locked?'0 0 0 3px rgba(255,82,101,.24),0 0 18px rgba(255,64,91,.35)':'');
 cwSetAttr(D,'aria-label',locked?'방어 불가: 해킹됨':'방어');
 const label=D.querySelector('.cd');
 if(label){cwSetText(label,locked?'×':'');cwSetStyle(label,'display',locked?'grid':'');cwSetStyle(label,'background',locked?'rgba(45,49,55,.9)':'');}
}
function syncDirectDashButton(){
 if(!Dash)return;
 const f=F[0],remaining=f?Math.max(0,f.cdDash||0):0,locked=!!(f&&(f.hackLock||0)>0);
 const disabled=!f||f.fallen||f.knock>0||locked||remaining>0||(f.evadeTimer||0)>0;
 cwSetDisabled(Dash,disabled);
 cwSetStyle(Dash,'opacity',disabled?'.68':'1');
 const label=document.getElementById('cdDash');
 if(label)cwSetText(label,locked?'×':(remaining>0?remaining.toFixed(1):''));
}


function battleUI(){
 syncDirectHackButton();syncDirectDashButton();
 let p=F[0],e=F[1];
 if(twoControls){
   const showTwo=(gameMode==='twoPlayer'||gameMode==='online')&&(scene==='battle'||scene==='ending');
   cwSetStyle(twoControls,'display',showTwo?'flex':'none');
   if(showTwo&&F.length>=2){
     cwSetText(document.getElementById('twoP1Label'),gameMode==='online'?`호스트 · ${p.name}`:`1P · ${p.name}`);
     cwSetText(document.getElementById('twoP2Label'),gameMode==='online'?`게스트 · ${e.name}`:`2P · ${e.name}`);
     if(gameMode==='online'){cwSetClass(twoControls,'online-host',onlineRole==='host');cwSetClass(twoControls,'online-guest',onlineRole==='guest');}else{cwSetClass(twoControls,'online-host',false);cwSetClass(twoControls,'online-guest',false);}
     const cooldownButton=(id,f,key)=>{
       const el=document.getElementById(id),label=document.getElementById(id+'Cd');
       if(el){
         const remaining=Math.max(0,f[key]||0);
         cwSetDisabled(el,remaining>0||f.knock>0||!!f.fallen||((key==='cdD'||key==='cdDash')&&(f.hackLock||0)>0));
         cwSetStyle(el,'opacity',el.disabled?'.72':'1');
         const hacked=key==='cdD'&&(f.hackLock||0)>0;
         if(key==='cdD'){
           cwSetStyle(el,'background',hacked?'#55585e':'');
           cwSetStyle(el,'borderColor',hacked?'#999da3':'');
           cwSetAttr(el,'aria-label',hacked?'방어 불가: 해킹됨':(id.startsWith('p1')?'1P 방어':'2P 방어'));
         }
         if(label){
           cwSetText(label,hacked?'×':(remaining>0?remaining.toFixed(1):''));
           cwSetClass(label,'visible',hacked||remaining>0);
           cwSetStyle(label,'background',hacked?'rgba(45,49,55,.9)':'');
           cwSetStyle(label,'color',hacked?'#fff':'');
         }
       }
     };
     cooldownButton('p1a',p,'cdA');cooldownButton('p1d',p,'cdD');cooldownButton('p1s',p,'cdS');cooldownButton('p1dash',p,'cdDash');
     cooldownButton('p2a',e,'cdA');cooldownButton('p2d',e,'cdD');cooldownButton('p2s',e,'cdS');cooldownButton('p2dash',e,'cdDash');
   }
 }
 if(simHud){
   const showSim=gameMode==='simulation'&&scene==='battle';
   cwSetStyle(simHud,'display',showSim?'flex':'none');
   if(showSim&&F.length>=2){
     const put=(id,v)=>{const el=document.getElementById(id);if(el)cwSetText(el,v>0?v.toFixed(1):'');};
     const setDefense=(side,f)=>{
       const marker=document.getElementById(side+'D');
       const button=marker&&marker.parentElement;
       const locked=(f.hackLock||0)>0;
       if(marker){cwSetText(marker,locked?'×':(f.cdD>0?f.cdD.toFixed(1):''));cwSetClass(marker,'lock-mark',locked);}
       if(button){cwSetClass(button,'locked',locked);cwSetAttr(button,'aria-label',locked?'방어 불가: 해킹됨':'방어 가능');}
     };
     cwSetText(document.getElementById('simLeftName'),`${p.name} (AI)`);
     cwSetText(document.getElementById('simRightName'),`${e.name} (AI)`);
     put('simLeftA',p.cdA);put('simLeftS',p.cdS);put('simLeftDash',p.cdDash);
     put('simRightA',e.cdA);put('simRightS',e.cdS);put('simRightDash',e.cdDash);
     setDefense('simLeft',p);setDefense('simRight',e);
   }
 }
 txt(p.name,35,32,19,p.color,'left');txt(`${Math.ceil(p.hp)} / ${p.max}`,35,55,14,'#fff','left',500);
 txt(e.name,925,32,19,e.color,'right');txt(`${Math.ceil(e.hp)} / ${e.max}`,925,55,14,'#fff','right',500);
 const diffLabel=aiDifficulty==='easy'?'쉬움':(aiDifficulty==='normal'?'보통':(aiDifficulty==='hardcore'?'하드코어':(aiDifficulty==='extreme'?'익스트림':(aiDifficulty==='impossible'?'불가능':'어려움'))));const diffColor=aiDifficulty==='easy'?'#39bd70':(aiDifficulty==='normal'?'#e8bd35':(aiDifficulty==='hardcore'?'#b99aff':(aiDifficulty==='extreme'?'#f0a24c':(aiDifficulty==='impossible'?'#ff6684':'#ef5555'))));txt(gameMode==='simulation'?`양쪽 모두 AI · ${diffLabel}`:(gameMode==='online'?'ONLINE · HOST VS GUEST':(gameMode==='twoPlayer'?'1P vs 2P · 친구 대전':(gameMode==='ranked'?`RANKED MATCH · ${competitiveLeague(competitiveRecord(F[0].i).trophies).name} · AI ${diffLabel}`:`AI ${diffLabel}`))),480,34,14,gameMode==='online'?'#5fe0c1':diffColor,'center',800);
 if(gameMode==='simulation'){
   // 배속 메뉴는 기본 접힘. 펼쳤을 때만 배속 선택지를 노출한다.
   g.fillStyle='#263746';g.strokeStyle='#8ba9bd';g.lineWidth=1.5;rr(440,62,simulationSpeedOpen?100:130,40,9);g.fill();g.stroke();
   txt(simulationSpeedOpen?'배속 접기':`배속  ${simulationSpeed}x`,simulationSpeedOpen?490:505,87,14,'#eaf3f8','center',800);
   if(simulationSpeedOpen){
     const speeds=[0.5,1,1.5,2];
     speeds.forEach((v,i)=>{
       const x=548+i*63,active=simulationSpeed===v;
       g.fillStyle=active?'#2e8b68':'#263746';
       g.strokeStyle=active?'#9af0c8':'#71889a';g.lineWidth=active?2.5:1.2;
       rr(x,62,58,40,8);g.fill();g.stroke();
       txt(`${v}x`,x+29,87,14,active?'#ffffff':'#d4e0e9','center',active?800:600);
     });
   }
   g.fillStyle='#8e3540';g.strokeStyle='#ff9ca5';g.lineWidth=2;rr(810,62,125,40,9);g.fill();g.stroke();txt('전투 끝내기',872,88,14,'#fff');
 }
 const cooldown=(id,value)=>{const el=document.getElementById(id);cwSetText(el,value>0?value.toFixed(1):'');};
 cooldown('cdA',p.cdA);cooldown('cdD',p.cdD);cooldown('cdS',p.cdS);
 cwSetDisabled(A,p.cdA>0||p.knock>0||!!p.fallen||!!p.cashBurst);
 cwSetDisabled(D,p.cdD>0||p.knock>0||!!p.fallen||(p.hackLock||0)>0);
 cwSetDisabled(S,p.cdS>0||p.knock>0||!!p.fallen||!!p.summonCast||!!(p.summon&&p.summon.hp>0));
 cwSetStyle(S,'background',p.color);cwSetStyle(S,'borderColor',p.color);cwSetStyle(S,'color',(p.i===2||p.i===3)?'#24200b':'white');
}
function resultScreen(){
 g.fillStyle='#0c1622';g.fillRect(0,0,W,H);
 const namedWinner=gameMode==='simulation'||gameMode==='twoPlayer';
 const won=namedWinner?String(result).endsWith('승리'):result==='VICTORY';
 const glow=g.createRadialGradient(480,205,10,480,205,360);glow.addColorStop(0,won?'rgba(214,174,93,.19)':'rgba(92,131,162,.12)');glow.addColorStop(1,'rgba(6,13,21,0)');g.fillStyle=glow;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(14,26,40,.96)';rr(120,32,720,475,20);g.fill();g.strokeStyle='rgba(127,164,184,.42)';g.lineWidth=1.6;rr(120,32,720,475,20);g.stroke();
 drawVictoryCosmeticEffect(equippedCosmetic('victory'),won);
 const heading=namedWinner?(String(result||'경기 종료')):(won?'VICTORY':'DEFEAT');
 txt(heading,480,105,namedWinner?34:49,won?'#f4d17d':'#d7e0e8','center',1000);
 txt(`${F[0]?.name||names[chosen]}  VS  ${F[1]?.name||'상대'}`,480,141,16,'#c8d6df','center',800);
 if((gameMode==='direct'||gameMode==='ranked')&&economy.matchAnalysis.last)txt(`최근 경기 등급 ${economy.matchAnalysis.last.grade} · 적중률 ${economy.matchAnalysis.last.normalAccuracy}%`,480,163,11,'#9fb9c8','center',750);
 if(gameMode==='ranked'&&economy.competitive.lastResult){
  const r=economy.competitive.lastResult,league=competitiveLeague(r.after),delta=r.change,rec=competitiveRecord(r.characterIndex);
  drawTrophyBadge(480,218,76,delta>0?'#edc66e':(delta<0?'#adbdca':'#d5dce2'),true);
  txt(`${delta>0?'+':''}${delta}`,480,286,34,delta>0?'#f4d27c':(delta<0?'#efaaaa':'#dbe3e9'),'center',1000);
  txt('트로피',480,306,10,'#9fb4c3','center',750);
  txt(`${r.before.toLocaleString('ko-KR')}  →  ${r.after.toLocaleString('ko-KR')}`,480,340,17,'#f2f5f8','center',900);
  g.fillStyle='rgba(255,255,255,.08)';rr(305,358,350,9,5);g.fill();
  const next=COMPETITIVE_LEAGUES.find(q=>q.min>r.after);
  const from=league.min,to=next?next.min:league.max;
  const pct=next?clamp((r.after-from)/Math.max(1,to-from),0,1):1;
  g.fillStyle=league.color;rr(305,358,350*pct,9,5);g.fill();
  txt(`${league.name}${next?` · 다음 리그 ${next.min-r.after} 트로피 남음`:' · 최고 리그 달성'}`,480,387,12,league.color,'center',850);
  txt(`${rec.wins}승 ${rec.losses}패  ·  최고 ${rec.bestTrophies} 트로피`,480,409,11,'#b6c8d4','center',700);
 }else if(lastCoinReward>0){
  txt(`승리 보상 +${lastCoinReward}J`,480,256,20,'#f3d477','center',900);
  txt(`현재 보유 ${economy.coins.toLocaleString('ko-KR')}J`,480,284,13,'#b8c9d6','center',700);
 }
 const ranked=gameMode==='ranked',online=gameMode==='online',canAnalyze=gameMode==='direct'||gameMode==='ranked';
 button(65,430,250,54,canAnalyze?'경기 분석':'경기 기록');
 button(355,430,250,54,ranked?'다음 경기':(online?'캐릭터 변경':'캐릭터 선택'));
 button(645,430,250,54,online?'모드 선택':'메인 화면');
}

// ========================= J FARM · first integrated playable build =========================
const jfarmPalette={soil:'#805238',soilDark:'#503522',soilLight:'#bd895d',grass:'#52834e',grass2:'#78a75b',wood:'#8c603e',gold:'#f1cd77',panel:'#172a38'};

const jfarmZoneDefs=[
 {id:'beginner',name:'초급 농장',level:1,cost:0,sub:'햇살이 잘 드는 첫 번째 농장',bg:'#8ebd72',land:'#b6a071'},
 {id:'intermediate',name:'중급 농장',level:8,cost:1400,sub:'풍부한 토양과 넓은 경작지',bg:'#6e9d74',land:'#9b8c68'},
 {id:'advanced',name:'고급 농장',level:20,cost:5200,sub:'희귀 작물을 키우는 비옥한 농장',bg:'#7894a9',land:'#8c8190'}
];
const jfarmCropPalettes=[['#f29b42','#e8c65d','#4d9a55','#8bca66'],['#d95d55','#f2a18a','#397e4e','#87b85e'],['#edc64e','#f7e28c','#438d4c','#8cc65e'],['#9b68b7','#d7a0df','#3e8652','#80b95a'],['#5b9ed1','#b8d9e8','#386e52','#8abf63'],['#e67b9c','#ffd1dc','#438956','#9ecb6b'],['#d5a84e','#f4d88b','#537c42','#9bb65e'],['#87b85e','#c4df8b','#3c7950','#83ae56'],['#d88b43','#f3c77a','#456f48','#86b75a'],['#9872cc','#d0b2f2','#3f8156','#89ba68']];
const jfarmFormPalettes={
 root:['#ea8d32','#ffd06e','#43884a','#9bcf65'],tuber:['#b8874c','#efd09a','#427a47','#9cc66b'],
 leaf:['#5a9a4d','#c4e18a','#347447','#9acb67'],bulb:['#d8b86a','#fff0b2','#46834a','#a0c96a'],
 fruit:['#d94b40','#ffb18c','#357d43','#91c65e'],berry:['#dc4b63','#ffc4d1','#3e8048','#9bc969'],
 grain:['#e3b332','#ffed9a','#3d8846','#9fc85b'],vine:['#78a84a','#c5db7d','#357b46','#8fc55e'],
 flower:['#8cad51','#f2ead0','#38784a','#99c96a'],pod:['#78ad4a','#c5e18a','#3a7b46','#92c76a']
};
const jfarmNamedCropPalettes={
 carrot:['#ef9135','#ffd16e','#43884a','#9bd068'],
 potato:['#b8874c','#efd09a','#467b48','#9bc568'],
 radish:['#d96b69','#fff0dc','#43864a','#9cc969'],
 cabbage:['#4e9849','#c6e28c','#326f42','#a4d66c'],
 onion:['#b08c91','#f0d6c0','#4b8549','#9dc96a'],
 tomato:['#dc4538','#ffb29a','#347b43','#92c767'],
 strawberry:['#e34959','#ffbdc7','#3d8246','#9cc96a'],
 corn:['#e9b72e','#fff0a0','#3c8947','#a6d064'],
 cucumber:['#3b8b4b','#a5d27a','#2e7140','#8fca65'],
 eggplant:['#7843a2','#d9b0ed','#347849','#91c968'],
 watermelon:['#3b8e4e','#b6d97a','#2e6e3f','#8fbe5b'],
 melon:['#d7b64f','#fff0a4','#477f45','#a3c96a'],
 broccoli:['#46935b','#a8d67a','#2f7043','#9bc96b'],
 garlic:['#d8c49d','#fff1d7','#46824b','#9dc96c'],
 pumpkin:['#e98b35','#ffd477','#3a8049','#9ac768'],
 blueberry:['#476db5','#c2d8ff','#3b784a','#8fbe63'],
 cherrytomato:['#e54c40','#ffc19c','#327944','#96c968'],
 peas:['#71a94d','#c9e58a','#357643','#9dcc6d'],
 asparagus:['#6eaa59','#cbe39c','#397a4a','#9bc970'],
 bellpepper:['#e75b43','#ffd0a2','#347b45','#9ac96b'],
 pineapple:['#e8b43e','#ffdf7d','#438148','#a0c968'],
 dragonfruit:['#d84c88','#ffd0e7','#397d48','#9ecb6c'],
 kiwi:['#8a6b47','#d0b27a','#3b814a','#a1c96a'],
 sapphiremelon:['#70b5c9','#d1f0e9','#347c4a','#a1d072'],
 goldpear:['#dcb83e','#fff0a6','#47834a','#a1cc6a'],
 starlightgrape:['#8052ad','#d6b5f0','#3c7a49','#9ac76a'],
 rubycorn:['#ba4e5b','#f4b4a0','#3e8048','#a2c96a'],
 crystalonion:['#b6a0d1','#e7dafa','#4a8250','#a1ca6c'],
 raspberry:['#d94b65','#ffc5d0','#3d8048','#9ac96a'],
 blacktomato:['#774450','#d79aa0','#347745','#91c568'],
 purplecauli:['#9773bb','#e0cdf1','#3e7d49','#9bc869'],
 okra:['#6b9d48','#d2e39a','#387847','#a2cc67'],
 brussels:['#4f914b','#c2df85','#367443','#98c96a'],
 passionfruit:['#8351a3','#e0b2ed','#367a45','#9bc86a'],
 pomegranate:['#c63c4e','#ffb9ab','#387a44','#9ccc68'],
 fig:['#75519b','#c7a3d7','#36794a','#98c66a'],
 truffle:['#9b7047','#e0bd86','#3b7b43','#9dc66a'],
 cacao:['#956345','#d8ac7e','#3b7946','#9bc96b'],
 celestialfruit:['#e7b548','#fff0a4','#3e814a','#9bcb68'],
 auroramelon:['#62a9ad','#c0e2be','#367d4a','#9bc86a'],
 sunfirechili:['#d84b34','#ffbf66','#3c8045','#9bcb69'],
 cosmicberry:['#536bb7','#c8d2ff','#3b7a48','#9bc56a'],
 ancientlotus:['#b98a56','#efd5aa','#3c7e48','#a0ca67']
};
function jfarmBuildCatalog(zoneId,groups){
 const out=[],rarities=['일반','희귀','영웅','전설'];
 const multipliers=[1,1.8,3.4,7.5];
 groups.forEach((group,ri)=>group.forEach((item,i)=>{
  const p=jfarmNamedCropPalettes[item[0]]||jfarmFormPalettes[item[6]]||jfarmCropPalettes[(i+ri*3+(zoneId==='intermediate'?2:zoneId==='advanced'?5:0))%jfarmCropPalettes.length];
  out.push({id:`${zoneId}_${item[0]}`,zone:zoneId,name:item[1],rarity:rarities[ri],price:item[2],growth:item[3]*60000,yieldMin:item[4],yieldMax:item[5],form:item[6],palette:p,repeat:!!item[7]});
 }));return out;
}
const jfarmCropCatalog=[
 ...jfarmBuildCatalog('beginner',[
  [['carrot','당근',12,3,2,4,'root'],['potato','감자',15,4,2,5,'tuber'],['radish','무',13,3.5,2,4,'root'],['cabbage','양배추',18,5,1,2,'leaf'],['onion','양파',17,4.5,2,4,'bulb']],
  [['tomato','토마토',32,7,3,6,'fruit',true],['strawberry','딸기',38,8,4,8,'berry',true],['corn','옥수수',36,9,2,4,'grain'],['cucumber','오이',30,7,3,6,'vine',true],['eggplant','가지',42,10,2,4,'fruit',true]],
  [['watermelon','수박',75,16,1,2,'vine'],['melon','멜론',82,17,1,3,'vine'],['broccoli','브로콜리',68,14,2,3,'flower'],['garlic','마늘',70,13,3,6,'bulb'],['pumpkin','호박',90,20,1,2,'vine']],
  [['goldpumpkin','황금 호박',240,30,1,2,'vine'],['moonberry','달빛 딸기',220,27,3,6,'berry',true],['startomato','별빛 토마토',215,26,3,5,'fruit',true],['rainbowcarrot','무지개 당근',205,24,2,4,'root'],['crystalcabbage','수정 양배추',250,32,1,2,'leaf']]
 ]),
 ...jfarmBuildCatalog('intermediate',[
  [['sweetpotato','고구마',25,6,2,5,'tuber'],['beet','비트',28,6,2,4,'root'],['spinach','시금치',24,5,3,6,'leaf'],['pepper','풋고추',30,7,3,5,'fruit',true],['lettuce','상추',23,5,2,4,'leaf']],
  [['blueberry','블루베리',58,11,4,7,'berry',true],['cherrytomato','방울토마토',54,10,5,9,'fruit',true],['peas','완두콩',52,10,4,7,'pod'],['asparagus','아스파라거스',64,12,3,5,'grain',true],['bellpepper','파프리카',70,13,2,4,'fruit',true]],
  [['pineapple','파인애플',125,22,1,2,'fruit'],['dragonfruit','용과',145,25,2,4,'fruit',true],['kiwi','키위',132,23,3,5,'berry',true],['artichoke','아티초크',118,21,1,3,'flower'],['cauliflower','콜리플라워',120,20,2,3,'flower']],
  [['sapphiremelon','사파이어 멜론',390,38,1,2,'vine'],['goldpear','황금 배',420,42,2,4,'fruit',true],['starlightgrape','별빛 포도',370,36,5,10,'berry',true],['rubycorn','루비 옥수수',350,35,2,4,'grain'],['crystalonion','수정 양파',400,40,3,6,'bulb']]
 ]),
 ...jfarmBuildCatalog('advanced',[
  [['kale','케일',42,8,3,6,'leaf'],['leek','리크',45,9,2,4,'bulb'],['turnip','순무',48,9,2,5,'root'],['zucchini','주키니',52,10,2,4,'vine',true],['radicchio','라디키오',55,11,1,3,'leaf']],
  [['raspberry','라즈베리',98,15,5,9,'berry',true],['blacktomato','흑토마토',112,17,3,6,'fruit',true],['purplecauli','보라 콜리플라워',120,18,1,3,'flower'],['okra','오크라',90,14,4,7,'pod'],['brussels','방울양배추',105,16,3,6,'leaf']],
  [['passionfruit','패션프루트',210,28,3,6,'vine',true],['pomegranate','석류',230,30,2,4,'fruit',true],['fig','무화과',195,26,3,5,'fruit',true],['truffle','황금 송로버섯',260,34,1,2,'tuber'],['cacao','카카오',245,32,2,4,'fruit',true]],
  [['celestialfruit','천공 열매',680,48,2,4,'fruit',true],['auroramelon','오로라 멜론',720,52,1,2,'vine'],['sunfirechili','태양불 고추',650,46,4,8,'fruit',true],['cosmicberry','우주 베리',760,55,5,10,'berry',true],['ancientlotus','고대 연꽃뿌리',820,60,2,4,'root']]
 ])
];
const jfarmCropById=id=>jfarmCropCatalog.find(crop=>crop.id===id);
const jfarmToolDefs=[
 {id:'hoe',name:'기본 괭이',desc:'다져진 땅을 경작합니다.',price:14,kind:'tool',icon:'hoe'},
 {id:'watering_can',name:'물뿌리개',desc:'물 8회분 · 우물에서 물을 채워 사용합니다.',price:25,kind:'tool',icon:'can',capacity:8},
 {id:'sickle',name:'수확 낫',desc:'다 자란 작물을 수확합니다.',price:35,kind:'tool',icon:'sickle'},
 {id:'sprayer',name:'농약 분무기',desc:'메뚜기 떼의 피해를 줄입니다.',price:60,kind:'tool',icon:'sprayer'},
 {id:'field_clearer',name:'작물 제거 삽',desc:'원하지 않는 작물이나 경작 흔적을 정리합니다. 작물은 돌려받지 못합니다.',price:1800,kind:'tool',icon:'clearer'},
 {id:'scarecrow',name:'허수아비',desc:'밭에 설치하면 까마귀 떼를 쫓습니다.',price:95,kind:'place',icon:'scarecrow'}
];
const jfarmSeedPacks=[
 ...jfarmCropCatalog.filter(c=>c.zone==='beginner').map(c=>({id:c.id,name:`${c.name} 씨앗`,cropId:c.id,price:Math.max(4,Math.round(c.price*.35)),kind:'seed'})),
 ...jfarmCropCatalog.filter(c=>c.zone==='intermediate').map(c=>({id:c.id,name:`${c.name} 씨앗`,cropId:c.id,price:Math.max(8,Math.round(c.price*.33)),kind:'seed'})),
 ...jfarmCropCatalog.filter(c=>c.zone==='advanced').map(c=>({id:c.id,name:`${c.name} 씨앗`,cropId:c.id,price:Math.max(12,Math.round(c.price*.3)),kind:'seed'}))
];
const jfarmPlotDefs=[{id:'p1',x:126,y:180,cost:0},{id:'p2',x:345,y:180,cost:250},{id:'p3',x:564,y:180,cost:430},{id:'p4',x:126,y:319,cost:720},{id:'p5',x:345,y:319,cost:1120},{id:'p6',x:564,y:319,cost:1680}];
function jfarmDefaultData(){return {version:4,farmLevel:1,xp:0,calendar:{year:1,season:0,day:1,minute:360,elapsed:0},energy:100,maxEnergy:100,totalEarned:0,unlockedZones:['beginner'],activeZone:'beginner',zones:{beginner:{plots:{p1:{owned:true,cells:Array.from({length:4},()=>({tilled:false,crop:null}))}},scarecrowPlaced:0},intermediate:{plots:{},scarecrowPlaced:0},advanced:{plots:{},scarecrowPlaced:0}},inventory:{tools:[],seeds:{},crops:{},lots:{},foods:{},water:0,waterCapacity:0,pesticide:0,scarecrow:0},equipped:null,player:{x:330,y:215,dir:1,walk:0},weather:{kind:'sunny',nextAt:Date.now()+240000},event:null,nextEventAt:Date.now()+720000,notice:'',noticeUntil:0,lastTickAt:Date.now(),lastSaveAt:0,lastHarvest:null,codex:{},shopTab:'tools',shopScroll:0,codexZone:'beginner',house:{furniture:[],storage:{},orders:[],parcels:[],nextUid:1,editMode:false,placingId:null,movingUid:null,shopFilter:'beds',shopScroll:0},kitchen:{recipes:[],active:[],prep:{stationUid:null,recipeId:'',slots:[]},boardPins:{},fridgeStorage:{},lastAutoSaveAt:0,bookZone:'beginner',bookPage:0,viewRecipeId:null,boxRevealId:null,bookReturn:'box',viewBoardUid:null,boardReturn:'interior'}};}
function jfarmEnsurePlotCells(plot){if(!Array.isArray(plot.cells)){const cells=Array.from({length:4},()=>({tilled:false,crop:null}));if(plot.tilled||plot.crop)cells[0]={tilled:!!plot.tilled,crop:plot.crop||null};plot.cells=cells;delete plot.tilled;delete plot.crop;}if(plot.cells.length>4)plot.cells.length=4;while(plot.cells.length<4)plot.cells.push({tilled:false,crop:null});for(let i=0;i<4;i++){let cell=plot.cells[i];if(!cell||typeof cell!=='object')plot.cells[i]={tilled:false,crop:null};else{cell.tilled=!!cell.tilled;if(!cell.crop||typeof cell.crop!=='object')cell.crop=null;}}return plot.cells;}
function jfarmEnsureData(){
 const base=jfarmDefaultData();
 if(!economy.jfarm||typeof economy.jfarm!=='object')economy.jfarm=base;
 else{
  const old=economy.jfarm;
  Object.assign(old,{...base,...old,version:4,calendar:{...base.calendar,...(old.calendar||{})},energy:old.energy??base.energy,maxEnergy:old.maxEnergy??base.maxEnergy,totalEarned:old.totalEarned??base.totalEarned});
  economy.jfarm=old; // Preserve the live JFarm object reference used by the game loop.
  economy.jfarm.inventory={...base.inventory,...(old.inventory||{})};
  economy.jfarm.player={...base.player,...(old.player||{})};
  economy.jfarm.zones={...base.zones,...(old.zones||{})};
  for(const z of jfarmZoneDefs){
   economy.jfarm.zones[z.id]={plots:{},scarecrowPlaced:0,...(old.zones?.[z.id]||{})};
   economy.jfarm.zones[z.id].plots=economy.jfarm.zones[z.id].plots||{};
   for(const def of jfarmPlotDefs){
    const plot=economy.jfarm.zones[z.id].plots[def.id]||(economy.jfarm.zones[z.id].plots[def.id]={owned:false});
    jfarmEnsurePlotCells(plot);
   }
  }
  economy.jfarm.unlockedZones=Array.isArray(old.unlockedZones)?old.unlockedZones:['beginner'];
  economy.jfarm.inventory.tools=Array.isArray(economy.jfarm.inventory.tools)?economy.jfarm.inventory.tools:[];
  economy.jfarm.inventory.seeds=economy.jfarm.inventory.seeds||{};
  economy.jfarm.inventory.crops=economy.jfarm.inventory.crops||{};
  economy.jfarm.inventory.lots=economy.jfarm.inventory.lots||{};
  economy.jfarm.inventory.foods=economy.jfarm.inventory.foods&&typeof economy.jfarm.inventory.foods==='object'?economy.jfarm.inventory.foods:{};
  economy.jfarm.kitchen={recipes:[],active:[],prep:{stationUid:null,recipeId:'',slots:[]},boardPins:{},fridgeStorage:{},lastAutoSaveAt:0,bookZone:'beginner',bookPage:0,viewRecipeId:null,boxRevealId:null,bookReturn:'box',viewBoardUid:null,boardReturn:'interior',...(old.kitchen||{})};
  economy.jfarm.kitchen.recipes=Array.isArray(economy.jfarm.kitchen.recipes)?economy.jfarm.kitchen.recipes.filter(v=>typeof v==='string'):[];
  economy.jfarm.kitchen.active=Array.isArray(economy.jfarm.kitchen.active)?economy.jfarm.kitchen.active.filter(v=>v&&typeof v==='object'):[];
  economy.jfarm.kitchen.prep={stationUid:null,recipeId:'',slots:[],...(economy.jfarm.kitchen.prep||{})};
  economy.jfarm.kitchen.prep.slots=Array.isArray(economy.jfarm.kitchen.prep.slots)?economy.jfarm.kitchen.prep.slots.filter(v=>typeof v==='string').slice(0,5):[];
  economy.jfarm.kitchen.boardPins=economy.jfarm.kitchen.boardPins&&typeof economy.jfarm.kitchen.boardPins==='object'?economy.jfarm.kitchen.boardPins:{};
  economy.jfarm.kitchen.fridgeStorage=economy.jfarm.kitchen.fridgeStorage&&typeof economy.jfarm.kitchen.fridgeStorage==='object'?economy.jfarm.kitchen.fridgeStorage:{};
  economy.jfarm.codex=old.codex||{};
  economy.jfarm.energy=clamp(Number(economy.jfarm.energy??100),0,Number(economy.jfarm.maxEnergy)||100);
  economy.jfarm.calendar={...base.calendar,...(old.calendar||{})};
 }
 const state=economy.jfarm,inv=state.inventory||(state.inventory={tools:[],seeds:{},crops:{},lots:{},water:0,waterCapacity:0,pesticide:0,scarecrow:0});
 const houseBase={furniture:[],storage:{},orders:[],parcels:[],nextUid:1,computerUid:null,starterRoomLayoutV200:false,editMode:false,placingId:null,movingUid:null,shopFilter:'beds',shopScroll:0,player:{x:480,y:350,dir:1,walk:0},outdoorPlayer:null,lampOn:true,readDay:-1,journalDay:-1,chairUsesDay:-1,chairUses:0,plantWateredDay:-1,radioOn:false};
 state.house={...houseBase,...(state.house||{})};
 state.house.furniture=Array.isArray(state.house.furniture)?state.house.furniture:[];
 state.house.storage=state.house.storage&&typeof state.house.storage==='object'?state.house.storage:{};
 state.house.orders=Array.isArray(state.house.orders)?state.house.orders:[];
 state.house.parcels=Array.isArray(state.house.parcels)?state.house.parcels:[];
 state.house.player={x:clamp(Number(state.house.player?.x)||480,78,882),y:clamp(Number(state.house.player?.y)||350,188,425),dir:state.house.player?.dir===-1?-1:1,walk:Number(state.house.player?.walk)||0};
 state.house.nextUid=Math.max(1,Number(state.house.nextUid)||1);
 // One-time migration: remove only the old v193 starter bundle. Any quantity above
 // the four free starter seed packets is retained as player-purchased stock.
 if(!state.shopOnlyMigrationApplied){
  if(state.starterPackGranted){
   inv.tools=(inv.tools||[]).filter(id=>id!=='hoe'&&id!=='watering_can');
   for(const id of ['beginner_carrot','beginner_tomato','beginner_potato','beginner_cabbage']){
    const n=Math.max(0,Number(inv.seeds?.[id])||0),left=Math.max(0,n-4);
    if(left)inv.seeds[id]=left;else delete inv.seeds[id];
   }
   if(!(inv.tools||[]).includes('watering_can')){inv.water=0;inv.waterCapacity=0;}
   if(state.equipped==='hoe'||state.equipped==='watering_can'||String(state.equipped||'').startsWith('seed:'))state.equipped=null;
  }
  state.shopOnlyMigrationApplied=true;
 }
 // Every beginner save starts with one usable field. Expansion fields remain paid and locked.
 const starter=state.zones.beginner||(state.zones.beginner={plots:{},scarecrowPlaced:0});
 starter.plots=starter.plots||{};
 const first=starter.plots.p1||(starter.plots.p1={owned:true});
 first.owned=true;jfarmEnsurePlotCells(first);
 for(const z of jfarmZoneDefs){
  const zone=state.zones[z.id]||(state.zones[z.id]={plots:{},scarecrowPlaced:0});
  zone.plots=zone.plots||{};
  for(const def of jfarmPlotDefs){const plot=zone.plots[def.id]||(zone.plots[def.id]={owned:false});jfarmEnsurePlotCells(plot);}
 }
 inv.tools=Array.from(new Set((inv.tools||[]).filter(id=>jfarmToolDefs.some(t=>t.id===id&&t.kind==='tool'))));
 if(!inv.tools.includes('watering_can')){inv.water=0;inv.waterCapacity=0;}
 else{inv.waterCapacity=Math.max(8,Number(inv.waterCapacity)||8);inv.water=clamp(Number(inv.water)||0,0,inv.waterCapacity);}
 if(!inv.tools.includes(state.equipped)&&!String(state.equipped||'').startsWith('seed:')&&state.equipped!=='scarecrow')state.equipped=null;
 if(String(state.equipped||'').startsWith('seed:')&&(Number(inv.seeds[String(state.equipped).slice(5)])||0)<1)state.equipped=null;
 state.version=4;
 return state;
}
let jfarm=jfarmEnsureData(),jfarmJoystick={active:false,pointerId:null,x:0,y:0},jfarmKeys={up:false,down:false,left:false,right:false},jfarmAnim=0,jfarmActionMessage='';
const jfarmSeasonDefs=[
 {name:'봄',short:'SPRING',icon:'✿',sky:'#a8ce82',grass:'#78a95d',rain:.24},
 {name:'여름',short:'SUMMER',icon:'☀',sky:'#8fc3a0',grass:'#5e9c55',rain:.18},
 {name:'가을',short:'AUTUMN',icon:'🍂',sky:'#d8b17a',grass:'#9a9652',rain:.20},
 {name:'겨울',short:'WINTER',icon:'❄',sky:'#b8cbd1',grass:'#8aa19a',rain:.14}
];
function jfarmCalendar(){
 if(!jfarm.calendar||typeof jfarm.calendar!=='object')jfarm.calendar={year:1,season:0,day:1,minute:360,elapsed:0};
 jfarm.calendar.year=Math.max(1,Number(jfarm.calendar.year)||1);
 jfarm.calendar.season=clamp(Number(jfarm.calendar.season)||0,0,3);
 jfarm.calendar.day=clamp(Number(jfarm.calendar.day)||1,1,28);
 jfarm.calendar.minute=clamp(Number(jfarm.calendar.minute)||360,360,1560);
 jfarm.calendar.elapsed=Math.max(0,Number(jfarm.calendar.elapsed)||0);
 return jfarm.calendar;
}
function jfarmClockText(){const c=jfarmCalendar(),h=Math.floor(c.minute/60)%24,m=Math.floor(c.minute%60),ampm=h<12?'AM':'PM',hh=h%12||12;return `${ampm} ${String(hh).padStart(2,'0')}:${String(m).padStart(2,'0')}`;}
function jfarmDateText(){const c=jfarmCalendar(),season=jfarmSeasonDefs[c.season];return `${c.year}년차 ${season.name} ${c.day}일`;}
function jfarmSpendEnergy(cost){const max=Math.max(1,Number(jfarm.maxEnergy)||100);jfarm.energy=clamp(Number(jfarm.energy??max),0,max);if(jfarm.energy<cost){jfarmNotice('기력이 부족합니다. 집에서 쉬면 회복됩니다.');return false;}jfarm.energy=Math.max(0,jfarm.energy-cost);return true;}
function jfarmNextWeather(){const season=jfarmSeasonDefs[jfarmCalendar().season],roll=Math.random();if(jfarmCalendar().season===3&&roll<.18)return 'snow';if(roll<season.rain)return 'rain';if(roll<season.rain+.25)return 'cloudy';return 'sunny';}
function jfarmPlantedCount(){let n=0;for(const plot of Object.values(jfarmActiveZone().plots||{}))for(const cell of jfarmEnsurePlotCells(plot))if(cell.crop)n++;return n;}
function jfarmReadyCount(){let n=0;for(const plot of Object.values(jfarmActiveZone().plots||{}))for(const cell of jfarmEnsurePlotCells(plot))if(cell.crop&&jfarmCropStage(cell)>=4)n++;return n;}
function jfarmEndDay(){
 const cal=jfarmCalendar(),now=Date.now();
 jfarmBackgroundCache=null;
 // A gentle overnight growth bonus keeps the calendar meaningful without instantly finishing crops.
 for(const zone of Object.values(jfarm.zones||{}))for(const plot of Object.values(zone.plots||{}))for(const cell of jfarmEnsurePlotCells(plot))if(cell.crop){
  const crop=jfarmCropById(cell.crop.cropId);if(crop){cell.crop.progress=Math.min(crop.growth,Number(cell.crop.progress||0)+crop.growth*.06);cell.crop.care=clamp(Number(cell.crop.care||.5)+.035,.15,1);cell.crop.lastTickAt=now;cell.crop.waterBuffUntil=0;}
 }
 cal.day++;if(cal.day>28){cal.day=1;cal.season++;if(cal.season>3){cal.season=0;cal.year++;}}
 cal.minute=360;cal.elapsed=0;jfarm.lateNoticeShown=false;
 const recovery=jfarmSleepRecovery(),maxEnergy=Math.max(1,Number(jfarm.maxEnergy)||100);
 jfarm.energy=Math.min(maxEnergy,Math.round(maxEnergy*recovery/100));
 jfarmDeliverOrders();jfarmBackgroundCache=null;
 jfarm.weather={kind:jfarmNextWeather(),nextAt:now+240000+Math.random()*180000};
 if(jfarm.weather.kind==='rain'){for(const zone of Object.values(jfarm.zones||{}))for(const plot of Object.values(zone.plots||{}))for(const cell of jfarmEnsurePlotCells(plot))if(cell.crop)cell.crop.waterBuffUntil=now+8*60000;}
 jfarm.event=null;jfarm.nextEventAt=now+480000+Math.random()*360000;jfarm.lastTickAt=now;jfarmLastTickAt=0;
 // Wake by the farmhouse entrance. If a parcel arrived, position the farmer beside it
 // so the nearest-interaction rule selects the parcel before the house door.
 if(jfarm.house?.parcels?.length){jfarm.player.x=500;jfarm.player.y=220;jfarm.player.dir=1;jfarm.player.walk=0;}
 else {jfarm.player.x=468;jfarm.player.y=178;jfarm.player.walk=0;}
 scene='jfarmMap';jfarmNotice(`${jfarmDateText()} · 새로운 하루가 시작되었습니다. 기력 ${recovery}% 회복 · ${Math.round(jfarm.energy)}/${maxEnergy}`,5000);jfarmSave();playSfx('button');
}

let jfarmBackgroundCache=null,jfarmLastTickAt=0,jfarmPlotBackgroundCache=new Map(),jfarmCropSpriteCache=new Map(),jfarmToolSpriteCache=new Map();
const jfarmFilterOrder=['all','seeds','crops','tools','other'];
const jfarmFilterNames={all:'전체',seeds:'씨앗',crops:'작물',tools:'도구',other:'기타'};

function jfarmSave(){jfarmEnsureData();jfarm.lastSaveAt=Date.now();saveEconomy();try{localStorage.setItem(JFARM_BACKUP_KEY,JSON.stringify({savedAt:jfarm.lastSaveAt,coins:economy.coins,data:jfarm}));}catch(_){}}
function jfarmNotice(message,ms=3200){jfarm.notice=message;jfarm.noticeUntil=Date.now()+ms;}
function jfarmZone(id){return jfarmZoneDefs.find(z=>z.id===id)||jfarmZoneDefs[0];}
function jfarmActiveZone(){return jfarm.zones[jfarm.activeZone]||jfarm.zones.beginner;}
function jfarmPlotState(id){const z=jfarmActiveZone();return z.plots[id]||(z.plots[id]={owned:false,tilled:false,crop:null});}
function jfarmCropStage(plot){if(!plot?.crop)return 0;const c=jfarmCropById(plot.crop.cropId);if(!c)return 0;const p=clamp(plot.crop.progress/(c.growth),0,1);return p<=0?0:p<.14?1:p<.42?2:p<.78?3:4;}
function jfarmAddXp(amount){jfarm.xp+=amount;let leveled=false;while(jfarm.xp>=jfarm.farmLevel*90&&jfarm.farmLevel<50){jfarm.xp-=jfarm.farmLevel*90;jfarm.farmLevel++;leveled=true;}if(leveled){jfarmNotice(`농장 레벨 상승! Lv.${jfarm.farmLevel}`,5000);playSfx('special');} }
function jfarmEnterZone(id){jfarmRenderAccumulator=0;const z=jfarmZone(id);if(!jfarm.unlockedZones.includes(id)){if(jfarm.farmLevel<z.level||economy.coins<z.cost){jfarmNotice(`${z.name}은 농장 Lv.${z.level} 및 ${z.cost.toLocaleString('ko-KR')}J가 필요합니다.`);return;}economy.coins-=z.cost;jfarm.unlockedZones.push(id);}jfarm.activeZone=id;jfarm.player={x:330,y:215,dir:1,walk:0};jfarmLastTickAt=0;jfarm.lastTickAt=Date.now();jfarmTick();scene='jfarmMap';jfarmSave();playSfx('button');}
function jfarmBuyPlot(id){const def=jfarmPlotDefs.find(p=>p.id===id),plot=jfarmPlotState(id);if(!def||plot.owned)return false;if(economy.coins<def.cost){jfarmNotice(`밭 구매에 ${def.cost.toLocaleString('ko-KR')}J가 필요합니다.`);return false;}if(def.cost>0)economy.coins-=def.cost;plot.owned=true;plot.cells=Array.from({length:4},()=>({tilled:false,crop:null}));jfarmAddXp(5);jfarmNotice(def.cost===0?'첫 번째 밭이 준비되어 있습니다.':'새 밭을 구매했습니다! 2×2 재배 칸이 열렸습니다.');jfarmSave();return true;}
function jfarmGiveTool(id){const d=jfarmToolDefs.find(x=>x.id===id);if(!d)return;if(d.kind==='place'){jfarm.inventory.scarecrow=(jfarm.inventory.scarecrow||0)+1;}else if(!jfarm.inventory.tools.includes(id)){jfarm.inventory.tools.push(id);if(id==='watering_can'){jfarm.inventory.waterCapacity=8;jfarm.inventory.water=0;}}}
function jfarmBuy(item){if(!item)return;if(item.kind==='tool'&&jfarm.inventory.tools.includes(item.id)){jfarmNotice('이미 보유한 도구입니다.');return;}if(economy.coins<item.price){jfarmNotice('J코인이 부족합니다.');return;}economy.coins-=item.price;if(item.kind==='tool'||item.kind==='place'){jfarmGiveTool(item.id);jfarm.equipped=item.kind==='tool'?item.id:'scarecrow';jfarmNotice(`${item.name} 구매 완료 · 가방에 추가했습니다.`);}else if(item.kind==='upgrade'){jfarm.inventory.waterCapacity=item.capacity;jfarm.inventory.water=Math.min(Number(jfarm.inventory.water)||0,item.capacity);jfarmNotice(`${item.name} 업그레이드 완료! 물 용량 ${item.capacity}회분`);}else if(item.kind==='seed'){jfarm.inventory.seeds[item.cropId]=(jfarm.inventory.seeds[item.cropId]||0)+5;jfarm.equipped=`seed:${item.cropId}`;jfarmNotice(`${item.name} 5개 구매 완료 · 씨앗을 선택했습니다.`);}else if(item.kind==='pesticide'){jfarm.inventory.pesticide=(jfarm.inventory.pesticide||0)+3;jfarmNotice('농약 3회분을 구매했습니다.');}jfarmSave();playSfx('button');}
function jfarmEquip(id){if(typeof id!=='string'||!id)return;const ownedTool=jfarm.inventory.tools.includes(id),ownedSeed=id.startsWith('seed:')&&(jfarm.inventory.seeds[id.slice(5)]||0)>0,place=id==='scarecrow'&&(jfarm.inventory.scarecrow||0)>0;if(ownedTool||ownedSeed||place){jfarm.equipped=id;jfarmNotice(`${jfarmItemName(id)} 장착`);jfarmSave();playSfx('button');}}
function jfarmHotbarItems(){return jfarmInventoryCards().filter(q=>q.category==='tools'||q.category==='seeds'||q.id==='scarecrow').map(q=>q.id).slice(0,8);}
function jfarmInventoryCards(){const cards=[];for(const id of jfarm.inventory.tools)cards.push({id,name:jfarmItemName(id),kind:'도구',count:'보유',category:'tools'});for(const [id,n] of Object.entries(jfarm.inventory.seeds))if(n>0){const c=jfarmCropById(id);cards.push({id:`seed:${id}`,name:`${c?.name||'작물'} 씨앗`,kind:'씨앗',count:`${n}개`,amount:n,category:'seeds'});}for(const [id,n] of Object.entries(jfarm.inventory.crops))if(n>0){const c=jfarmCropById(id);cards.push({id:`crop:${id}`,name:c?.name||'농작물',kind:'농작물',count:`${n}개`,amount:n,category:'crops'});}if(jfarm.inventory.scarecrow)cards.push({id:'scarecrow',name:'허수아비',kind:'방어 시설',count:`${jfarm.inventory.scarecrow}개`,amount:jfarm.inventory.scarecrow,category:'other'});if(jfarm.inventory.pesticide)cards.push({id:'pesticide',name:'농약',kind:'소모품',count:`${jfarm.inventory.pesticide}회`,amount:jfarm.inventory.pesticide,category:'other'});for(const [id,n] of Object.entries(jfarm.inventory.foods||{}))if(Number(n)>0)cards.push({id:`food:${id}`,name:jfarmFoodName(id),kind:'요리',count:`${n}개`,amount:n,category:'other'});return cards;}
function jfarmItemName(id){if(id.startsWith('food:'))return jfarmFoodName(id.slice(5));if(id.startsWith('seed:')){const c=jfarmCropById(id.slice(5));return c?`${c.name} 씨앗`:'씨앗';}if(id==='scarecrow')return '허수아비';return jfarmToolDefs.find(t=>t.id===id)?.name||'도구';}
function jfarmCurrentWaterBuff(plot){return !!plot?.crop&&Number(plot.crop.waterBuffUntil||0)>Date.now();}
function jfarmTick(){const now=Date.now();if(now-jfarmLastTickAt<950)return;jfarmLastTickAt=now;const zone=jfarmActiveZone();let changed=false;for(const plot of Object.values(zone.plots)){for(const cell of jfarmEnsurePlotCells(plot)){if(!cell?.crop)continue;const crop=jfarmCropById(cell.crop.cropId);if(!crop)continue;const prev=jfarmCropStage(cell),lastAt=Number(cell.crop.lastTickAt||now),elapsed=Math.max(0,Math.min(now-lastAt,7*24*3600000)),waterUntil=Number(cell.crop.waterBuffUntil||0),wetElapsed=clamp(waterUntil-lastAt,0,elapsed),dryElapsed=Math.max(0,elapsed-wetElapsed),rain=jfarm.weather?.kind==='rain',rainFactor=rain?1.18:1;const growthGain=(wetElapsed*1.40+dryElapsed*.44)*rainFactor;cell.crop.progress=Math.min(crop.growth,Number(cell.crop.progress||0)+growthGain);cell.crop.lastTickAt=now;cell.crop.care=clamp(Number(cell.crop.care||.45)+(wetElapsed/60000)*.025-(dryElapsed/60000)*.004,.15,1);if(jfarmCropStage(cell)!==prev)changed=true;}}
 if(now>=Number(jfarm.weather?.nextAt||0)){const season=jfarmCalendar().season,kinds=season===3?['sunny','cloudy','rain','snow']:['sunny','cloudy','rain'],weights=season===3?[.35,.25,.20,.20]:[.48,.30,.22];let r=Math.random(),kind='sunny';for(let i=0;i<weights.length;i++){r-=weights[i];if(r<=0){kind=kinds[i];break;}}jfarm.weather={kind,nextAt:now+240000+Math.random()*240000};if(kind==='rain'){for(const p of Object.values(zone.plots))for(const cell of jfarmEnsurePlotCells(p)){if(cell.crop)cell.crop.waterBuffUntil=now+8*60000;}}changed=true;}
 if(!jfarm.event&&now>=Number(jfarm.nextEventAt||0)){const roll=Math.random();const kind=roll<.05?'tornado':roll<.53?'crows':'locusts';jfarmStartEvent(kind);jfarm.nextEventAt=now+(kind==='tornado'?45:10+Math.random()*8)*60000;changed=true;}
 if(jfarm.event?.kind==='tornado'&&jfarm.event.warning&&now>=jfarm.event.activeAt){jfarm.event.warning=false;for(const p of Object.values(zone.plots))for(const cell of jfarmEnsurePlotCells(p)){cell.tilled=false;cell.crop=null;}jfarmNotice('토네이도가 농장을 휩쓸었습니다. 피해를 입은 재배 칸을 다시 갈아야 합니다!',7000);changed=true;}if(jfarm.event&&now>=jfarm.event.endAt){jfarm.event=null;changed=true;}
 if(changed)jfarm.pendingTickSave=true;
 const saveAge=now-(jfarm.lastSaveAt||0);
 if((jfarm.pendingTickSave&&saveAge>18000)||saveAge>60000){jfarm.pendingTickSave=false;jfarmSave();}}
function jfarmStartEvent(kind){const now=Date.now(),zone=jfarmActiveZone(),allCells=Object.values(zone.plots).flatMap(p=>jfarmEnsurePlotCells(p)),targets=allCells.filter(cell=>cell.crop&&jfarmCropStage(cell)>=2);jfarm.event={kind,startAt:now,activeAt:now+(kind==='tornado'?3500:0),endAt:now+(kind==='tornado'?13500:7000),warning:kind==='tornado',x:-80};if(kind==='crows'){if(zone.scarecrowPlaced>0){jfarm.event.blocked=true;jfarmNotice('까마귀 떼가 나타났지만 허수아비를 보고 달아났습니다!');}else{targets.slice(0,Math.min(3,targets.length)).forEach(cell=>cell.crop.loss=clamp((cell.crop.loss||0)+.25,0,.85));jfarmNotice('까마귀 떼가 농작물을 노리고 있습니다!');}}else if(kind==='locusts'){const protectedCount=targets.filter(cell=>cell.crop.pesticideUntil>Date.now()).length;if(jfarm.inventory.pesticide>0&&protectedCount===targets.length&&targets.length){jfarm.event.blocked=true;jfarmNotice('농약이 메뚜기 떼를 막아냈습니다!');}else{targets.slice(0,Math.max(1,targets.length-protectedCount)).forEach(cell=>{if(cell.crop.pesticideUntil<Date.now())cell.crop.loss=clamp((cell.crop.loss||0)+.35,0,.9);});jfarmNotice('메뚜기 떼가 농장에 몰려왔습니다!');}}else{jfarmNotice('태풍 경보! 토네이도가 접근하고 있습니다. 곧 농장을 휩쓸 수 있습니다!',9000);}jfarmSave();}
function jfarmWaterRefill(){if(!jfarm.inventory.tools.includes('watering_can')){jfarmNotice('도구 창고에서 물뿌리개를 먼저 구매하세요.');return;}const capacity=Math.max(8,Number(jfarm.inventory.waterCapacity)||8);jfarm.inventory.water=capacity;jfarmNotice(`물뿌리개를 가득 채웠습니다. (${capacity}회분)`);jfarmSave();}
function jfarmUseOnPlot(id,cellIndex=0){
 const plot=jfarmPlotState(id),eq=jfarm.equipped;
 if(!plot.owned){jfarmBuyPlot(id);return;}
 if(!eq){jfarmNotice('도구가 없습니다. 왼쪽 도구 창고에서 괭이와 씨앗을 구매하세요.');return;}
 const cells=jfarmEnsurePlotCells(plot),cell=cells[clamp(cellIndex|0,0,3)];
 if(eq==='hoe'){
  if(cell.tilled){jfarmNotice(`${cellIndex+1}번 칸은 이미 경작되어 있습니다.`);return;}
  if(!jfarmSpendEnergy(5))return;cell.tilled=true;jfarmAddXp(3);jfarmNotice(`${cellIndex+1}번 칸을 갈았습니다. 씨앗을 심을 수 있어요.`);
 }else if(eq.startsWith('seed:')){
  const cropId=eq.slice(5),crop=jfarmCropById(cropId);
  if(!cell.tilled||cell.crop){jfarmNotice(`${cellIndex+1}번 칸은 씨앗을 심을 수 있는 상태가 아닙니다.`);return;}
  if(crop?.zone!==jfarm.activeZone){jfarmNotice('이 농장에서 재배할 수 없는 씨앗입니다.');return;}
  if((jfarm.inventory.seeds[cropId]||0)<1){jfarmNotice('씨앗이 부족합니다.');return;}
  if(!jfarmSpendEnergy(2))return;jfarm.inventory.seeds[cropId]--;
  cell.crop={cropId,progress:0,lastTickAt:Date.now(),waterBuffUntil:0,care:.55,loss:0,pesticideUntil:0};
  jfarm.codex[cropId]=jfarm.codex[cropId]||{discovered:true,planted:0,harvested:0};jfarm.codex[cropId].discovered=true;jfarm.codex[cropId].planted++;
  jfarmAddXp(2);jfarmNotice(`${crop.name} 씨앗을 ${cellIndex+1}번 칸에 심었습니다.`);
 }else if(eq==='watering_can'){
  const planted=cells.filter(c=>c.crop);if(!planted.length){jfarmNotice('이 밭에 물을 줄 작물이 없습니다.');return;}
  if((jfarm.inventory.water||0)<1){jfarmNotice('물뿌리개가 비었습니다. 우물에서 물을 채우세요.');return;}
  if(!jfarmSpendEnergy(3))return;jfarm.inventory.water--;
  for(const c of planted){c.crop.waterBuffUntil=Date.now()+12*60000;c.crop.care=clamp((c.crop.care||.5)+.13,.1,1);}
  jfarmNotice(`물 1회 사용 · 이 밭의 작물 ${planted.length}개에 물을 주었습니다.`);
 }else if(eq==='sickle'){
  if(!cell.crop||jfarmCropStage(cell)<4){jfarmNotice(`${cellIndex+1}번 칸에 수확할 수 있는 작물이 없습니다.`);return;}
  if(!jfarmSpendEnergy(2))return;jfarmHarvest(cell);
 }else if(eq==='sprayer'){
  if(!cell.crop){jfarmNotice(`${cellIndex+1}번 칸에 농약을 뿌릴 작물이 없습니다.`);return;}
  if((jfarm.inventory.pesticide||0)<1){jfarmNotice('농약이 없습니다. 상점에서 구매하세요.');return;}
  if(!jfarmSpendEnergy(3))return;jfarm.inventory.pesticide--;cell.crop.pesticideUntil=Date.now()+30*60000;cell.crop.pesticideUsed=true;
  jfarmNotice(`${cellIndex+1}번 칸에 농약을 살포했습니다. 해충 피해를 줄이지만 판매 가격이 낮아집니다.`);
 }else if(eq==='field_clearer'){
  if(!cell.crop&&!cell.tilled){jfarmNotice('정리할 작물이나 경작지가 없습니다.');return;}
  if(!jfarmSpendEnergy(2))return;
  const removed=cell.crop?jfarmCropById(cell.crop.cropId)?.name||'작물':'경작지';
  cell.crop=null;cell.tilled=false;jfarmNotice(`${removed}을(를) 정리했습니다. 작물은 복구되지 않습니다.`);
 }else if(eq==='scarecrow'){
  if(!jfarm.inventory.scarecrow){jfarmNotice('설치할 허수아비가 없습니다.');return;}
  if(!jfarmSpendEnergy(4))return;jfarm.inventory.scarecrow--;jfarmActiveZone().scarecrowPlaced++;jfarmNotice('허수아비를 밭에 설치했습니다. 까마귀 떼를 막아줍니다.');
 }else{jfarmNotice('현재 장착한 물건으로는 밭에서 할 수 있는 작업이 없습니다.');return;}
 jfarmSave();playSfx('button');
}
function jfarmStockValue(cropId){const lots=jfarm.inventory.lots?.[cropId]||[];const raw=lots.length?lots.reduce((sum,lot)=>sum+Math.max(0,Number(lot.qty)||0)*Math.max(0,Number(lot.unitPrice)||0),0):Math.max(0,(jfarm.inventory.crops[cropId]||0)*(jfarmCropById(cropId)?.price||1));return Math.max(0,Math.floor(raw*.20));}
function jfarmHarvest(cell){const crop=jfarmCropById(cell.crop.cropId);if(!crop)return;const care=clamp(cell.crop.care||.5,0,1),qualityRoll=Math.random()+care*.35,quality=qualityRoll>.98?'최상급':qualityRoll>.78?'우수':qualityRoll>.43?'보통':'불량';const qty=Math.max(1,Math.round((crop.yieldMin+Math.random()*(crop.yieldMax-crop.yieldMin))*(.65+care*.55)*(1-(cell.crop.loss||0))));const qualityMult={'불량':.65,'보통':1,'우수':1.35,'최상급':1.9}[quality];const pesticideMult=cell.crop.pesticideUsed?.72:1;const unitPrice=Math.max(1,Math.round(crop.price*qualityMult*pesticideMult));jfarm.inventory.crops[crop.id]=(jfarm.inventory.crops[crop.id]||0)+qty;jfarm.inventory.lots[crop.id]=jfarm.inventory.lots[crop.id]||[];jfarm.inventory.lots[crop.id].push({qty,unitPrice,quality,at:Date.now()});const known=jfarm.codex[crop.id]||{discovered:true,planted:0,harvested:0};known.discovered=true;known.harvested=(known.harvested||0)+qty;jfarm.codex[crop.id]=known;jfarmAddXp(Math.max(4,Math.round(crop.growth/60000)));jfarm.lastHarvest={name:crop.name,qty,quality,unitPrice:Math.max(1,Math.floor(unitPrice*.20)),total:Math.max(1,Math.floor(unitPrice*.20))*qty,at:Date.now()};if(crop.repeat&&!cell.crop.pesticideUsed){cell.crop.progress=crop.growth*.18;cell.crop.lastTickAt=Date.now();cell.crop.waterBuffUntil=0;cell.crop.loss=0;cell.crop.care=.5;cell.crop.pesticideUsed=false;}else{cell.crop=null;cell.tilled=true;}jfarmNotice(`${crop.name} ${qty}개 수확! · ${quality}`,5000);jfarmSave();}
function jfarmCellCenter(def,index){return {x:def.x+7+(index%2)*94+46,y:def.y+7+Math.floor(index/2)*58+30};}
function jfarmNearestTarget(){
 const p=jfarm.player;let best=null,dist=Infinity;
 for(const def of jfarmPlotDefs){
  const plot=jfarmPlotState(def.id);
  if(!plot.owned){
   const d=Math.hypot(p.x-(def.x+100),p.y-(def.y+65));
   if(d<dist){dist=d;best={...def,cellIndex:0,distance:d,kind:'plot',owned:false};}
   continue;
  }
  const cells=jfarmEnsurePlotCells(plot);
  for(let i=0;i<4;i++){
   const c=jfarmCellCenter(def,i),d=Math.hypot(p.x-c.x,p.y-c.y);
   if(d<dist){dist=d;best={...def,cellIndex:i,distance:d,kind:'plot',owned:true,cell:cells[i]};}
  }
 }
 return best;
}
function jfarmInteract(){
 if(scene!=='jfarmMap')return;
 const p=jfarm.player,field=jfarmNearestTarget();
 const facilities=[
  {kind:'toolshop',name:'도구 창고',x:194,y:181,range:72},
  {kind:'home',name:'농가',x:468,y:178,range:72},
  {kind:'market',name:'농산물 시장',x:715,y:181,range:72},
  {kind:'foodMarket',name:'음식 상점',x:838,y:320,range:76},
  {kind:'well',name:'우물',x:77,y:414,range:68}
 ];
 if(jfarm.house.parcels.length)facilities.push({kind:'parcel',name:'택배',x:514,y:208,range:54});
 const nearestFacility=facilities.map(o=>({...o,distance:Math.hypot(p.x-o.x,p.y-o.y)})).reduce((a,b)=>!a||b.distance<a.distance?b:a,null);
 const nearest=field&&(!nearestFacility||field.distance<=nearestFacility.distance)?{...field,kind:'plot'}:nearestFacility;
 if(!nearest||nearest.distance>(nearest.range||70)){
  jfarmNotice('가장 가까운 밭이나 시설에 조금 더 다가가세요.');return;
 }
 if(nearest.kind==='plot'){
  jfarmUseOnPlot(nearest.id,nearest.cellIndex);return;
 }
 if(nearest.kind==='toolshop'){
  jfarm.shopTab='tools';jfarm.shopScroll=0;scene='jfarmShop';playSfx('button');return;
 }
 if(nearest.kind==='market'){
  jfarm.shopTab='sell';jfarm.shopScroll=0;scene='jfarmShop';playSfx('button');return;
 }
 if(nearest.kind==='foodMarket'){scene='jfarmFoodMarket';playSfx('button');return;}
 if(nearest.kind==='home'){jfarmEnterInterior();return;}
 if(nearest.kind==='parcel'){jfarmCollectParcel();return;}
 if(nearest.kind==='well'){jfarmWaterRefill();return;}
}
function jfarmEnterInterior(){
 if(scene==='jfarmMap')jfarm.house.outdoorPlayer={x:jfarm.player.x,y:jfarm.player.y,dir:jfarm.player.dir,walk:jfarm.player.walk};
 const hp=jfarm.house.player||{x:480,y:350,dir:1,walk:0};
 jfarm.player={x:clamp(Number(hp.x)||480,78,882),y:clamp(Number(hp.y)||350,188,425),dir:hp.dir===-1?-1:1,walk:Number(hp.walk)||0};
 jfarm.house.editMode=false;jfarm.house.placingId=null;jfarm.house.movingUid=null;scene='jfarmInterior';playSfx('button');
}
function jfarmExitInterior(){
 jfarm.house.player={x:jfarm.player.x,y:jfarm.player.y,dir:jfarm.player.dir,walk:jfarm.player.walk};
 const op=jfarm.house.outdoorPlayer;
 if(op)jfarm.player={x:clamp(Number(op.x)||468,112,778),y:clamp(Number(op.y)||178,104,445),dir:op.dir===-1?-1:1,walk:Number(op.walk)||0};
 else jfarm.player={x:468,y:178,dir:1,walk:0};
 jfarm.house.outdoorPlayer=null;jfarm.house.editMode=false;jfarm.house.placingId=null;jfarm.house.movingUid=null;scene='jfarmMap';jfarmSave();
}
function jfarmHouseTargets(){
 const targets=[{kind:'door',name:'현관문',x:480,y:430,range:66}];
 const desk=(jfarm.house.furniture||[]).find(f=>f.uid===jfarm.house.computerUid&&jfarmFurnitureDef(f.itemId)?.type==='desk');
 if(desk){const d=jfarmFurnitureDef(desk.itemId);targets.push({kind:'computer',name:'컴퓨터',x:desk.x,y:desk.y+(d?.h||60)*.5+13,range:66,desk});}
 for(const f of jfarm.house.furniture||[]){const d=jfarmFurnitureDef(f.itemId);if(!d)continue;targets.push({kind:'furniture',name:d.type==='desk'?(f.uid===jfarm.house.computerUid?'컴퓨터 책상':'책상'):d.name,x:f.x,y:f.y,range:Math.max(d.w,d.h)*.5+38,furniture:f,def:d});}
 const p=jfarm.player,ranked=targets.map(t=>({...t,distance:Math.hypot(p.x-t.x,p.y-t.y)})).sort((a,b)=>a.distance-b.distance);return ranked.find(t=>t.distance<=t.range)||ranked[0]||null;
}
function jfarmHouseBlocked(x,y){
 if(x<76||x>884||y<188||y>425)return true;
 for(const f of jfarm.house.furniture||[]){const d=jfarmFurnitureDef(f.itemId);if(!d||d.type==='rug'||d.type==='clock')continue;if(Math.abs(x-f.x)<d.w/2+13&&Math.abs(y-f.y)<d.h/2+13)return true;}
 return false;
}
function jfarmHouseClockAdvance(minutes){const c=jfarmCalendar();c.minute=Math.min(1320,c.minute+minutes);c.elapsed=(c.elapsed||0)+minutes*60;}
function jfarmHouseInteract(){
 if(scene!=='jfarmInterior'||jfarm.house.editMode)return;
 const t=jfarmHouseTargets();if(!t||t.distance>t.range){jfarmNotice('컴퓨터나 가구 가까이 다가가세요.');return;}
 if(t.kind==='door'){jfarmExitInterior();playSfx('button');return;}
 if(t.kind==='computer'){jfarm.house.shopFilter='beds';jfarm.house.shopScroll=0;scene='jfarmComputerShop';playSfx('button');return;}
 if(t.kind==='floorBed'||t.def?.type==='bed'){scene='jfarmHome';playSfx('button');return;}
 const type=t.def?.type,day=jfarmDayNumber(),house=jfarm.house;
 if(type==='cooker'){jfarmKitchenOpenStation(t.furniture?.uid);return;}
 if(type==='recipeBoard'){const k=jfarmKitchenEnsure();k.viewBoardUid=t.furniture?.uid;k.boardReturn='interior';k.boardPage=0;scene='jfarmRecipeBoard';jfarmSave();playSfx('button');return;}
 if(type==='fridge'){const k=jfarmKitchenEnsure();k.fridgeUid=t.furniture?.uid;scene='jfarmFridge';playSfx('button');return;}
 if(type==='wardrobe'){
  const hats=shopItems.filter(q=>q.slot==='hat'&&economy.ownedItems.includes(q.id));
  if(!hats.length){jfarmNotice('옷장에는 아직 꾸밀 모자가 없습니다. 상점에서 모자 코스튬을 먼저 얻어 보세요.');return;}
  const ids=hats.map(q=>q.id),current=equippedCosmetic('hat'),next=ids[(ids.indexOf(current)+1)%ids.length];
  if(!economy.equippedCosmetics)economy.equippedCosmetics={hat:null,aura:null,frame:null,victory:null,arena:null,title:null};economy.equippedCosmetics.hat=next;saveEconomy();jfarmNotice(`${hats.find(q=>q.id===next)?.name||'모자'} 장착 완료! 다시 상호작용하면 다음 모자로 바뀝니다.`);return;
 }
 if(type==='bookshelf'){
  if(house.readDay===day){jfarmNotice('오늘은 책을 다 읽었습니다. 내일 다시 읽을 수 있어요.');return;}
  house.readDay=day;jfarmAddXp(5);jfarmHouseClockAdvance(20);jfarmNotice('농업 지식을 읽었습니다. 농장 경험치 +5 · 20분 경과');jfarmSave();return;
 }
 if(type==='desk'){
  if(house.journalDay===day){jfarmNotice('오늘의 농장 일지는 이미 작성했습니다.');return;}
  const planted=jfarmPlantedCount(),ready=jfarmReadyCount(),cropCount=Object.values(jfarm.inventory.crops||{}).reduce((a,b)=>a+(Number(b)||0),0);
  house.journalDay=day;jfarmAddXp(4);jfarmHouseClockAdvance(15);jfarmNotice(`농장 일지 작성 · 재배 ${planted}칸 · 수확 대기 ${ready}칸 · 보관 작물 ${cropCount}개 · 경험치 +4`,5200);jfarmSave();return;
 }
 if(type==='sofa'){
  if(house.sofaRestDay!==day){house.sofaRestDay=day;house.sofaRestUses=0;}
  if((house.sofaRestUses||0)>=2){jfarmNotice('오늘은 소파에서 충분히 쉬었습니다. 내일 다시 이용하세요.');return;}
  house.sofaRestUses=(house.sofaRestUses||0)+1;jfarm.energy=Math.min(jfarm.maxEnergy||100,(Number(jfarm.energy)||0)+10);jfarmHouseClockAdvance(20);jfarmNotice('소파에 앉아 편하게 쉬었습니다. 기력 +10 · 20분 경과');jfarmSave();return;
 }
 if(type==='diningTable'){
  if(house.mealDay===day){jfarmNotice('오늘은 이미 식사를 했습니다. 내일 다시 이용하세요.');return;}
  house.mealDay=day;jfarm.energy=Math.min(jfarm.maxEnergy||100,(Number(jfarm.energy)||0)+8);jfarmHouseClockAdvance(30);jfarmNotice('식탁에서 식사를 마쳤습니다. 기력 +8 · 30분 경과');jfarmSave();return;
 }
 if(type==='television'){house.tvOn=!house.tvOn;jfarmNotice(house.tvOn?'TV를 켰습니다. 집 안에서 잠시 쉬어 가세요.':'TV를 껐습니다.');jfarmSave();return;}
 if(type==='mirror'){jfarmNotice('거울에 비친 최마래의 모습을 확인했습니다.');return;}
 if(type==='nightstand'){jfarmNotice('협탁 서랍에 농장 생활에 필요한 작은 물건들을 보관할 수 있습니다.');return;}
 if(type==='petBed'){jfarmNotice('폭신한 방석이 놓인 아늑한 공간입니다.');return;}
 if(type==='coffeeTable'){jfarmNotice('원목 테이블을 정돈했습니다.');return;}
 if(type==='chair'){
  if(house.chairUsesDay!==day){house.chairUsesDay=day;house.chairUses=0;}
  if((house.chairUses||0)>=4){jfarmNotice('오늘은 의자에서 충분히 쉬었습니다. 내일 다시 이용하세요.');return;}
  house.chairUses=(house.chairUses||0)+1;jfarm.energy=Math.min(jfarm.maxEnergy||100,(Number(jfarm.energy)||0)+7);jfarmHouseClockAdvance(25);jfarmNotice('의자에 앉아 잠시 쉬었습니다. 기력 +7 · 25분 경과');jfarmSave();return;
 }
 if(type==='rug'){
  if(house.rugRestDay===day){jfarmNotice('오늘은 러그에서 이미 휴식했습니다.');return;}
  house.rugRestDay=day;jfarm.energy=Math.min(jfarm.maxEnergy||100,(Number(jfarm.energy)||0)+5);jfarmHouseClockAdvance(15);jfarmNotice('러그 위에서 편하게 쉬었습니다. 기력 +5');jfarmSave();return;
 }
 if(type==='lamp'||type==='floorLamp'){house.lampOn=!house.lampOn;jfarmNotice(house.lampOn?'집 안 조명을 켰습니다.':'집 안 조명을 껐습니다.');jfarmSave();return;}
 if(type==='radio'){house.radioOn=!house.radioOn;jfarmNotice(house.radioOn?'라디오를 켰습니다.':'라디오를 껐습니다.');jfarmSave();return;}
 if(type==='aquarium'){const count=Number(economy.fishing?.totalCaught)||0;jfarmNotice(`작은 수조를 살펴봅니다. 지금까지 낚은 물고기 ${count}마리 · 낚시 도감에서 기록을 확인할 수 있어요.`,4500);return;}
 if(type==='clock'){jfarmNotice(`${jfarmDateText()} · ${jfarmClockText()} · 오늘의 날씨 ${jfarm.weather.kind==='rain'?'비':jfarm.weather.kind==='snow'?'눈':jfarm.weather.kind==='cloudy'?'흐림':'맑음'}`);return;}
 if(type==='plant'){
  if(house.plantWateredDay===day){jfarmNotice('오늘은 화분에 이미 물을 줬습니다.');return;}
  if(jfarm.equipped!=='watering_can'||!(jfarm.inventory.water>0)){jfarmNotice('물뿌리개를 장착하고 물을 채운 뒤 다시 와 주세요.');return;}
  jfarm.inventory.water--;house.plantWateredDay=day;jfarmAddXp(2);jfarmNotice('화분에 물을 주었습니다. 농장 경험치 +2');jfarmSave();return;
 }
 jfarmNotice('이 가구는 지금은 장식용으로 사용할 수 있습니다.');
}
function jfarmUpdate(dt){
 jfarmAnim+=dt;jfarmKitchenUpdate(dt);
 if(scene==='jfarmRecipeBox'){
  const boxState=jfarmKitchenEnsure();
  if(boxState.boxOpening){boxState.boxOpening.elapsed=Math.min(3.9,(Number(boxState.boxOpening.elapsed)||0)+dt);if(boxState.boxOpening.elapsed>=3.9)jfarmRecipeBoxFinishOpening();}
 }
 if(scene==='jfarmMap'){
  jfarmTick();
  const cal=jfarmCalendar();cal.elapsed=(cal.elapsed||0)+dt;cal.minute=Math.min(1560,cal.minute+dt*1.0);
  if(cal.minute>=1320&&!jfarm.lateNoticeShown){jfarm.lateNoticeShown=true;jfarmNotice('밤이 깊어집니다. 집으로 돌아가 하루를 마무리해 보세요.',5200);}
  const p=jfarm.player;let dx=(jfarmJoystick.x||0)+(jfarmKeys.right?1:0)-(jfarmKeys.left?1:0),dy=(jfarmJoystick.y||0)+(jfarmKeys.down?1:0)-(jfarmKeys.up?1:0),mag=Math.hypot(dx,dy);
  if(mag>1){dx/=mag;dy/=mag;}
  if(mag>.06){const speed=154;p.x=clamp(p.x+dx*speed*dt,112,778);p.y=clamp(p.y+dy*speed*dt,104,445);p.dir=dx<-.08?-1:dx>.08?1:p.dir;p.walk+=dt*8.5;}else p.walk*=Math.max(0,1-dt*10);
  if(jfarm.event)jfarm.event.x=Math.min(980,jfarm.event.x+dt*(jfarm.event.kind==='tornado'?115:170));
  if(jfarm.lastHarvest&&Date.now()-jfarm.lastHarvest.at>4800)jfarm.lastHarvest=null;
 }else if(scene==='jfarmInterior'&&!jfarm.house.editMode){
  const p=jfarm.player;let dx=(jfarmJoystick.x||0)+(jfarmKeys.right?1:0)-(jfarmKeys.left?1:0),dy=(jfarmJoystick.y||0)+(jfarmKeys.down?1:0)-(jfarmKeys.up?1:0),mag=Math.hypot(dx,dy);
  if(mag>1){dx/=mag;dy/=mag;}
  if(mag>.06){const speed=150,nx=p.x+dx*speed*dt,ny=p.y+dy*speed*dt;if(!jfarmHouseBlocked(nx,p.y))p.x=nx;if(!jfarmHouseBlocked(p.x,ny))p.y=ny;p.dir=dx<-.08?-1:dx>.08?1:p.dir;p.walk+=dt*8.5;}else p.walk*=Math.max(0,1-dt*10);
  jfarm.house.player={x:p.x,y:p.y,dir:p.dir,walk:p.walk};
 }
}
function jfarmBack(){if(scene==='jfarmRecipeBoard'&&jfarm?.kitchen?.viewRecipeId){jfarm.kitchen.viewRecipeId=null;return true;}if(['jfarmRecipeBook','jfarmRecipeBox','jfarmFoodMarket','jfarmFridge','jfarmRecipeBoard','jfarmCooking'].includes(scene)){if(scene==='jfarmCooking'||scene==='jfarmFridge')scene='jfarmInterior';else if(scene==='jfarmRecipeBoard')scene=jfarm.kitchen.boardReturn==='box'?'jfarmRecipeBox':'jfarmInterior';else if(scene==='jfarmRecipeBook')scene=jfarm.kitchen.bookReturn==='cooking'?'jfarmCooking':'jfarmRecipeBox';else if(scene==='jfarmFoodMarket')scene='jfarmMap';else{jfarmSave();title();}return true;}if(scene==='jfarmMap'){jfarmKeys={up:false,down:false,left:false,right:false};jfarmJoystick.x=jfarmJoystick.y=0;scene='jfarmZones';jfarmSave();return true;}if(scene==='jfarmComputerShop'){scene='jfarmInterior';return true;}if(scene==='jfarmInterior'){jfarmExitInterior();return true;}if(scene==='jfarmHome'){scene='jfarmInterior';return true;}if(['jfarmShop','jfarmInventory','jfarmCodex'].includes(scene)){scene='jfarmMap';jfarmSave();return true;}if(scene==='jfarmZones'){jfarmSave();title();return true;}return false;}
function jfarmPixelButton(x,y,w,h,label,fill='#315a4b',stroke='#a6d18a',size=13){
 const press=cwCanvasPressFeedback,pressed=!!(press&&press.down&&press.scene===scene&&press.x>=x&&press.x<=x+w&&press.y>=y&&press.y<=y+h);
 const oy=pressed?2:0;g.save();g.fillStyle='rgba(0,0,0,.25)';rr(x+1,y+3,w,h,7);g.fill();g.fillStyle=fill;rr(x,y+oy,w,h,7);g.fill();
 if(pressed){g.fillStyle='rgba(255,255,255,.14)';rr(x+2,y+oy+2,w-4,Math.max(3,h*.32),5);g.fill();}
 g.strokeStyle=stroke;g.lineWidth=pressed?1.1:1.5;rr(x+.5,y+oy+.5,w-1,h-1,7);g.stroke();txt(label,x+w/2,y+oy+h/2+size*.34,size,'#fff','center',900);g.restore();
}
function jfarmDrawSignatureCrop(crop,stage,x,y,scale=1){
 const st=clamp(stage|0,0,4),pal=crop.palette||['#e65a45','#ffc18c','#39824a','#9ecb6a'];
 const cropKey=String(crop.id||'').split('_').slice(1).join('_')||crop.id;
 const [fruit,light,leaf,leafLight]=pal;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);g.imageSmoothingEnabled=false;
 g.fillStyle='rgba(30,24,18,.25)';g.beginPath();g.ellipse(0,3,23,4,0,0,Math.PI*2);g.fill();
 if(st===0){g.fillStyle='#b8874a';g.fillRect(-4,-2,8,4);g.fillStyle='#f5dba0';g.fillRect(-1,-4,2,3);g.restore();return;}
 const leafShape=(lx,ly,rot,size=1)=>{
  g.save();g.translate(lx,ly);g.rotate(rot);g.scale(size,size);
  g.fillStyle='#214c31';g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(-13,-14,-23,-5);g.quadraticCurveTo(-17,7,-2,4);g.closePath();g.fill();
  g.fillStyle=leaf;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-12,-11,-20,-5);g.quadraticCurveTo(-13,5,-1,3);g.closePath();g.fill();
  g.strokeStyle=leafLight;g.lineWidth=1.5;g.beginPath();g.moveTo(-1,1);g.quadraticCurveTo(-10,-3,-17,-5);g.stroke();
  g.fillStyle='rgba(225,245,176,.55)';g.fillRect(-14,-7,4,2);g.restore();
 };
 const stem=()=>{g.strokeStyle='#356e3e';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(0,1);g.quadraticCurveTo(0,-12,1,-25);g.stroke();g.strokeStyle='#91bd68';g.lineWidth=1;g.beginPath();g.moveTo(1,-5,1,-23);g.stroke();};
 if(cropKey==='carrot'){
  stem();leafShape(-7,-20,-.52,st>=3?1:st>=2?.8:.62);leafShape(8,-22,.42,st>=3?1:st>=2?.8:.62);leafShape(0,-29,-.05,st>=3?.82:.58);
  if(st>=2){g.fillStyle='#754026';g.beginPath();g.moveTo(-8,-4);g.quadraticCurveTo(-10,4,-3,16);g.lineTo(0,20);g.lineTo(3,16);g.quadraticCurveTo(10,4,8,-4);g.closePath();g.fill();
   const gr=g.createLinearGradient(-6,-2,7,13);gr.addColorStop(0,'#ffbd58');gr.addColorStop(.52,'#f28b2d');gr.addColorStop(1,'#c95720');g.fillStyle=gr;g.beginPath();g.moveTo(-6,-3);g.quadraticCurveTo(-8,6,0,18);g.quadraticCurveTo(8,6,6,-3);g.closePath();g.fill();
   g.strokeStyle='#ffd78a';g.lineWidth=1.5;g.beginPath();g.moveTo(-3,0);g.quadraticCurveTo(-1,7,0,13);g.stroke();g.fillStyle='#ffe0a0';g.fillRect(-4,1,2,3);g.fillRect(2,7,2,2);
  }
 }else if(cropKey==='tomato'){
  stem();leafShape(-13,-19,-.72,st>=3?1:.72);leafShape(14,-22,.66,st>=3?1:.72);leafShape(-3,-29,-.28,.78);leafShape(8,-12,.35,.7);
  if(st>=2){const n=st>=4?3:st>=3?2:1,spots=n===1?[[0,-7]]:n===2?[[-10,-6],[10,-5]]:[[-12,-7],[0,-12],[12,-6]];
   for(const [fx,fy] of spots){g.fillStyle='#5c2a29';g.beginPath();g.arc(fx,fy,8.3,0,Math.PI*2);g.fill();const gr=g.createRadialGradient(fx-3,fy-4,1,fx,fy,9);gr.addColorStop(0,'#ffb0a0');gr.addColorStop(.38,'#ed5948');gr.addColorStop(1,'#ad2f2d');g.fillStyle=gr;g.beginPath();g.arc(fx,fy,7.2,0,Math.PI*2);g.fill();g.fillStyle='#387447';g.beginPath();for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*2/5;const px=fx+Math.cos(a)*7,py=fy+Math.sin(a)*7;if(!k)g.moveTo(px,py);else g.lineTo(px,py);}g.closePath();g.fill();g.fillStyle='rgba(255,241,210,.8)';g.beginPath();g.ellipse(fx-2.5,fy-3.1,2,3,-.45,0,Math.PI*2);g.fill();}
  }
 }else if(cropKey==='cabbage'){
  if(st>=2){const size=st>=4?1:st>=3?.9:.72;
   g.save();g.translate(0,-7);g.scale(size,size);
   for(const [lx,ly,rx,ry,rot,col] of [[-10,1,12,13,-.7,'#3d8247'],[10,1,12,13,.7,'#3c8247'],[-6,-8,12,14,-.35,'#5ba454'],[7,-8,12,14,.35,'#69ae58'],[0,-13,12,13,0,'#8ac46a']]){g.fillStyle='#235537';g.beginPath();g.ellipse(lx,ly,rx,ry,rot,0,Math.PI*2);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(lx,ly-1,rx-1.5,ry-1.5,rot,0,Math.PI*2);g.fill();g.strokeStyle='rgba(209,237,160,.62)';g.lineWidth=1.5;g.beginPath();g.moveTo(lx,ly+7);g.quadraticCurveTo(lx+Math.sin(rot)*4,ly, lx,ly-10);g.stroke();}
   g.fillStyle='#b4da80';g.beginPath();g.ellipse(0,-10,7,10,0,0,Math.PI*2);g.fill();g.fillStyle='#e0efad';g.beginPath();g.ellipse(-2,-14,2.2,4,-.3,0,Math.PI*2);g.fill();g.restore();
  }else{leafShape(-7,-12,-.65,.65);leafShape(7,-14,.65,.65);}
 }else if(cropKey==='corn'){
  for(let stalk=-1;stalk<=1;stalk+=2){const sx=stalk*9;g.strokeStyle='#2a6239';g.lineWidth=4;g.beginPath();g.moveTo(sx,2);g.quadraticCurveTo(sx-2,-14,sx,-30);g.stroke();g.strokeStyle='#7bad53';g.lineWidth=2;g.beginPath();g.moveTo(sx,-1);g.lineTo(sx,-27);g.stroke();
   for(let side=-1;side<=1;side+=2){g.fillStyle='#285c37';g.beginPath();g.moveTo(sx,-8);g.quadraticCurveTo(sx+side*17,-17,sx+side*25,-11);g.quadraticCurveTo(sx+side*14,-3,sx,-5);g.closePath();g.fill();g.fillStyle=leaf;g.beginPath();g.moveTo(sx,-8);g.quadraticCurveTo(sx+side*15,-16,sx+side*22,-11);g.quadraticCurveTo(sx+side*12,-5,sx,-5);g.closePath();g.fill();}
   if(st>=2){g.save();g.translate(sx+stalk*5,-9);g.rotate(stalk*.16);g.fillStyle='#3c6736';g.beginPath();g.ellipse(0,0,6,13,.16,0,Math.PI*2);g.fill();g.fillStyle='#9cbb48';g.beginPath();g.ellipse(0,-1,4.5,11,.16,0,Math.PI*2);g.fill();g.fillStyle='#f6cf55';for(let k=0;k<5;k++)for(let q=0;q<2;q++)g.fillRect(-2+q*3,-8+k*3,2,2);g.fillStyle='#fff0a4';g.fillRect(-2,-7,2,3);g.restore();}
  }
 }else if(cropKey==='eggplant'){
  stem();leafShape(-14,-20,-.62,st>=3?1:.7);leafShape(13,-20,.6,st>=3?1:.7);leafShape(0,-29,0,.72);
  if(st>=2){const count=st>=4?3:st>=3?2:1,places=count===1?[[0,-7,0]]:count===2?[[-10,-6,-.32],[10,-7,.32]]:[[-13,-7,-.32],[0,-12,0],[13,-7,.32]];
   for(const [fx,fy,rot] of places){g.save();g.translate(fx,fy);g.rotate(rot);g.fillStyle='#34263f';g.beginPath();g.moveTo(-5,-9);g.quadraticCurveTo(-10,-1,-5,8);g.quadraticCurveTo(0,15,5,8);g.quadraticCurveTo(10,-1,5,-9);g.closePath();g.fill();const gr=g.createLinearGradient(-5,-8,6,9);gr.addColorStop(0,'#d9a6ef');gr.addColorStop(.32,'#9e55bd');gr.addColorStop(1,'#532a78');g.fillStyle=gr;g.beginPath();g.moveTo(-4,-9);g.quadraticCurveTo(-8,0,-4,8);g.quadraticCurveTo(0,13,4,8);g.quadraticCurveTo(8,0,4,-9);g.closePath();g.fill();g.fillStyle='#3c8047';g.beginPath();g.moveTo(0,-9);g.lineTo(-7,-14);g.lineTo(-3,-13);g.lineTo(0,-18);g.lineTo(3,-13);g.lineTo(7,-14);g.lineTo(2,-8);g.closePath();g.fill();g.strokeStyle='#9fcb72';g.lineWidth=1;g.beginPath();g.moveTo(0,-12);g.lineTo(0,-17);g.stroke();g.fillStyle='rgba(255,233,255,.65)';g.beginPath();g.ellipse(-2,-3,1.7,4,-.2,0,Math.PI*2);g.fill();g.restore();}
  }
 }else{
  stem();leafShape(-10,-17,-.55,.72);leafShape(10,-19,.48,.72);
 }
 g.restore();
}
function jfarmDrawRichGenericCrop(crop,stage,x,y,scale=1){
 const st=clamp(stage|0,0,4),pal=crop.palette||['#d85a45','#ffc18c','#397e4b','#9dcc69'];
 const [fruit,light,leaf,leafLight]=pal,form=crop.form||'fruit';
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);g.imageSmoothingEnabled=false;
 g.fillStyle='rgba(28,22,15,.28)';g.beginPath();g.ellipse(0,3,22,4,0,0,Math.PI*2);g.fill();
 if(st===0){g.fillStyle='#6a432b';g.beginPath();g.ellipse(0,0,8,3,0,0,Math.PI*2);g.fill();g.fillStyle='#d6a86d';g.fillRect(-2,-3,4,2);g.restore();return;}
 const drawLeaf=(lx,ly,angle,size=1)=>{
  g.save();g.translate(lx,ly);g.rotate(angle);g.scale(size,size);
  g.fillStyle='#214b30';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-6,-14,-22,-12);g.quadraticCurveTo(-22,-2,-13,4);g.quadraticCurveTo(-5,6,0,0);g.closePath();g.fill();
  const grad=g.createLinearGradient(-18,-13,0,5);grad.addColorStop(0,leafLight);grad.addColorStop(.48,leaf);grad.addColorStop(1,'#285d38');
  g.fillStyle=grad;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-6,-12,-19,-10);g.quadraticCurveTo(-19,-2,-12,2);g.quadraticCurveTo(-5,4,0,0);g.closePath();g.fill();
  g.strokeStyle='rgba(211,239,160,.82)';g.lineWidth=1.15;g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(-8,-4,-17,-9);g.stroke();
  g.strokeStyle='rgba(37,83,47,.55)';g.lineWidth=.7;g.beginPath();g.moveTo(-8,-4);g.lineTo(-13,-3);g.moveTo(-12,-7);g.lineTo(-16,-6);g.stroke();
  g.fillStyle='rgba(255,255,220,.35)';g.beginPath();g.ellipse(-13,-8,3,1.4,-.35,0,Math.PI*2);g.fill();g.restore();
 };
 const drawFruit=(fx,fy,kind='round',r=8)=>{
  g.save();g.translate(fx,fy);
  let grad=g.createRadialGradient(-r*.35,-r*.45,1,0,0,r*1.35);grad.addColorStop(0,light);grad.addColorStop(.32,fruit);grad.addColorStop(1,'#392b29');
  g.fillStyle='#382821';g.beginPath();
  if(kind==='long'){g.ellipse(0,0,r*.72,r*1.25,-.12,0,Math.PI*2);}else if(kind==='pear'){g.moveTo(0,-r);g.bezierCurveTo(r*.95,-r*.7,r*.7,r*.3,0,r*1.12);g.bezierCurveTo(-r*.8,r*.45,-r*.9,-r*.45,0,-r);}else if(kind==='cluster'){g.arc(-r*.32,0,r*.72,0,Math.PI*2);g.arc(r*.35,-r*.25,r*.7,0,Math.PI*2);g.arc(r*.28,r*.4,r*.62,0,Math.PI*2);}else{g.ellipse(0,0,r,r*.9,0,0,Math.PI*2);}g.fill();
  g.fillStyle=grad;g.beginPath();
  if(kind==='long'){g.ellipse(0,0,r*.62,r*1.12,-.12,0,Math.PI*2);}else if(kind==='pear'){g.moveTo(0,-r*.9);g.bezierCurveTo(r*.78,-r*.62,r*.58,r*.25,0,r*.96);g.bezierCurveTo(-r*.7,r*.4,-r*.74,-r*.42,0,-r*.9);}else if(kind==='cluster'){g.arc(-r*.32,0,r*.6,0,Math.PI*2);g.arc(r*.35,-r*.25,r*.58,0,Math.PI*2);g.arc(r*.28,r*.4,r*.5,0,Math.PI*2);}else{g.ellipse(0,0,r*.88,r*.8,0,0,Math.PI*2);}g.fill();
  g.fillStyle='#2d6b3b';g.beginPath();g.moveTo(0,-r*.72);g.lineTo(-r*.55,-r*1.05);g.lineTo(-r*.18,-r*.95);g.lineTo(r*.18,-r*1.12);g.lineTo(r*.55,-r*.82);g.lineTo(r*.1,-r*.62);g.closePath();g.fill();
  g.fillStyle='rgba(255,245,216,.74)';g.beginPath();g.ellipse(-r*.28,-r*.32,Math.max(1.2,r*.19),Math.max(2,r*.32),-.45,0,Math.PI*2);g.fill();
  g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=.7;g.beginPath();g.arc(-r*.1,-r*.12,r*.67,-2.4,-1.25);g.stroke();g.restore();
 };
 g.strokeStyle='#315d39';g.lineWidth=3.1;g.lineCap='round';g.beginPath();g.moveTo(0,2);g.quadraticCurveTo(-1,-12,0,-24);g.stroke();g.strokeStyle='#a4cb70';g.lineWidth=1.1;g.beginPath();g.moveTo(1,-4);g.lineTo(1,-21);g.stroke();
 const leafScale=st===1?.58:st===2?.75:st===3?.91:1;
 drawLeaf(-4,-18,-.55,leafScale);drawLeaf(5,-19,.52,leafScale);drawLeaf(-8,-10,-1.02,leafScale*.75);drawLeaf(9,-12,.94,leafScale*.75);
 if(st>=2){
  if(form==='grain'||form==='pod'){
   for(let i=-1;i<=1;i++){const bx=i*9;g.strokeStyle='#2c6139';g.lineWidth=2;g.beginPath();g.moveTo(bx,0);g.lineTo(bx-1,-24);g.stroke();drawLeaf(bx-5,-13,-.6,.55);drawLeaf(bx+4,-17,.65,.55);if(form==='grain'){g.fillStyle=fruit;g.strokeStyle='#684d2d';g.lineWidth=.8;g.beginPath();g.ellipse(bx,-28,3.7,8,-.12,0,Math.PI*2);g.fill();g.stroke();g.fillStyle=light;for(let k=0;k<4;k++)g.fillRect(bx-1,-33+k*4,2,2);}else{drawFruit(bx,-14,'long',4.6);}}
  }else if(form==='leaf'||form==='flower'){
   for(let i=0;i<7;i++){const a=i*Math.PI*2/7;drawLeaf(Math.cos(a)*7,-12+Math.sin(a)*4,a+.3,.58);}
   if(form==='flower'&&st>=3){for(let i=0;i<6;i++){const a=i*Math.PI/3;g.fillStyle=i%2?'#fff0d4':light;g.beginPath();g.ellipse(Math.cos(a)*5,-31+Math.sin(a)*5,3.2,5,a,0,Math.PI*2);g.fill();}g.fillStyle='#e7bd4f';g.beginPath();g.arc(0,-31,3.5,0,Math.PI*2);g.fill();}
   else drawFruit(0,-13,'round',5.5);
  }else if(form==='root'||form==='tuber'||form==='bulb'){
   const kind=form==='tuber'?'pear':form==='bulb'?'round':'long';drawFruit(0,3,kind,st>=4?10:8);
   if(form==='root'){g.strokeStyle='rgba(255,218,145,.8)';g.lineWidth=1;g.beginPath();g.moveTo(-1,7);g.lineTo(1,14);g.stroke();}
  }else{
   const count=st>=4?4:st>=3?3:1;
   const positions=count===1?[[0,-8]]:count===3?[[-9,-7],[0,-14],[9,-7]]:[[-9,-7],[9,-8],[0,-15],[0,-2]];
   positions.forEach(([fx,fy],i)=>drawFruit(fx,fy,form==='berry'?'cluster':form==='vine'&&crop.name.includes('수박')?'round':form==='vine'?'pear':form==='pod'?'long':'round',form==='berry'?5.7:6.8));
  }
 }
 g.restore();
}
function jfarmDrawPixelCrop(crop,stage,x,y,scale=1){
 if(!crop)return;
 const cropKey=String(crop.id||'').split('_').slice(1).join('_')||crop.id;
 if(['carrot','tomato','cabbage','corn','eggplant'].includes(cropKey)){jfarmDrawSignatureCrop(crop,stage,x,y,scale);return;}
 jfarmDrawRichGenericCrop(crop,stage,x,y,scale);return;
 const [fruit,light,leaf,leafLight]=crop.palette,st=Math.max(0,Math.min(4,stage|0));
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);g.imageSmoothingEnabled=false;
 // Pixel-grid ground shadow and short stem.
 g.fillStyle='rgba(34,23,16,.24)';g.fillRect(-19,2,38,4);
 g.fillStyle='#315f37';g.fillRect(-2,-13,4,17);g.fillStyle='#75a64c';g.fillRect(-1,-12,2,9);
 const drawLeaf=(cx,cy,flip=1,size=1)=>{
  g.fillStyle='#1f5635';g.fillRect(cx-7*size,cy-2*size,14*size,5*size);
  g.fillRect(cx-4*size,cy-5*size,9*size,4*size);g.fillRect(cx-10*size,cy,5*size,3*size);g.fillRect(cx+5*size,cy,5*size,3*size);
  g.fillStyle=leafLight;g.fillRect(cx-4*size,cy-3*size,8*size,2*size);g.fillRect(cx-8*size,cy,4*size,2*size);g.fillRect(cx+4*size,cy,4*size,2*size);
 };
 if(st===0){g.fillStyle='#8a6239';g.fillRect(-4,-2,8,4);g.fillStyle='#f1d89c';g.fillRect(-1,-4,2,3);}
 else{
  const size=st===1?.55:st===2?.76:st===3?.92:1;
  drawLeaf(-10,-9,1,size);drawLeaf(10,-12,-1,size);drawLeaf(-6,-19,1,size*.8);drawLeaf(7,-22,-1,size*.8);
  if(st>=2){drawLeaf(-13,-1,1,size*.65);drawLeaf(13,-2,-1,size*.65);}
  // Crop-specific harvest silhouettes, with dark outlines and light-facing pixels.
  const form=crop.form||'fruit';
  if(st>=2){
   if(form==='root'){
    g.fillStyle='#315f37';g.fillRect(-5,-2,10,4);g.fillStyle='#3b2b20';g.fillRect(-5,1,10,15);
    g.fillStyle=fruit;g.fillRect(-4,1,8,12);g.fillRect(-2,12,4,4);g.fillStyle=light;g.fillRect(-2,3,2,8);g.fillRect(-4,2,2,3);
   }else if(form==='tuber'){
    g.fillStyle='#3b2b20';g.fillRect(-10,0,20,13);g.fillRect(-7,-2,14,17);g.fillStyle=fruit;g.fillRect(-8,1,16,11);g.fillRect(-5,-1,11,15);g.fillStyle=light;g.fillRect(-5,2,4,4);g.fillRect(3,8,3,2);
   }else if(form==='leaf'||form==='flower'){
    for(let k=0;k<7;k++){const a=k*Math.PI*2/7,xx=Math.round(Math.cos(a)*8),yy=Math.round(-9+Math.sin(a)*5);g.fillStyle='#255a35';g.fillRect(xx-5,yy-4,10,8);g.fillStyle=k%2?leaf:'#3e8c50';g.fillRect(xx-4,yy-3,8,6);g.fillStyle=leafLight;g.fillRect(xx-2,yy-2,4,2);}
    g.fillStyle=fruit;g.fillRect(-3,-11,6,5);g.fillStyle=light;g.fillRect(-2,-10,2,2);
    if(form==='flower'&&st>=3){for(let k=0;k<5;k++){const a=k*Math.PI*2/5,xx=Math.round(Math.cos(a)*5),yy=Math.round(-17+Math.sin(a)*4);g.fillStyle=light;g.fillRect(xx-2,yy-2,4,4);}g.fillStyle=fruit;g.fillRect(-2,-19,4,4);}
   }else if(form==='grain'||form==='pod'){
    for(let k=-1;k<=1;k++){const xx=k*8;g.fillStyle='#2d693d';g.fillRect(xx-1,-20,3,24);g.fillStyle=leaf;g.fillRect(xx-6,-10,6,3);g.fillRect(xx+1,-14,6,3);if(form==='grain'){g.fillStyle=fruit;g.fillRect(xx-3,-29,7,13);g.fillStyle=light;for(let q=0;q<4;q++)g.fillRect(xx-1,-28+q*3,3,2);}else{g.fillStyle=fruit;g.fillRect(xx-3,-16,7,7);g.fillStyle=light;g.fillRect(xx-1,-14,3,3);}}
   }else if(form==='bulb'){
    g.fillStyle=fruit;g.fillRect(-8,-1,16,13);g.fillRect(-5,-4,10,18);g.fillStyle=light;g.fillRect(-4,1,3,7);g.fillStyle='#3b7540';g.fillRect(-1,-12,3,10);g.fillRect(-7,-14,3,7);
   }else{
    const fruitCount=st>=4?4:2;
    for(let i=0;i<fruitCount;i++){
     const fx=(i%2?1:-1)*(7+(i%3)*2),fy=-10-Math.floor(i/2)*8;
     if(form==='berry'){
      g.fillStyle='#46283a';g.fillRect(fx-5,fy-5,10,12);g.fillStyle=fruit;g.fillRect(fx-4,fy-4,8,10);g.fillRect(fx-2,fy+5,4,3);g.fillStyle=light;g.fillRect(fx-2,fy-3,3,2);g.fillStyle='#f7e3b0';g.fillRect(fx+1,fy+1,1,1);
     }else if(form==='vine'&&crop.name.includes('수박')){
      g.fillStyle='#285a38';g.fillRect(fx-9,fy-6,18,13);g.fillStyle=fruit;g.fillRect(fx-7,fy-5,14,10);g.fillStyle='#e9e2a7';g.fillRect(fx-4,fy-4,2,8);g.fillRect(fx+3,fy-4,2,8);
     }else if(form==='fruit'){
      g.fillStyle='#4b2b27';g.fillRect(fx-7,fy-7,14,14);g.fillRect(fx-5,fy-9,10,18);g.fillStyle=fruit;g.fillRect(fx-6,fy-6,12,12);g.fillRect(fx-4,fy-8,8,16);g.fillStyle=light;g.fillRect(fx-3,fy-5,3,5);g.fillStyle='#326b3c';g.fillRect(fx-1,fy-11,3,3);
     }else{
      g.fillStyle='#432d3b';g.fillRect(fx-6,fy-8,12,18);g.fillStyle=fruit;g.fillRect(fx-5,fy-7,10,16);g.fillRect(fx-3,fy+8,6,3);g.fillStyle=light;g.fillRect(fx-3,fy-4,2,6);g.fillStyle='#387444';g.fillRect(fx-2,fy-11,4,4);
     }
    }
   }
  }
 }
 g.restore();
}
function jfarmGetCropSprite(crop,stage){
 if(!crop)return null;
 const key=`${crop.id}:${stage|0}`;let sprite=jfarmCropSpriteCache.get(key);if(sprite)return sprite;
 const canvas=document.createElement('canvas');canvas.width=86;canvas.height=50;
 const screenContext=g;g=canvas.getContext('2d');
 try{
  const cropKey=String(crop.id||'').split('_').slice(1).join('_')||crop.id;
  if(['carrot','tomato','cabbage','corn','eggplant'].includes(cropKey))jfarmDrawPixelCrop(crop,stage,43,31,stage>=3?.9:stage===2?.79:.66);
  else jfarmDrawPixelCrop(crop,stage,43,44,stage>=3?1.02:stage===2?.91:.78);
 }finally{g=screenContext;}
 if(jfarmCropSpriteCache.size>320)jfarmCropSpriteCache.clear();jfarmCropSpriteCache.set(key,canvas);return canvas;
}
function jfarmDrawToolArt(id){
 g.save();g.translate(32,32);g.imageSmoothingEnabled=false;g.lineJoin='round';g.lineCap='round';
 const wood='#80522f',woodHi='#d4a06a',metal='#aab9c2',metalHi='#eef4e9',dark='#34281f';
 const path=(pts,fill,stroke=dark,width=2)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}};
 if(id==='hoe'){
  g.strokeStyle='#4c3022';g.lineWidth=9;g.beginPath();g.moveTo(8,25);g.lineTo(-1,-16);g.stroke();g.strokeStyle=wood;g.lineWidth=6;g.beginPath();g.moveTo(7,23);g.lineTo(-2,-15);g.stroke();g.strokeStyle=woodHi;g.lineWidth=1.3;g.beginPath();g.moveTo(5,16);g.lineTo(-2,-12);g.stroke();
  path([[-20,-17],[-7,-20],[15,-17],[15,-11],[-8,-10],[-20,-7]],'#485b60','#25343b',2.5);
  path([[-19,-17],[-7,-19],[13,-16],[11,-13],[-8,-13],[-18,-10]],metalHi,'#d9e4de',1);g.fillStyle='#d3a66b';g.fillRect(-2,-17,3,5);
 }else if(id==='watering_can'){
  g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(0,23,21,4,0,0,Math.PI*2);g.fill();
  g.strokeStyle='#355e6c';g.lineWidth=5;g.beginPath();g.moveTo(-7,-12);g.bezierCurveTo(-6,-27,15,-27,16,-10);g.stroke();g.strokeStyle='#a7d0d3';g.lineWidth=2;g.beginPath();g.moveTo(-6,-12);g.bezierCurveTo(-5,-23,12,-23,13,-10);g.stroke();
  path([[-16,-7],[8,-7],[16,-1],[15,16],[9,22],[-14,22],[-19,15],[-19,-1]],'#376c83','#253a43',2.4);
  const body=g.createLinearGradient(-15,-4,12,17);body.addColorStop(0,'#d1eef0');body.addColorStop(.25,'#75b1c1');body.addColorStop(.7,'#43859a');body.addColorStop(1,'#28566c');g.fillStyle=body;g.beginPath();g.moveTo(-14,-5);g.lineTo(7,-5);g.lineTo(13,0);g.lineTo(12,15);g.lineTo(8,19);g.lineTo(-13,19);g.lineTo(-16,14);g.closePath();g.fill();
  path([[7,-8],[22,-15],[27,-12],[12,-2]],'#668d9a','#294451',2);g.fillStyle=metalHi;g.fillRect(19,-16,6,3);g.fillStyle='#d9f4e8';g.fillRect(-10,-1,4,12);g.fillStyle='#2b5367';g.fillRect(2,3,3,12);g.fillStyle='#e0c38b';g.fillRect(-10,20,18,2);
 }else if(id==='sickle'){
  g.strokeStyle='#3d2b22';g.lineWidth=9;g.beginPath();g.moveTo(1,25);g.lineTo(-4,-2);g.stroke();g.strokeStyle=wood;g.lineWidth=6;g.beginPath();g.moveTo(1,23);g.lineTo(-4,-1);g.stroke();g.strokeStyle=woodHi;g.lineWidth=1.3;g.beginPath();g.moveTo(0,18);g.lineTo(-3,1);g.stroke();
  g.strokeStyle='#303c42';g.lineWidth=8;g.beginPath();g.moveTo(-5,-3);g.quadraticCurveTo(11,-24,27,-22);g.quadraticCurveTo(19,-1,0,4);g.stroke();
  const blade=g.createLinearGradient(-3,-18,20,-3);blade.addColorStop(0,'#eff4e9');blade.addColorStop(.42,'#b9cbd0');blade.addColorStop(1,'#637985');g.strokeStyle=blade;g.lineWidth=4.5;g.beginPath();g.moveTo(-4,-4);g.quadraticCurveTo(10,-21,24,-20);g.quadraticCurveTo(17,-5,1,1);g.stroke();g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.moveTo(2,-6);g.quadraticCurveTo(13,-17,21,-18);g.stroke();
 }else if(id==='sprayer'||id==='pesticide'){
  path([[-12,-14],[8,-14],[13,-8],[13,17],[7,22],[-12,20],[-16,15],[-15,-8]],'#315f46','#203b31',2.4);
  const tank=g.createLinearGradient(-13,-12,13,11);tank.addColorStop(0,'#b5e4a5');tank.addColorStop(.26,'#6eaf70');tank.addColorStop(.7,'#3f8a5b');tank.addColorStop(1,'#28533c');g.fillStyle=tank;g.beginPath();g.moveTo(-11,-12);g.lineTo(7,-12);g.lineTo(11,-7);g.lineTo(10,14);g.lineTo(6,18);g.lineTo(-10,17);g.lineTo(-13,13);g.closePath();g.fill();
  g.fillStyle='#d6e6c2';g.fillRect(-5,-21,11,7);g.fillStyle='#7a5737';g.fillRect(-7,-23,15,3);g.strokeStyle='#c6d7cf';g.lineWidth=2.5;g.beginPath();g.moveTo(9,-7);g.lineTo(20,-15);g.lineTo(26,-15);g.stroke();g.strokeStyle='#6c7b7a';g.lineWidth=5;g.beginPath();g.arc(-17,-4,6,Math.PI*.55,Math.PI*1.65);g.stroke();g.strokeStyle='#d5e6cc';g.lineWidth=1.2;g.beginPath();g.moveTo(-8,-6);g.lineTo(-8,11);g.stroke();g.fillStyle='#f4edbd';g.fillRect(-5,3,10,7);g.fillStyle='#47794e';g.fillRect(-3,5,6,3);
 }else if(id==='field_clearer'){
  g.strokeStyle='#3b2c23';g.lineWidth=9;g.beginPath();g.moveTo(4,25);g.lineTo(-3,-12);g.stroke();g.strokeStyle=wood;g.lineWidth=6;g.beginPath();g.moveTo(4,24);g.lineTo(-3,-12);g.stroke();g.strokeStyle=woodHi;g.lineWidth=1.2;g.beginPath();g.moveTo(2,17);g.lineTo(-3,-9);g.stroke();
  path([[-19,-16],[-7,-19],[15,-16],[12,-8],[-10,-7],[-20,-5]],'#9aaeb5','#34434a',2.5);g.fillStyle='#e5edf0';g.beginPath();g.moveTo(-17,-15);g.lineTo(12,-14);g.lineTo(8,-10);g.lineTo(-12,-9);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.moveTo(-12,-14);g.lineTo(7,-13);g.stroke();
 }else if(id==='scarecrow'){
  g.strokeStyle='#5c3e2b';g.lineWidth=6;g.beginPath();g.moveTo(0,-1);g.lineTo(0,26);g.moveTo(-20,-4);g.lineTo(20,-4);g.stroke();g.strokeStyle=woodHi;g.lineWidth=2;g.beginPath();g.moveTo(-18,-5);g.lineTo(18,-5);g.stroke();
  path([[-10,-20],[10,-20],[13,-4],[8,9],[-8,9],[-13,-4]],'#b78a51','#65452c',2.2);g.fillStyle='#dcb87a';g.fillRect(-7,-16,14,3);g.fillStyle='#26362c';g.fillRect(-5,-8,3,3);g.fillRect(3,-8,3,3);g.strokeStyle='#7b4b32';g.lineWidth=1.5;g.beginPath();g.arc(0,-3,4,.2,Math.PI-.2);g.stroke();
  g.fillStyle='#6e8a56';g.fillRect(-14,1,28,6);g.fillStyle='#c6d69c';g.fillRect(-9,2,5,3);g.fillRect(4,2,5,3);g.fillStyle='#d7aa6b';g.fillRect(-19,-2,8,3);g.fillRect(11,-2,8,3);
 }else if(id.startsWith('seed:')){
  path([[-16,-20],[16,-20],[16,21],[-16,21]],'#e6d4a6','#795b3c',2.3);path([[-16,-20],[0,-25],[16,-20],[12,-13],[-12,-13]],'#f5e6c2','#94724e',1.8);
  g.fillStyle='#c49a63';g.fillRect(-11,-9,22,24);g.fillStyle='#f3e4c0';g.fillRect(-9,-7,18,20);g.strokeStyle='#c6a06b';g.lineWidth=1;g.strokeRect(-9,-7,18,20);
  const crop=jfarmCropById(id.slice(5));const pal=crop?.palette||['#76a74d','#d9bd78','#3c7b47','#a7cb6a'];
  g.fillStyle=pal[2];g.beginPath();g.moveTo(0,7);g.quadraticCurveTo(-13,-7,-10,-11);g.quadraticCurveTo(-2,-13,0,-3);g.quadraticCurveTo(5,-16,12,-10);g.quadraticCurveTo(12,-1,0,7);g.fill();g.fillStyle=pal[3];g.fillRect(-1,-7,3,10);g.fillStyle='#9c774b';g.fillRect(-5,15,10,2);g.fillStyle='#f8e9c8';g.fillRect(10,-18,3,3);
 }else{
  g.fillStyle='#6b5338';g.fillRect(-12,-12,24,24);g.fillStyle='#d7ba83';g.fillRect(-8,-8,16,16);g.fillStyle='#547e4d';g.fillRect(-3,-3,6,9);
 }
 g.restore();
}
function jfarmDrawTool(id,x,y,scale=1){
 if(!id)return;
 let sprite=jfarmToolSpriteCache.get(id);
 if(!sprite){const screenContext=g,canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;g=canvas.getContext('2d');try{jfarmDrawToolArt(id);}finally{g=screenContext;}sprite=canvas;if(jfarmToolSpriteCache.size>80)jfarmToolSpriteCache.clear();jfarmToolSpriteCache.set(id,sprite);}
 const size=48*scale;g.drawImage(sprite,x-size/2,y-size/2,size,size);
}
// The held item is derived from the actual inventory selection. No farm weapon is hard-coded.
function jfarmDrawHeldItem(id,dir=1,walk=0){
 if(!id)return;
 const facing=dir<0?-1:1;
 g.save();
 g.translate(facing*11,-4+Math.sin(walk*2.2)*.45);
 if(facing<0)g.scale(-1,1);
 // A small hand/arm connects the selected object to Ma-rae's circular battle body.
 g.strokeStyle='#f5d7bd';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(-1,1);g.lineTo(7,1);g.stroke();
 if(id.startsWith('seed:')){
  g.rotate(-.10);jfarmDrawTool(id,13,-1,.78);
 }else{
  const angle=id==='hoe'?-0.48:id==='sickle'?-0.62:id==='watering_can'?-0.12:id==='sprayer'?-0.18:id==='field_clearer'?-0.38:id==='scarecrow'?-0.05:0;
  g.rotate(angle);jfarmDrawTool(id,13,0,.76);
 }
 // Grip highlight keeps the held item attached to the hand rather than floating beside it.
 g.fillStyle='#f6dfc7';g.fillRect(4,-1,5,4);g.fillStyle='#d6a98d';g.fillRect(7,0,2,2);
 g.restore();
}
function jfarmDrawMaRaeFigure(x,y,scale=1,dir=1,walk=0,showHeldItem=true){
 g.save();g.translate(Math.round(x),Math.round(y+Math.sin(walk)*.65*scale));g.scale(scale,scale);
 g.fillStyle='rgba(12,25,20,.28)';g.beginPath();g.ellipse(0,13,22,7,0,0,Math.PI*2);g.fill();
 // Match Ma-rae's battle appearance: same yellow round body, outline and skin-tone head.
 g.fillStyle=colors[2];g.beginPath();g.arc(0,0,18,0,Math.PI*2);g.fill();
 g.strokeStyle='#e9f1f8';g.lineWidth=3;g.stroke();
 g.fillStyle='#f5d7bd';g.beginPath();g.arc(0,-23,11,0,Math.PI*2);g.fill();
 // Reuse the same cosmetic hat shown in battle.
 drawCosmeticHatAt(0,-36,equippedCosmetic('hat'),.82);
 // The farm character holds only the object currently selected in the inventory.
 // Empty hands are shown when no tool/seed is equipped.
 if(showHeldItem&&typeof jfarm!=='undefined')jfarmDrawHeldItem(jfarm.equipped,dir,walk);
 g.restore();
}
function jfarmDrawPlayer(){
 const p=jfarm.player;
 jfarmDrawMaRaeFigure(Math.round(p.x),Math.round(p.y),1,p.dir,p.walk,true);
}
function jfarmDrawZoneSelect(){const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#b5d58f');bg.addColorStop(.55,'#709d5c');bg.addColorStop(1,'#345b42');g.fillStyle=bg;g.fillRect(0,0,W,H);for(let i=0;i<40;i++){const x=(i*139)%960,y=(i*83)%540;g.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(28,76,47,.08)';g.fillRect(x,y,3,3);}g.fillStyle='rgba(18,37,29,.88)';rr(18,12,924,516,18);g.fill();g.strokeStyle='#d4c18b';g.lineWidth=2;rr(18,12,924,516,18);g.stroke();jfarmPixelButton(30,22,135,38,'← 메인 화면','#344d3d','#bad59b',13);txt('J FARM',480,55,13,'#d9efc1','center',950);txt('농장 선택',480,103,34,'#fff7e4','center',1000);txt('초급부터 시작해 농장 레벨과 J코인을 모아 새로운 농장을 개방하세요.',480,132,13,'#d0e2c6','center',650);jfarmZoneDefs.forEach((z,i)=>{const x=65+i*285,unlocked=jfarm.unlockedZones.includes(z.id),can=jfarm.farmLevel>=z.level&&economy.coins>=z.cost;g.fillStyle='rgba(23,49,38,.94)';rr(x,170,255,276,16);g.fill();g.strokeStyle=unlocked?'#c5e59d':can?'#dbbe70':'#667c6b';g.lineWidth=2;rr(x,170,255,276,16);g.stroke();g.save();rr(x+12,183,231,118,10);g.clip();g.fillStyle=z.bg;g.fillRect(x+12,183,231,118);for(let k=0;k<7;k++){g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+24+k*31,194,17,17);}g.fillStyle=z.land;for(let k=0;k<3;k++)g.fillRect(x+30+k*68,251,54,28);g.fillStyle='#4f7b4b';for(let k=0;k<3;k++)g.fillRect(x+36+k*68,247,42,6);g.restore();txt(z.name,x+127,336,22,'#f8f5e7','center',950);txt(z.sub,x+127,359,10,'#c3d3c3','center',650);txt(`해금 조건 · 농장 Lv.${z.level}`,x+127,388,10,'#b6cdb8','center',700);txt(z.cost?`${z.cost.toLocaleString('ko-KR')}J`:'무료 입장',x+127,407,13,'#f3d58f','center',900);jfarmPixelButton(x+26,414,203,25,unlocked?'농장 입장':can?'구매하고 입장':'잠김',unlocked?'#3b7951':can?'#806438':'#46564b',unlocked?'#a9e6ad':'#e0cb8f',12);});txt(`보유 J코인 ${economy.coins.toLocaleString('ko-KR')}J  ·  농장 Lv.${jfarm.farmLevel}`,480,490,15,'#f2d89c','center',900);}
function jfarmDrawBuilding(x,y,label,color='#b9814d'){g.save();g.translate(Math.round(x),Math.round(y));g.imageSmoothingEnabled=false;g.fillStyle='rgba(15,29,23,.25)';g.beginPath();g.ellipse(0,31,64,13,0,0,Math.PI*2);g.fill();g.fillStyle='#b99a71';g.fillRect(-48,-8,96,43);g.fillStyle='#e6d4ab';g.fillRect(-44,-13,88,47);g.fillStyle='#b58a58';g.fillRect(-44,26,88,8);g.fillStyle='#79543a';g.fillRect(-13,6,26,28);g.fillStyle='#d8b47d';g.fillRect(-10,9,20,25);g.fillStyle='#493626';g.fillRect(-7,14,14,20);g.fillStyle='#86bfcc';g.fillRect(-37,1,18,18);g.fillRect(19,1,18,18);g.fillStyle='#f4e5b9';g.fillRect(-40,-2,24,3);g.fillRect(16,-2,24,3);g.fillRect(-30,0,3,20);g.fillRect(24,0,3,20);g.fillRect(-40,7,24,3);g.fillRect(16,7,24,3);g.fillStyle=color;g.beginPath();g.moveTo(-58,-12);g.lineTo(-2,-49);g.lineTo(58,-12);g.lineTo(54,-4);g.lineTo(-54,-4);g.closePath();g.fill();g.fillStyle='#6e4935';g.beginPath();g.moveTo(-58,-12);g.lineTo(-2,-49);g.lineTo(58,-12);g.lineTo(53,-18);g.lineTo(-2,-54);g.lineTo(-62,-18);g.closePath();g.fill();g.fillStyle='#d9ad68';g.fillRect(-56,-14,112,5);for(let row=0;row<3;row++){const yy=-28+row*7;g.fillStyle=row%2?'rgba(255,222,153,.36)':'rgba(45,35,29,.22)';for(let col=0;col<7;col++)g.fillRect(-42+col*13+(row%2)*5,yy,8,2);}g.fillStyle='#f5dfae';rr(-45,-1,90,7,2);g.fill();g.strokeStyle='#8a633f';g.lineWidth=1;rr(-45,-1,90,7,2);g.stroke();txt(label,0,5,7.5,'#6d4b31','center',950);g.fillStyle='#f5d77d';g.fillRect(-48,5,4,7);g.fillRect(44,5,4,7);g.restore();}
function jfarmDrawWell(x,y){g.save();g.translate(x,y);g.imageSmoothingEnabled=false;g.fillStyle='rgba(16,28,20,.25)';g.beginPath();g.ellipse(0,24,38,10,0,0,Math.PI*2);g.fill();g.fillStyle='#6c5743';g.fillRect(-30,-5,60,30);g.fillStyle='#c4bba1';g.fillRect(-27,-4,54,25);g.fillStyle='#8d8976';g.fillRect(-23,1,46,19);g.fillStyle='#3e8795';g.fillRect(-19,5,38,13);g.fillStyle='rgba(180,230,225,.55)';g.fillRect(-14,7,15,2);g.fillStyle='#75604a';g.fillRect(-33,-9,66,7);g.fillStyle='#b7ac91';for(let i=0;i<8;i++)g.fillRect(-28+i*8,-8,5,4);g.fillStyle='#765337';g.fillRect(-29,-44,6,39);g.fillRect(23,-44,6,39);g.fillRect(-34,-44,68,5);g.fillStyle='#9b7144';g.fillRect(-4,-47,8,37);g.fillStyle='#825a36';g.beginPath();g.moveTo(-41,-43);g.lineTo(0,-67);g.lineTo(41,-43);g.lineTo(35,-39);g.lineTo(-35,-39);g.closePath();g.fill();g.fillStyle='#d2a96c';g.fillRect(-39,-44,78,4);for(let i=0;i<6;i++){g.fillStyle=i%2?'#54768a':'#6c91a2';g.fillRect(-31+i*11,-48+(i%2)*3,8,5);}g.strokeStyle='#d4c29d';g.lineWidth=1;g.beginPath();g.moveTo(0,-10);g.lineTo(0,9);g.stroke();g.fillStyle='#b38a5c';g.fillRect(-5,-13,10,7);g.restore();}
function jfarmBuildPlotBase(def,plot,cells){
 const canvas=document.createElement('canvas');canvas.width=200;canvas.height=130;
 const screenContext=g;g=canvas.getContext('2d');
 try{
  const x=0,y=0,w=200,h=130;g.save();g.imageSmoothingEnabled=false;
  g.fillStyle='rgba(25,37,22,.30)';rr(x-5,y-3,w+10,h+11,12);g.fill();
  g.fillStyle='#3b2b20';rr(x,y,w,h,11);g.fill();g.fillStyle='#a87648';rr(x+2,y+2,w-4,h-4,10);g.fill();
  g.fillStyle='#d7a46a';g.fillRect(x+10,y+4,w-20,2);g.fillStyle='#5f3b2b';g.fillRect(x+8,y+7,w-16,h-14);
  for(let i=0;i<4;i++){
   const col=i%2,row=Math.floor(i/2),cx=7+col*94,cy=7+row*58,cell=cells[i];
   g.fillStyle='#41291d';rr(cx,cy,92,56,5);g.fill();
   const soil=g.createLinearGradient(cx,cy,cx,cy+56);soil.addColorStop(0,cell.tilled?'#875131':'#875a3b');soil.addColorStop(.38,cell.tilled?'#74442b':'#754d33');soil.addColorStop(1,cell.tilled?'#5e3825':'#62412c');
   g.fillStyle=soil;rr(cx+1,cy+1,90,54,4);g.fill();
   for(let k=0;k<5;k++){
    const yy=cy+8+k*9;g.strokeStyle=cell.tilled?'rgba(48,28,18,.60)':'rgba(72,58,35,.20)';g.lineWidth=2;
    g.beginPath();g.moveTo(cx+6,yy);g.quadraticCurveTo(cx+44,yy-3,cx+85,yy+1);g.stroke();
    if(cell.tilled){g.strokeStyle='rgba(236,178,112,.22)';g.lineWidth=1;g.beginPath();g.moveTo(cx+7,yy-2);g.quadraticCurveTo(cx+45,yy-5,cx+84,yy-1);g.stroke();}
   }
   for(let k=0;k<7;k++){g.fillStyle=k%2?'rgba(224,181,130,.42)':'rgba(50,34,25,.42)';g.fillRect(cx+7+(k*19)%77,cy+5+(k*13)%42,2,2);}
  }
  g.fillStyle='#a8784c';g.fillRect(x+98,y+8,4,h-16);g.fillRect(x+8,y+64,w-16,4);g.fillStyle='#d9ad73';g.fillRect(x+98,y+9,2,h-18);g.fillRect(x+9,y+64,w-18,2);
  for(const [sx,sy] of [[x+6,y+6],[x+w-10,y+6],[x+6,y+h-10],[x+w-10,y+h-10]]){g.fillStyle='#e7c17d';g.fillRect(sx,sy,4,4);g.fillStyle='#fff0c7';g.fillRect(sx,sy,1,1);}
  if(!plot.owned){g.fillStyle='rgba(28,24,20,.48)';rr(8,8,184,114,7);g.fill();g.strokeStyle='rgba(245,213,146,.65)';g.lineWidth=1.4;rr(8.5,8.5,183,113,7);g.stroke();}
  g.restore();
 }finally{g=screenContext;}
 return canvas;
}
function jfarmDrawHarvestReadyMark(centerX,topY){
 // A compact, high-contrast exclamation badge floats above each harvest-ready crop.
 // It is drawn in the farm layer (not baked into cached crop sprites), so it vanishes
 // immediately after harvest and never appears on immature crops.
 const bob=Math.sin(Date.now()/420)*.8;
 g.save();
 g.translate(Math.round(centerX),Math.round(topY+bob));
 // Small pointer makes the badge read as an alert attached to the crop below.
 g.fillStyle='#713b27';g.beginPath();g.moveTo(-3,8);g.lineTo(3,8);g.lineTo(0,12);g.closePath();g.fill();
 g.fillStyle='#b95b34';g.strokeStyle='#ffe4a3';g.lineWidth=1.6;
 rr(-8,-11,16,20,7);g.fill();g.stroke();
 g.fillStyle='#fff8e6';g.font='900 16px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('!',0,-1);
 g.restore();
}
function jfarmDrawPlot(def,target=null){
 const plot=jfarmPlotState(def.id),cells=jfarmEnsurePlotCells(plot),x=def.x,y=def.y;
 const baseKey=`${jfarm.activeZone}:${def.id}:${plot.owned?1:0}:${cells.map(c=>c.tilled?'1':'0').join('')}`;
 let base=jfarmPlotBackgroundCache.get(baseKey);
 if(!base){base=jfarmBuildPlotBase(def,plot,cells);if(jfarmPlotBackgroundCache.size>36)jfarmPlotBackgroundCache.clear();jfarmPlotBackgroundCache.set(baseKey,base);}
 g.drawImage(base,x,y);
 for(let i=0;i<4;i++){
  const col=i%2,row=Math.floor(i/2),cx=x+7+col*94,cy=y+7+row*58,cell=cells[i];
  if(plot.owned&&cell.crop){
   const crop=jfarmCropById(cell.crop.cropId),stage=jfarmCropStage(cell);
   // Every crop is clipped to its own 2×2 tile; tall leaves and fruit can never spill into a neighbor.
   const cropSprite=jfarmGetCropSprite(crop,stage);if(cropSprite)g.drawImage(cropSprite,cx+3,cy+3);
   if(stage===4)jfarmDrawHarvestReadyMark(cx+46,cy+5);
   if(Number(cell.crop.waterBuffUntil||0)>Date.now()){
    g.fillStyle='#b9e8f3';g.fillRect(cx+78,cy+5,3,5);g.fillRect(cx+76,cy+9,2,2);g.fillStyle='rgba(222,248,255,.75)';g.fillRect(cx+79,cy+4,2,2);
   }
  }else if(plot.owned&&cell.tilled){
   g.fillStyle='#d3a071';g.fillRect(cx+39,cy+25,14,4);g.fillStyle='#543522';g.fillRect(cx+42,cy+26,8,2);g.fillStyle='#f5dfb7';g.font='800 7px system-ui';g.textAlign='center';g.fillText('심기',cx+46,cy+46);
  }else if(plot.owned){
   g.fillStyle='rgba(255,231,182,.68)';g.font='900 8px system-ui';g.textAlign='left';g.fillText(String(i+1),cx+6,cy+12);
  }
  if(plot.owned&&target?.id===def.id&&target?.cellIndex===i){g.strokeStyle='rgba(255,232,145,.85)';g.lineWidth=2.2;rr(cx+2,cy+2,88,52,5);g.stroke();g.fillStyle='#fff3b0';g.fillRect(cx+82,cy+4,4,4);}
 }
 if(!plot.owned){
  g.fillStyle='#f4d28d';g.strokeStyle='#63432d';g.lineWidth=2;g.beginPath();g.arc(x+100,y+43,12,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#63432d';g.fillRect(x+94,y+42,12,10);g.fillRect(x+97,y+36,6,8);
  txt('확장 밭',x+100,y+78,11,'#fff0d2','center',950);txt(`${def.cost.toLocaleString('ko-KR')} J`,x+100,y+96,12,'#ffe2a0','center',950);txt('가까이 가서 상호작용',x+100,y+111,7.5,'#f0dfbd','center',700);
 }
}
function jfarmDrawFarmhouse(){
 g.save();g.translate(468,132);
 g.fillStyle='rgba(31,39,26,.28)';g.beginPath();g.ellipse(0,34,147,19,0,0,Math.PI*2);g.fill();
 // Main timber-and-stone house.
 g.fillStyle='#69452f';g.fillRect(-125,-39,250,78);g.fillStyle='#e2c18d';g.fillRect(-118,-35,236,70);
 g.fillStyle='#b88c5c';g.fillRect(-118,22,236,14);g.fillStyle='#76503a';g.fillRect(-121,-38,9,77);g.fillRect(112,-38,9,77);
 // Blue tile roof and layered eaves.
 g.fillStyle='#344b68';g.beginPath();g.moveTo(-145,-35);g.lineTo(-67,-103);g.lineTo(5,-65);g.lineTo(75,-108);g.lineTo(149,-35);g.lineTo(137,-24);g.lineTo(-137,-24);g.closePath();g.fill();
 g.fillStyle='#526f91';g.beginPath();g.moveTo(-142,-35);g.lineTo(-67,-103);g.lineTo(5,-65);g.lineTo(75,-108);g.lineTo(146,-35);g.lineTo(135,-32);g.lineTo(75,-91);g.lineTo(5,-51);g.lineTo(-67,-89);g.lineTo(-134,-32);g.closePath();g.fill();
 g.strokeStyle='#8ca2b8';g.lineWidth=2;
 for(let r=0;r<4;r++){const yy=-91+r*14;g.beginPath();g.moveTo(-112+r*5,yy+38);g.lineTo(5,yy+4);g.lineTo(123-r*5,yy+39);g.stroke();}
 for(let x=-110;x<=110;x+=20){g.strokeStyle='rgba(28,45,66,.7)';g.beginPath();g.moveTo(x,-50);g.lineTo(x+2,-29);g.stroke();}
 g.fillStyle='#9b714a';g.fillRect(-14,-32,29,68);g.fillStyle='#4c382d';g.fillRect(-9,-25,19,59);g.fillStyle='#d6aa62';g.fillRect(5,2,3,3);
 // Warm windows.
 for(const wx of [-91,57]){g.fillStyle='#6c4935';g.fillRect(wx-17,-18,35,35);g.fillStyle='#f6cb72';g.fillRect(wx-13,-14,27,27);g.fillStyle='#fff0b7';g.fillRect(wx-10,-11,8,8);g.fillRect(wx+2,-11,9,8);g.fillRect(wx-10,2,8,8);g.fillRect(wx+2,2,9,8);g.fillStyle='#805638';g.fillRect(wx-2,-15,4,30);g.fillRect(wx-15,-1,31,3);}
 // Flower boxes along the sill.
 for(const bx of [-89,78]){g.fillStyle='#76513a';g.fillRect(bx-23,17,47,8);g.fillStyle='#5a8c4d';for(let k=0;k<5;k++){g.fillRect(bx-19+k*9,8-(k%2)*3,5,11);g.fillStyle=['#f7c6d8','#fff1c2','#d9b9ef'][k%3];g.fillRect(bx-19+k*9,4-(k%2)*3,5,5);g.fillStyle='#5a8c4d';}}
 // Porch rail, steps and lanterns.
 g.fillStyle='#8a5c37';g.fillRect(-43,32,87,5);g.fillRect(-47,37,95,6);g.fillStyle='#d8b177';g.fillRect(-35,43,70,4);
 for(const lx of [-132,132]){g.fillStyle='#704a2f';g.fillRect(lx-3,-7,6,35);g.fillStyle='#d5a85e';g.fillRect(lx-7,-18,14,12);g.fillStyle='#fff0a5';g.fillRect(lx-4,-15,8,7);}
 // Small roof dormer.
 g.fillStyle='#604431';g.fillRect(-11,-87,37,29);g.fillStyle='#e3bf83';g.fillRect(-7,-82,29,22);g.fillStyle='#f4c66c';g.fillRect(-3,-77,8,12);g.fillRect(9,-77,8,12);
 g.restore();
}
function jfarmDrawWaterfall(){
 g.save();
 // Stream and a compact wooden water wheel at the left edge.
 g.fillStyle='#4d8d8d';g.beginPath();g.moveTo(0,211);g.quadraticCurveTo(53,185,121,215);g.lineTo(129,267);g.quadraticCurveTo(69,285,0,265);g.closePath();g.fill();
 g.fillStyle='rgba(200,238,220,.75)';for(let i=0;i<9;i++){g.fillRect(9+(i*17)%104,218+(i*13)%42,12+(i%3)*5,2);g.fillRect(20+(i*23)%92,230+(i*9)%34,5,2);}
 g.fillStyle='#6b4a32';g.save();g.translate(113,244);g.rotate(.08);
 g.beginPath();g.arc(0,0,31,0,Math.PI*2);g.fill();g.fillStyle='#b8824e';g.beginPath();g.arc(0,0,25,0,Math.PI*2);g.fill();g.strokeStyle='#754b2f';g.lineWidth=5;g.beginPath();g.arc(0,0,25,0,Math.PI*2);g.stroke();
 for(let i=0;i<8;i++){const a=i*Math.PI/4;g.save();g.rotate(a);g.fillStyle='#8b5d39';g.fillRect(-5,-35,10,17);g.fillStyle='#d8aa6f';g.fillRect(-3,-33,4,12);g.restore();}
 g.fillStyle='#e2c38c';g.beginPath();g.arc(0,0,7,0,Math.PI*2);g.fill();g.restore();
 g.fillStyle='#d2a06a';g.fillRect(76,203,8,78);g.fillRect(139,203,7,78);g.fillRect(76,201,70,5);
 g.restore();
}
function jfarmDrawMarketStand(){
 g.save();g.translate(715,145);
 g.fillStyle='rgba(26,39,24,.25)';g.beginPath();g.ellipse(0,25,54,12,0,0,Math.PI*2);g.fill();
 g.fillStyle='#8b5c39';g.fillRect(-47,-6,94,33);g.fillStyle='#d6b17c';g.fillRect(-43,-2,86,26);
 g.fillStyle='#6f4a32';g.fillRect(-37,5,74,20);g.fillStyle='#e4c58e';g.fillRect(-33,7,66,15);
 g.fillStyle='#3e526c';g.fillRect(-54,-26,108,7);g.fillStyle='#dce7ee';g.fillRect(-50,-44,100,20);
 for(let i=0;i<6;i++){g.fillStyle=i%2?'#e9e4d9':'#5e7fa0';g.fillRect(-50+i*17,-44,17,20);}
 g.fillStyle='#9b633d';g.fillRect(-52,-25,104,5);g.fillStyle='#d0a36e';g.fillRect(-40,-2,80,4);
 for(let i=0;i<5;i++){g.fillStyle=['#d95d43','#e9b949','#699d53','#9f6ac0'][i%4];g.beginPath();g.arc(-29+i*14,3,6,0,Math.PI*2);g.fill();g.fillStyle='#5e8b46';g.fillRect(-30+i*14,-5,3,5);}
 g.restore();
}
function jfarmDrawPixelTree(x,y,variant=0){
 g.save();g.translate(x,y);g.imageSmoothingEnabled=false;
 const palettes=[['#24593c','#39794a','#4e9558','#76ad62'],['#285d40','#3d8050','#5b9b5b','#83b56b'],['#4b6540','#6b8b4c','#8da85a','#b6bf6c']];
 const p=palettes[variant%palettes.length];
 g.fillStyle='rgba(22,40,24,.22)';g.beginPath();g.ellipse(0,24,46,12,0,0,Math.PI*2);g.fill();
 g.fillStyle='#70462d';g.fillRect(-6,-2,12,37);g.fillStyle='#9d6d43';g.fillRect(-3,0,4,30);
 // Layered blocky canopy, intentionally original rather than a copied game sprite.
 const blobs=[[-27,-7,24],[-5,-20,29],[23,-8,25],[-20,13,22],[8,13,26],[34,12,17]];
 for(let i=0;i<blobs.length;i++){const [bx,by,r]=blobs[i];g.fillStyle=p[i%3];g.beginPath();g.arc(bx,by,r,0,Math.PI*2);g.fill();}
 for(let i=0;i<19;i++){const bx=((i*23+variant*11)%72)-36,by=((i*17+variant*7)%49)-30;g.fillStyle=i%3===0?p[3]:i%2?p[2]:p[1];g.fillRect(bx,by,5+(i%3),3+(i%2));}
 if(variant===0){for(let i=0;i<11;i++){const bx=((i*19)%62)-31,by=((i*13)%42)-23;g.fillStyle=i%2?'#f5b8d0':'#ffe5ec';g.fillRect(bx,by,4,3);g.fillRect(bx-1,by+1,2,2);}}
 else {for(let i=0;i<8;i++){const bx=((i*17)%60)-30,by=((i*11)%40)-21;g.fillStyle='#f3d889';g.fillRect(bx,by,3,3);}}
 g.restore();
}
function jfarmDrawFlowerPatch(x,y,seed=0,amount=7){
 g.save();g.imageSmoothingEnabled=false;
 for(let i=0;i<amount;i++){
  const px=x+((i*17+seed*9)%53),py=y+((i*11+seed*5)%20),c=['#f6e7a5','#f2b8cf','#d0b9ee','#fff4dc'][i%4];
  g.fillStyle='rgba(31,68,39,.28)';g.fillRect(px-2,py+5,7,2);g.fillStyle='#3e8148';g.fillRect(px,py+1,3,6);g.fillStyle=c;g.fillRect(px-2,py-2,4,4);g.fillRect(px+2,py-2,4,4);g.fillRect(px,py-5,4,4);g.fillRect(px,py,4,4);g.fillStyle='#e7bd5e';g.fillRect(px+1,py-1,2,2);
 }
 g.restore();
}
function jfarmDrawPebblePath(){
 g.save();g.imageSmoothingEnabled=false;
 // A hand-laid stone path separates the crop rows without hiding the beds.
 for(let i=0;i<35;i++){
  const x=8+i*28+(i%3)*3,y=300+Math.sin(i*.42)*5;
  g.fillStyle='rgba(54,57,39,.17)';g.fillRect(x-2,y+7,20,5);
  g.fillStyle=i%3?'#b8aa87':'#d0bd95';rr(x,y,19+(i%2)*4,9,3);g.fill();
  g.fillStyle='rgba(255,247,218,.52)';g.fillRect(x+3,y+1,8,2);g.fillStyle='rgba(110,94,68,.32)';g.fillRect(x+13,y+6,4,1);
 }
 // Small stepping stones lead from the cottage to the farm plots.
 for(let i=0;i<7;i++){const x=470+(i%2?11:-10),y=166+i*18;g.fillStyle='#c9b58e';rr(x,y,17,9,3);g.fill();g.fillStyle='rgba(255,250,225,.5)';g.fillRect(x+3,y+2,6,2);}
 g.restore();
}
function jfarmDrawGreenhouse(x=858,y=150){
 g.save();g.translate(x,y);g.imageSmoothingEnabled=false;
 g.fillStyle='rgba(25,42,27,.24)';g.beginPath();g.ellipse(0,44,58,10,0,0,Math.PI*2);g.fill();
 g.fillStyle='#6c5038';g.fillRect(-53,-7,106,48);g.fillStyle='#9fcaaf';g.fillRect(-48,-5,96,41);
 g.fillStyle='#cce7d7';g.fillRect(-44,-2,88,35);g.fillStyle='#82b7a0';g.fillRect(-2,-2,4,36);g.fillRect(-43,14,86,3);
 g.fillStyle='#557b67';g.beginPath();g.moveTo(-59,-7);g.lineTo(0,-55);g.lineTo(59,-7);g.closePath();g.fill();
 g.fillStyle='#9fcbb1';g.beginPath();g.moveTo(-51,-8);g.lineTo(0,-48);g.lineTo(51,-8);g.closePath();g.fill();
 g.strokeStyle='#e0f1df';g.lineWidth=2;g.beginPath();g.moveTo(-42,-8);g.lineTo(0,-43);g.lineTo(42,-8);g.moveTo(0,-43);g.lineTo(0,-5);g.stroke();
 g.fillStyle='#46724d';for(let i=0;i<5;i++){const xx=-34+i*17;g.fillRect(xx,24,4,10);g.fillRect(xx-5,19,14,4);}
 g.fillStyle='#f0c97b';g.fillRect(-5,20,10,21);g.restore();
}
function jfarmDrawFenceLine(x,y,w){
 g.save();g.imageSmoothingEnabled=false;
 g.fillStyle='rgba(37,40,26,.19)';g.fillRect(x,y+12,w,5);
 g.fillStyle='#71492f';g.fillRect(x,y,w,5);g.fillRect(x,y+11,w,5);
 g.fillStyle='#b77e4b';g.fillRect(x,y-1,w,4);g.fillRect(x,y+10,w,4);
 for(let px=x;px<=x+w;px+=34){g.fillStyle='#6e452c';g.fillRect(px-3,y-8,7,29);g.fillStyle='#d3a06b';g.fillRect(px-2,y-7,4,5);g.fillRect(px-2,y+1,4,3);}
 g.restore();
}
function jfarmDrawLanternPost(x,y){
 g.save();g.translate(x,y);g.fillStyle='rgba(22,35,23,.25)';g.beginPath();g.ellipse(0,8,13,5,0,0,Math.PI*2);g.fill();
 g.fillStyle='#6e4b31';g.fillRect(-3,-2,6,12);g.fillStyle='#a87949';g.fillRect(-2,-53,4,54);g.fillRect(-9,-54,18,4);
 g.fillStyle='#46392c';g.fillRect(-8,-68,16,15);g.fillStyle='#f3d27a';g.fillRect(-5,-65,10,9);g.fillStyle='#fff0b5';g.fillRect(-3,-63,3,5);
 g.fillStyle='#684a32';g.beginPath();g.moveTo(-11,-68);g.lineTo(0,-76);g.lineTo(11,-68);g.closePath();g.fill();g.fillStyle='#d0a56a';g.fillRect(-10,-69,20,2);g.restore();
}
function jfarmDrawStaticBackground(){
 g.save();g.imageSmoothingEnabled=false;
 const season=jfarmSeasonDefs[jfarmCalendar().season],zone=jfarmZone(jfarm.activeZone);
 const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,season.sky);sky.addColorStop(.34,zone.id==='advanced'?'#9aac7d':'#87b86a');sky.addColorStop(1,season.grass);g.fillStyle=sky;g.fillRect(0,0,W,H);
 // Grass texture is painted directly with deterministic pixel clusters.
 for(let row=0;row<34;row++)for(let col=0;col<60;col++){
  const x=col*16,y=row*16,v=(col*17+row*31+(col*row)%19)%17;
  if(v===0){g.fillStyle='rgba(255,247,199,.24)';g.fillRect(x+3,y+4,5,2);g.fillRect(x+6,y+1,2,4);}
  else if(v===1||v===6){g.fillStyle='rgba(37,78,43,.17)';g.fillRect(x+2,y+10,8,2);}
  else if(v===9){g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+11,y+4,3,2);}
  else if(v===13){g.fillStyle='rgba(68,108,54,.14)';g.fillRect(x+6,y+6,2,5);}
 }
 // Stream, bank and wooden footbridge are composed only from canvas paths and rectangles.
 g.fillStyle='#486d54';g.beginPath();g.moveTo(0,155);g.quadraticCurveTo(56,178,72,225);g.quadraticCurveTo(92,282,0,323);g.closePath();g.fill();
 const water=g.createLinearGradient(0,150,100,320);water.addColorStop(0,'#75c6cb');water.addColorStop(.55,'#388d9b');water.addColorStop(1,'#286f7b');
 g.fillStyle=water;g.beginPath();g.moveTo(0,164);g.quadraticCurveTo(49,183,61,230);g.quadraticCurveTo(80,276,0,309);g.closePath();g.fill();
 for(let i=0;i<12;i++){const xx=(i*17)%66,yy=177+(i*29)%113;g.fillStyle='rgba(214,245,235,.48)';g.fillRect(xx,yy,13,2);g.fillStyle='rgba(20,74,81,.25)';g.fillRect(xx+6,yy+6,10,2);}
 g.fillStyle='rgba(30,42,25,.24)';rr(6,238,118,42,8);g.fill();g.fillStyle='#795237';rr(4,233,119,37,7);g.fill();g.fillStyle='#b77e4d';rr(8,237,111,29,5);g.fill();
 for(let i=0;i<7;i++){g.fillStyle=i%2?'#d4a16a':'#c08a57';g.fillRect(13+i*15,240,11,22);g.fillStyle='rgba(75,48,30,.45)';g.fillRect(13+i*15,240,2,22);}
 g.fillStyle='#765037';g.fillRect(5,232,117,4);g.fillRect(5,267,117,4);g.fillStyle='#d5a36d';g.fillRect(6,230,115,3);g.fillRect(6,265,115,3);
 // Main walking lane and smaller stepping stones.
 g.fillStyle='rgba(63,59,39,.17)';g.beginPath();g.moveTo(112,295);g.quadraticCurveTo(425,285,780,300);g.lineTo(780,322);g.quadraticCurveTo(425,306,112,317);g.closePath();g.fill();
 for(let i=0;i<34;i++){const x=121+i*19+(i%3)*2,y=298+Math.sin(i*.4)*5;g.fillStyle=i%3?'#b8aa8b':'#d1c19a';rr(x,y,14+(i%2)*4,8,3);g.fill();g.fillStyle='rgba(255,250,224,.55)';g.fillRect(x+3,y+1,5,2);}
 for(let i=0;i<7;i++){const x=455+(i%2?12:-9),y=166+i*17;g.fillStyle='rgba(52,57,39,.14)';rr(x+2,y+6,18,5,2);g.fill();g.fillStyle=i%2?'#c7b690':'#d7c8a5';rr(x,y,18,8,3);g.fill();g.fillStyle='rgba(255,250,225,.5)';g.fillRect(x+3,y+1,6,2);}
 // Distinct, hand-painted buildings and scenery; no sprite sheet or pre-made background image.
 jfarmDrawWaterfall();
 jfarmDrawPixelTree(252,109,0);jfarmDrawPixelTree(670,104,1);
 jfarmDrawFarmhouse();
 jfarmDrawBuilding(194,144,'도구 · 씨앗','#496b83');
 txt('도구 창고',194,91,9,'#fff0cf','center',900);
 jfarmDrawMarketStand();
 txt('농산물 판매',715,91,9,'#fff0cf','center',900);
 jfarmDrawGreenhouse(858,151);
 jfarmDrawWell(77,416);
 jfarmDrawLanternPost(865,432);
 jfarmDrawFlowerPatch(150,428,2,10);jfarmDrawFlowerPatch(776,430,5,10);
 jfarmDrawFenceLine(130,455,195);jfarmDrawFenceLine(555,455,210);
 jfarmDrawPebblePath();
 // Fine tufts and seasonal flowers are placed outside crop beds.
 for(let i=0;i<46;i++){const x=130+(i*71)%642,y=(i%2?291:438)+(i*13)%9;g.fillStyle=i%3?'rgba(40,96,48,.52)':'rgba(240,224,161,.7)';g.fillRect(x,y,3+(i%2),2);}
 for(let i=0;i<19;i++){const x=135+(i*37)%650,y=77+(i*19)%24;g.fillStyle=i%2?'#f5c5d4':'#fff0c2';g.fillRect(x,y,4,3);g.fillStyle='#e9c86c';g.fillRect(x+1,y+1,2,1);}
 g.restore();
}
function jfarmDrawCachedBackground(){
 const key=`${jfarm.activeZone}:${jfarmCalendar().season}`;
 if(!jfarmBackgroundCache||jfarmBackgroundCache.key!==key){
  const screenContext=g,off=document.createElement('canvas');off.width=W;off.height=H;
  try{g=off.getContext('2d',{alpha:false});jfarmDrawStaticBackground();}
  finally{g=screenContext;}
  jfarmBackgroundCache={key,canvas:off};
 }
 g.drawImage(jfarmBackgroundCache.canvas,0,0);
}
function jfarmDrawNavIcon(kind,x,y){
 g.save();g.translate(x,y);
 if(kind==='farm'){g.fillStyle='#e7bd77';g.beginPath();g.moveTo(-10,-1);g.lineTo(0,-10);g.lineTo(10,-1);g.closePath();g.fill();g.fillStyle='#f6e6bf';g.fillRect(-7,-1,14,11);g.fillStyle='#795334';g.fillRect(-2,3,4,7);}
 else if(kind==='shop'){g.fillStyle='#e9e2d0';g.fillRect(-10,-7,20,4);for(let i=0;i<4;i++){g.fillStyle=i%2?'#f3e4c7':'#c85e4f';g.fillRect(-10+i*5,-3,5,5);}g.fillStyle='#d2a06b';g.fillRect(-8,2,16,8);}
 else if(kind==='bag'){g.fillStyle='#a56f3e';rr(-9,-5,18,15,3);g.fill();g.strokeStyle='#edc789';g.lineWidth=2;g.stroke();g.beginPath();g.arc(0,-5,5,Math.PI,0);g.stroke();g.fillStyle='#f6d78b';g.fillRect(-2,1,4,3);}
 else if(kind==='book'){g.fillStyle='#e8ddc4';g.fillRect(-9,-9,8,17);g.fillRect(1,-9,8,17);g.strokeStyle='#8c6a43';g.lineWidth=1;g.strokeRect(-9,-9,8,17);g.strokeRect(1,-9,8,17);g.fillStyle='#b18b5b';g.fillRect(-7,-5,4,1);g.fillRect(3,-5,4,1);}
 else if(kind==='home'){g.fillStyle='#e7bd77';g.beginPath();g.moveTo(-12,-1);g.lineTo(0,-12);g.lineTo(12,-1);g.closePath();g.fill();g.fillStyle='#f6e6bf';g.fillRect(-9,-1,18,12);g.fillStyle='#795334';g.fillRect(-3,4,6,7);g.fillStyle='#f3d58f';g.fillRect(4,2,3,4);}
 else{g.fillStyle='#f2d47e';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?4.5:10,px=Math.cos(a)*r,py=Math.sin(a)*r;if(i===0)g.moveTo(px,py);else g.lineTo(px,py);}g.closePath();g.fill();g.fillStyle='#fff0b7';g.beginPath();g.arc(0,0,2.5,0,Math.PI*2);g.fill();}
 g.restore();
}
function jfarmDrawSideNav(){
 const items=[['farm','농장'],['book','도감'],['home','메인 화면']];
 items.forEach((it,i)=>{
  const y=83+i*51,active=(i===0&&scene==='jfarmMap')||(i===1&&scene==='jfarmCodex');
  g.fillStyle='rgba(23,31,25,.34)';rr(8,y+4,101,44,9);g.fill();
  const grd=g.createLinearGradient(0,y,0,y+44);grd.addColorStop(0,active?'#786044':'#554235');grd.addColorStop(.48,active?'#51402f':'#342a25');grd.addColorStop(1,'#28231f');
  g.fillStyle=grd;rr(7,y,101,44,9);g.fill();g.strokeStyle=active?'#f3d27e':'#b69a70';g.lineWidth=active?2.3:1.3;rr(7.5,y+.5,100,43,9);g.stroke();
  g.strokeStyle='rgba(255,236,195,.18)';rr(11,y+4,93,36,6);g.stroke();
  jfarmDrawNavIcon(it[0],27,y+22);txt(it[1],68,y+27,it[0]==='home'?10.5:12,active?'#fff2cb':'#e4d6bd','center',900);
  if(active){g.fillStyle='#f2cf7a';g.fillRect(12,y+11,3,21);}
 });
}
function jfarmDrawTopHud(){
 const panel=(x,y,w,h,active=false)=>{g.fillStyle='rgba(20,25,21,.38)';rr(x+2,y+4,w,h,11);g.fill();const p=g.createLinearGradient(0,y,0,y+h);p.addColorStop(0,'#584334');p.addColorStop(.48,'#352920');p.addColorStop(1,'#241e1a');g.fillStyle=p;rr(x,y,w,h,11);g.fill();g.strokeStyle=active?'#f3d48a':'#b99a6c';g.lineWidth=active?2:1.35;rr(x+.5,y+.5,w-1,h-1,11);g.stroke();g.strokeStyle='rgba(255,235,190,.18)';rr(x+4,y+4,w-8,h-8,8);g.stroke();};
 panel(8,7,222,62,true);
 g.save();g.fillStyle='#172a25';g.beginPath();g.arc(39,45,20,0,Math.PI*2);g.fill();g.strokeStyle='#e7ca8a';g.lineWidth=1.6;g.stroke();jfarmDrawMaRaeFigure(39,45,.65,1,0,false);g.restore();
 txt('최마래',72,25,13,'#fff2d3','left',950);txt(`농장 Lv.${jfarm.farmLevel}`,72,40,9,'#e8d3a3','left',800);
 const need=jfarm.farmLevel*90,ratio=clamp(jfarm.xp/need,0,1),energy=clamp(Number(jfarm.energy??100)/Math.max(1,Number(jfarm.maxEnergy)||100),0,1);
 g.fillStyle='#171b18';rr(72,48,146,6,3);g.fill();g.fillStyle='#75a65e';rr(73,49,144*ratio,4,2);g.fill();
 g.fillStyle='#171b18';rr(72,58,146,6,3);g.fill();g.fillStyle='#e3b95e';rr(73,59,144*energy,4,2);g.fill();txt(`기력 ${Math.round(jfarm.energy??100)}/${jfarm.maxEnergy||100}`,145,67,6.5,'#f1dfbd','center',850);
 panel(239,8,471,62);
 const cal=jfarmCalendar(),season=jfarmSeasonDefs[cal.season];
 g.fillStyle='#d9b66b';g.beginPath();g.arc(267,35,14,0,Math.PI*2);g.fill();g.strokeStyle='#fff0c0';g.lineWidth=1;g.stroke();txt(season.icon,267,40,13,'#4e3c26','center',950);
 txt(`${cal.year}년차 ${season.name} ${cal.day}일`,350,31,12,'#f7e9ce','center',900);txt(season.short,350,49,7,'#c8b794','center',800);
 const weather=jfarm.weather.kind==='rain'?'비':jfarm.weather.kind==='snow'?'눈':jfarm.weather.kind==='cloudy'?'흐림':'맑음';
 txt(weather,490,31,12,'#f6e2a8','center',850);txt(jfarmClockText(),626,38,17,'#fff5dc','center',950);
 g.strokeStyle='rgba(237,214,168,.24)';g.beginPath();g.moveTo(419,16);g.lineTo(419,61);g.moveTo(557,16);g.lineTo(557,61);g.stroke();
 panel(716,8,238,62);g.fillStyle='#f2c24f';g.beginPath();g.arc(744,35,15,0,Math.PI*2);g.fill();g.strokeStyle='#fff0b9';g.lineWidth=1.5;g.stroke();txt('J',744,40,15,'#6b4a25','center',1000);txt(economy.coins.toLocaleString('ko-KR')+' J',840,35,17,'#ffe4a0','center',950);txt('보유 코인',840,55,8,'#d2c4a6','center',700);
}
function jfarmDrawMiniInventory(){
 const x=780,y=82,w=174,h=292;
 const grd=g.createLinearGradient(x,y,x+w,y+h);grd.addColorStop(0,'#6a4a34');grd.addColorStop(.42,'#433027');grd.addColorStop(1,'#29211e');
 g.fillStyle='rgba(8,15,11,.36)';rr(x-4,y+4,w+8,h+7,13);g.fill();g.fillStyle=grd;rr(x,y,w,h,12);g.fill();
 g.strokeStyle='#d8ba7f';g.lineWidth=2;rr(x+.5,y+.5,w-1,h-1,12);g.stroke();g.strokeStyle='rgba(255,239,204,.22)';rr(x+5,y+5,w-10,h-10,9);g.stroke();
 txt('가방',x+w/2,y+22,15,'#fff1d8','center',950);
 jfarmFilterOrder.forEach((f,i)=>{const tx=x+5+i*33,active=(jfarm.inventoryFilter||'all')===f;
  g.fillStyle=active?'#92734d':'#3b2d25';rr(tx,y+31,31,27,5);g.fill();g.strokeStyle=active?'#efd18b':'#92795c';g.lineWidth=1;rr(tx+.5,y+31.5,30,26,5);g.stroke();
  const symbols=['▦','✿','◉','⚒','✦'];txt(symbols[i],tx+15,y+43,11,active?'#fff2c9':'#cdbb99','center',950);
  txt(['전체','씨앗','작물','도구','기타'][i],tx+15,y+54,6.5,active?'#fff0c9':'#d7c7aa','center',800);
 });
 const cards=jfarmInventoryCards().filter(q=>(jfarm.inventoryFilter||'all')==='all'||q.category===jfarm.inventoryFilter).slice(0,12);
 for(let i=0;i<12;i++){
  const col=i%4,row=Math.floor(i/4),cx=x+6+col*40,cy=y+64+row*49,q=cards[i];
  const slot=g.createLinearGradient(cx,cy,cx,cy+44);slot.addColorStop(0,'#34271f');slot.addColorStop(1,'#241f1b');g.fillStyle=slot;rr(cx,cy,37,44,5);g.fill();g.strokeStyle='#92765a';g.lineWidth=1;rr(cx+.5,cy+.5,36,43,5);g.stroke();
  if(q){
   if(q.id.startsWith('seed:'))jfarmDrawTool(q.id,cx+18.5,cy+19,.63);
   else if(q.id.startsWith('crop:'))jfarmDrawPixelCrop(jfarmCropById(q.id.slice(5)),4,cx+18.5,cy+27,.68);
   else jfarmDrawTool(q.id,cx+18.5,cy+21,.66);
   const amount=q.amount??1;g.fillStyle='rgba(15,15,13,.82)';rr(cx+20,cy+30,14,11,3);g.fill();txt(String(amount),cx+27,cy+38,7,'#fff5df','center',950);
   if(q.id===jfarm.equipped){g.strokeStyle='#f5d47e';g.lineWidth=2;rr(cx+1.5,cy+1.5,34,41,4);g.stroke();}
  }else{g.fillStyle='rgba(255,255,255,.035)';rr(cx+3,cy+3,31,37,4);g.fill();}
 }
 const used=jfarmInventoryCards().length;
 g.fillStyle='rgba(17,20,17,.5)';rr(x+7,y+218,w-14,23,5);g.fill();
 txt(jfarm.inventory.tools.includes('watering_can')?`물 ${jfarm.inventory.water||0}/${jfarm.inventory.waterCapacity||8}`:'물뿌리개 없음',x+43,y+233,7.3,'#c6e0d3','center',850);
 txt(`${used} / 40`,x+111,y+233,8,'#eadab8','center',850);
 jfarmPixelButton(x+37,y+253,100,28,'가방 열기','#806044','#eed18d',9.5);
}
function jfarmDrawHotbar(){
 const ids=jfarmHotbarItems(),x=224,y=467;
 g.fillStyle='rgba(17,22,19,.38)';rr(x-10,y-8,502,64,12);g.fill();
 const outer=g.createLinearGradient(0,y-8,0,y+59);outer.addColorStop(0,'#7a5a3c');outer.addColorStop(.35,'#45342a');outer.addColorStop(1,'#261f1c');g.fillStyle=outer;rr(x-7,y-7,496,60,11);g.fill();g.strokeStyle='#d4b47a';g.lineWidth=2;rr(x-7,y-7,496,60,11);g.stroke();
 for(let i=0;i<8;i++){
  const sx=x+i*61,id=ids[i],active=id===jfarm.equipped;
  g.fillStyle='rgba(13,17,14,.38)';rr(sx+1,y+3,56,48,6);g.fill();
  const slot=g.createLinearGradient(0,y,0,y+48);slot.addColorStop(0,active?'#79603e':'#554237');slot.addColorStop(1,active?'#423426':'#302824');g.fillStyle=slot;rr(sx,y,56,48,6);g.fill();
  g.strokeStyle=active?'#f8d985':'#a98b66';g.lineWidth=active?2.5:1;rr(sx+.5,y+.5,55,47,6);g.stroke();
  txt(String(i+1),sx+7,y+10,7,'#f4d9a0','left',950);
  if(id){
   if(id.startsWith('seed:'))jfarmDrawTool(id,sx+28,y+25,1.02);else jfarmDrawTool(id,sx+28,y+25,1.02);
   const name=jfarmItemName(id).replace(' 씨앗','').slice(0,5);txt(name,sx+28,y+43,6.5,'#f1e6cf','center',800);
   const amount=id.startsWith('seed:')?(jfarm.inventory.seeds[id.slice(5)]||0):(id==='watering_can'?(jfarm.inventory.water||0):0);
   if(amount>0){g.fillStyle='rgba(14,17,15,.78)';rr(sx+38,y+3,15,10,3);g.fill();txt(String(amount),sx+45.5,y+10,6.5,'#fff1d0','center',900);}
  }else txt('－',sx+28,y+27,15,'#91816d','center',600);
  if(active){g.strokeStyle='rgba(255,235,162,.62)';g.lineWidth=1;rr(sx+3,y+3,50,42,4);g.stroke();}
 }
}
function jfarmDrawHandIcon(x,y,scale=1){
 g.save();g.translate(x,y);g.scale(scale,scale);g.imageSmoothingEnabled=false;
 g.fillStyle='#f1dfc2';g.strokeStyle='#674b38';g.lineWidth=2;
 // Original compact pixel hand glyph rather than a platform emoji.
 g.beginPath();g.moveTo(-10,5);g.lineTo(-10,-5);g.lineTo(-7,-8);g.lineTo(-4,-6);g.lineTo(-4,-15);g.lineTo(-1,-18);g.lineTo(2,-15);g.lineTo(2,-7);g.lineTo(4,-13);g.lineTo(8,-13);g.lineTo(8,-6);g.lineTo(10,-10);g.lineTo(14,-8);g.lineTo(13,1);g.lineTo(9,12);g.lineTo(2,16);g.lineTo(-5,14);g.closePath();g.fill();g.stroke();
 g.fillStyle='rgba(255,255,255,.45)';g.fillRect(-1,-14,2,7);g.fillRect(5,-10,2,5);g.restore();
}
function jfarmDrawFarmActions(){
 const pulse=.5+.5*Math.sin(jfarmAnim*3.2),r=38+pulse*1.1,cx=876,cy=478;
 g.fillStyle='rgba(9,15,11,.34)';g.beginPath();g.arc(cx,cy,r+4,0,Math.PI*2);g.fill();
 const action=g.createRadialGradient(cx-10,cy-13,4,cx,cy,42);action.addColorStop(0,'#927451');action.addColorStop(.72,'#5c4632');action.addColorStop(1,'#302923');g.fillStyle=action;g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fill();
 g.strokeStyle='#e9c98a';g.lineWidth=2.4;g.stroke();g.strokeStyle='rgba(255,240,204,.28)';g.lineWidth=1;g.beginPath();g.arc(cx,cy,r-5,0,Math.PI*2);g.stroke();
 jfarmDrawHandIcon(cx,cy-3,1.02);txt('상호작용',cx,cy+47,10,'#fff1d7','center',950);
}
function jfarmDrawMap(){
 jfarmDrawCachedBackground();
 const target=jfarmNearestTarget();jfarmPlotDefs.forEach(def=>jfarmDrawPlot(def,target));
 const zone=jfarmActiveZone();
 for(let i=0;i<zone.scarecrowPlaced;i++){const x=420+(i%3)*38,y=156+Math.floor(i/3)*19;g.fillStyle='#775233';g.fillRect(x-2,y-10,4,26);g.fillRect(x-12,y-6,24,4);g.fillStyle='#d9b17a';g.fillRect(x-6,y-20,12,10);g.fillStyle='#6c9d55';g.fillRect(x-11,y+3,22,7);}
 jfarmDrawPlayer();
 if(jfarm.house.parcels.length){const px=514,py=208;g.fillStyle='rgba(24,18,12,.25)';g.beginPath();g.ellipse(px,py+10,23,6,0,0,Math.PI*2);g.fill();g.fillStyle='#9a693c';g.fillRect(px-18,py-10,36,23);g.fillStyle='#c18b53';g.fillRect(px-16,py-12,32,20);g.fillStyle='#e5c18a';g.fillRect(px-2,py-12,4,20);g.fillStyle='#f1d7a6';g.fillRect(px-16,py-3,32,3);g.fillStyle='#fff0c8';g.fillRect(px-5,py-6,10,7);txt(`택배 ×${jfarm.house.parcels.length}`,px,py-19,8,'#fff1ca','center',900);}
 // Dynamic weather particles are intentionally sparse; the static environment is cached.
 const t=jfarmAnim;
 if(jfarm.weather.kind==='rain'){g.save();g.strokeStyle='rgba(195,226,236,.55)';g.lineWidth=1.2;for(let i=0;i<14;i++){const x=(i*137+t*95)%960,y=(i*43+t*180)%540;g.beginPath();g.moveTo(x,y);g.lineTo(x-5,y+10);g.stroke();}g.restore();}
 else if(jfarm.weather.kind==='snow'){for(let i=0;i<10;i++){const x=(i*173+t*13)%960,y=(i*57+t*22)%540;g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x,y,3,3);}}
 if(jfarm.event){const e=jfarm.event,prog=clamp((Date.now()-e.startAt)/(e.endAt-e.startAt),0,1);if(e.kind==='tornado'&&!e.warning){const tx=-80+prog*1120;g.save();g.translate(tx,255);for(let k=0;k<7;k++){g.fillStyle=`rgba(91,90,84,${.23+k*.035})`;g.beginPath();g.moveTo(-10-k*2,-105+k*15);g.quadraticCurveTo(65+k*4,-82+k*18,45+k*3,105);g.lineTo(-40-k*5,105);g.quadraticCurveTo(-65-k*2,-55+k*18,-10-k*2,-105+k*15);g.fill();}g.restore();}else if(e.kind==='tornado'&&e.warning){g.fillStyle='rgba(75,82,78,.25)';g.fillRect(0,68,W,350);}else if(e.kind==='crows'){for(let i=0;i<8;i++){const x=(i*107+t*145)%1020-20,y=90+(i*37)%280+Math.sin(t*4+i)*12;g.strokeStyle='#20252b';g.lineWidth=3;g.beginPath();g.moveTo(x-7,y);g.lineTo(x,y-4-Math.sin(t*12+i)*3);g.lineTo(x+7,y);g.stroke();}}else{for(let i=0;i<22;i++){const x=(i*71+t*150)%980,y=70+(i*31)%330+Math.sin(t*5+i)*5;g.fillStyle=i%2?'#8aa849':'#b6bd58';g.fillRect(x,y,3,2);}}g.fillStyle='rgba(17,27,29,.78)';rr(300,76,360,34,9);g.fill();txt(e.blocked?'방어 성공! 침입자가 물러납니다':e.kind==='tornado'?(e.warning?'태풍 경보 · 대피 준비!':'토네이도가 농장을 휩쓸고 있습니다!'):e.kind==='crows'?'까마귀 떼 침입!':'메뚜기 떼 침입!',480,98,13,e.kind==='tornado'?'#ffe6a5':'#fff1cb','center',950);}
 // Small farm-to-table booth: cooked food has its own selling destination.
 g.save();g.fillStyle='rgba(25,18,12,.22)';g.beginPath();g.ellipse(837,347,42,9,0,0,Math.PI*2);g.fill();g.fillStyle='#70452d';rr(799,300,78,43,5);g.fill();g.fillStyle='#a96d40';rr(793,292,90,16,4);g.fill();g.fillStyle='#d7b16c';rr(798,294,80,4,2);g.fill();for(let i=0;i<5;i++){g.fillStyle=i%2?'#e0bf80':'#f3e2bd';g.fillRect(797+i*17,308,8,26);}g.fillStyle='#385b43';rr(802,279,72,16,4);g.fill();txt('음식 상점',838,291,8,'#fff1ca','center',900);g.restore();
 jfarmDrawTopHud();jfarmDrawSideNav();jfarmDrawMiniInventory();jfarmDrawJoystick();jfarmDrawHotbar();jfarmDrawFarmActions();
 const cal=jfarmCalendar();if(cal.minute>=1320){g.fillStyle='rgba(35,35,43,.72)';rr(304,76,352,23,7);g.fill();txt('늦은 밤 · 집에서 휴식할 수 있습니다',480,92,9,'#ffe8b4','center',850);}
 if(jfarm.notice&&Date.now()<jfarm.noticeUntil){g.fillStyle='rgba(28,34,27,.94)';rr(274,426,410,31,9);g.fill();g.strokeStyle='#d6bd83';rr(274,426,410,31,9);g.stroke();txt(jfarm.notice,479,446,10.5,'#fff1d2','center',850);}
 if(jfarm.lastHarvest){const h=jfarm.lastHarvest;g.fillStyle='rgba(35,29,25,.97)';rr(300,142,360,194,15);g.fill();g.strokeStyle='#edcf83';g.lineWidth=2;rr(300,142,360,194,15);g.stroke();txt('수확 결과',480,174,22,'#ffebbd','center',950);txt(`${h.name}  × ${h.qty}`,480,213,20,'#fff','center',900);txt(`품질  ${h.quality}`,480,243,15,'#c5e9ae','center',850);txt(`개당 ${h.unitPrice}J  ·  예상 판매액 ${h.total}J`,480,271,13,'#f5d58b','center',850);txt('농작물은 인벤토리에 보관되었습니다.',480,304,11,'#c7d8c0','center',700);}
}

function jfarmDrawJoystick(){
 g.save();g.globalAlpha=.9;g.fillStyle='rgba(30,39,31,.38)';g.strokeStyle='rgba(245,238,212,.8)';g.lineWidth=2.2;g.beginPath();g.arc(57,476,43,0,Math.PI*2);g.fill();g.stroke();
 for(let i=0;i<4;i++){const a=i*Math.PI/2;g.fillStyle='rgba(245,238,212,.72)';g.beginPath();g.moveTo(57+Math.cos(a)*31,476+Math.sin(a)*31);g.lineTo(57+Math.cos(a+2.45)*8,476+Math.sin(a+2.45)*8);g.lineTo(57+Math.cos(a-2.45)*8,476+Math.sin(a-2.45)*8);g.closePath();g.fill();}
 const knob=g.createRadialGradient(51,469,3,57,476,18);knob.addColorStop(0,'#fff9e7');knob.addColorStop(1,'#b6b49b');g.fillStyle=knob;g.strokeStyle='#657a61';g.lineWidth=2;g.beginPath();g.arc(57+jfarmJoystick.x*26,476+jfarmJoystick.y*26,16,0,Math.PI*2);g.fill();g.stroke();g.restore();
}

function jfarmDrawInventory(){
 // Keep the farm world visible underneath the inventory, softly dimmed.
 jfarmDrawCachedBackground();
 for(const def of jfarmPlotDefs)jfarmDrawPlot(def,null);
 g.fillStyle='rgba(12,18,14,.60)';g.fillRect(0,0,W,H);
 // Layered timber frame and warm parchment interior.
 g.fillStyle='rgba(0,0,0,.32)';rr(48,39,866,468,18);g.fill();
 const frame=g.createLinearGradient(0,42,0,504);frame.addColorStop(0,'#8a6846');frame.addColorStop(.18,'#5b402e');frame.addColorStop(.82,'#3f2e25');frame.addColorStop(1,'#6a4b33');g.fillStyle=frame;rr(43,34,874,470,16);g.fill();g.strokeStyle='#e3c58a';g.lineWidth=2.4;rr(44,35,872,468,15);g.stroke();g.strokeStyle='rgba(255,239,204,.25)';rr(51,42,858,454,11);g.stroke();
 const paper=g.createLinearGradient(0,85,0,485);paper.addColorStop(0,'#eadbb8');paper.addColorStop(.55,'#d8c49a');paper.addColorStop(1,'#c7b184');g.fillStyle=paper;rr(58,91,844,395,9);g.fill();g.strokeStyle='#9e8055';g.lineWidth=1.5;rr(58.5,91.5,843,394,9);g.stroke();
 jfarmPixelButton(60,46,132,34,'← 농장으로','#496246','#d2c18d',11);
 txt('J FARM  /  배낭',480,57,10,'#f1d99f','center',900);txt('인벤토리',480,83,24,'#fff2d7','center',950);
 // Left character-and-farm information card.
 g.fillStyle='#a99066';rr(76,119,178,344,8);g.fill();g.fillStyle='#e7d8b7';rr(80,123,170,336,6);g.fill();g.strokeStyle='#b59b6b';g.lineWidth=1;rr(80.5,123.5,169,335,6);g.stroke();
 g.fillStyle='#6c5138';rr(93,136,144,145,8);g.fill();g.strokeStyle='#c5a775';rr(93.5,136.5,143,144,8);g.stroke();
 // Use the same battle Ma-rae sprite, including the currently equipped cosmetic.
 jfarmDrawMaRaeFigure(165,222,1.1,1,0,true);
 txt('최마래',165,294,16,'#5a432d','center',950);txt(`농장 레벨  ${jfarm.farmLevel}`,165,314,10,'#776044','center',850);
 const need=jfarm.farmLevel*90,ratio=clamp(jfarm.xp/need,0,1);g.fillStyle='#8e7958';rr(103,325,124,9,4);g.fill();g.fillStyle='#7c9a55';rr(104,326,122*ratio,7,3);g.fill();txt(`${jfarm.xp} / ${need} EXP`,165,346,8,'#776044','center',800);
 g.strokeStyle='rgba(119,93,59,.35)';g.beginPath();g.moveTo(96,360);g.lineTo(234,360);g.stroke();
 txt('보유 J코인',165,382,9,'#806442','center',750);txt(`${economy.coins.toLocaleString('ko-KR')} J`,165,404,17,'#79572f','center',950);
 txt('물뿌리개',116,433,9,'#806442','left',750);txt(jfarm.inventory.tools.includes('watering_can')?`${jfarm.inventory.water||0} / ${jfarm.inventory.waterCapacity||8}`:'미보유',222,433,9,'#58734d','right',900);
 // Filter tabs on the right; active category is raised and highlighted.
 const tabX=273,tabW=117; jfarmFilterOrder.forEach((f,i)=>{
  const x=tabX+i*120,active=(jfarm.inventoryFilter||'all')===f;
  g.fillStyle=active?'#8a6a44':'#b8a27a';rr(x,119,tabW,30,6);g.fill();g.strokeStyle=active?'#6f4f31':'#d2bd91';g.lineWidth=1.2;rr(x+.5,119.5,tabW-1,29,6);g.stroke();
  txt(jfarmFilterNames[f],x+tabW/2,139,10,active?'#fff3d9':'#6c563b','center',900);
 });
 const cards=jfarmInventoryCards().filter(q=>(jfarm.inventoryFilter||'all')==='all'||q.category===jfarm.inventoryFilter);
 const pageSize=12,pages=Math.max(1,Math.ceil(cards.length/pageSize)),page=clamp(jfarm.inventoryPage||0,0,pages-1);jfarm.inventoryPage=page;
 for(let i=0;i<12;i++){
  const col=i%4,row=Math.floor(i/4),x=275+col*145,y=161+row*94,q=cards[page*pageSize+i],selected=q&&jfarm.equipped===q.id;
  const tile=g.createLinearGradient(x,y,x,y+82);tile.addColorStop(0,'#f0e4c8');tile.addColorStop(1,'#d4c19a');g.fillStyle=tile;rr(x,y,136,84,7);g.fill();g.strokeStyle=selected?'#b68b3e':'#a68b60';g.lineWidth=selected?2.3:1.1;rr(x+.5,y+.5,135,83,7);g.stroke();
  g.fillStyle='rgba(118,91,55,.08)';rr(x+4,y+4,128,76,5);g.fill();
  if(q){
   if(q.id.startsWith('seed:'))jfarmDrawTool(q.id,x+34,y+42,1.08);
   else if(q.id.startsWith('crop:'))jfarmDrawPixelCrop(jfarmCropById(q.id.slice(5)),4,x+34,y+54,1.02);
   else if(q.id.startsWith('food:'))jfarmDrawDish(jfarmRecipeById(q.id.slice(5)),x+34,y+43,.56,q.id==='food:burnt_food');
   else jfarmDrawTool(q.id,x+34,y+43,1.08);
   txt(q.name,x+61,y+31,10,'#5b432d','left',900);
   txt(`${q.kind}`,x+61,y+47,8,'#8c704c','left',700);
   g.fillStyle='#6b5338';rr(x+94,y+58,34,18,5);g.fill();txt(q.amount!==undefined?String(q.amount):'보유',x+111,y+71,8,'#fff0d1','center',900);
   if(q.category==='tools'||q.category==='seeds')txt(selected?'장착 중':'선택 가능',x+61,y+64,7,'#67814f','left',800);
  }else{
   g.strokeStyle='rgba(134,111,77,.25)';g.setLineDash([3,3]);rr(x+8,y+8,120,68,4);g.stroke();g.setLineDash([]);txt('빈 슬롯',x+68,y+49,9,'#a18a65','center',650);
  }
 }
 if(!cards.length)txt('이 분류에는 아직 보관된 아이템이 없습니다.',555,292,14,'#766044','center',800);
 jfarmPixelButton(394,453,86,25,'이전','#765638','#c8aa78',9.5);txt(`${page+1} / ${pages}  ·  ${cards.length}종`,556,470,9,'#7b6445','center',800);jfarmPixelButton(635,453,86,25,'다음','#765638','#c8aa78',9.5);
 txt('음식은 보관해 두거나 음식 상점에서 판매할 수 있습니다.',555,492,8,'#806b4c','center',700);
}
function jfarmDrawHome(){
 jfarmDrawRoomBase();
 g.fillStyle='rgba(9,15,12,.68)';g.fillRect(0,0,W,H);
 const frame=g.createLinearGradient(0,82,0,455);frame.addColorStop(0,'#7a5738');frame.addColorStop(.4,'#4c382b');frame.addColorStop(1,'#2c2620');
 g.fillStyle='rgba(0,0,0,.35)';rr(184,77,592,390,18);g.fill();g.fillStyle=frame;rr(178,70,604,390,17);g.fill();g.strokeStyle='#e3c58a';g.lineWidth=2.2;rr(179,71,602,388,16);g.stroke();
 txt('J FARM  /  FARMHOUSE',480,106,10,'#e8cc8b','center',900);txt('하루의 마무리',480,143,27,'#fff1d5','center',950);
 const cal=jfarmCalendar(),season=jfarmSeasonDefs[cal.season],bed=jfarmBestBed(),recovery=jfarmSleepRecovery();
 g.fillStyle='#e6d6b4';rr(218,168,524,95,10);g.fill();g.strokeStyle='#bca176';rr(218.5,168.5,523,94,10);g.stroke();
 txt(`${cal.year}년차 ${season.name} ${cal.day}일`,354,194,15,'#634a31','center',950);txt(`현재 시각  ${jfarmClockText()}`,354,220,11,'#806849','center',800);txt(`날씨  ${jfarm.weather.kind==='rain'?'비':jfarm.weather.kind==='snow'?'눈':jfarm.weather.kind==='cloudy'?'흐림':'맑음'}`,354,242,10,'#6f7251','center',800);
 g.strokeStyle='rgba(112,82,48,.3)';g.beginPath();g.moveTo(492,180);g.lineTo(492,250);g.stroke();
 txt('수면 환경',613,193,13,'#60482f','center',900);txt(bed?bed.name:'기본 이불 · 바닥에서 취침',613,218,9,'#806849','center',800);txt(`이번 수면 기력 회복  ${recovery}%`,613,240,9,'#806849','center',800);
 g.fillStyle='#e6d6b4';rr(218,277,524,70,10);g.fill();g.strokeStyle='#bca176';rr(218.5,277.5,523,69,10);g.stroke();
 txt('현재 기력',250,303,10,'#664c31','left',900);g.fillStyle='#826b4d';rr(301,291,300,16,7);g.fill();g.fillStyle='#e0b95e';rr(303,293,296*clamp((jfarm.energy||0)/(jfarm.maxEnergy||100),0,1),12,5);g.fill();txt(`${Math.round(jfarm.energy||0)} / ${jfarm.maxEnergy||100}`,620,304,9,'#624a32','left',850);
 txt(`다음 날 오전 6시에 일어나며 기력이 ${recovery}%까지 회복됩니다.`,480,330,9,'#7c6345','center',750);
 jfarmPixelButton(250,383,205,48,'집 안으로 돌아가기','#526d4b','#c8d9a6',12);
 jfarmPixelButton(505,383,205,48,'하루 마무리하고 잠자기','#8a663c','#ecd092',12);
}
const jfarmFurnitureCatalog=[
 {id:'bed_basic',name:'기본 원목 침대',category:'beds',price:0,recovery:30,w:82,h:104,type:'bed',desc:'기본 제공 · 위치를 자유롭게 옮길 수 있습니다.'},
 {id:'desk_basic',name:'기본 컴퓨터 책상',category:'furniture',price:0,recovery:0,w:112,h:66,type:'desk',desc:'컴퓨터가 설치된 기본 책상 · 다른 책상으로 옮길 수 있습니다.'},
 {id:'bed_simple',name:'원목 싱글 침대',category:'beds',price:350,recovery:42,w:76,h:102,type:'bed',desc:'기력 42% 회복 · 처음 마련하기 좋은 침대'},
 {id:'bed_cozy',name:'포근한 퀼팅 침대',category:'beds',price:700,recovery:58,w:84,h:108,type:'bed',desc:'기력 58% 회복 · 폭신한 매트리스'},
 {id:'bed_double',name:'고급 더블 침대',category:'beds',price:1250,recovery:72,w:104,h:112,type:'bed',desc:'기력 72% 회복 · 넓은 수면 공간'},
 {id:'bed_luxury',name:'호텔식 럭셔리 침대',category:'beds',price:2300,recovery:88,w:112,h:118,type:'bed',desc:'기력 88% 회복 · 최상급 매트리스'},
 {id:'bed_royal',name:'청람 로열 침대',category:'beds',price:4000,recovery:100,w:120,h:124,type:'bed',desc:'기력 100% 회복 · 최고급 수면 환경'},
 {id:'wardrobe',name:'월넛 옷장',category:'furniture',price:650,recovery:0,w:72,h:42,type:'wardrobe',desc:'보유한 모자 꾸미기를 바꿀 수 있습니다.'},
 {id:'rug',name:'꽃무늬 러그',category:'furniture',price:180,recovery:0,w:104,h:68,type:'rug',desc:'방 안 분위기를 바꾸는 부드러운 매트'},
 {id:'desk',name:'수제 월넛 컴퓨터 책상',category:'furniture',price:980,recovery:0,w:118,h:70,type:'desk',desc:'넓은 원목 상판과 서랍이 있는 업그레이드 책상 · 컴퓨터가 함께 옮겨집니다.'},
 {id:'chair',name:'쿠션 회전 의자',category:'furniture',price:250,recovery:0,w:42,h:42,type:'chair',desc:'앉아서 기력을 조금 회복합니다.'},
 {id:'bookshelf',name:'대형 책장',category:'furniture',price:700,recovery:0,w:92,h:46,type:'bookshelf',desc:'하루 한 번 책을 읽고 농장 경험치를 얻습니다.'},
 {id:'lamp',name:'황동 스탠드 조명',category:'furniture',price:220,recovery:0,w:34,h:38,type:'lamp',desc:'조명을 켜고 끌 수 있습니다.'},
 {id:'plant',name:'도자기 화분',category:'furniture',price:150,recovery:0,w:38,h:38,type:'plant',desc:'물뿌리개로 매일 물을 줄 수 있습니다.'},
 {id:'radio',name:'나무 라디오',category:'furniture',price:300,recovery:0,w:48,h:36,type:'radio',desc:'라디오를 켜고 끄며 집 분위기를 바꿉니다.'},
 {id:'aquarium',name:'작은 열대어 수조',category:'furniture',price:850,recovery:0,w:76,h:48,type:'aquarium',desc:'낚시에서 잡은 물고기 기록을 살펴봅니다.'},
 {id:'clock',name:'벽걸이 시계',category:'furniture',price:120,recovery:0,w:36,h:36,type:'clock',desc:'농장의 날짜와 시간을 확인합니다.'},
 {id:'sofa',name:'3인용 월넛 패브릭 소파',category:'furniture',price:1450,recovery:0,w:132,h:72,type:'sofa',desc:'쿠션이 넉넉한 거실 소파 · 앉아 쉬면 기력이 회복됩니다.'},
 {id:'coffee_table',name:'타원형 거실 테이블',category:'furniture',price:520,recovery:0,w:92,h:54,type:'coffeeTable',desc:'소파 앞에 두기 좋은 입체 원목 테이블'},
 {id:'nightstand',name:'협탁과 서랍장',category:'furniture',price:480,recovery:0,w:56,h:48,type:'nightstand',desc:'침대 옆에 놓는 작은 수납 가구'},
 {id:'mirror',name:'아치형 전신 거울',category:'furniture',price:680,recovery:0,w:48,h:92,type:'mirror',desc:'외형을 확인할 수 있는 원목 프레임 거울'},
 {id:'television',name:'스마트 TV와 낮은 장식장',category:'furniture',price:1750,recovery:0,w:106,h:68,type:'television',desc:'화면을 켜고 끌 수 있는 거실 가구'},
 {id:'floor_lamp',name:'패브릭 갓 플로어 조명',category:'furniture',price:460,recovery:0,w:38,h:68,type:'floorLamp',desc:'집 안의 따뜻한 조명을 켜고 끕니다.'},
 {id:'dining_table',name:'4인용 원목 식탁',category:'furniture',price:1280,recovery:0,w:122,h:78,type:'diningTable',desc:'하루 한 번 식탁에서 간단히 식사하고 기력을 회복합니다.'},
 {id:'pet_bed',name:'반려동물 쿠션 방석',category:'furniture',price:360,recovery:0,w:70,h:52,type:'petBed',desc:'집 한쪽에 놓을 수 있는 폭신한 장식 방석'},
 {id:'cooker_pan',name:'온기 프라이팬',category:'kitchen',price:260,recovery:0,w:62,h:48,type:'cooker',station:'pan',cookSpeed:1.04,desc:'볶음과 구이에 어울리는 기본 조리 기구'},
 {id:'cooker_oven',name:'농가용 오븐',category:'kitchen',price:520,recovery:0,w:66,h:76,type:'cooker',station:'oven',cookSpeed:1.0,desc:'파이와 구움 요리를 만드는 기본 오븐'},
 {id:'cooker_pot',name:'무쇠 냄비 화구',category:'kitchen',price:380,recovery:0,w:66,h:58,type:'cooker',station:'pot',cookSpeed:1.02,desc:'수프와 따뜻한 한 그릇 요리에 적합'},
 {id:'cooker_blender',name:'유리컵 믹서기',category:'kitchen',price:440,recovery:0,w:48,h:62,type:'cooker',station:'blender',cookSpeed:1.08,desc:'과일과 열매를 부드럽게 갈아내는 기구'},
 {id:'cooker_toaster',name:'황동 토스터',category:'kitchen',price:330,recovery:0,w:54,h:42,type:'cooker',station:'toaster',cookSpeed:1.06,desc:'빵과 간단한 구움 요리를 만드는 기구'},
 {id:'cooker_pro_oven',name:'장인용 고급 오븐',category:'kitchen',price:1850,recovery:0,w:78,h:86,type:'cooker',station:'pro_oven',cookSpeed:1.28,desc:'고급 레시피를 빠르고 균일하게 완성하는 프리미엄 오븐'},
 {id:'recipe_board',name:'월넛 레시피 게시판',category:'kitchen',price:290,recovery:0,w:158,h:82,type:'recipeBoard',desc:'획득한 레시피를 여러 장 붙여 정리하는 벽걸이 게시판'},
 {id:'fridge',name:'청람 패밀리 냉장고',category:'kitchen',price:1250,recovery:0,w:66,h:112,type:'fridge',desc:'완성한 음식을 추가로 보관할 수 있는 넉넉한 냉장고'}
];
function jfarmFurnitureDef(id){return jfarmFurnitureCatalog.find(x=>x.id===id)||null;}

// JFARM COOKING SYSTEM · 120 distinct recipes generated from the live 60-crop catalog.
const jfarmKitchenStationNames={pan:'온기 프라이팬',oven:'농가용 오븐',pot:'무쇠 냄비 화구',blender:'유리컵 믹서기',toaster:'황동 토스터',pro_oven:'장인용 고급 오븐'};
const jfarmRecipeTitleSets=[
 ['햇살 담은','농가의 정성','바삭하게 구운','향긋한 정원','달콤한 오후','고소한 버터','산들바람','따뜻한 아침','청람식','노릇하게 구운','초록 들판','햇볕에 익힌','소담한','상큼한','포근한','황금빛','정원사의','갓 구운','풍미 가득','나무 식탁의','허브 향을 입힌','수제','별빛 아래','한낮의','풍성한','구름처럼 부드러운','계절의','작은 농가','노을빛','비밀 정원의'],
 ['월넛 키친의','별빛 가득한','노을빛','청람식','산들바람','정원 특선','향긋하게 구운','풍미 깊은','고소한 치즈','셰프의','초록 정원','달콤 짭짤한','따뜻한','황금빛','수제 허브','농장 직송','구운 향이 좋은','포근한','새벽 시장의','풍성한','버터 향 가득','한 접시의 행복','깊은 풍미','햇살 가득','부드러운','정성껏 만든','산뜻한','가을 정원','청람 농가','오후의'],
 ['왕실의','오로라','비밀 정원의','장인이 빚은','달빛 아래','황금빛','청람 그랑','별궁의','셰프 특선','깊은 풍미의','찬란한','프리미엄','정원 연회의','눈부신','향연의','황금 접시','최상급','은빛 달','로열 가든','계절의 진미','화려한','장인의 비법','별빛 연회','귀족풍','명장의','보석처럼 빛나는','청람 왕실','환상의','전설의','축제의']
];
const jfarmRecipeFormats=[{station:'pan',suffix:'허브 팬구이',style:'roast'},{station:'pan',suffix:'고소한 리조또',style:'risotto'},{station:'oven',suffix:'버터 파이',style:'pie'},{station:'oven',suffix:'오븐 타르트',style:'tart'},{station:'pot',suffix:'크림 수프',style:'soup'},{station:'pot',suffix:'따뜻한 스튜',style:'stew'},{station:'blender',suffix:'과일 스무디',style:'smoothie'},{station:'toaster',suffix:'브런치 토스트',style:'toast'},{station:'oven',suffix:'치즈 그라탱',style:'gratin'}];
const jfarmRecipeStyleNames={pan:'팬구이',oven:'오븐구이',pot:'수프',blender:'스무디',toaster:'토스트',pro_oven:'화덕요리'};
function jfarmBuildRecipeTier(zone,tier,count){
 const crops=jfarmCropCatalog.filter(c=>c.zone===zone),out=[],tierIdx=tier==='beginner'?0:tier==='intermediate'?1:2;
 for(let i=0;i<count;i++){
  const base=crops[i%crops.length],peer=crops[(i*3+5+(i%crops.length))%crops.length],third=crops[(i*7+9)%crops.length];
  const patterns=[[base.id],[base.id,peer.id],[base.id,base.id,peer.id],[peer.id,base.id,base.id,third.id],[base.id,base.id,base.id,peer.id,peer.id]];
  const pattern=patterns[i%patterns.length];
  const format=jfarmRecipeFormats[i%jfarmRecipeFormats.length];
  const station=tier==='advanced'&&format.style==='gratin'?'pro_oven':format.station;
  const prefix=jfarmRecipeTitleSets[tierIdx][i%jfarmRecipeTitleSets[tierIdx].length];
  const name=`${prefix} ${base.name} ${format.suffix}`;
  const id=`recipe_${tier}_${String(i+1).padStart(2,'0')}`;
  const ingredientValue=pattern.reduce((sum,cid)=>sum+(jfarmCropById(cid)?.price||1),0);
  const multiplier=[2.35,2.9,3.55][tierIdx];
  const sellPrice=Math.max(8,Math.round(ingredientValue*multiplier+(i%5)*3));
  const cookMs=(tierIdx===0?18000:tierIdx===1?27000:36000)+pattern.length*3500+(i%4)*2500;
  out.push({id,zone,tier,name,ingredients:pattern,station,sellPrice,cookMs,dishStyle:format.style,mainCropId:base.id,accentCropId:peer.id,description:`${base.name}의 풍미와 ${peer.name}의 식감을 살린 ${tier==='advanced'?'장인':'농가'} 특선 요리입니다.`});
 }
 return out;
}
const jfarmRecipeCatalog=[...jfarmBuildRecipeTier('beginner','beginner',30),...jfarmBuildRecipeTier('intermediate','intermediate',40),...jfarmBuildRecipeTier('advanced','advanced',50)];
const jfarmRecipeById=id=>jfarmRecipeCatalog.find(r=>r.id===id)||null;
function jfarmKitchenEnsure(){
 if(!jfarm.kitchen||typeof jfarm.kitchen!=='object')jfarm.kitchen={};
 const k=jfarm.kitchen;k.recipes=Array.isArray(k.recipes)?[...new Set(k.recipes.filter(id=>!!jfarmRecipeById(id)))]:[];
 k.active=Array.isArray(k.active)?k.active.filter(q=>q&&typeof q==='object'&&typeof q.stationUid==='string'):[];
 k.prep={stationUid:null,recipeId:'',slots:[],...(k.prep||{})};k.prep.slots=Array.isArray(k.prep.slots)?k.prep.slots.filter(id=>!!jfarmCropById(id)).slice(0,5):[];
 k.boardPins=k.boardPins&&typeof k.boardPins==='object'?k.boardPins:{};k.fridgeStorage=k.fridgeStorage&&typeof k.fridgeStorage==='object'?k.fridgeStorage:{};
 if(k.boxOpening&&typeof k.boxOpening==='object'&&jfarmRecipeById(k.boxOpening.recipeId)){k.boxOpening={recipeId:k.boxOpening.recipeId,elapsed:clamp(Number(k.boxOpening.elapsed)||0,0,3.9)};}else k.boxOpening=null;
 jfarm.inventory.foods=jfarm.inventory.foods&&typeof jfarm.inventory.foods==='object'?jfarm.inventory.foods:{};
 for(const id of Object.keys(jfarm.inventory.foods))jfarm.inventory.foods[id]=Math.max(0,Math.floor(Number(jfarm.inventory.foods[id])||0));
 return k;
}
function jfarmKitchenOpenStation(uid){
 const k=jfarmKitchenEnsure(),job=k.active.find(q=>q.stationUid===uid);
 if(k.prep.stationUid!==uid)k.prep={stationUid:uid,recipeId:'',slots:[]};
 scene='jfarmCooking';jfarmSave();playSfx('button');
 if(job?.status==='ready')jfarmNotice('완성된 요리가 기다리고 있습니다. 수령해 주세요.');
 else if(job?.status==='cooking')jfarmNotice('조리 중입니다. 다른 일을 하고 돌아와도 됩니다.');
}
function jfarmRecipeBoxFinishOpening(){
 const k=jfarmKitchenEnsure(),opening=k.boxOpening;if(!opening)return;
 const recipe=jfarmRecipeById(opening.recipeId);if(recipe)k.boxRevealId=recipe.id;
 k.boxOpening=null;jfarmSave();playSfx('special');
}
function jfarmRecipeBoxOpen(){
 const k=jfarmKitchenEnsure();
 if(k.boxOpening){jfarmNotice('상자 개봉 연출이 진행 중입니다.');return;}
 const remaining=jfarmRecipeCatalog.filter(r=>!k.recipes.includes(r.id));
 if(!remaining.length){jfarmNotice('모든 레시피를 수집했습니다! 새로운 레시피가 더 추가될 때까지 상자를 열 수 없습니다.');return;}
 if(economy.coins<250){jfarmNotice('레시피 상자는 250J가 필요합니다.');return;}
 const weighted=[['beginner',.55],['intermediate',.30],['advanced',.15]],available=weighted.filter(([tier])=>remaining.some(r=>r.tier===tier));
 let total=available.reduce((n,q)=>n+q[1],0),roll=Math.random()*total,tier=available[available.length-1][0];
 for(const [name,w] of available){roll-=w;if(roll<=0){tier=name;break;}}
 const choices=remaining.filter(r=>r.tier===tier),recipe=choices[Math.floor(Math.random()*choices.length)];
 // Keep the existing collection and probability rules; only delay the visual reveal.
 economy.coins-=250;k.recipes.push(recipe.id);k.boxRevealId=null;k.boxOpening={recipeId:recipe.id,elapsed:0};
 jfarmSave();playSfx('button');
}
function jfarmCropCount(id){return Math.max(0,Math.floor(Number(jfarm.inventory.crops?.[id])||0));}
function jfarmKitchenAddIngredient(id){
 const k=jfarmKitchenEnsure(),prep=k.prep;if(prep.slots.length>=5){jfarmNotice('재료 칸은 다섯 개까지 사용할 수 있습니다.');return;}
 const queued=prep.slots.filter(value=>value===id).length;if(jfarmCropCount(id)-queued<1){jfarmNotice('재료 칸에 넣은 수량을 포함해 보유 작물을 초과할 수 없습니다.');return;}
 prep.slots.push(id);jfarmSave();playSfx('button');
}
function jfarmKitchenRemoveIngredient(){const p=jfarmKitchenEnsure().prep;if(!p.slots.length)return;p.slots.pop();jfarmSave();playSfx('button');}
function jfarmKitchenClear(){jfarmKitchenEnsure().prep.slots=[];jfarmSave();}
function jfarmKitchenConsume(ids){
 const need={};ids.forEach(id=>need[id]=(need[id]||0)+1);
 for(const [id,n] of Object.entries(need))if(jfarmCropCount(id)<n)return false;
 for(const [id,n] of Object.entries(need)){
  jfarm.inventory.crops[id]=Math.max(0,jfarmCropCount(id)-n);
  const lots=Array.isArray(jfarm.inventory.lots?.[id])?jfarm.inventory.lots[id]:[];let left=n;
  while(left>0&&lots.length){const lot=lots[0],q=Math.max(0,Number(lot.qty)||0),take=Math.min(left,q);lot.qty=q-take;left-=take;if(lot.qty<=0)lots.shift();}
  jfarm.inventory.lots[id]=lots;
 }
 return true;
}
function jfarmKitchenStart(){
 const k=jfarmKitchenEnsure(),prep=k.prep,station=jfarm.house.furniture.find(f=>f.uid===prep.stationUid),def=station&&jfarmFurnitureDef(station.itemId),recipe=jfarmRecipeById(prep.recipeId);
 if(!station||def?.type!=='cooker'){jfarmNotice('조리 기구를 확인할 수 없습니다.');return;}
 const existing=k.active.find(q=>q.stationUid===prep.stationUid);
 if(existing){jfarmNotice(existing.status==='ready'?'완성된 음식을 먼저 수령하세요.':'이 조리 기구는 이미 조리 중입니다.');return;}
 if(!prep.slots.length){jfarmNotice('작물을 한 개 이상 넣어 주세요.');return;}
 const expected=recipe&&k.recipes.includes(recipe.id)&&recipe.station===def.station?recipe.ingredients:null;
 const success=!!expected&&expected.length===prep.slots.length&&expected.every((id,i)=>id===prep.slots[i]);
 if(!jfarmKitchenConsume(prep.slots)){jfarmNotice('재료 보유량이 변경되었습니다. 인벤토리를 확인해 주세요.');prep.slots=[];jfarmSave();return;}
 const used=prep.slots.slice();prep.slots=[];
 const speed=Math.max(.65,Number(def.cookSpeed)||1);
 const duration=success?Math.max(9000,Math.round(recipe.cookMs/speed)):Math.max(9000,Math.round(18000/speed));
 k.active.push({uid:`cook_${Date.now()}_${Math.floor(Math.random()*9999)}`,stationUid:prep.stationUid,recipeId:success?recipe.id:'burnt_food',foodId:success?recipe.id:'burnt_food',ingredients:used,remainingMs:duration,durationMs:duration,status:'cooking',startedAt:Date.now(),lastSaveAt:Date.now()});
 jfarmNotice(success?`${recipe.name} 조리를 시작했습니다. 완성될 때까지 농장일을 해도 됩니다.`:'재료 조합이 맞지 않습니다. 음식이 타고 있습니다…',5000);jfarmSave();playSfx('button');
}
function jfarmKitchenUpdate(dt){
 const k=jfarmKitchenEnsure();let changed=false;
 for(const job of k.active){if(job.status!=='cooking')continue;job.remainingMs=Math.max(0,Number(job.remainingMs||0)-Math.max(0,dt)*1000);if(job.remainingMs<=0){job.status='ready';job.completedAt=Date.now();changed=true;}}
 if(changed){jfarmNotice('띵동! 요리가 완성되었습니다. 조리 기구에서 수령하세요.',5200);jfarmSave();playSfx('special');}
}
function jfarmKitchenTake(){
 const k=jfarmKitchenEnsure(),prep=k.prep,idx=k.active.findIndex(q=>q.stationUid===prep.stationUid&&q.status==='ready');if(idx<0)return;
 const job=k.active[idx],foodId=job.foodId||job.recipeId,recipe=jfarmRecipeById(foodId);
 if(foodId==='burnt_food'){jfarm.inventory.foods.burnt_food=(Number(jfarm.inventory.foods.burnt_food)||0)+1;k.active.splice(idx,1);jfarmNotice('완성… 새까맣게 탄 오물 음식입니다. 판매 가격은 1J입니다.',5000);jfarmSave();playSfx('failure');return;}
 if(!recipe)return;
 jfarm.inventory.foods[recipe.id]=(Number(jfarm.inventory.foods[recipe.id])||0)+1;k.active.splice(idx,1);jfarmNotice(`${recipe.name} 완성! 음식 보관함에 추가했습니다.`,4500);jfarmSave();playSfx('special');
}
function jfarmFoodValue(id){if(id==='burnt_food')return 1;return jfarmRecipeById(id)?.sellPrice||0;}
function jfarmFoodName(id){return id==='burnt_food'?'검게 탄 오물 음식':jfarmRecipeById(id)?.name||'알 수 없는 음식';}
function jfarmFoodSell(id,quantity=null){
 const have=Math.max(0,Number(jfarm.inventory.foods[id])||0),qty=Math.min(have,quantity===null?have:Math.max(0,Math.floor(quantity)));if(!qty)return;
 const unit=jfarmFoodValue(id),total=unit*qty;jfarm.inventory.foods[id]=have-qty;economy.coins+=total;jfarmNotice(`${jfarmFoodName(id)} ${qty}개 판매 · +${total.toLocaleString('ko-KR')}J`,4200);jfarmSave();playSfx('button');
}
function jfarmFridgeMove(id,toFridge){const source=toFridge?jfarm.inventory.foods:jfarmKitchenEnsure().fridgeStorage,dest=toFridge?jfarm.kitchen.fridgeStorage:jfarm.inventory.foods;if((Number(source[id])||0)<1)return;source[id]=Number(source[id])-1;if(source[id]<=0)delete source[id];dest[id]=(Number(dest[id])||0)+1;jfarmSave();playSfx('button');}
function jfarmDrawDish(recipe,x,y,scale=1,burnt=false){
 g.save();g.translate(x,y);g.scale(scale,scale);g.imageSmoothingEnabled=false;
 g.fillStyle='rgba(15,18,16,.25)';g.beginPath();g.ellipse(0,20,43,10,0,0,Math.PI*2);g.fill();
 const plate=g.createLinearGradient(-40,-20,40,25);plate.addColorStop(0,'#fffdf0');plate.addColorStop(.52,'#e5e4d4');plate.addColorStop(1,'#aeb8ae');g.fillStyle=plate;g.beginPath();g.ellipse(0,7,43,23,0,0,Math.PI*2);g.fill();g.strokeStyle='#f8edd2';g.lineWidth=2;g.stroke();g.fillStyle='#c4bda7';g.beginPath();g.ellipse(0,5,32,16,0,0,Math.PI*2);g.fill();
 if(burnt){const soot=g.createRadialGradient(-4,-1,3,0,5,27);soot.addColorStop(0,'#4d4b49');soot.addColorStop(.65,'#171819');soot.addColorStop(1,'#07090b');g.fillStyle=soot;g.beginPath();g.moveTo(-25,8);g.quadraticCurveTo(-34,-12,-15,-17);g.quadraticCurveTo(-2,-28,6,-16);g.quadraticCurveTo(29,-22,29,1);g.quadraticCurveTo(34,18,11,17);g.quadraticCurveTo(-12,22,-25,8);g.fill();g.fillStyle='rgba(255,255,255,.13)';g.beginPath();g.ellipse(-7,-10,6,3,-.5,0,Math.PI*2);g.fill();g.restore();return;}
 const main=jfarmCropById(recipe?.mainCropId),accent=jfarmCropById(recipe?.accentCropId),a=main?.palette?.[0]||'#c47d45',b=accent?.palette?.[0]||'#78a65a',light=main?.palette?.[1]||'#f4d8a0';
 const style=recipe?.dishStyle||'plate';
 if(style==='soup'){g.fillStyle='#8b6245';g.beginPath();g.ellipse(0,6,27,15,0,0,Math.PI*2);g.fill();const soup=g.createRadialGradient(-7,-1,2,0,5,25);soup.addColorStop(0,light);soup.addColorStop(1,a);g.fillStyle=soup;g.beginPath();g.ellipse(0,4,23,11,0,0,Math.PI*2);g.fill();}
 else if(style==='toast'){g.fillStyle='#8d5833';rr(-22,-8,44,28,7);g.fill();g.fillStyle='#e8bc76';rr(-18,-6,36,22,5);g.fill();g.fillStyle=a;rr(-13,-2,26,14,4);g.fill();}
 else if(style==='smoothie'){g.fillStyle='#93bbb0';g.beginPath();g.moveTo(-15,-15);g.lineTo(15,-15);g.lineTo(11,18);g.lineTo(-11,18);g.closePath();g.fill();const sm=g.createLinearGradient(0,-14,0,17);sm.addColorStop(0,light);sm.addColorStop(1,a);g.fillStyle=sm;g.beginPath();g.moveTo(-12,-11);g.lineTo(12,-11);g.lineTo(9,14);g.lineTo(-9,14);g.closePath();g.fill();g.fillStyle='#fff6d6';g.fillRect(5,-23,3,24);}
 else if(style==='stew'){g.fillStyle='#8b6245';g.beginPath();g.ellipse(0,6,27,15,0,0,Math.PI*2);g.fill();const stew=g.createRadialGradient(-7,-1,2,0,5,25);stew.addColorStop(0,'#e8b76f');stew.addColorStop(1,'#9e653b');g.fillStyle=stew;g.beginPath();g.ellipse(0,4,23,11,0,0,Math.PI*2);g.fill();for(let i=0;i<5;i++){g.fillStyle=i%2?a:b;g.beginPath();g.arc(-14+i*7,2+(i%2)*5,3.6,0,Math.PI*2);g.fill();}}
 else if(style==='roast'){g.fillStyle='#805233';g.beginPath();g.ellipse(0,5,29,17,-.08,0,Math.PI*2);g.fill();const roast=g.createLinearGradient(-10,-10,10,20);roast.addColorStop(0,'#f0c27b');roast.addColorStop(.45,a);roast.addColorStop(1,'#86502f');g.fillStyle=roast;g.beginPath();g.ellipse(0,2,25,13,-.08,0,Math.PI*2);g.fill();g.strokeStyle='rgba(91,48,26,.55)';g.lineWidth=2;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*7-5,-6);g.lineTo(i*7+3,9);g.stroke();}g.fillStyle='#6ba35d';g.beginPath();g.ellipse(-22,-8,8,4,-.5,0,Math.PI*2);g.fill();g.beginPath();g.ellipse(23,11,7,4,.5,0,Math.PI*2);g.fill();}
 else {const fill=g.createRadialGradient(-7,-8,2,0,2,28);fill.addColorStop(0,light);fill.addColorStop(.55,a);fill.addColorStop(1,b);g.fillStyle=fill;if(style==='pie'||style==='tart'){g.beginPath();g.ellipse(0,4,27,18,0,0,Math.PI*2);g.fill();g.strokeStyle='#f8d797';g.lineWidth=3;g.stroke();for(let i=0;i<5;i++){g.fillStyle=i%2?b:light;g.beginPath();g.arc(-16+i*8,2+(i%2)*6,3,0,Math.PI*2);g.fill();}}else if(style==='gratin'||style==='risotto'){rr(-24,-12,48,30,10);g.fill();g.fillStyle='rgba(255,246,211,.65)';g.fillRect(-16,-4,31,3);for(let i=0;i<4;i++){g.fillStyle=i%2?a:b;g.beginPath();g.arc(-13+i*9,7-(i%2)*5,4,0,Math.PI*2);g.fill();}}else{g.beginPath();g.ellipse(0,4,25,15,0,0,Math.PI*2);g.fill();for(let i=0;i<4;i++){g.fillStyle=i%2?b:light;g.beginPath();g.arc(-13+i*9,2+(i%2)*6,4,0,Math.PI*2);g.fill();}}}
 g.strokeStyle='#4f8b52';g.lineWidth=2;g.beginPath();g.moveTo(-1,-9);g.quadraticCurveTo(-11,-22,-19,-13);g.quadraticCurveTo(-9,-5,-1,-9);g.fillStyle='#69a85f';g.fill();g.stroke();g.fillStyle='#f6e2a1';g.beginPath();g.arc(18,-8,3,0,Math.PI*2);g.fill();g.restore();
}
function jfarmKitchenPanel(titleText,eyebrow){
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#293a32');bg.addColorStop(.55,'#182920');bg.addColorStop(1,'#101d19');g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let i=0;i<18;i++){g.fillStyle=`rgba(233,203,143,${.025+(i%3)*.01})`;g.fillRect(22+i*53,78,1,430);}
 g.fillStyle='#6b4b31';rr(17,11,926,518,17);g.fill();const frame=g.createLinearGradient(0,12,0,530);frame.addColorStop(0,'#c69b5d');frame.addColorStop(.25,'#765234');frame.addColorStop(1,'#3d2c20');g.strokeStyle='#e3c68d';g.lineWidth=2;rr(18.5,12.5,923,515,15);g.stroke();
 const paper=g.createLinearGradient(0,76,0,516);paper.addColorStop(0,'#f0e4c8');paper.addColorStop(.55,'#e3d2ad');paper.addColorStop(1,'#cdb88c');g.fillStyle=paper;rr(29,76,902,438,9);g.fill();g.strokeStyle='#a8875b';g.lineWidth=1;rr(29.5,76.5,901,437,8);g.stroke();
 g.fillStyle='#1d3028';rr(29,12,902,54,9);g.fill();g.strokeStyle='rgba(226,195,128,.55)';rr(29.5,12.5,901,53,8);g.stroke();
 jfarmPixelButton(40,21,122,34,'← 돌아가기','#435d47','#e0c995',10.5);txt(eyebrow,480,29,8,'#d6bb80','center',900);txt(titleText,480,53,18,'#fff0cd','center',950);txt(`${economy.coins.toLocaleString('ko-KR')} J`,894,44,12,'#f0d28f','right',900);
}
function jfarmDrawRecipeBox(){
 jfarmKitchenPanel('레시피 상자','CHUNGRAM RECIPE VAULT');
 const k=jfarmKitchenEnsure(),opening=k.boxOpening,elapsed=opening?Math.max(0,Number(opening.elapsed)||0):0;
 const progress=opening?Math.min(1,elapsed/3.9):0;
 const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
 const pulse=.5+.5*Math.sin(jfarmAnim*2.1);
 // Left display: a custom wooden recipe vault, drawn entirely in Canvas.
 g.save();g.translate(265,282);
 const shake=opening&&elapsed<1.22?Math.sin(elapsed*39)*Math.max(0,1-elapsed/1.22)*5:0;
 g.translate(shake,opening&&elapsed<1.22?Math.cos(elapsed*31)*2.2:0);
 g.scale(1+(opening&&elapsed<1.2?Math.sin(elapsed*28)*.018:0),1+(opening&&elapsed<1.2?Math.cos(elapsed*28)*.012:0));
 // Warm floor shadow and illuminated display plinth.
 g.fillStyle='rgba(40,29,18,.20)';g.beginPath();g.ellipse(0,91,143,19,0,0,Math.PI*2);g.fill();
 const plinth=g.createLinearGradient(0,57,0,100);plinth.addColorStop(0,'#8b7148');plinth.addColorStop(.35,'#c4a36b');plinth.addColorStop(1,'#5b4a35');
 g.fillStyle=plinth;g.beginPath();g.moveTo(-139,67);g.lineTo(139,67);g.lineTo(122,94);g.lineTo(-122,94);g.closePath();g.fill();
 g.strokeStyle='#e6c98d';g.lineWidth=2;g.beginPath();g.moveTo(-127,73);g.lineTo(127,73);g.stroke();
 // Ambient aura is calm before opening and brighter only as the lid opens.
 const glow=opening?ease((elapsed-1.08)/1.12):.10+.08*pulse;
 if(glow>.01){const halo=g.createRadialGradient(0,-20,14,0,-20,190);halo.addColorStop(0,`rgba(255,220,143,${.34*glow})`);halo.addColorStop(.52,`rgba(236,178,86,${.16*glow})`);halo.addColorStop(1,'rgba(236,178,86,0)');g.fillStyle=halo;g.beginPath();g.arc(0,-20,190,0,Math.PI*2);g.fill();}
 // Beams appear only after the lid starts opening; no reward or rarity is previewed.
 if(opening&&elapsed>1.22){const beam=ease((elapsed-1.22)/.62)*(1-ease((elapsed-3.58)/.32));g.save();g.globalAlpha=.40*beam;g.translate(0,-30);for(let i=0;i<17;i++){const a=-Math.PI/2+(i-8)*.105+jfarmAnim*.035;g.beginPath();g.moveTo(Math.cos(a)*18,Math.sin(a)*18);g.lineTo(Math.cos(a)*245,Math.sin(a)*245);g.strokeStyle=i%2?'#f5dca5':'#fff3cc';g.lineWidth=i%3===0?5:2;g.stroke();}g.restore();}
 // Chest base: dark inner cavity, timber panels, brass bands and rivets.
 g.save();g.shadowColor='rgba(0,0,0,.38)';g.shadowBlur=18;g.shadowOffsetY=9;
 const body=g.createLinearGradient(-110,-30,110,82);body.addColorStop(0,'#9a6337');body.addColorStop(.48,'#684126');body.addColorStop(1,'#392719');
 g.fillStyle=body;rr(-116,-34,232,119,13);g.fill();g.restore();
 g.strokeStyle='#e5bd78';g.lineWidth=3;rr(-116.5,-34.5,233,120,12);g.stroke();
 // Recessed inner cavity.
 g.fillStyle='#211a14';rr(-105,-31,210,42,7);g.fill();
 const plankColors=['#9b6539','#81502f','#a46d3d','#75482b'];
 for(let i=0;i<4;i++){g.fillStyle=plankColors[i];rr(-107+i*54,-18,52,96,5);g.fill();g.strokeStyle='rgba(43,25,13,.55)';g.lineWidth=1;rr(-107.5+i*54,-18.5,53,97,5);g.stroke();}
 // Brass vertical corners and a broad front strap.
 for(const x of [-104,91]){g.fillStyle='#d6ad67';rr(x,-29,13,111,4);g.fill();g.strokeStyle='#fff0bd';g.lineWidth=1;rr(x+.5,-28.5,12,110,4);g.stroke();}
 g.fillStyle='#d4ad69';rr(-17,-23,34,103,5);g.fill();g.strokeStyle='#f7dfa6';g.lineWidth=2;rr(-16.5,-22.5,33,102,4);g.stroke();
 // Wood grain and decorative studs.
 g.strokeStyle='rgba(255,221,163,.20)';g.lineWidth=1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-92,-5+i*17);g.quadraticCurveTo(-57,-11+i*17,-30,-3+i*17);g.stroke();g.beginPath();g.moveTo(27,-5+i*17);g.quadraticCurveTo(56,-13+i*17,82,-3+i*17);g.stroke();}
 for(const x of [-99,-76,76,99])for(const y of [-18,68]){g.fillStyle='#f2d18c';g.beginPath();g.arc(x,y,3.2,0,Math.PI*2);g.fill();g.fillStyle='#7c552f';g.beginPath();g.arc(x-.7,y-.7,1.1,0,Math.PI*2);g.fill();}
 // Hinged curved lid. Its rotation is the main visible opening action.
 const lidAngle=opening?-1.08*ease((elapsed-1.08)/1.02):0;
 g.save();g.translate(0,-31);g.rotate(lidAngle);g.translate(0,31);
 const lid=g.createLinearGradient(-110,-112,110,-34);lid.addColorStop(0,'#e0b875');lid.addColorStop(.42,'#a86b3d');lid.addColorStop(1,'#58361f');
 g.fillStyle=lid;g.beginPath();g.moveTo(-117,-31);g.lineTo(-103,-89);g.quadraticCurveTo(0,-132,103,-89);g.lineTo(117,-31);g.closePath();g.fill();
 g.strokeStyle='#f4d79b';g.lineWidth=3;g.stroke();
 g.strokeStyle='rgba(57,34,19,.72)';g.lineWidth=2;g.beginPath();g.moveTo(-84,-48);g.quadraticCurveTo(0,-81,84,-48);g.stroke();
 g.strokeStyle='#d6b06d';g.lineWidth=5;g.beginPath();g.moveTo(-103,-88);g.quadraticCurveTo(0,-130,103,-88);g.stroke();
 for(const x of [-91,91]){g.fillStyle='#eed08d';g.beginPath();g.arc(x,-77,4,0,Math.PI*2);g.fill();}
 g.restore();
 // Front clasp, which separates and fades when the chest opens.
 const claspAlpha=opening?1-ease((elapsed-1.05)/.42):1;g.save();g.globalAlpha=claspAlpha;g.fillStyle='#e4c17b';rr(-19,-45,38,58,5);g.fill();g.strokeStyle='#fff0c1';g.lineWidth=2;rr(-18.5,-44.5,37,57,4);g.stroke();g.fillStyle='#684723';g.beginPath();g.arc(0,-18,6,0,Math.PI*2);g.fill();g.fillStyle='#f6d995';g.fillRect(-1.5,-18,3,12);g.restore();
 // Small clean sparkles, deterministic so they do not flicker between frames.
 if(opening&&elapsed>1.1){const particleAlpha=1-ease((elapsed-3.45)/.38);g.save();g.globalAlpha=particleAlpha;for(let i=0;i<26;i++){const a=i*2.399+jfarmAnim*.18,orbit=42+(i%6)*17+((jfarmAnim*29+i*13)%20),px=Math.cos(a)*orbit,py=-28+Math.sin(a)*orbit*.62;const sz=1.4+(i%3)*.8;g.fillStyle=i%3===0?'#fff2c7':'#e9c47b';g.beginPath();g.moveTo(px,py-sz*2);g.lineTo(px+sz,py);g.lineTo(px,py+sz*2);g.lineTo(px-sz,py);g.closePath();g.fill();}g.restore();}
 // A sealed recipe card rises from the chest near the end, then turns face-up.
 if(opening&&elapsed>2.0){const rise=ease((elapsed-2.02)/1.30),flip=ease((elapsed-3.10)/.48);g.save();g.translate(0,15-rise*142);g.rotate(Math.sin(jfarmAnim*1.8)*.025*(1-rise));const cardW=82*Math.max(.09,Math.abs(1-2*flip));const cardH=104;g.shadowColor='rgba(30,20,10,.45)';g.shadowBlur=18;g.shadowOffsetY=7;g.fillStyle='#f7ebce';rr(-cardW/2,-cardH/2,cardW,cardH,8);g.fill();g.shadowBlur=0;g.strokeStyle='#bf9a5c';g.lineWidth=3;rr(-cardW/2+.5,-cardH/2+.5,cardW-1,cardH-1,7);g.stroke();if(flip<.84){g.fillStyle='#315442';rr(-cardW/2+6,-cardH/2+7,cardW-12,cardH-14,5);g.fill();g.strokeStyle='#d8bd80';g.lineWidth=1.5;rr(-cardW/2+10,-cardH/2+11,cardW-20,cardH-22,3);g.stroke();txt('J',0,11,32,'#f0d18d','center',950);txt('RECIPE',0,31,7,'#f6e6bd','center',850);}else{g.fillStyle='#7e9a62';rr(-cardW/2+7,-cardH/2+8,cardW-14,cardH-16,4);g.fill();txt('NEW',0,8,13,'#fff4d5','center',950);txt('RECIPE',0,25,8,'#fff4d5','center',850);}g.restore();}
 g.restore();
 // Right information panel.
 g.fillStyle='rgba(52,39,24,.10)';rr(430,100,452,318,14);g.fill();g.strokeStyle='#b99867';g.lineWidth=1.3;rr(430.5,100.5,451,317,13);g.stroke();
 if(opening){
  const stage=elapsed<1.08?'상자가 반응하고 있어요':elapsed<2.1?'잠금 장치가 풀리고 있어요':elapsed<3.25?'뚜껑이 열리고 레시피가 올라옵니다':'새로운 레시피를 공개합니다';
  txt('레시피를 발견하는 중',656,145,22,'#493a28','center',950);txt(stage,656,176,12,'#7a694e','center',800);
  // Three clear steps instead of slot-machine or near-miss effects.
  const steps=[['상자 준비',.10],['상자 개방',.37],['레시피 공개',.76]];steps.forEach((q,i)=>{const x=482+i*116,done=progress>=q[1],active=progress>=q[1]&&progress<(steps[i+1]?.[1]??1.01);g.fillStyle=done?'#6f8a54':'#dfd2b6';g.beginPath();g.arc(x+48,236,13,0,Math.PI*2);g.fill();g.strokeStyle=active?'#a77b3a':'#c1ad87';g.lineWidth=2;g.beginPath();g.arc(x+48,236,13,0,Math.PI*2);g.stroke();txt(done?'✓':String(i+1),x+48,240,11,done?'#fff4d5':'#66563d','center',900);txt(q[0],x+48,263,10,'#64533b','center',800);});
  g.fillStyle='#e0d2b5';rr(480,302,352,12,6);g.fill();g.fillStyle='#8a7048';rr(480,302,352*progress,12,6);g.fill();
  txt(`${Math.round(progress*100)}%`,656,335,11,'#786344','center',850);txt('선택된 레시피는 도감에 안전하게 저장됩니다.',656,375,10,'#897653','center',700);
  g.fillStyle='#796348';rr(500,438,322,48,9);g.fill();g.strokeStyle='#cbb183';rr(500.5,438.5,321,47,8);g.stroke();
  const canSkip=elapsed>=2.35;txt(canSkip?'결과 공개하기':'상자 개봉 중…',661,468,15,canSkip?'#fff0c9':'#e8dcc2','center',900);
  if(canSkip)txt('눌러서 연출을 마칠 수 있습니다',661,499,9,'#826d4d','center',700);
 }else{
  txt('새로운 요리법을 발견하세요',656,137,22,'#493a28','center',950);txt('미수집 레시피 중 한 가지가 공개됩니다.',656,166,11,'#7a694e','center',700);
  const probs=[['초급',.55,'#78a66a'],['중급',.30,'#6d9eaf'],['고급',.15,'#b38bcd']];probs.forEach((q,i)=>{const x=470+i*137;g.fillStyle='rgba(255,255,255,.48)';rr(x,194,124,63,9);g.fill();g.strokeStyle=q[2];g.lineWidth=1.5;rr(x+.5,194.5,123,62,8);g.stroke();txt(q[0],x+62,217,13,q[2],'center',950);txt(`${Math.round(q[1]*100)}%`,x+62,242,16,'#51432f','center',950);});
  g.fillStyle='#f9f1dc';rr(470,278,384,48,9);g.fill();g.strokeStyle='#c6ae82';rr(470.5,278.5,383,47,8);g.stroke();txt(`보유 레시피 ${k.recipes.length} / ${jfarmRecipeCatalog.length}`,662,298,12,'#5d503d','center',900);txt('한 번 얻은 레시피는 중복으로 나오지 않습니다.',662,315,9,'#897653','center',700);
  const reveal=jfarmRecipeById(k.boxRevealId);
  if(reveal){g.fillStyle='#e2d3b2';rr(470,341,384,60,9);g.fill();jfarmDrawDish(reveal,510,370,.55);txt('NEW RECIPE',552,359,8,'#8d6a35','left',900);txt(reveal.name,552,379,13,'#413525','left',950);txt(`${reveal.tier==='beginner'?'초급':reveal.tier==='intermediate'?'중급':'고급'} · ${reveal.sellPrice.toLocaleString('ko-KR')}J`,552,393,9,'#826941','left',750);}
  jfarmPixelButton(500,438,322,48,'레시피 상자 열기  ·  250J','#8a6536','#f4d58d',16);
  jfarmPixelButton(500,489,154,25,'레시피 도감','#49644c','#c5d7a3',9.5);jfarmPixelButton(668,489,154,25,'게시판 보기','#68523b','#e4c790',9.5);
  if(k.recipes.length>=jfarmRecipeCatalog.length)txt('모든 레시피를 수집했습니다!',660,426,12,'#4c8058','center',900);
 }
}
function jfarmDrawRecipeBook(){
 jfarmKitchenPanel('레시피 도감','COLLECTED RECIPES');
 const tabs=[['beginner','초급'],['intermediate','중급'],['advanced','고급']];tabs.forEach((q,i)=>jfarmPixelButton(235+i*165,87,145,29,q[1],jfarm.kitchen.bookZone===q[0]?'#657a4b':'#6d6047',jfarm.kitchen.bookZone===q[0]?'#fff0c7':'#ddc99c',10));
 const list=jfarmRecipeCatalog.filter(r=>r.tier===jfarm.kitchen.bookZone&&jfarm.kitchen.recipes.includes(r.id));const pages=Math.max(1,Math.ceil(list.length/8));jfarm.kitchen.bookPage=clamp(jfarm.kitchen.bookPage||0,0,pages-1);const page=jfarm.kitchen.bookPage;
 for(let i=0;i<8;i++){const r=list[page*8+i],col=i%2,row=Math.floor(i/2),x=53+col*435,y=130+row*84;g.fillStyle='rgba(87,67,39,.12)';rr(x+2,y+3,413,75,9);g.fill();g.fillStyle='#fff8e8';rr(x,y,413,75,9);g.fill();g.strokeStyle='#c8b58d';g.lineWidth=1;rr(x+.5,y+.5,412,74,8);g.stroke();if(r){jfarmDrawDish(r,x+51,y+40,.58);txt(r.name,x+91,y+25,12,'#4b3c2b','left',950);txt(`${jfarmKitchenStationNames[r.station]} · 재료 ${r.ingredients.length}개`,x+91,y+43,8.5,'#79684e','left',750);txt(`${r.sellPrice.toLocaleString('ko-KR')}J`,x+91,y+61,10,'#8a682e','left',900);jfarmPixelButton(x+309,y+22,91,31,'자세히 보기','#52734d','#d8d8a5',9);}else{txt('아직 발견하지 못한 레시피',x+205,y+42,10,'#a49372','center',650);}}
 jfarmPixelButton(314,474,90,27,'이전','#66533b','#dfc796',9.5);txt(`${page+1} / ${pages} · ${list.length}종`,480,492,9,'#6f5c3f','center',800);jfarmPixelButton(556,474,90,27,'다음','#66533b','#dfc796',9.5);
 txt('레시피 카드를 눌러 재료 수량과 투입 순서, 조리 도구를 확인하세요.',480,511,8.5,'#766447','center',700);
 const viewed=jfarmRecipeById(jfarm.kitchen.viewRecipeId);
 if(viewed){g.fillStyle='rgba(17,25,20,.72)';g.fillRect(0,0,W,H);jfarmDrawRecipeDetails(viewed,341,88);jfarmPixelButton(426,448,108,32,jfarm.kitchen.bookReturn==='cooking'?'조리대에 선택':'닫기','#55724d','#e0d5a6',9.5);txt('재료 그림의 번호가 실제 투입 순서입니다.',480,493,8,'#fff0cc','center',750);}
}
function jfarmDrawRecipeDetails(recipe,x,y){
 if(!recipe)return;g.fillStyle='rgba(255,250,235,.94)';rr(x,y,278,352,10);g.fill();g.strokeStyle='#bfa77d';g.lineWidth=1.2;rr(x+.5,y+.5,277,351,9);g.stroke();jfarmDrawDish(recipe,x+139,y+79,.95);txt(recipe.name,x+139,y+145,16,'#493827','center',950);txt(`${recipe.tier==='beginner'?'초급':recipe.tier==='intermediate'?'중급':'고급'} · ${jfarmKitchenStationNames[recipe.station]}`,x+139,y+168,9,'#796448','center',800);txt('재료 순서',x+18,y+201,10,'#68563d','left',900);
 recipe.ingredients.forEach((id,i)=>{const crop=jfarmCropById(id),cx=x+18+(i%5)*48,cy=y+222;g.fillStyle='#e4d6b7';rr(cx,cy,42,47,5);g.fill();if(crop)jfarmDrawPixelCrop(crop,4,cx+21,cy+29,.35);txt(String(i+1),cx+21,cy+10,7,'#89724d','center',900);txt(crop?.name||'',cx+21,cy+42,6.5,'#554633','center',750);});
 const counts={};recipe.ingredients.forEach(id=>counts[id]=(counts[id]||0)+1);const summary=Object.entries(counts).map(([id,n])=>`${jfarmCropById(id)?.name||'작물'} ×${n}`).join('  ·  ');txt(summary,x+139,y+279,7.6,'#6e593d','center',850);txt(`판매 ${recipe.sellPrice.toLocaleString('ko-KR')}J · 조리 ${Math.round(recipe.cookMs/1000)}초`,x+139,y+299,9,'#8a692e','center',850);txt(recipe.description,x+139,y+318,8,'#88785f','center',650);
}
function jfarmDrawCooking(){
 jfarmKitchenPanel('조리대','HOME KITCHEN  /  COOKING STATION');
 const k=jfarmKitchenEnsure(),prep=k.prep,station=jfarm.house.furniture.find(f=>f.uid===prep.stationUid),def=station&&jfarmFurnitureDef(station.itemId),job=k.active.find(q=>q.stationUid===prep.stationUid),recipe=jfarmRecipeById(prep.recipeId);
 g.fillStyle='#e4d3af';rr(43,91,202,389,10);g.fill();g.strokeStyle='#b89d70';rr(43.5,91.5,201,388,9);g.stroke();jfarmDrawFurniture(def?.id||'cooker_pan',144,191,.93,false,null);txt(def?.name||'조리 기구',144,260,15,'#493b29','center',950);txt(`조리 방식  ·  ${jfarmKitchenStationNames[def?.station]||'기본 조리'}`,144,282,8,'#766347','center',750);
 if(job){const total=Math.max(1,Number(job.remainingMs)||1),duration=Math.max(1,Number(job.durationMs)||total),progress=job.status==='ready'?1:clamp(1-total/duration,0,1);g.fillStyle='#cbb991';rr(63,309,162,14,6);g.fill();g.fillStyle=job.status==='ready'?'#69a66d':'#d19a4e';rr(65,311,158*progress,10,5);g.fill();txt(job.status==='ready'?'조리 완료':'조리 진행 중',144,345,12,job.status==='ready'?'#4e8556':'#87602c','center',900);txt(job.status==='ready'?'음식을 수령해 주세요.':`${Math.ceil(total/1000)}초 남음`,144,365,10,'#725e43','center',800);const jr=jfarmRecipeById(job.foodId||job.recipeId);jfarmDrawDish(jr,144,420,.72,(job.foodId||job.recipeId)==='burnt_food');if((job.foodId||job.recipeId)==='burnt_food')txt('오물 음식',144,454,9,'#51453b','center',900);}
 else{txt(recipe?recipe.name:'레시피를 선택해 주세요',144,330,11,'#4b3b28','center',900);txt(recipe?`예상 판매가 ${recipe.sellPrice.toLocaleString('ko-KR')}J`:'도감에서 레시피를 골라 보세요.',144,350,8,'#79674d','center',700);}
 // Selected recipe banner.
 g.fillStyle='#f8efdc';rr(265,91,650,61,9);g.fill();g.strokeStyle='#c2aa80';rr(265.5,91.5,649,60,8);g.stroke();if(recipe){jfarmDrawDish(recipe,305,121,.43);txt(recipe.name,345,116,14,'#4c3a27','left',950);txt(`${jfarmKitchenStationNames[recipe.station]} 필요 · 재료 ${recipe.ingredients.length}개 · 판매 ${recipe.sellPrice.toLocaleString('ko-KR')}J`,345,136,8.5,'#79684e','left',750);}else{txt('자유 조리',590,116,14,'#4c3a27','center',900);txt('레시피를 보유하지 않았거나 조합이 틀리면 오물 음식이 만들어집니다.',590,136,8.5,'#79684e','center',700);}
 // Five ordered ingredient slots.
 txt('재료 투입 순서',274,177,10,'#645037','left',900);for(let i=0;i<5;i++){const x=270+i*128,id=prep.slots[i],crop=id&&jfarmCropById(id);g.fillStyle=id?'#fff8e7':'#d7c7a3';rr(x,188,116,91,8);g.fill();g.strokeStyle=id?'#9b875e':'#b8a47c';g.lineWidth=id?1.5:1;rr(x+.5,188.5,115,90,7);g.stroke();txt(String(i+1).padStart(2,'0'),x+11,205,8,'#a18a61','left',900);if(crop)jfarmDrawPixelCrop(crop,4,x+58,242,.62);else txt('+',x+58,237,27,'#ab9872','center',700);txt(crop?.name||'빈 재료칸',x+58,266,8,crop?'#58462e':'#9b8866','center',800);}
 // Crop inventory grid.
 const ids=Object.entries(jfarm.inventory.crops||{}).filter(([id,n])=>Number(n)>0&&jfarmCropById(id)).sort((a,b)=>jfarmCropById(a[0]).name.localeCompare(jfarmCropById(b[0]).name,'ko'));const pages=Math.max(1,Math.ceil(ids.length/8)),page=clamp(jfarm.kitchen.cropPage||0,0,pages-1);jfarm.kitchen.cropPage=page;
 txt('보유 작물  ·  누르면 다음 빈칸에 들어갑니다',274,303,9,'#6a563b','left',850);for(let i=0;i<8;i++){const entry=ids[page*8+i],col=i%4,row=Math.floor(i/4),x=270+col*160,y=313+row*66;if(entry){const [id,count]=entry,crop=jfarmCropById(id);g.fillStyle='#f6eddb';rr(x,y,151,57,7);g.fill();g.strokeStyle='#c6b48d';rr(x+.5,y+.5,150,56,6);g.stroke();jfarmDrawPixelCrop(crop,4,x+27,y+39,.48);txt(crop.name,x+50,y+23,9,'#51422d','left',900);txt(`보유 ${count}개`,x+50,y+41,8,'#7d684a','left',750);jfarmPixelButton(x+111,y+13,32,30,'＋','#55724c','#d5d5a3',12);}else{g.fillStyle='rgba(255,255,255,.25)';rr(x,y,151,57,7);g.fill();}}
 jfarmPixelButton(277,454,78,24,'이전','#6c583d','#e0c89b',8.5);txt(`${page+1} / ${pages}`,374,470,8,'#766348','center',750);jfarmPixelButton(395,454,78,24,'다음','#6c583d','#e0c89b',8.5);
 const active=!!job;jfarmPixelButton(508,454,115,27,'레시피 선택','#6b6543','#f2d69a',9);jfarmPixelButton(631,454,83,27,'한 칸 취소','#8a6343','#efcb9b',8.5);jfarmPixelButton(721,454,83,27,'초기화','#80564a','#edb5a5',9);jfarmPixelButton(812,454,102,27,job?.status==='ready'?'음식 수령':job?.status==='cooking'?'조리 중':'요리 시작',job?.status==='ready'?'#4c8054':job?.status==='cooking'?'#77705a':'#9a6a32','#f1d89b',10);
 txt('재료는 요리 시작 시 소모됩니다. 조리 중에도 집과 농장을 자유롭게 오갈 수 있습니다.',590,500,8,'#766348','center',700);
}
function jfarmDrawRecipeBoard(){
 jfarmKitchenPanel('레시피 게시판','WALL RECIPE BOARD');
 const k=jfarmKitchenEnsure(),board=jfarm.house.furniture.find(f=>f.uid===k.viewBoardUid),pins=Array.isArray(k.boardPins[board?.uid])?k.boardPins[board.uid]:[];
 g.fillStyle='#a87b4c';rr(42,89,350,394,10);g.fill();g.strokeStyle='#5a3924';g.lineWidth=4;rr(44,91,346,390,8);g.stroke();g.fillStyle='#e1cea5';rr(55,102,324,366,5);g.fill();
 for(let i=0;i<12;i++){const x=65+(i%3)*99,y=113+Math.floor(i/3)*86,r=jfarmRecipeById(pins[i]);g.fillStyle='#fff5de';rr(x,y,88,74,4);g.fill();g.strokeStyle='#bba77e';rr(x+.5,y+.5,87,73,4);g.stroke();if(r){jfarmDrawDish(r,x+44,y+29,.45);txt(r.name.slice(0,11),x+44,y+57,6.7,'#5a4630','center',850);txt('📌',x+44,y+69,6,'#9d7048','center',700);}else{txt('레시피 카드',x+44,y+36,7,'#aa9875','center',700);}}
 txt(`게시한 레시피 ${pins.length} / 12`,218,495,9,'#70583c','center',800);
 g.fillStyle='#f7efdf';rr(418,89,497,394,10);g.fill();g.strokeStyle='#c0a77b';rr(418.5,89.5,496,393,9);g.stroke();txt('보유 레시피',666,117,15,'#4c3c29','center',950);txt('카드를 누르면 붙이거나 떼어낼 수 있습니다.',666,137,8,'#887456','center',700);
 const owned=jfarmRecipeCatalog.filter(r=>k.recipes.includes(r.id));for(let i=0;i<8;i++){const r=owned[i+(k.boardPage||0)*8],col=i%2,row=Math.floor(i/2),x=434+col*235,y=151+row*75;if(r){g.fillStyle='#fffaf0';rr(x,y,218,65,7);g.fill();g.strokeStyle='#cab891';rr(x+.5,y+.5,217,64,6);g.stroke();jfarmDrawDish(r,x+31,y+34,.4);txt(r.name,x+60,y+25,9,'#55432e','left',900);txt(`${r.tier==='beginner'?'초급':r.tier==='intermediate'?'중급':'고급'} · ${r.sellPrice}J`,x+60,y+44,7.5,'#8c7149','left',700);const pinned=pins.includes(r.id);jfarmPixelButton(x+154,y+18,54,28,pinned?'떼기':'붙이기',pinned?'#8a6248':'#52724d',pinned?'#e6c29a':'#d3dda7',8);}}
 jfarmPixelButton(470,460,85,25,'이전','#6b573d','#e1c99a',8.5);txt(`${(k.boardPage||0)+1} / ${Math.max(1,Math.ceil(owned.length/8))}`,666,477,8,'#79674c','center',750);jfarmPixelButton(777,460,85,25,'다음','#6b573d','#e1c99a',8.5);
 txt('게시판에 붙인 레시피 카드를 누르면 요리 방법을 확인할 수 있습니다.',480,493,8,'#766447','center',750);
 const selected=jfarmRecipeById(k.viewRecipeId);if(selected&&pins.includes(selected.id))jfarmDrawBoardRecipeGuide(selected);
}
function jfarmDrawBoardRecipeGuide(recipe){
 if(!recipe)return;
 g.fillStyle='rgba(12,20,15,.78)';g.fillRect(0,0,W,H);
 const x=150,y=50,w=660,h=440;
 const panel=g.createLinearGradient(x,y,x,y+h);panel.addColorStop(0,'#fff8e8');panel.addColorStop(.55,'#f0e3c7');panel.addColorStop(1,'#ddc9a2');
 g.fillStyle='rgba(0,0,0,.32)';rr(x+5,y+7,w,h,14);g.fill();g.fillStyle=panel;rr(x,y,w,h,14);g.fill();g.strokeStyle='#b18a54';g.lineWidth=2;rr(x+.5,y+.5,w-1,h-1,13);g.stroke();
 g.fillStyle='#344b39';rr(x+1,y+1,w-2,49,12);g.fill();g.fillStyle='#e7c987';txt('RECIPE GUIDE  /  조리 설명',x+22,y+20,8,'#e5cc94','left',900);txt(recipe.name,x+22,y+39,17,'#fff2d3','left',950);
 jfarmPixelButton(x+w-91,y+10,76,29,'닫기','#71553b','#efcf8d',9.5);
 g.fillStyle='#e8d9b9';rr(x+17,y+66,178,350,9);g.fill();g.strokeStyle='#c7b18a';rr(x+17.5,y+66.5,177,349,8);g.stroke();
 jfarmDrawDish(recipe,x+106,y+153,1.05);
 txt(recipe.tier==='beginner'?'초급 레시피':recipe.tier==='intermediate'?'중급 레시피':'고급 레시피',x+106,y+219,11,'#725638','center',900);
 txt('필요한 조리 도구',x+106,y+251,9,'#806b4c','center',750);
 txt(jfarmKitchenStationNames[recipe.station]||'조리 기구',x+106,y+273,11,'#4d613f','center',950);
 txt(`기준 조리 시간  ${Math.round(recipe.cookMs/1000)}초`,x+106,y+306,8.6,'#6f5a3c','center',800);
 txt(`완성 후 판매가  ${recipe.sellPrice.toLocaleString('ko-KR')}J`,x+106,y+328,8.5,'#87672f','center',850);
 // Exact ordered ingredients, including repeated crops.
 const rx=x+211,ry=y+66,rw=432;
 g.fillStyle='#fffaf0';rr(rx,ry,rw,178,8);g.fill();g.strokeStyle='#c9b68f';rr(rx+.5,ry+.5,rw-1,177,7);g.stroke();
 txt('① 준비할 재료  ·  아래 순서 그대로 넣으세요',rx+14,ry+23,10,'#5f4a31','left',950);
 recipe.ingredients.forEach((id,i)=>{
  const crop=jfarmCropById(id),yy=ry+37+i*26;
  g.fillStyle=i%2?'#f3ead7':'#eee2c9';rr(rx+10,yy,rw-20,23,4);g.fill();
  g.fillStyle='#84683e';g.beginPath();g.arc(rx+24,yy+11.5,8,0,Math.PI*2);g.fill();
  txt(String(i+1),rx+24,yy+14.5,8,'#fff4d9','center',950);
  if(crop)jfarmDrawPixelCrop(crop,4,rx+55,yy+18,.25);
  txt(crop?.name||'알 수 없는 작물',rx+76,yy+15,9,'#55442f','left',850);
 });
 const counts={};recipe.ingredients.forEach(id=>counts[id]=(counts[id]||0)+1);
 const summary=Object.entries(counts).map(([id,n])=>`${jfarmCropById(id)?.name||'작물'} ×${n}`).join('  ·  ');
 txt(`총 재료 ${recipe.ingredients.length}개  |  ${summary}`,rx+14,ry+164,7.2,'#806a49','left',800);
 g.fillStyle='#f8f0df';rr(rx,ry+190,rw,160,8);g.fill();g.strokeStyle='#c9b68f';rr(rx+.5,ry+190.5,rw-1,159,7);g.stroke();
 txt('② 조리 방법',rx+14,ry+214,11,'#5f4a31','left',950);
 const steps=[
  `1. 재료 ${recipe.ingredients.length}개를 위의 번호 순서대로 조리대 칸에 넣습니다.`,
  `2. ${jfarmKitchenStationNames[recipe.station]||'필요한 조리 기구'}에서 요리 시작을 누릅니다.`,
  '3. 조리가 끝나면 조리 기구에서 완성된 음식을 수령합니다.'
 ];
 steps.forEach((line,i)=>{g.fillStyle=i===1?'#e9e2cf':'#eee5d3';rr(rx+11,ry+226+i*32,rw-22,27,5);g.fill();txt(line,rx+21,ry+244+i*32,8.2,'#5b4a35','left',800);});
 txt('※ 재료 종류와 순서가 다르면 실패합니다. 실제 시간은 조리 기구 성능에 따라 달라집니다.',rx+14,ry+337,7.0,'#98664a','left',850);
}
function jfarmDrawFridge(){
 jfarmKitchenPanel('냉장고','FRESH FOOD STORAGE');
 const fridge=jfarm.kitchen.fridgeStorage||{},foods=jfarm.inventory.foods||{};
 [[foods,'가방 속 음식',70],[fridge,'냉장고 보관 음식',500]].forEach(([data,label,x])=>{g.fillStyle='#f9f1df';rr(x,93,390,378,10);g.fill();g.strokeStyle='#c1aa80';rr(x+.5,93.5,389,377,9);g.stroke();txt(label,x+195,122,14,'#4e3d29','center',900);const entries=Object.entries(data).filter(([,n])=>Number(n)>0);for(let i=0;i<8;i++){const e=entries[i],col=i%2,row=Math.floor(i/2),cx=x+14+col*180,cy=139+row*77;if(e){const [id,count]=e,r=jfarmRecipeById(id);g.fillStyle='#fff9eb';rr(cx,cy,168,68,7);g.fill();g.strokeStyle='#caba98';rr(cx+.5,cy+.5,167,67,6);g.stroke();jfarmDrawDish(r,cx+33,cy+35,.40,id==='burnt_food');txt(jfarmFoodName(id),cx+60,cy+27,8,'#54422d','left',850);txt(`×${count}`,cx+60,cy+45,9,'#806845','left',800);jfarmPixelButton(cx+119,cy+47,42,17,x===70?'보관':'꺼내기','#56714c','#d4d8ad',6.8);}}});
 txt('한 번에 한 개씩 옮길 수 있습니다. 냉장고에 넣은 음식은 판매 목록에서 제외됩니다.',480,495,8.5,'#776549','center',700);
}
function jfarmDrawFoodMarket(){
 jfarmKitchenPanel('청람 음식 상점','FARM-TO-TABLE MARKET');
 const entries=Object.entries(jfarm.inventory.foods||{}).filter(([,n])=>Number(n)>0),pages=Math.max(1,Math.ceil(entries.length/8)),page=clamp(jfarm.kitchen.foodPage||0,0,pages-1);jfarm.kitchen.foodPage=page;
 txt('직접 만든 요리를 판매하고 J코인을 받으세요.',480,99,10,'#715d41','center',750);
 for(let i=0;i<8;i++){const e=entries[page*8+i],col=i%2,row=Math.floor(i/2),x=65+col*420,y=122+row*78;if(e){const [id,count]=e,r=jfarmRecipeById(id),burnt=id==='burnt_food';g.fillStyle='#fffaf0';rr(x,y,405,68,8);g.fill();g.strokeStyle=burnt?'#6f6861':'#c6b58e';rr(x+.5,y+.5,404,67,7);g.stroke();jfarmDrawDish(r,x+42,y+35,.58,burnt);txt(jfarmFoodName(id),x+91,y+26,12,'#4e3c28','left',900);txt(`보유 ${count}개 · 개당 ${jfarmFoodValue(id).toLocaleString('ko-KR')}J`,x+91,y+47,9,'#816a47','left',750);jfarmPixelButton(x+292,y+19,96,32,'모두 판매','#7c6238','#e9d19a',9);}}
 jfarmPixelButton(318,455,85,28,'이전','#6a573d','#dec79a',9);txt(`${page+1} / ${pages}`,480,473,9,'#796648','center',800);jfarmPixelButton(557,455,85,28,'다음','#6a573d','#dec79a',9);
 if(!entries.length)txt('판매할 음식이 없습니다. 먼저 집에서 요리해 보세요.',480,280,15,'#806d50','center',800);
}
function jfarmEnsureStarterHouse(){
 const house=jfarm.house;house.furniture=Array.isArray(house.furniture)?house.furniture:[];
 let changed=false;
 const beds=house.furniture.filter(f=>jfarmFurnitureDef(f.itemId)?.type==='bed');
 if(!beds.length){const uid=`f${house.nextUid++}`;house.furniture.push({uid,itemId:'bed_basic',x:270,y:324});changed=true;}
 let desks=house.furniture.filter(f=>jfarmFurnitureDef(f.itemId)?.type==='desk');
 if(!desks.length){const uid=`f${house.nextUid++}`;house.furniture.push({uid,itemId:'desk_basic',x:500,y:238});desks=house.furniture.filter(f=>jfarmFurnitureDef(f.itemId)?.type==='desk');changed=true;}
 if(!house.computerUid||!house.furniture.some(f=>f.uid===house.computerUid&&jfarmFurnitureDef(f.itemId)?.type==='desk')){house.computerUid=desks[0]?.uid||null;changed=true;}
 if(!house.starterRoomLayoutV200){house.starterRoomLayoutV200=true;changed=true;}
 if(changed&&typeof jfarmSave==='function')jfarmSave();
}
jfarmEnsureStarterHouse();
function jfarmDayNumber(){const c=jfarmCalendar();return (c.year-1)*112+c.season*28+(c.day-1);}
function jfarmBestBed(){return (jfarm.house.furniture||[]).map(f=>jfarmFurnitureDef(f.itemId)).filter(x=>x&&x.type==='bed').sort((a,b)=>b.recovery-a.recovery)[0]||null;}
function jfarmSleepRecovery(){const bed=jfarmBestBed();return bed?bed.recovery:22;}
function jfarmCollectParcel(){const parcel=jfarm.house.parcels.shift();if(!parcel)return;const item=jfarmFurnitureDef(parcel.itemId);if(!item)return;jfarm.house.storage[item.id]=(Number(jfarm.house.storage[item.id])||0)+1;jfarmNotice(`${item.name} 택배를 받았습니다. 집 안에서 원하는 위치에 배치하세요.`,5000);jfarmSave();}
function jfarmDeliverOrders(){
 const day=jfarmDayNumber(),due=[],keep=[],seen=new Set();
 const orders=Array.isArray(jfarm.house.orders)?jfarm.house.orders:[];
 for(const order of orders){
  if(!order||typeof order!=='object')continue;
  const itemId=String(order.itemId||''),item=jfarmFurnitureDef(itemId);
  const uid=String(order.uid||''),hasCreated=order.createdDay!==undefined&&order.createdDay!==null,created=Number(order.createdDay),delivery=Number(order.deliveryDay),price=Number(order.price);
  // New orders carry createdDay. Older legitimate v202 orders did not, so retain them
  // when their order ID, catalog item, delivery day and paid price are all valid.
  const dateValid=Number.isFinite(delivery)&&Number.isInteger(delivery)&&(hasCreated?(Number.isFinite(created)&&Number.isInteger(created)&&created>=0&&delivery>created):delivery>=1);
  const valid=!!item&&uid.startsWith('order_')&&dateValid&&Number.isFinite(price)&&price>=0&&!seen.has(uid);
  if(!valid)continue;
  seen.add(uid);
  if(delivery<=day)due.push(order);else keep.push(order);
 }
 jfarm.house.orders=keep;
 for(const order of due){
  const item=jfarmFurnitureDef(order.itemId);if(!item)continue;
  const already=jfarm.house.parcels.some(p=>p&&p.orderUid===order.uid);
  if(!already)jfarm.house.parcels.push({uid:`parcel_${order.uid}`,orderUid:order.uid,itemId:item.id,arrivedDay:day});
 }
 if(due.length)jfarmNotice(`주문한 택배 ${due.length}개가 현관 앞에 도착했습니다!`,6000);
}
function jfarmOrderFurniture(item){
 if(!item||!item.id)return false;
 const catalogItem=jfarmFurnitureDef(item.id);
 if(!catalogItem||catalogItem.price<=0||Number(item.price)!==Number(catalogItem.price))return false;
 if(economy.coins<catalogItem.price){jfarmNotice('J코인이 부족합니다.');return false;}
 if(!Array.isArray(jfarm.house.orders))jfarm.house.orders=[];
 const createdDay=jfarmDayNumber(),uid=`order_${Date.now()}_${jfarm.house.nextUid++}`;
 economy.coins-=catalogItem.price;
 jfarm.house.orders.push({uid,itemId:catalogItem.id,createdDay,deliveryDay:createdDay+1,price:catalogItem.price,confirmed:true});
 jfarmNotice(`${catalogItem.name} 주문 완료 · 하루 뒤 현관 앞에 배송됩니다.`,4800);
 jfarmSave();playSfx('button');return true;
}
function jfarmCanPlaceFurniture(itemId,x,y,ignoreUid=null){const d=jfarmFurnitureDef(itemId);if(!d)return false;if(d.type==='recipeBoard'){if(x<240||x>710||y<88||y>165)return false;for(const f of jfarm.house.furniture){if(f.uid===ignoreUid)continue;const q=jfarmFurnitureDef(f.itemId);if(q?.type==='recipeBoard'&&Math.abs(x-f.x)<(d.w+q.w)/2-8)return false;}return true;}const left=x-d.w/2,right=x+d.w/2,top=y-d.h/2,bottom=y+d.h/2;if(left<112||right>848||top<188||bottom>422)return false;if(Math.abs(x-jfarm.player.x)<d.w/2+24&&Math.abs(y-jfarm.player.y)<d.h/2+24)return false;for(const f of jfarm.house.furniture){if(f.uid===ignoreUid)continue;const q=jfarmFurnitureDef(f.itemId);if(!q)continue;if(Math.abs(x-f.x)<(d.w+q.w)/2-6&&Math.abs(y-f.y)<(d.h+q.h)/2-6)return false;}return true;}
let jfarmRoomBackgroundCache=null;
function jfarmBuildRoomBackground(){
 const previous=g,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;g=canvas.getContext('2d');
 try{
  g.fillStyle='#17221e';g.fillRect(0,0,W,H);
  const outer=g.createLinearGradient(0,24,0,490);outer.addColorStop(0,'#34463a');outer.addColorStop(1,'#17251e');g.fillStyle=outer;rr(36,24,888,472,18);g.fill();
  g.fillStyle='#73523b';rr(51,37,858,422,12);g.fill();
  const wall=g.createLinearGradient(0,38,0,174);wall.addColorStop(0,'#8b6849');wall.addColorStop(.58,'#79563e');wall.addColorStop(1,'#60432f');g.fillStyle=wall;g.fillRect(56,40,848,128);
  for(let x=66;x<900;x+=46){g.fillStyle='rgba(255,222,169,.035)';g.fillRect(x,44,2,115);g.fillStyle='rgba(37,24,18,.10)';g.fillRect(x+3,44,1,115);}
  // Framed farm landscape over the former wall-mounted computer location.
  g.fillStyle='rgba(29,20,15,.24)';rr(406,49,148,103,7);g.fill();g.fillStyle='#4b3527';rr(412,45,136,99,5);g.fill();g.strokeStyle='#d9b77e';g.lineWidth=4;rr(414,47,132,95,4);g.stroke();
  const art=g.createLinearGradient(0,54,0,136);art.addColorStop(0,'#a7d0c1');art.addColorStop(.58,'#e7d39b');art.addColorStop(1,'#789b69');g.fillStyle=art;rr(421,54,118,81,2);g.fill();
  g.fillStyle='#6b9365';g.beginPath();g.moveTo(421,112);g.lineTo(462,78);g.lineTo(486,102);g.lineTo(514,74);g.lineTo(539,108);g.lineTo(539,135);g.lineTo(421,135);g.closePath();g.fill();
  g.fillStyle='#4d7650';g.beginPath();g.moveTo(421,122);g.lineTo(454,99);g.lineTo(478,117);g.lineTo(511,96);g.lineTo(539,120);g.lineTo(539,135);g.lineTo(421,135);g.closePath();g.fill();
  g.fillStyle='#f3d99d';g.beginPath();g.arc(510,71,9,0,Math.PI*2);g.fill();
  // Side windows with curtains, trim and highlights.
  for(const wx of [150,810]){
   g.fillStyle='rgba(30,22,16,.26)';rr(wx-57,52,114,98,8);g.fill();
   g.fillStyle='#4b3528';rr(wx-52,47,104,94,6);g.fill();g.strokeStyle='#d8b981';g.lineWidth=3;rr(wx-48,51,96,86,4);g.stroke();
   const glass=g.createLinearGradient(0,55,0,133);glass.addColorStop(0,'#b5d9d1');glass.addColorStop(1,'#76a7a7');g.fillStyle=glass;rr(wx-43,56,86,76,2);g.fill();
   g.fillStyle='rgba(255,255,255,.24)';g.fillRect(wx-38,61,24,17);g.fillRect(wx+9,61,24,17);
   g.fillStyle='#e7ca8f';g.fillRect(wx-3,56,6,76);g.fillRect(wx-43,91,86,5);
   g.fillStyle='#a67b58';g.beginPath();g.moveTo(wx-54,46);g.lineTo(wx-45,46);g.lineTo(wx-45,142);g.lineTo(wx-54,132);g.closePath();g.fill();g.beginPath();g.moveTo(wx+54,46);g.lineTo(wx+45,46);g.lineTo(wx+45,142);g.lineTo(wx+54,132);g.closePath();g.fill();
  }
  g.fillStyle='#d8b77e';g.fillRect(52,160,856,9);g.fillStyle='#493327';g.fillRect(52,169,856,5);
  // Rich honey-walnut floor, drawn once and reused every frame.
  const floor=g.createLinearGradient(0,174,0,458);floor.addColorStop(0,'#a77b54');floor.addColorStop(.45,'#956b49');floor.addColorStop(1,'#765137');g.fillStyle=floor;g.fillRect(56,174,848,282);
  for(let row=0;row<7;row++){
   const y=178+row*40;g.fillStyle=row%2?'rgba(255,220,171,.08)':'rgba(52,31,20,.08)';g.fillRect(56,y,848,2);
   const shift=(row%2)*54;
   for(let x=56-shift;x<910;x+=108){g.strokeStyle='rgba(57,34,22,.20)';g.lineWidth=1;g.beginPath();g.moveTo(x,y+2);g.lineTo(x,y+39);g.stroke();g.fillStyle='rgba(245,211,161,.20)';g.fillRect(x+9,y+8,22,1);g.fillRect(x+49,y+30,14,1);}
  }
  // Perspective floor seams and bevel lighting give the flat 2D room a deeper 2.5D read.
  g.save();g.beginPath();g.rect(56,174,848,282);g.clip();
  for(let col=-5;col<=5;col++){
   const topX=480+col*19,bottomX=480+col*79;g.strokeStyle='rgba(48,28,18,.12)';g.lineWidth=1;g.beginPath();g.moveTo(topX,174);g.lineTo(bottomX,456);g.stroke();
  }
  g.restore();
  const sheen=g.createLinearGradient(56,174,904,456);sheen.addColorStop(0,'rgba(255,224,172,.12)');sheen.addColorStop(.38,'rgba(255,255,255,.015)');sheen.addColorStop(1,'rgba(28,18,12,.24)');g.fillStyle=sheen;g.fillRect(56,174,848,282);
  const ambient=g.createRadialGradient(480,250,18,480,270,390);ambient.addColorStop(0,'rgba(255,218,153,.12)');ambient.addColorStop(1,'rgba(12,8,4,0)');g.fillStyle=ambient;g.fillRect(56,174,848,282);
  // Skirting, threshold and a detailed entrance door.
  g.fillStyle='#513626';g.fillRect(52,452,856,9);g.fillStyle='#d4b27a';g.fillRect(52,452,856,3);
  g.fillStyle='rgba(25,16,10,.28)';rr(439,405,82,58,5);g.fill();g.fillStyle='#553923';rr(445,399,70,62,4);g.fill();g.fillStyle='#986a43';rr(450,404,60,57,3);g.fill();g.strokeStyle='#d9b57a';g.lineWidth=2;rr(452,406,56,53,2);g.stroke();
  g.fillStyle='#e9ca7d';g.beginPath();g.arc(497,435,3,0,Math.PI*2);g.fill();
  // Soft interior edge shading.
  const vignette=g.createRadialGradient(480,280,160,480,280,520);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(8,15,12,.30)');g.fillStyle=vignette;g.fillRect(36,24,888,472);
 }finally{const built=g;g=previous;jfarmRoomBackgroundCache=canvas;}
}
function jfarmDrawRoomBase(){if(!jfarmRoomBackgroundCache)jfarmBuildRoomBackground();g.drawImage(jfarmRoomBackgroundCache,0,0);}
function jfarmDrawFurniture(item,x,y,scale=1,ghost=false,uid=null){
 const d=jfarmFurnitureDef(item);if(!d)return;g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);g.globalAlpha=ghost?.58:1;
 g.fillStyle='rgba(20,16,12,.24)';g.beginPath();g.ellipse(0,d.h*.39,d.w*.46,5,0,0,Math.PI*2);g.fill();
 if(d.type==='bed'){
  const w=d.w,h=d.h;g.fillStyle='#5b3828';rr(-w/2,-h/2,w,h,7);g.fill();g.strokeStyle='#d6b27d';g.lineWidth=3;rr(-w/2,-h/2,w,h,7);g.stroke();g.fillStyle='#d8c2a0';rr(-w/2+6,-h/2+6,w-12,h-12,5);g.fill();g.fillStyle='#f1e7d1';rr(-w/2+9,-h/2+9,w-18,26,5);g.fill();g.fillStyle=d.id==='bed_royal'?'#6c5d91':d.id==='bed_luxury'?'#547f8c':d.id==='bed_double'?'#819d68':d.id==='bed_cozy'?'#b06d69':'#a77a4e';rr(-w/2+8,-h/2+37,w-16,h-46,4);g.fill();for(let i=0;i<4;i++){g.fillStyle='rgba(255,239,201,.24)';g.fillRect(-w/2+15+i*12,-h/2+45,2,h-62);}g.fillStyle='#a07850';g.fillRect(-w/2+5,h/2-7,w-10,5);g.strokeStyle='rgba(255,247,220,.55)';g.lineWidth=1;g.beginPath();g.moveTo(-w/2+12,-h/2+32);g.lineTo(w/2-12,-h/2+32);g.stroke();g.fillStyle='rgba(255,255,255,.30)';g.fillRect(-w/2+12,-h/2+12,4,3);g.fillRect(w/2-16,-h/2+12,4,3);
 }else if(d.type==='wardrobe'){
  g.fillStyle='#543722';rr(-d.w/2,-d.h/2,d.w,d.h,4);g.fill();g.fillStyle='#9c7148';rr(-d.w/2+4,-d.h/2+4,d.w-8,d.h-8,3);g.fill();g.strokeStyle='#d6b27d';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-d.h/2+5);g.lineTo(0,d.h/2-5);g.stroke();g.fillStyle='#e6c77d';g.fillRect(-5,-2,2,8);g.fillRect(3,-2,2,8);
 }else if(d.type==='rug'){
  g.fillStyle='#553b31';rr(-d.w/2,-d.h/2,d.w,d.h,9);g.fill();g.fillStyle='#b96d6b';rr(-d.w/2+5,-d.h/2+5,d.w-10,d.h-10,7);g.fill();g.strokeStyle='#edc49a';g.lineWidth=2;rr(-d.w/2+10,-d.h/2+10,d.w-20,d.h-20,5);g.stroke();for(let i=-2;i<=2;i++){g.fillStyle='#f3d9a6';g.beginPath();g.arc(i*16,0,3,0,Math.PI*2);g.fill();}
 }else if(d.type==='desk'){
  const w=d.w,h=d.h;
  // Carved walnut legs and a layered beveled tabletop.
  g.fillStyle='#4a3020';rr(-w/2+7,-h/2+7,w-14,h-4,6);g.fill();
  g.fillStyle='#6b452b';rr(-w/2+8,-h/2+7,12,h+7,3);g.fill();rr(w/2-20,-h/2+7,12,h+7,3);g.fill();
  const top=g.createLinearGradient(-w/2,-h/2,w/2,h/2);top.addColorStop(0,'#d7a66c');top.addColorStop(.42,'#b9804b');top.addColorStop(1,'#80502f');g.fillStyle=top;rr(-w/2,-h/2,w,h-10,7);g.fill();
  g.strokeStyle='#edc58a';g.lineWidth=2;rr(-w/2+2,-h/2+2,w-4,h-14,5);g.stroke();
  g.strokeStyle='rgba(73,40,22,.35)';g.lineWidth=1;for(let k=0;k<4;k++){g.beginPath();g.moveTo(-w/2+12,-h/2+12+k*8);g.quadraticCurveTo(0,-h/2+8+k*8,w/2-12,-h/2+12+k*8);g.stroke();}
  g.fillStyle='#63402a';rr(-w/2+9,h/2-17,w-18,9,2);g.fill();g.fillStyle='#e4bd7e';g.fillRect(-w/2+11,h/2-17, w-22,2);
  const hasComputer=uid?jfarm.house.computerUid===uid:(item==='desk_basic'||item==='desk');
  if(hasComputer){
   // Monitor, stand, keyboard and mouse sit ON the tabletop, never on the wall.
   g.fillStyle='rgba(24,19,15,.28)';rr(-23,-h/2-3,46,37,4);g.fill();
   const bezel=g.createLinearGradient(-20,-h/2-24,20,-h/2+7);bezel.addColorStop(0,'#39484a');bezel.addColorStop(1,'#121f25');g.fillStyle=bezel;rr(-22,-h/2-27,44,31,4);g.fill();g.strokeStyle='#d5c29a';g.lineWidth=1.6;rr(-22,-h/2-27,44,31,4);g.stroke();
   const screen=g.createLinearGradient(0,-h/2-24,0,-h/2+1);screen.addColorStop(0,'#8fd0cf');screen.addColorStop(1,'#285a69');g.fillStyle=screen;rr(-17,-h/2-23,34,22,2);g.fill();
   g.fillStyle='#e8e9ca';g.fillRect(-13,-h/2-18,12,2);g.fillRect(-13,-h/2-13,23,2);g.fillRect(-13,-h/2-8,18,2);
   g.fillStyle='#87999a';g.fillRect(-3,-h/2+4,6,7);g.fillStyle='#435051';rr(-10,-h/2+9,20,3,1);g.fill();
   g.fillStyle='#4c3426';rr(-19,-h/2+14,29,7,2);g.fill();g.fillStyle='#d9c59f';g.fillRect(-16,-h/2+16,22,1);g.fill();
   g.fillStyle='#ded6bb';g.beginPath();g.ellipse(16,-h/2+18,4,3,0,0,Math.PI*2);g.fill();g.strokeStyle='#9f8a6c';g.lineWidth=1;g.stroke();
  }
 }else if(d.type==='cooker'){
  const w=d.w,h=d.h;g.fillStyle='#3c3028';rr(-w/2,-h/2,w,h,7);g.fill();
  const shell=g.createLinearGradient(-w/2,-h/2,w/2,h/2);shell.addColorStop(0,'#e4d5b8');shell.addColorStop(.45,'#9eaa9b');shell.addColorStop(1,'#536b65');g.fillStyle=shell;rr(-w/2+3,-h/2+3,w-6,h-6,6);g.fill();g.strokeStyle='#f0d49b';g.lineWidth=1.5;rr(-w/2+3.5,-h/2+3.5,w-7,h-7,5);g.stroke();
  if(d.station==='pan'){g.fillStyle='#293b3a';g.beginPath();g.ellipse(-2,-4,Math.min(18,w*.32),12,0,0,Math.PI*2);g.fill();g.strokeStyle='#d8c9a5';g.lineWidth=3;g.beginPath();g.moveTo(12,-4);g.lineTo(w/2+12,-9);g.stroke();g.fillStyle='#dfad58';g.beginPath();g.arc(-2,-4,5,0,Math.PI*2);g.fill();}
  else if(d.station==='pot'){g.fillStyle='#273f3d';rr(-19,-17,38,29,7);g.fill();g.fillStyle='#9aaea4';rr(-17,-15,34,23,5);g.fill();g.fillStyle='#34483f';g.beginPath();g.ellipse(0,-15,18,5,0,0,Math.PI*2);g.fill();g.fillStyle='#cfaa69';g.fillRect(-5,-22,10,3);}
  else if(d.station==='blender'){g.fillStyle='#425754';rr(-10,-25,20,36,5);g.fill();const glass=g.createLinearGradient(-8,-23,8,9);glass.addColorStop(0,'rgba(212,244,225,.82)');glass.addColorStop(1,'rgba(74,146,130,.8)');g.fillStyle=glass;rr(-8,-23,16,28,4);g.fill();g.fillStyle='#e9bf6b';g.fillRect(-5,-22,10,2);g.fillStyle='#d2b57d';rr(-15,11,30,8,3);g.fill();}
  else if(d.station==='toaster'){g.fillStyle='#b9c3b8';rr(-20,-12,40,24,6);g.fill();g.strokeStyle='#f2dfb6';g.lineWidth=1.5;rr(-20,-12,40,24,6);g.stroke();g.fillStyle='#493e32';rr(-13,-8,26,5,2);g.fill();g.fillStyle='#d5aa5f';g.fillRect(-12,-6,24,2);g.fillStyle='#c67d47';g.beginPath();g.arc(14,6,3,0,Math.PI*2);g.fill();}
  else {g.fillStyle='#1d2c30';rr(-w*.32,-h*.32,w*.64,h*.42,5);g.fill();const door=g.createLinearGradient(0,-h*.28,0,h*.06);door.addColorStop(0,'#8fb7b5');door.addColorStop(1,'#385f66');g.fillStyle=door;rr(-w*.27,-h*.27,w*.54,h*.32,3);g.fill();g.strokeStyle='#e7cf98';g.lineWidth=1.6;rr(-w*.27,-h*.27,w*.54,h*.32,3);g.stroke();g.fillStyle='#d9b66f';g.fillRect(w*.34,-h*.18,3,h*.32);g.fillStyle='#586b61';rr(-w*.32,h*.19,w*.64,7,2);g.fill();}
 }else if(d.type==='recipeBoard'){
  const w=d.w,h=d.h;g.fillStyle='#4d3020';rr(-w/2,-h/2,w,h,5);g.fill();g.fillStyle='#9d7044';rr(-w/2+4,-h/2+4,w-8,h-8,3);g.fill();g.fillStyle='#e4d3aa';rr(-w/2+9,-h/2+9,w-18,h-18,2);g.fill();
  for(let i=0;i<4;i++){const xx=-w/2+17+(i%2)*62,yy=-h/2+17+Math.floor(i/2)*28;g.fillStyle='#fff2d5';rr(xx,yy,52,22,2);g.fill();g.strokeStyle='#bba477';g.lineWidth=.8;rr(xx+.5,yy+.5,51,21,2);g.stroke();g.fillStyle=['#d8755b','#d8b05c','#7fa47a','#7896b1'][i];g.beginPath();g.arc(xx+8,yy+7,2.4,0,Math.PI*2);g.fill();g.fillStyle='#8e7855';g.fillRect(xx+14,yy+7,29,2);g.fillRect(xx+14,yy+12,22,1.5);}
  g.fillStyle='#d9b46e';g.beginPath();g.arc(0,-h/2+4,3,0,Math.PI*2);g.fill();
 }else if(d.type==='fridge'){
  const w=d.w,h=d.h;const metal=g.createLinearGradient(-w/2,0,w/2,0);metal.addColorStop(0,'#536a6c');metal.addColorStop(.3,'#d1ded6');metal.addColorStop(.65,'#879e9b');metal.addColorStop(1,'#40585a');g.fillStyle=metal;rr(-w/2,-h/2,w,h,6);g.fill();g.strokeStyle='#f0d8a5';g.lineWidth=2;rr(-w/2+.5,-h/2+.5,w-1,h-1,6);g.stroke();g.strokeStyle='rgba(40,57,55,.65)';g.lineWidth=1.5;g.beginPath();g.moveTo(-w/2+4,-2);g.lineTo(w/2-4,-2);g.stroke();g.fillStyle='#d9c18f';rr(w/2-13,-h/2+17,4,24,2);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-w/2+7,-h/2+7,3,h-17);
 }else if(d.type==='sofa'){
  const w=d.w,h=d.h;
  g.fillStyle='#4a2e20';rr(-w/2+5,-h/2+8,w-10,h-2,11);g.fill();
  g.fillStyle='#6b4934';rr(-w/2+3,-h/2+1,w-6,h-13,10);g.fill();
  const fabric=g.createLinearGradient(-w/2,-h/2,w/2,h/2);fabric.addColorStop(0,'#bd9270');fabric.addColorStop(.48,'#91664e');fabric.addColorStop(1,'#674735');g.fillStyle=fabric;rr(-w/2+7,-h/2+4,w-14,h-19,9);g.fill();
  g.fillStyle='#d4b18d';rr(-w/2+11,-h/2+9,w-22,22,7);g.fill();
  for(let i=0;i<3;i++){const px=-w/2+13+i*(w-30)/3;g.fillStyle=['#d4b18d','#e1c5a1','#c69b7c'][i];rr(px,-h/2+34,(w-34)/3,25,6);g.fill();g.strokeStyle='rgba(73,45,30,.28)';g.lineWidth=1;rr(px+.5,-h/2+34.5,(w-35)/3,24,5);g.stroke();}
  g.fillStyle='#533724';rr(-w/2+11,h/2-13,w-22,8,3);g.fill();g.fillStyle='#d8b58d';g.fillRect(-w/2+16,h/2-13,w-32,2);
 }else if(d.type==='coffeeTable'){
  const w=d.w,h=d.h;g.fillStyle='#4a3020';g.fillRect(-w/2+12,-h/2+8,7,h+2);g.fillRect(w/2-19,-h/2+8,7,h+2);
  g.fillStyle='#7a4d2f';rr(-w/2,-h/2+1,w,h-8,14);g.fill();const top=g.createLinearGradient(-w/2,-h/2,w/2,h/2);top.addColorStop(0,'#e0b77f');top.addColorStop(.55,'#b9804d');top.addColorStop(1,'#80502e');g.fillStyle=top;rr(-w/2+2,-h/2,w-4,h-12,13);g.fill();g.strokeStyle='#f0cd94';g.lineWidth=2;rr(-w/2+5,-h/2+3,w-10,h-19,10);g.stroke();g.fillStyle='rgba(255,255,255,.24)';g.fillRect(-w/2+15,-h/2+8,w-30,2);
 }else if(d.type==='nightstand'){
  const w=d.w,h=d.h;g.fillStyle='#4b2f20';rr(-w/2,-h/2+3,w,h-3,5);g.fill();const wood=g.createLinearGradient(-w/2,0,w/2,0);wood.addColorStop(0,'#6c452a');wood.addColorStop(.5,'#ba8755');wood.addColorStop(1,'#74482c');g.fillStyle=wood;rr(-w/2+3,-h/2,w-6,h-9,4);g.fill();g.fillStyle='#d9b17a';rr(-w/2+8,-h/2+8,w-16,13,3);g.fill();g.fillStyle='#6a452c';g.beginPath();g.arc(0,-h/2+14,2.5,0,Math.PI*2);g.fill();g.fillStyle='#9b7047';rr(-w/2+6,2,w-12,13,3);g.fill();g.fillStyle='#e8c78f';g.fillRect(-2,7,4,2);
 }else if(d.type==='mirror'){
  g.fillStyle='rgba(15,10,8,.22)';g.beginPath();g.ellipse(0,d.h*.46,22,5,0,0,Math.PI*2);g.fill();g.fillStyle='#583a27';rr(-d.w/2,-d.h/2,d.w,d.h,21);g.fill();g.fillStyle='#d7b47d';rr(-d.w/2+4,-d.h/2+4,d.w-8,d.h-8,18);g.fill();const glass=g.createLinearGradient(-d.w/2,0,d.w/2,0);glass.addColorStop(0,'#71969a');glass.addColorStop(.45,'#d1e2d8');glass.addColorStop(1,'#68878d');g.fillStyle=glass;rr(-d.w/2+8,-d.h/2+8,d.w-16,d.h-16,14);g.fill();g.fillStyle='rgba(255,255,255,.48)';g.beginPath();g.moveTo(-12,-d.h/2+14);g.lineTo(-4,-d.h/2+14);g.lineTo(6,d.h/2-14);g.lineTo(-2,d.h/2-14);g.closePath();g.fill();g.fillStyle='#69472e';rr(-d.w/2+5,d.h/2-5,d.w-10,7,2);g.fill();
 }else if(d.type==='television'){
  const w=d.w,h=d.h;g.fillStyle='#4a3022';rr(-w/2+9,-h/2+20,w-18,h-18,5);g.fill();g.fillStyle='#8d603a';rr(-w/2+3,h/2-13,w-6,8,3);g.fill();g.fillStyle='#17242a';rr(-w/2+1,-h/2,w-2,42,5);g.strokeStyle='#d7b781';g.lineWidth=2;rr(-w/2+1.5,-h/2+.5,w-3,41,5);g.stroke();const tv=g.createLinearGradient(0,-h/2,0,-h/2+38);tv.addColorStop(0,'#9bd4cf');tv.addColorStop(1,'#24576b');g.fillStyle=tv;rr(-w/2+7,-h/2+6,w-14,29,2);g.fill();g.fillStyle='rgba(255,255,255,.45)';g.fillRect(-w/2+12,-h/2+11,18,2);g.fillStyle='#d7bc83';g.fillRect(-5,-h/2+43,10,4);
 }else if(d.type==='floorLamp'){
  g.fillStyle='#553a29';g.beginPath();g.ellipse(0,d.h*.38,14,5,0,0,Math.PI*2);g.fill();g.fillStyle='#9a754c';g.fillRect(-3,-d.h*.13,6,d.h*.55);g.fillStyle='#d0aa6e';g.beginPath();g.moveTo(-17,-d.h*.2);g.lineTo(-12,-d.h*.5);g.lineTo(12,-d.h*.5);g.lineTo(17,-d.h*.2);g.closePath();g.fill();g.strokeStyle='#f3d9a3';g.lineWidth=2;g.stroke();g.fillStyle='#fff1bd';g.beginPath();g.ellipse(0,-d.h*.2,11,4,0,0,Math.PI*2);g.fill();
 }else if(d.type==='diningTable'){
  const w=d.w,h=d.h;g.fillStyle='#4c2f1e';g.fillRect(-w/2+12,-h/2+18,8,h);g.fillRect(w/2-20,-h/2+18,8,h);const top=g.createLinearGradient(-w/2,-h/2,w/2,h/2);top.addColorStop(0,'#e2ba82');top.addColorStop(.5,'#b9824e');top.addColorStop(1,'#74472b');g.fillStyle=top;rr(-w/2,-h/2,w,h-15,10);g.fill();g.strokeStyle='#f2d19c';g.lineWidth=2;rr(-w/2+3,-h/2+3,w-6,h-22,7);g.stroke();g.fillStyle='#efe0bd';rr(-10,-h/2+9,20,13,3);g.fill();g.fillStyle='#7c4d2f';g.fillRect(-1,-h/2+9,2,13);
 }else if(d.type==='petBed'){
  g.fillStyle='#593b2c';rr(-d.w/2,-d.h/2,d.w,h,15);g.fill();g.fillStyle='#bd8c69';rr(-d.w/2+5,-d.h/2+5,d.w-10,h-10,13);g.fill();g.fillStyle='#e2b998';rr(-d.w/2+12,-d.h/2+10,d.w-24,h-22,10);g.fill();g.fillStyle='rgba(255,255,255,.22)';g.fillRect(-d.w/2+14,-d.h/2+14,d.w-28,3);
 }else if(d.type==='chair'){
  g.fillStyle='#5e3e2b';rr(-d.w/2,-d.h/2,d.w,d.h,7);g.fill();g.fillStyle='#c18b56';rr(-d.w/2+5,-d.h/2+5,d.w-10,d.h-10,6);g.fill();g.fillStyle='#e5c28a';g.fillRect(-d.w/2+7,-d.h/2+7,d.w-14,3);
 }else if(d.type==='bookshelf'){
  g.fillStyle='#563a27';rr(-d.w/2,-d.h/2,d.w,d.h,4);g.fill();g.fillStyle='#9f7449';rr(-d.w/2+4,-d.h/2+4,d.w-8,d.h-8,2);g.fill();for(let i=0;i<5;i++){g.fillStyle=['#b95d52','#d5ad62','#71916a','#718ba0','#b68ac1'][i];g.fillRect(-d.w/2+8+i*15,-d.h/2+8,10,d.h-17);}g.fillStyle='#e4c891';g.fillRect(-d.w/2+4,0,d.w-8,3);
 }else if(d.type==='lamp'){
  g.fillStyle='#654329';g.beginPath();g.ellipse(0,d.h*.35,15,5,0,0,Math.PI*2);g.fill();g.fillStyle='#bd8b48';g.fillRect(-3,-5,6,18);g.fillStyle='#f5d78c';g.beginPath();g.arc(0,-7,10,0,Math.PI*2);g.fill();g.fillStyle='#fff4c7';g.beginPath();g.arc(-2,-10,4,0,Math.PI*2);g.fill();
 }else if(d.type==='radio'){
  g.fillStyle='#4c3428';rr(-d.w/2,-d.h/2,d.w,d.h,5);g.fill();g.fillStyle='#b47b48';rr(-d.w/2+4,-d.h/2+4,d.w-8,d.h-8,3);g.fillStyle='#2d3330';g.beginPath();g.arc(-10,0,8,0,Math.PI*2);g.fill();g.strokeStyle='#e0c28d';g.lineWidth=2;g.beginPath();g.arc(-10,0,5,0,Math.PI*2);g.stroke();g.fillStyle='#e8ce92';g.fillRect(5,-7,4,14);g.fillRect(13,-7,4,14);
 }else if(d.type==='aquarium'){
  g.fillStyle='#49382c';rr(-d.w/2,-d.h/2,d.w,d.h,5);g.fill();g.fillStyle='#6d9fa2';rr(-d.w/2+4,-d.h/2+4,d.w-8,d.h-8,3);g.fill();g.fillStyle='#2f7186';rr(-d.w/2+7,-d.h/2+10,d.w-14,d.h-15,2);g.fill();g.fillStyle='#e6c78a';g.fillRect(-d.w/2+7,d.h/2-8,d.w-14,3);g.fillStyle='#f6be61';g.beginPath();g.ellipse(-11,-2,7,4,0,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(-18,-2);g.lineTo(-24,-6);g.lineTo(-24,2);g.closePath();g.fill();g.fillStyle='#e8e1c7';g.beginPath();g.arc(13,4,4,0,Math.PI*2);g.fill();
 }else if(d.type==='clock'){
  g.fillStyle='#5a3d2b';g.beginPath();g.arc(0,0,17,0,Math.PI*2);g.fill();g.fillStyle='#f0dfb8';g.beginPath();g.arc(0,0,13,0,Math.PI*2);g.fill();g.strokeStyle='#614a34';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,-8);g.moveTo(0,0);g.lineTo(7,3);g.stroke();
 }else if(d.type==='plant'){
  g.fillStyle='#9d6540';g.beginPath();g.moveTo(-13,0);g.lineTo(13,0);g.lineTo(10,17);g.lineTo(-10,17);g.closePath();g.fill();for(let i=0;i<5;i++){g.save();g.rotate((i-2)*.32);g.fillStyle=i%2?'#3e884b':'#66a85b';g.beginPath();g.ellipse(0,-12,6,15,0,0,Math.PI*2);g.fill();g.fillStyle='#b4d87a';g.fillRect(-1,-22,2,8);g.restore();}
 }
 g.restore();
}
function jfarmDrawBasicFuton(x=300,y=330){
 g.save();g.translate(x,y);g.fillStyle='rgba(22,16,12,.22)';g.beginPath();g.ellipse(0,31,39,9,0,0,Math.PI*2);g.fill();g.fillStyle='#72503b';rr(-34,-35,68,68,7);g.fill();g.fillStyle='#c9b18b';rr(-30,-31,60,60,6);g.fill();g.fillStyle='#e8dfc9';rr(-25,-25,50,17,5);g.fill();g.fillStyle='#a77a59';rr(-25,-2,50,27,5);g.fill();g.fillStyle='#f5e7c8';rr(-24,-22,17,13,4);g.fill();g.strokeStyle='#e0c18b';g.lineWidth=2;rr(-30,-31,60,60,6);g.stroke();g.restore();
}
function jfarmDrawHouseControls(){
 const cx=88,cy=480,near=jfarmHouseTargets(),ready=!!near&&near.distance<=near.range;
 // A real thumb-stick: visible cardinal guides and a movable thumb that follows touch input.
 g.save();g.fillStyle='rgba(11,19,15,.82)';rr(13,428,158,104,15);g.fill();g.strokeStyle='#d7c18c';g.lineWidth=2;rr(14,429,156,102,14);g.stroke();
 const base=g.createRadialGradient(cx-9,cy-12,6,cx,cy,53);base.addColorStop(0,'#596454');base.addColorStop(.78,'#303d33');base.addColorStop(1,'#17251e');g.fillStyle=base;g.beginPath();g.arc(cx,cy,45,0,Math.PI*2);g.fill();g.strokeStyle='#e7d3a4';g.lineWidth=2.4;g.stroke();
 g.strokeStyle='rgba(240,226,190,.35)';g.lineWidth=1;g.beginPath();g.arc(cx,cy,31,0,Math.PI*2);g.stroke();
 const arrows=[[0,-1],[1,0],[0,1],[-1,0]];arrows.forEach(([ax,ay])=>{const px=cx+ax*34,py=cy+ay*34;g.fillStyle='rgba(248,238,213,.78)';g.beginPath();g.moveTo(px+ax*5,py+ay*5);g.lineTo(px-ay*5-ax*2,py-ax*5-ay*2);g.lineTo(px+ay*5-ax*2,py+ax*5-ay*2);g.closePath();g.fill();});
 const kx=cx+(jfarmJoystick.x||0)*29,ky=cy+(jfarmJoystick.y||0)*29;const thumb=g.createRadialGradient(kx-5,ky-6,2,kx,ky,18);thumb.addColorStop(0,'#fff9e8');thumb.addColorStop(.55,'#d8cba8');thumb.addColorStop(1,'#867e66');g.fillStyle=thumb;g.beginPath();g.arc(kx,ky,16,0,Math.PI*2);g.fill();g.strokeStyle='#554a36';g.lineWidth=2;g.stroke();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(kx-5,ky-6,4,0,Math.PI*2);g.fill();
 g.restore();
 const label=ready?`${near.name} 사용`:'가까이 이동';
 const fill=ready?'#526f4e':'#3e4840',stroke=ready?'#f0d58c':'#828b7b';
 g.fillStyle='rgba(0,0,0,.28)';rr(806,454,138,69,12);g.fill();g.fillStyle=fill;rr(812,458,128,59,10);g.fill();g.strokeStyle=stroke;g.lineWidth=2;rr(812.5,458.5,127,58,10);g.stroke();
 g.fillStyle=ready?'#f0d68f':'#c2c7b9';g.beginPath();g.arc(831,487,11,0,Math.PI*2);g.fill();g.fillStyle=fill;g.font='900 9px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('E',831,487);
 txt(label,884,482,ready?10:9,ready?'#fff4d5':'#d1d5c8','center',950);txt(ready?'누르면 사용':'대상 가까이 가기',884,501,7.5,'#e2ddc9','center',750);
}
function jfarmDrawInterior(){
 jfarmDrawRoomBase();
 const drawables=(jfarm.house.furniture||[]).map(f=>({y:f.y,draw:()=>jfarmDrawFurniture(f.itemId,f.x,f.y,1,!!jfarm.house.movingUid&&jfarm.house.movingUid===f.uid,f.uid)}));
 drawables.push({y:jfarm.player.y,draw:()=>jfarmDrawPlayer()});drawables.sort((a,b)=>a.y-b.y);for(const item of drawables)item.draw();
 if(!jfarm.house.lampOn){g.fillStyle='rgba(15,23,38,.24)';g.fillRect(42,40,876,416);}else if((jfarmCalendar().minute>=1080||jfarmCalendar().minute<420)){const glow=g.createRadialGradient(475,300,8,475,300,300);glow.addColorStop(0,'rgba(255,204,112,.10)');glow.addColorStop(1,'rgba(255,204,112,0)');g.fillStyle=glow;g.fillRect(150,180,650,250);}
 g.fillStyle='rgba(24,32,25,.88)';rr(22,16,916,40,10);g.fill();g.strokeStyle='#d2b37a';rr(22.5,16.5,915,39,10);g.stroke();
 jfarmPixelButton(30,20,112,32,'← 농장','#425a42','#c3d5a0',11);txt('우리 집',480,42,17,'#fff0cb','center',950);
 jfarmPixelButton(632,20,100,32,jfarm.house.editMode?'배치 완료':'가구 배치',jfarm.house.editMode?'#82633c':'#4a6848','#e0c68c',10);
 txt(jfarm.house.editMode?'배치할 가구를 고르고 바닥을 눌러 놓으세요.':'최마래를 직접 움직여 책상과 침대 가까이에서 상호작용하세요.',480,70,8.5,'#fff0ca','center',750);
 if(jfarm.house.editMode){
  g.fillStyle='rgba(27,29,24,.94)';rr(735,76,196,426,10);g.fill();g.strokeStyle='#d8bd84';rr(735.5,76.5,195,425,10);g.stroke();txt('가구 보관함',833,101,14,'#fff0d0','center',900);
  const entries=Object.entries(jfarm.house.storage).filter(([id,n])=>Number(n)>0);if(!entries.length)txt('보관 중인 가구가 없습니다.',833,145,9,'#cbbd9f','center',700);
  entries.slice(0,10).forEach(([id,n],i)=>{const item=jfarmFurnitureDef(id),yy=118+i*31;g.fillStyle=jfarm.house.placingId===id?'#657347':'#40372d';rr(748,yy,170,28,5);g.fill();g.strokeStyle=jfarm.house.placingId===id?'#f3d18a':'#80684b';rr(748.5,yy+.5,169,27,5);g.stroke();if(item)jfarmDrawFurniture(id,766,yy+14,.20);txt(item?.name||id,786,yy+18,8,'#f5e9cf','left',800);txt(`×${n}`,906,yy+18,8,'#f2d28b','right',900);});
  txt(jfarm.house.placingId?`${jfarmFurnitureDef(jfarm.house.placingId)?.name||''} 배치 위치를 바닥에서 선택하세요.`:jfarm.house.movingUid?'이동할 위치를 바닥에서 선택하세요.':'가구를 고르거나 배치된 가구를 눌러 이동하세요.',833,455,8,'#e0d0ac','center',700);jfarmPixelButton(755,467,154,27,'선택 가구 보관','#74523a','#e1bd80',9);
 }else{const pending=jfarm.house.orders.length,parcels=jfarm.house.parcels.length;if(pending||parcels){g.fillStyle='rgba(43,35,25,.78)';rr(330,181,300,25,7);g.fill();txt(`배송 중 ${pending}건  ·  현관 택배 ${parcels}건`,480,198,9,'#ffdf9c','center',850);}const target=jfarmHouseTargets();if(target&&target.distance<=target.range){g.fillStyle='rgba(28,35,29,.90)';rr(305,400,350,29,8);g.fill();txt(`${target.name}  ·  E 또는 오른쪽 버튼으로 상호작용`,480,419,9,'#fff0c9','center',850);}else{g.fillStyle='rgba(28,35,29,.78)';rr(320,400,320,29,8);g.fill();txt('가구 가까이 다가가면 상호작용 안내가 나타납니다.',480,419,8.5,'#e9dfc4','center',750);}}
 if(!jfarm.house.editMode)jfarmDrawHouseControls();
 if(jfarm.notice&&Date.now()<jfarm.noticeUntil){g.fillStyle='rgba(25,30,24,.94)';rr(280,492,400,29,8);g.fill();txt(jfarm.notice,480,511,9,'#fff0ca','center',850);}
}
function jfarmDrawComputerShop(){
 // A desktop browser window with store branding, search, account balance and product cards.
 g.fillStyle='#14211f';g.fillRect(0,0,W,H);
 const shadow=g.createLinearGradient(0,0,0,H);shadow.addColorStop(0,'rgba(5,13,12,.08)');shadow.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=shadow;g.fillRect(0,0,W,H);
 g.fillStyle='#1d2528';rr(18,12,924,516,16);g.fill();g.strokeStyle='#71817a';g.lineWidth=1.5;rr(18.5,12.5,923,515,15);g.stroke();
 // Browser chrome.
 g.fillStyle='#d9dfdc';rr(27,20,906,43,10);g.fill();
 jfarmPixelButton(32,25,90,29,'← 집으로','#49634e','#c8d8b9',9);
 ['#e87970','#e5bd62','#75ae84'].forEach((col,i)=>{g.fillStyle=col;g.beginPath();g.arc(143+i*18,39,5,0,Math.PI*2);g.fill();});
 g.fillStyle='#f8faf8';rr(206,27,570,25,8);g.fill();g.fillStyle='#8a9691';txt('🔒  https://shop.chungram-home.kr',224,44,9,'#78847e','left',650);
 g.fillStyle='#eef2ee';rr(28,70,904,447,6);g.fill();
 // Website top navigation and logo.
 const top=g.createLinearGradient(0,70,0,129);top.addColorStop(0,'#244438');top.addColorStop(1,'#17372e');g.fillStyle=top;g.fillRect(28,70,904,59);
 g.fillStyle='#e7c783';g.beginPath();g.arc(62,99,16,0,Math.PI*2);g.fill();g.fillStyle='#345a45';txt('C',62,105,19,'#345a45','center',1000);
 txt('CHUNGRAM',91,96,15,'#fff5da','left',950);txt('LIVING  ·  HOUSE & HOME',91,111,7,'#d8c79e','left',850);
 g.fillStyle='#f8faf5';rr(326,82,278,30,8);g.fill();txt('침대, 책상, 조명 검색하기',340,102,9,'#96a19a','left',650);g.fillStyle='#d7e6d9';rr(573,86,25,22,5);g.fill();txt('⌕',585,102,15,'#315646','center',900);
 g.fillStyle='rgba(255,255,255,.10)';rr(740,82,176,29,7);g.fill();txt(`내 지갑  ${economy.coins.toLocaleString('ko-KR')} J`,828,101,10,'#ffe6a8','center',900);
 // Main heading and delivery ribbon.
 txt('우리 집을 더 편안하게',60,156,19,'#31483b','left',950);txt('가구를 고르고 주문하세요. 배송은 하루 뒤 현관에서 받을 수 있어요.',60,173,8.5,'#758176','left',700);
 g.fillStyle='#e5ece5';rr(690,139,226,38,8);g.fill();txt('무료 배송  ·  다음 날 도착',803,163,9,'#42634c','center',850);
 // Category navigation.
 const tabs=[['beds','침대'],['furniture','가구 · 책상 · 조명'],['kitchen','주방 · 조리 기구']];tabs.forEach((t,i)=>{const x=60+i*218,active=jfarm.house.shopFilter===t[0];g.fillStyle=active?'#365c48':'#dfe7df';rr(x,185,202,31,7);g.fill();g.strokeStyle=active?'#d4c28c':'#c6d1c5';rr(x+.5,185.5,201,30,7);g.stroke();txt(t[1],x+101,205,9.2,active?'#fff4d7':'#4d6557','center',900);});
 const items=jfarmFurnitureCatalog.filter(x=>x.category===jfarm.house.shopFilter),page=Math.max(0,Number(jfarm.house.shopScroll)||0),visible=items.slice(page*6,page*6+6);
 visible.forEach((item,i)=>{
  const col=i%2,row=Math.floor(i/2),x=60+col*428,y=226+row*83;
  g.fillStyle='rgba(31,47,37,.16)';rr(x+2,y+4,410,74,10);g.fill();
  g.fillStyle='#ffffff';rr(x,y,410,73,10);g.fill();g.strokeStyle='#c9d5ca';g.lineWidth=1;rr(x+.5,y+.5,409,72,10);g.stroke();
  g.fillStyle='#edf1e8';rr(x+8,y+7,76,59,8);g.fill();g.strokeStyle='#d5ded4';rr(x+8.5,y+7.5,75,58,7);g.stroke();jfarmDrawFurniture(item.id,x+46,y+39,.44,false,null);
  txt(item.name,x+99,y+23,11,'#344b3c','left',900);txt(item.desc,x+99,y+40,7.5,'#78867b','left',650);
  if(item.recovery)txt(`수면 회복 ${item.recovery}%`,x+99,y+56,7.5,'#557b5c','left',800);
  txt(`${item.price.toLocaleString('ko-KR')} J`,x+99,y+69,9.5,'#9a713a','left',950);
  const owned=(item.id==='bed_basic'||item.id==='desk_basic')?true:false;
  if(owned){g.fillStyle='#e6ebe6';rr(x+300,y+20,100,30,7);g.fill();txt('기본 제공',x+350,y+39,8,'#69786d','center',800);}
  else jfarmPixelButton(x+300,y+20,100,30,'주문하기','#416a50','#e1ca91',9.5);
 });
 // Pagination and delivery information.
 jfarmPixelButton(320,475,90,27,'이전','#49644e','#c6d3b6',9.5);txt(`${page+1} / ${Math.max(1,Math.ceil(items.length/6))}`,480,493,9,'#728075','center',800);jfarmPixelButton(550,475,90,27,'다음','#49644e','#c6d3b6',9.5);
 g.fillStyle='#e7eee7';rr(60,504,840,1,1);g.fill();txt('CHUNGRAM LIVING  ·  주문한 가구는 다음 날 현관 앞 택배로 배송됩니다.',480,514,7.5,'#768379','center',750);
}
function jfarmSelectFurnitureAt(x,y){for(let i=jfarm.house.furniture.length-1;i>=0;i--){const f=jfarm.house.furniture[i],d=jfarmFurnitureDef(f.itemId);if(d&&Math.abs(x-f.x)<=d.w/2&&Math.abs(y-f.y)<=d.h/2)return f;}return null;}
function jfarmPlaceFurnitureAt(x,y){
 x=Math.round(x/8)*8;y=Math.round(y/8)*8;
 if(jfarm.house.movingUid){const f=jfarm.house.furniture.find(q=>q.uid===jfarm.house.movingUid);if(!f){jfarm.house.movingUid=null;return;}if(!jfarmCanPlaceFurniture(f.itemId,x,y,f.uid)){jfarmNotice('그 위치에는 가구를 놓을 수 없습니다.');return;}f.x=x;f.y=y;jfarm.house.movingUid=null;jfarmNotice('가구 위치를 변경했습니다.');jfarmSave();return;}
 const id=jfarm.house.placingId,count=Number(jfarm.house.storage[id])||0;if(!id||!count)return;if(!jfarmCanPlaceFurniture(id,x,y)){jfarmNotice('그 위치에는 가구를 놓을 수 없습니다.');return;}jfarm.house.storage[id]=count-1;if(jfarm.house.storage[id]<=0)delete jfarm.house.storage[id];const uid=`f${jfarm.house.nextUid++}`;jfarm.house.furniture.push({uid,itemId:id,x,y});if(jfarmFurnitureDef(id)?.type==='desk'){jfarm.house.computerUid=uid;jfarmNotice('새 책상에 컴퓨터를 옮겼습니다. 이제 이 책상에서 컴퓨터를 사용할 수 있습니다.');}else jfarmNotice('가구를 배치했습니다.');jfarm.house.placingId=null;jfarmSave();}
function jfarmRemoveFurnitureToStorage(){if(!jfarm.house.movingUid)return;if(jfarm.house.movingUid===jfarm.house.computerUid){jfarmNotice('컴퓨터가 설치된 책상입니다. 새 책상에 컴퓨터를 옮긴 뒤 보관할 수 있어요.');return;}const i=jfarm.house.furniture.findIndex(f=>f.uid===jfarm.house.movingUid);if(i<0)return;const f=jfarm.house.furniture.splice(i,1)[0];jfarm.house.storage[f.itemId]=(Number(jfarm.house.storage[f.itemId])||0)+1;jfarm.house.movingUid=null;jfarm.house.placingId=null;jfarmNotice('가구를 보관함으로 옮겼습니다.');jfarmSave();}

function jfarmShopItems(tab=jfarm.shopTab){
 let items=[];
 if(tab==='tools'){
  items=jfarmToolDefs.filter(q=>q.kind==='tool'&&q.price>0&&!jfarm.inventory.tools.includes(q.id));
  if(jfarm.inventory.tools.includes('watering_can')){const cap=jfarm.inventory.waterCapacity||8;if(cap<16)items.push({id:'watering_upgrade_16',name:'대용량 물뿌리개',desc:'물 용량을 16회분으로 확장합니다.',price:150,kind:'upgrade',capacity:16});else if(cap<28)items.push({id:'watering_upgrade_28',name:'특대형 물뿌리개',desc:'물 용량을 28회분으로 확장합니다.',price:320,kind:'upgrade',capacity:28});}
 }else if(tab==='seeds'){
  items=jfarmSeedPacks.filter(q=>jfarmCropById(q.cropId)?.zone===jfarm.activeZone);
 }else if(tab==='defense'){
  items=[{id:'pesticide',name:'농약 3회분',desc:'메뚜기 피해를 줄입니다.',price:58,kind:'pesticide'}];
  if(!(jfarm.inventory.scarecrow>0))items.push({...jfarmToolDefs.find(q=>q.id==='scarecrow'),desc:'까마귀 떼를 막는 방어 시설입니다.'});
 }else if(tab==='sell'){
  for(const [id,n] of Object.entries(jfarm.inventory.crops||{}))if(n>0)items.push({id,name:jfarmCropById(id)?.name||id,desc:`수확물 ${n}개 · 품질별 판매 가격`,price:jfarmStockValue(id),kind:'sellCrop',count:n});
  for(const [id,n] of Object.entries(jfarm.inventory.seeds||{}))if(n>0){const pack=jfarmSeedPacks.find(q=>q.cropId===id);const price=Math.max(1,Math.floor((pack?.price||1)*n/5*.55));items.push({id,name:`${jfarmCropById(id)?.name||id} 씨앗`,desc:`씨앗 ${n}개 · 상점에서만 판매 가능`,price,kind:'sellSeed',count:n});}
  for(const id of jfarm.inventory.tools||[]){const tool=jfarmToolDefs.find(q=>q.id===id);if(tool)items.push({id,name:tool.name,desc:'보유 도구 · 재구매 가격의 일부를 돌려받습니다.',price:Math.max(1,Math.floor(tool.price*.45)),kind:'sellTool',count:1});}
  if(jfarm.inventory.pesticide>0)items.push({id:'pesticide',name:'농약',desc:`보유 ${jfarm.inventory.pesticide}회분`,price:Math.max(1,Math.floor(58*jfarm.inventory.pesticide/3*.4)),kind:'sellPesticide',count:jfarm.inventory.pesticide});
  if(jfarm.inventory.scarecrow>0)items.push({id:'scarecrow',name:'허수아비',desc:`보유 ${jfarm.inventory.scarecrow}개`,price:Math.max(1,Math.floor(135*jfarm.inventory.scarecrow*.45)),kind:'sellScarecrow',count:jfarm.inventory.scarecrow});
 }
 return items;
}
function jfarmSell(item){
 if(!item||!String(item.kind).startsWith('sell'))return false;
 const amount=Math.max(0,Number(item.count)||0);if(!amount)return false;
 if(item.kind==='sellCrop'){const owned=Math.max(0,Number(jfarm.inventory.crops[item.id])||0);if(!owned)return false;const value=jfarmStockValue(item.id);economy.coins+=value;jfarm.inventory.crops[item.id]=0;jfarm.inventory.lots[item.id]=[];jfarmNotice(`${item.name} ${owned}개 판매 · +${value}J`);}
 else if(item.kind==='sellSeed'){const owned=Math.max(0,Number(jfarm.inventory.seeds[item.id])||0);if(!owned)return false;const value=item.price;jfarm.inventory.seeds[item.id]=0;if(jfarm.equipped===`seed:${item.id}`)jfarm.equipped=null;economy.coins+=value;jfarmNotice(`${item.name} ${owned}개 판매 · +${value}J`);}
 else if(item.kind==='sellTool'){if(!jfarm.inventory.tools.includes(item.id))return false;jfarm.inventory.tools=jfarm.inventory.tools.filter(id=>id!==item.id);if(jfarm.equipped===item.id)jfarm.equipped=null;if(item.id==='watering_can'){jfarm.inventory.water=0;jfarm.inventory.waterCapacity=0;}economy.coins+=item.price;jfarmNotice(`${item.name} 판매 · +${item.price}J`);}
 else if(item.kind==='sellPesticide'){const owned=jfarm.inventory.pesticide||0;jfarm.inventory.pesticide=0;economy.coins+=item.price;jfarmNotice(`농약 ${owned}회분 판매 · +${item.price}J`);}
 else if(item.kind==='sellScarecrow'){const owned=jfarm.inventory.scarecrow||0;jfarm.inventory.scarecrow=0;if(jfarm.equipped==='scarecrow')jfarm.equipped=null;economy.coins+=item.price;jfarmNotice(`허수아비 ${owned}개 판매 · +${item.price}J`);}
 jfarmSave();playSfx('button');return true;
}
function jfarmDrawShop(){
 g.fillStyle='#27392f';g.fillRect(0,0,W,H);g.fillStyle='rgba(15,30,25,.96)';rr(18,12,924,516,18);g.fill();g.strokeStyle='#c0a76c';g.lineWidth=2;rr(18,12,924,516,18);g.stroke();
 jfarmPixelButton(30,21,135,38,'← 농장으로','#3d5a42','#c4d59d',12);txt('FARMER’S MARKET',480,43,11,'#e8ca82','center',900);txt('농장 상점',480,77,28,'#fff1cf','center',950);txt(`보유 J코인 ${economy.coins.toLocaleString('ko-KR')}J`,480,103,12,'#f2d48b','center',850);
 const tabs=[['tools','도구'],['seeds','씨앗'],['defense','방제'],['sell','판매']];tabs.forEach((t,i)=>jfarmPixelButton(185+i*150,117,135,31,t[1],jfarm.shopTab===t[0]?'#6a7041':'#30493a',jfarm.shopTab===t[0]?'#f2d58f':'#819a72',12));
 const items=jfarmShopItems(),pages=Math.max(1,Math.ceil(items.length/8)),page=clamp(jfarm.shopScroll||0,0,pages-1),visible=items.slice(page*8,page*8+8);
 visible.forEach((q,i)=>{const col=i%2,row=Math.floor(i/2),x=80+col*410,y=164+row*79;g.fillStyle='rgba(48,69,48,.85)';rr(x,y,390,68,9);g.fill();g.strokeStyle='#78916b';rr(x,y,390,68,9);g.stroke();
  if(q.kind==='seed')jfarmDrawTool(`seed:${q.cropId}`,x+34,y+34,.7);else if(q.kind==='sellCrop')jfarmDrawPixelCrop(jfarmCropById(q.id),4,x+34,y+43,.82);else if(q.kind==='sellSeed')jfarmDrawTool(`seed:${q.id}`,x+34,y+34,.7);else jfarmDrawTool(q.kind==='upgrade'||q.id==='watering_can'?'watering_can':q.kind==='pesticide'||q.kind==='sellPesticide'?'sprayer':q.id,x+34,y+34,.7);
  txt(q.name,x+64,y+25,13,'#fff0d0','left',900);txt(q.desc||'',x+64,y+45,9,'#c5d7bb','left',600);const selling=String(q.kind).startsWith('sell');jfarmPixelButton(x+286,y+19,91,31,selling?`판매 ${q.price}J`:`${q.price}J`,selling?'#806443':'#456e4c',selling?'#e8c98c':'#b7d89e',11);
 });
 if(!items.length)txt(jfarm.shopTab==='sell'?'판매할 물품이 없습니다.':'현재 보유하거나 구매할 수 있는 물품이 없습니다.',480,310,16,'#c9d9c1','center',750);
 jfarmPixelButton(300,487,88,29,'이전','#405a43','#a4c08e',11);jfarmPixelButton(420,487,88,29,'다음','#405a43','#a4c08e',11);txt(`${page+1} / ${pages}`,480,507,10,'#d4dfc9','center',750);
 if(jfarm.shopTab==='sell')jfarmPixelButton(680,487,215,29,'전체 농작물 판매','#806443','#e9ca8c',11);
}
function jfarmDrawCodex(){g.fillStyle='#233a30';g.fillRect(0,0,W,H);g.fillStyle='rgba(15,30,24,.97)';rr(18,12,924,516,18);g.fill();g.strokeStyle='#c2ae75';g.lineWidth=2;rr(18,12,924,516,18);g.stroke();jfarmPixelButton(30,21,135,38,'← 농장으로','#3d5a42','#c4d59d',12);txt('CROP ENCYCLOPEDIA',480,43,11,'#e5c984','center',900);txt('농작물 도감',480,77,28,'#fff1cf','center',950);const zones=jfarmZoneDefs;zones.forEach((z,i)=>jfarmPixelButton(230+i*170,99,150,28,z.name,jfarm.codexZone===z.id?'#6b7544':'#304b3a',jfarm.codexZone===z.id?'#f2d58f':'#8ba17a',11));const list=jfarmCropCatalog.filter(c=>c.zone===jfarm.codexZone);list.forEach((crop,i)=>{const col=i%5,row=Math.floor(i/5),x=38+col*181,y=142+row*75,entry=jfarm.codex[crop.id],known=!!entry?.discovered;g.fillStyle='rgba(49,69,51,.87)';rr(x,y,167,66,8);g.fill();g.strokeStyle=known?({일반:'#9fb9a5',희귀:'#79d5c4',영웅:'#c19be8',전설:'#edcb73'}[crop.rarity]):'#53695c';g.lineWidth=1.2;rr(x,y,167,66,8);g.stroke();if(known)jfarmDrawPixelCrop(crop,4,x+29,y+48,.75);else{g.fillStyle='#42564a';g.fillRect(x+18,y+29,22,20);txt('?',x+29,y+44,15,'#a4b4a1','center',950);}txt(known?crop.name:'미발견 작물',x+52,y+25,10,known?'#f4efd9':'#a1b1a3','left',850);txt(known?`${crop.rarity} · ${Math.ceil(crop.growth/60000)}분`: '도감 미등록',x+52,y+43,8.5,known?'#d3c58f':'#718477','left',700);txt(known?`수확 ${entry.harvested||0}개`:'???',x+52,y+56,8,'#b6c7b5','left',600);});txt(`${list.filter(c=>jfarm.codex[c.id]?.discovered).length} / 20종 발견`,480,520,11,'#e8d7a4','center',850);}
function jfarmHandleClick(x,y){
 if(scene==='jfarmRecipeBox'){
  const boxState=jfarmKitchenEnsure();
  if(boxState.boxOpening){
   if(y>=438&&y<=486&&boxState.boxOpening.elapsed>=2.35){jfarmRecipeBoxFinishOpening();return;}
   return;
  }
  if(x<180&&y<70){jfarmSave();title();return;}
  if(y>=438&&y<=486){jfarmRecipeBoxOpen();return;}
  if(y>=489&&x>=490&&x<=660){scene='jfarmRecipeBook';jfarm.kitchen.bookReturn='box';jfarm.kitchen.viewRecipeId=null;jfarm.kitchen.bookZone='beginner';jfarm.kitchen.bookPage=0;return;}
  if(y>=489&&x>660){const board=jfarm.house.furniture.find(f=>jfarmFurnitureDef(f.itemId)?.type==='recipeBoard');if(!board){jfarmNotice('컴퓨터에서 레시피 게시판을 구매하고 집 벽에 설치하세요.');return;}jfarm.kitchen.viewBoardUid=board.uid;jfarm.kitchen.boardReturn='box';scene='jfarmRecipeBoard';return;}
  return;
 }
 if(scene==='jfarmRecipeBook'){
  if(x<180&&y<70){scene=jfarm.kitchen.bookReturn==='cooking'?'jfarmCooking':'jfarmRecipeBox';jfarm.kitchen.viewRecipeId=null;return;}
  if(jfarm.kitchen.viewRecipeId){if(y>=446&&y<=484&&x>=420&&x<=620){const viewed=jfarmRecipeById(jfarm.kitchen.viewRecipeId);if(jfarm.kitchen.bookReturn==='cooking'&&viewed){jfarm.kitchen.prep.recipeId=viewed.id;jfarm.kitchen.prep.slots=[];scene='jfarmCooking';jfarmSave();}jfarm.kitchen.viewRecipeId=null;return;}if(x<330||x>630||y<85||y>450)jfarm.kitchen.viewRecipeId=null;return;}
  if(y>=87&&y<=119){const i=clamp(Math.floor((x-235)/165),0,2);jfarm.kitchen.bookZone=['beginner','intermediate','advanced'][i];jfarm.kitchen.bookPage=0;return;}
  const list=jfarmRecipeCatalog.filter(r=>r.tier===jfarm.kitchen.bookZone&&jfarm.kitchen.recipes.includes(r.id)),page=jfarm.kitchen.bookPage||0;
  if(y>=130&&y<466){const row=Math.floor((y-130)/84),col=x<480?0:1,recipe=list[page*8+row*2+col];if(recipe){jfarm.kitchen.viewRecipeId=recipe.id;}return;}
  if(y>=474&&y<=506){if(x<425)jfarm.kitchen.bookPage=Math.max(0,(jfarm.kitchen.bookPage||0)-1);else if(x>535)jfarm.kitchen.bookPage=Math.min(Math.max(0,Math.ceil(list.length/8)-1),(jfarm.kitchen.bookPage||0)+1);return;}
  return;
 }
 if(scene==='jfarmCooking'){
  if(x<180&&y<70){scene='jfarmInterior';jfarmSave();return;}
  const k=jfarmKitchenEnsure(),prep=k.prep,job=k.active.find(q=>q.stationUid===prep.stationUid);
  if(y>=91&&y<=152&&x>=265&&x<=915){scene='jfarmRecipeBook';jfarm.kitchen.bookReturn='cooking';jfarm.kitchen.viewRecipeId=null;jfarm.kitchen.bookZone=prep.recipeId?jfarmRecipeById(prep.recipeId)?.tier||'beginner':'beginner';jfarm.kitchen.bookPage=0;return;}
  if(y>=313&&y<=443){const ids=Object.entries(jfarm.inventory.crops||{}).filter(([id,n])=>Number(n)>0&&jfarmCropById(id)).sort((a,b)=>jfarmCropById(a[0]).name.localeCompare(jfarmCropById(b[0]).name,'ko'));const page=jfarm.kitchen.cropPage||0,row=clamp(Math.floor((y-313)/66),0,1),col=clamp(Math.floor((x-270)/160),0,3),entry=ids[page*8+row*4+col];if(entry){jfarmKitchenAddIngredient(entry[0]);}return;}
  if(y>=454&&y<=484){
   if(x>=277&&x<=355)jfarm.kitchen.cropPage=Math.max(0,(jfarm.kitchen.cropPage||0)-1);
   else if(x>=395&&x<=473){const n=Object.keys(jfarm.inventory.crops||{}).filter(id=>jfarmCropCount(id)>0&&jfarmCropById(id)).length;jfarm.kitchen.cropPage=Math.min(Math.max(0,Math.ceil(n/8)-1),(jfarm.kitchen.cropPage||0)+1);}
   else if(x>=508&&x<=623){scene='jfarmRecipeBook';jfarm.kitchen.bookReturn='cooking';jfarm.kitchen.viewRecipeId=null;jfarm.kitchen.bookZone='beginner';jfarm.kitchen.bookPage=0;return;}
   else if(x>=631&&x<=714){jfarmKitchenRemoveIngredient();return;}
   else if(x>=721&&x<=804){jfarmKitchenClear();return;}
   else if(x>=812&&x<=914){if(job?.status==='ready')jfarmKitchenTake();else if(!job)jfarmKitchenStart();return;}
   return;
  }
  return;
 }
 if(scene==='jfarmRecipeBoard'){
  const k=jfarmKitchenEnsure(),board=k.viewBoardUid,pins=Array.isArray(k.boardPins[board])?k.boardPins[board]:[];
  if(k.viewRecipeId){if(x>=710&&x<=800&&y>=55&&y<=110){k.viewRecipeId=null;playSfx('button');return;}if(x<150||x>810||y<50||y>495){k.viewRecipeId=null;return;}return;}
  if(x<180&&y<70){scene=jfarm.kitchen.boardReturn==='box'?'jfarmRecipeBox':'jfarmInterior';return;}
  // Tap a pinned recipe on the left corkboard to open its cooking guide.
  if(x>=65&&x<=351&&y>=113&&y<=445){const col=clamp(Math.floor((x-65)/99),0,2),row=clamp(Math.floor((y-113)/86),0,3),localX=(x-65)-col*99,localY=(y-113)-row*86,recipeId=(localX<=88&&localY<=74)?pins[row*3+col]:null,pinnedRecipe=jfarmRecipeById(recipeId);if(pinnedRecipe){k.viewRecipeId=pinnedRecipe.id;playSfx('button');}return;}
  if(x>=434&&x<=900&&y>=151&&y<451){const row=clamp(Math.floor((y-151)/75),0,3),col=x<670?0:1,recipe=jfarmRecipeCatalog.filter(r=>k.recipes.includes(r.id))[(k.boardPage||0)*8+row*2+col];if(recipe){const already=pins.includes(recipe.id);if(already){k.boardPins[board]=pins.filter(id=>id!==recipe.id);jfarmNotice('게시판에서 레시피를 뗐습니다.');}else if(pins.length>=12){jfarmNotice('게시판 한 개에는 레시피를 최대 12개까지 붙일 수 있습니다.');}else{k.boardPins[board]=[...pins,recipe.id];jfarmNotice(`${recipe.name} 레시피를 게시판에 붙였습니다.`);}jfarmSave();}return;}
  if(y>=460&&y<=490){const count=k.recipes.length;if(x<560)k.boardPage=Math.max(0,(k.boardPage||0)-1);else if(x>770)k.boardPage=Math.min(Math.max(0,Math.ceil(count/8)-1),(k.boardPage||0)+1);return;}
  return;
 }
 if(scene==='jfarmFridge'){
  if(x<180&&y<70){scene='jfarmInterior';return;}
  if(y>=139&&y<447){const row=clamp(Math.floor((y-139)/77),0,3),col=x<480?0:1,index=row*2+col;if(x<460){const id=Object.entries(jfarm.inventory.foods||{}).filter(([,n])=>Number(n)>0)[index]?.[0];if(id)jfarmFridgeMove(id,true);}else if(x>=500){const id=Object.entries(jfarm.kitchen.fridgeStorage||{}).filter(([,n])=>Number(n)>0)[index]?.[0];if(id)jfarmFridgeMove(id,false);}return;}
  return;
 }
 if(scene==='jfarmFoodMarket'){
  if(x<180&&y<70){scene='jfarmMap';return;}
  const entries=Object.entries(jfarm.inventory.foods||{}).filter(([,n])=>Number(n)>0),page=jfarm.kitchen.foodPage||0;
  if(y>=122&&y<438){const row=clamp(Math.floor((y-122)/78),0,3),col=x<480?0:1,id=entries[page*8+row*2+col]?.[0];if(id)jfarmFoodSell(id);return;}
  if(y>=455&&y<=488){if(x<430)jfarm.kitchen.foodPage=Math.max(0,(jfarm.kitchen.foodPage||0)-1);else if(x>540)jfarm.kitchen.foodPage=Math.min(Math.max(0,Math.ceil(entries.length/8)-1),(jfarm.kitchen.foodPage||0)+1);return;}
  return;
 }
 if(scene==='jfarmZones'){
  if(x<180&&y<70){jfarmSave();title();return;}
  if(y>=410&&y<=450){const i=x<350?0:x<635?1:2;jfarmEnterZone(jfarmZoneDefs[i].id);}return;
 }
 if(scene==='jfarmHome'){
  if(y>=375&&y<=440){if(x>=505&&x<=715)jfarmEndDay();else if(x>=250&&x<=455)scene='jfarmInterior';}return;
 }
 if(scene==='jfarmInterior'){
  if(x>=24&&x<=150&&y>=14&&y<=58){jfarmExitInterior();return;}
  if(x>=632&&x<=735&&y>=14&&y<=58){jfarm.house.editMode=!jfarm.house.editMode;jfarm.house.placingId=null;jfarm.house.movingUid=null;playSfx('button');return;}
  if(!jfarm.house.editMode&&x>=808&&x<=946&&y>=450&&y<=525){const target=jfarmHouseTargets();if(target&&target.distance<=target.range)jfarmHouseInteract();else jfarmNotice('컴퓨터나 가구 가까이 이동한 뒤 사용하세요.');return;}
  if(jfarm.house.editMode){
   if(x>=748&&x<=920&&y>=118&&y<=428){const idx=Math.floor((y-118)/31),entries=Object.entries(jfarm.house.storage).filter(([id,n])=>Number(n)>0),entry=entries[idx];if(entry){jfarm.house.placingId=entry[0];jfarm.house.movingUid=null;jfarmNotice(`${jfarmFurnitureDef(entry[0])?.name||entry[0]} 선택 · 바닥의 위치를 눌러 배치하세요.`);}return;}
   if(x>=755&&x<=910&&y>=467&&y<=500){jfarmRemoveFurnitureToStorage();return;}
   if((x>=150&&x<=710&&y>=190&&y<=425)||(jfarm.house.placingId==='recipe_board'&&x>=150&&x<=710&&y>=76&&y<=178)){if(jfarm.house.placingId||jfarm.house.movingUid){jfarmPlaceFurnitureAt(x,y);return;}const found=jfarmSelectFurnitureAt(x,y);if(found){jfarm.house.movingUid=found.uid;jfarmNotice('가구를 선택했습니다. 옮길 위치를 바닥에서 선택하세요.');}else jfarmNotice('오른쪽 보관함에서 가구를 먼저 선택하세요.');return;}
  }
  return;
 }
 if(scene==='jfarmComputerShop'){
  if(x>=26&&x<=180&&y>=17&&y<=67){scene='jfarmInterior';playSfx('button');return;}
  if(y>=181&&y<=220){if(x>=52&&x<=262)jfarm.house.shopFilter='beds';else if(x>=278&&x<=478)jfarm.house.shopFilter='furniture';else if(x>=496&&x<=710)jfarm.house.shopFilter='kitchen';jfarm.house.shopScroll=0;playSfx('button');return;}
  const items=jfarmFurnitureCatalog.filter(q=>q.category===jfarm.house.shopFilter),page=Math.max(0,Number(jfarm.house.shopScroll)||0),pages=Math.max(1,Math.ceil(items.length/6));
  if(y>=466&&y<=510){if(x>=300&&x<=430)jfarm.house.shopScroll=Math.max(0,page-1);else if(x>=530&&x<=660)jfarm.house.shopScroll=Math.min(pages-1,page+1);playSfx('button');return;}
  if(y>=226&&y<=468&&x>=60&&x<=900){
   const row=Math.floor((y-226)/83),col=x<480?0:1,item=items[page*6+row*2+col];
   if(!item||row<0||row>2)return;
   const cardX=60+col*428,cardY=226+row*83,buttonX=cardX+300,buttonY=cardY+20;
   const onOrderButton=x>=buttonX&&x<=buttonX+100&&y>=buttonY&&y<=buttonY+30;
   if(!onOrderButton){
    if(item.id==='bed_basic'||item.id==='desk_basic')jfarmNotice('기본 제공 가구입니다. 이미 집에 배치되어 있어요.');
    else jfarmNotice('상품 사진이나 설명만 눌러서는 주문되지 않습니다. ‘주문하기’ 버튼을 눌러 주세요.');
    return;
   }
   if(item.price>0)jfarmOrderFurniture(item);else jfarmNotice('기본 제공 가구는 주문할 필요가 없습니다.');
   return;
  }return;
 }
 if(scene==='jfarmMap'){
  // Side navigation has only farm and crop encyclopedia. Trading is available
  // exclusively by walking to the tool shed or produce market in the world.
  if(x>=7&&x<=110&&y>=82&&y<=232){
   const i=Math.floor((y-82)/51);
   if(i===0){jfarmNotice('농장에 있습니다.');}
   else if(i===1){jfarm.codexZone=jfarm.activeZone;scene='jfarmCodex';}
   else if(i===2){jfarmSave();jfarmKeys={up:false,down:false,left:false,right:false};jfarmJoystick.x=jfarmJoystick.y=0;title();}
   playSfx('button');return;
  }
  // Mini inventory: category tabs, quick equip slots, and full bag button.
  if(x>=780&&x<=954&&y>=82&&y<=374){
   if(y>=113&&y<=151){const i=clamp(Math.floor((x-785)/33),0,4);jfarm.inventoryFilter=jfarmFilterOrder[i];return;}
   if(y>=151&&y<=305){
    const filter=jfarm.inventoryFilter||'all',cards=jfarmInventoryCards().filter(q=>filter==='all'||q.category===filter).slice(0,12);
    const col=clamp(Math.floor((x-786)/40),0,3),row=clamp(Math.floor((y-146)/49),0,2),q=cards[row*4+col];
    if(q){if(q.category==='tools'||q.category==='seeds'||q.id==='scarecrow')jfarmEquip(q.id);else{jfarm.inventoryPage=0;scene='jfarmInventory';}}return;
   }
   if(y>=316){jfarm.inventoryPage=0;scene='jfarmInventory';return;}
  }
  // One dedicated action button. Tools are selected from the hotbar (tap or keys 1–8).
  if(x>=830&&x<=922&&y>=428&&y<=530){jfarmInteract();return;}
  if(x>=219&&x<=725&&y>=458&&y<=535){const col=Math.floor((x-226)/61),ids=jfarmHotbarItems();if(ids[col])jfarmEquip(ids[col]);return;}
  // Plot taps do not select cells or move the player. The action button uses the nearest cell automatically.
  return;
 }
 if(scene==='jfarmInventory'){
  if(x>=58&&x<=195&&y>=42&&y<=84){scene='jfarmMap';jfarmSave();return;}
  if(y>=118&&y<=151&&x>=273&&x<=872){const i=clamp(Math.floor((x-273)/120),0,4);jfarm.inventoryFilter=jfarmFilterOrder[i];jfarm.inventoryPage=0;playSfx('button');return;}
  const cards=jfarmInventoryCards().filter(q=>(jfarm.inventoryFilter||'all')==='all'||q.category===jfarm.inventoryFilter),pages=Math.max(1,Math.ceil(cards.length/12));
  if(y>=451&&y<=481){if(x>=394&&x<=480)jfarm.inventoryPage=Math.max(0,(jfarm.inventoryPage||0)-1);else if(x>=635&&x<=721)jfarm.inventoryPage=Math.min(pages-1,(jfarm.inventoryPage||0)+1);return;}
  if(x>=275&&x<=846&&y>=161&&y<443){const col=clamp(Math.floor((x-275)/145),0,3),row=clamp(Math.floor((y-161)/94),0,2),idx=clamp(jfarm.inventoryPage||0,0,pages-1)*12+row*4+col,q=cards[idx];if(q){if(q.category==='tools'||q.category==='seeds'||q.id==='scarecrow')jfarmEquip(q.id);else jfarmNotice('판매는 농장 안의 시장에서만 할 수 있습니다.');}return;}
  return;
 }
 if(scene==='jfarmShop'){
  if(x<180&&y<70){scene='jfarmMap';return;}
  if(y>=117&&y<=151){const i=Math.floor((x-185)/150);jfarm.shopTab=['tools','seeds','defense','sell'][i]||jfarm.shopTab;jfarm.shopScroll=0;return;}
  const items=jfarmShopItems(),pages=Math.max(1,Math.ceil(items.length/8));if(y>=482&&y<=522){if(x>=285&&x<=400)jfarm.shopScroll=Math.max(0,(jfarm.shopScroll||0)-1);else if(x>=410&&x<=525)jfarm.shopScroll=Math.min(pages-1,(jfarm.shopScroll||0)+1);else if(jfarm.shopTab==='sell'&&x>=670&&x<=910){let total=0;for(const [id,n] of Object.entries(jfarm.inventory.crops)){if(n>0){total+=jfarmStockValue(id);jfarm.inventory.crops[id]=0;jfarm.inventory.lots[id]=[];}}economy.coins+=total;jfarmNotice(`농작물 전체 판매 · +${total}J`);jfarmSave();}return;}
  if(x>=80&&x<=870&&y>=164&&y<475){const idx=(jfarm.shopScroll||0)*8+Math.floor((y-164)/79)*2+(x>=490?1:0),item=items[idx];if(item){if(String(item.kind).startsWith('sell'))jfarmSell(item);else jfarmBuy(item);}return;}return;
 }
 if(scene==='jfarmCodex'){if(x<180&&y<70){scene='jfarmMap';return;}if(y>=99&&y<=130){const i=Math.max(0,Math.min(2,Math.floor((x-230)/170)));jfarm.codexZone=jfarmZoneDefs[i].id;return;}}
}

<!-- J FARM v203: touch-safe shopping, tactile button feedback, expanded 2.5D furniture and simplified home navigation. -->
<!-- End J FARM integration block -->

let cwActiveShadowBlurLimit=Infinity;
const cwFishingHints={jfarmRecipeBox:'레시피 상자 · 250J · 미수집 레시피만 등장 · Enter 도감 보기',jfarmRecipeBook:'레시피 도감 · 등급 탭으로 분류 · ESC 상자 화면',jfarmCooking:'작물을 순서대로 최대 5개 투입 · 레시피와 조리 기구 확인 · ESC 집 안으로',jfarmRecipeBoard:'게시판에 붙인 레시피를 누르면 재료와 조리 방법 확인 · ESC 집 안으로',jfarmFridge:'음식을 눌러 가방과 냉장고 사이 이동 · ESC 집 안으로',jfarmFoodMarket:'완성 음식 판매 · ESC 메인으로',jfarmHome:'잠자기 · 침대에 따라 기력 회복량이 달라집니다 · ESC 집 안으로',jfarmInterior:'WASD / 방향키 / 왼쪽 조이스틱 이동 · 가구 가까이에서 E 또는 오른쪽 버튼 · ESC 농장',jfarmComputerShop:'가구 주문 · 주문 다음 날 현관 택배 도착 · ESC 집 안으로',jfarmZones:'J팜 · 초급·중급·고급 농장 선택 · ESC 메인 화면',jfarmMap:'조이스틱 이동 · 밭과 시설에 다가가 상호작용 · 왼쪽 메인 화면 버튼으로 나가기 · ESC 농장 선택',jfarmInventory:'아이템 선택 후 장착 · Enter 농장으로',jfarmShop:'도구·씨앗 구매 또는 농작물 판매 · Enter 농장으로',jfarmCodex:'농작물 60종 도감 · Enter 농장으로',title:'Enter / 1 대전 · 2 전사 · 3 상점 · 4 성장 · 5 더보기 · 6 J피싱 · 7 청람 더비 · 8 지갑 · 9 J팜',modeSelect:'← / → 게임 모드 선택 · Enter 확인 · T 로컬 2인 대전 · ESC 뒤로',select:'방향키 캐릭터 선택 · Enter 확인 · ESC 뒤로',opponentMode:'← / → 상대 결정 방식 선택 · Enter 확인 · ESC 뒤로',opponentSelect:'방향키 상대 선택 · Enter 확인 · ESC 뒤로',difficulty:'← / → 난이도 선택 · Enter 경기 시작 · ESC 뒤로',vs:'Enter로 대결 시작 화면 건너뛰기',rankedSelect:'방향키 전사 선택 · Enter 경쟁 시작 · H 최근 기록 · ESC 뒤로',onlineSelect:'방향키 전사 선택 · Enter 선택 완료 · ESC 뒤로',twoSelect:'방향키로 전사 선택 · Enter로 1P / 2P 확정 · ESC 뒤로',simulationSelect:'방향키로 전사 선택 · Enter로 두 전사 확정 · ESC 뒤로',more:'방향키로 메뉴 선택 · Enter 확인 · ESC 메인 화면',shop:'방향키 아이템 선택 · Enter 구매 / 장착 · PgUp / PgDn 페이지 이동 · ESC 메인 화면',race:'1~4 말 선택 · ← / → 이동 · Enter 무료 기록 경주 시작 · ESC 메인 화면',fishingZones:'J 피싱 · 1 / 2 / 3 키로 초급·중급·고급 낚시터 입장 · ESC 뒤로',fishingMap:'WASD / 방향키 이동 · E 또는 Space 상호작용 · C 도감 · ESC 낚시장 선택',fishingGame:'W / ↑ 위로 · S / ↓ 아래로 (누르고 있기) · ESC 낚시터로 · 포획 결과는 Enter',fishingCodex:'1 / 2 / 3 키로 낚시터 도감 전환 · ESC 돌아가기',fishingNpc:'Enter / Space 의뢰 수락 및 물고기 전달 · ESC 낚시터로',fishingShop:'1 일반 · 2 희귀 · 3 영웅 · 4 전설 판매 · A 전체 판매 · ESC 낚시터로'};
let cwHintElement=null,cwLastHintText=null,cwLastHintDisplay=null;
function syncHintElement(){
 if(!cwHintElement)cwHintElement=document.getElementById('hint');
 if(!cwHintElement)return;
 const hintText=cwFishingHints[scene]||(scene==='battle'&&gameMode==='twoPlayer'?'1P: J 공격 · K 방어 · L 특수 · Shift 대시  |  2P: 1 공격 · 2 방어 · 3 특수 · 4 대시':(scene==='battle'&&F[0]?.i===9?'J 공격 · K 방어 · Shift 대시 · L 특수 (허영재 석주 준비 후 놓으면 돌도끼 투척)':(scene==='battle'&&F[0]?.i===11?'J 공격 · K 방어 · Shift 대시 · L 특수 (문태영: 설계 구역에 구조물 조립 · 이재유: 특수 버튼을 누르고 있으면 음속 회전, 놓으면 일격)':'J 공격 · K 방어 · Shift 대시 · L 특수 (송시율은 L 누른 채 방향키로 조준 · 조영신은 L을 누르는 동안 시간 역행)')));
 const hintDisplay='';
 if(hintText!==cwLastHintText){cwHintElement.textContent=hintText;cwLastHintText=hintText;}
 if(hintDisplay!==cwLastHintDisplay){cwHintElement.style.display=hintDisplay;cwLastHintDisplay=hintDisplay;}
}
function render(){cwActiveShadowBlurLimit=isMobileRenderDevice?10:Infinity;if(gameMode==='ranked'&&['select','opponentMode','opponentSelect','difficulty'].includes(scene))scene='rankedSelect';ensureDailyReset();syncHintElement();if(scene==='jfarmZones'){controls.hidden=true;twoControls.style.display='none';jfarmDrawZoneSelect();}else if(scene==='jfarmMap'){controls.hidden=true;twoControls.style.display='none';jfarmDrawMap();}else if(scene==='jfarmInventory'){controls.hidden=true;twoControls.style.display='none';jfarmDrawInventory();}else if(scene==='jfarmShop'){controls.hidden=true;twoControls.style.display='none';jfarmDrawShop();}else if(scene==='jfarmCodex'){controls.hidden=true;twoControls.style.display='none';jfarmDrawCodex();}else if(scene==='jfarmHome'){controls.hidden=true;twoControls.style.display='none';jfarmDrawHome();}else if(scene==='jfarmInterior'){controls.hidden=true;twoControls.style.display='none';jfarmDrawInterior();}else if(scene==='jfarmComputerShop'){controls.hidden=true;twoControls.style.display='none';jfarmDrawComputerShop();}else if(scene==='jfarmRecipeBox'){controls.hidden=true;twoControls.style.display='none';jfarmDrawRecipeBox();}else if(scene==='jfarmRecipeBook'){controls.hidden=true;twoControls.style.display='none';jfarmDrawRecipeBook();}else if(scene==='jfarmCooking'){controls.hidden=true;twoControls.style.display='none';jfarmDrawCooking();}else if(scene==='jfarmRecipeBoard'){controls.hidden=true;twoControls.style.display='none';jfarmDrawRecipeBoard();}else if(scene==='jfarmFridge'){controls.hidden=true;twoControls.style.display='none';jfarmDrawFridge();}else if(scene==='jfarmFoodMarket'){controls.hidden=true;twoControls.style.display='none';jfarmDrawFoodMarket();}else if(scene==='fishingZones'){controls.hidden=true;twoControls.style.display='none';fishingDrawZoneSelect();}else if(scene==='fishingMap'){controls.hidden=true;twoControls.style.display='none';fishingDrawMap();}else if(scene==='fishingGame'){controls.hidden=true;twoControls.style.display='none';fishingDrawGame();}else if(scene==='fishingCodex'){controls.hidden=true;twoControls.style.display='none';fishingDrawCodex();}else if(scene==='fishingNpc'){controls.hidden=true;twoControls.style.display='none';fishingDrawQuestDialog();}else if(scene==='fishingShop'){controls.hidden=true;twoControls.style.display='none';fishingDrawShop();}else if(scene==='title')titleScreen();else if(scene==='more')moreMenuScreen();else if(scene==='wallet')walletScreen();else if(scene==='race')raceScreen();else if(scene==='shop')shopScreen();else if(scene==='roster')characterRosterScreen();else if(scene==='characterDetail')characterDetailScreen();else if(scene==='records')recordsScreen();else if(scene==='missions')missionScreen();else if(scene==='career')careerScreen();else if(scene==='seasonRewards')seasonRewardsScreen();else if(scene==='achievements')seasonAchievementsScreen();else if(scene==='mastery')masteryScreen();else if(scene==='analysis')matchAnalysisScreen();else if(scene==='characterAnalysis')characterAnalysisScreen();else if(scene==='codex')codexScreen();else if(scene==='bulkSimulation'||scene==='bulkResults')bulkSimulationScreen();else if(scene==='modeSelect')modeSelectScreen();else if(scene==='rankedSelect')rankedSelectScreen();else if(scene==='rankedHistory')rankedHistoryScreen();else if(scene==='simulationSelect')simulationSelectScreen();else if(scene==='onlineSelect')onlineSelectScreen();else if(scene==='twoSelect')twoPlayerSelectScreen();else if(scene==='select')selectScreen();else if(scene==='difficulty')difficultyScreen();else if(scene==='opponentMode')opponentModeScreen();else if(scene==='opponentSelect')opponentSelectScreen();else if(scene==='vs')vsScreen();else if(scene==='battle'||scene==='ending'){
 controls.hidden=((gameMode!=='direct'&&gameMode!=='ranked')||scene==='ending');
 if(gameMode==='online'&&scene==='battle'){twoControls.classList.toggle('online-host',onlineRole==='host');twoControls.classList.toggle('online-guest',onlineRole==='guest');}
 drawArena();
 drawHealingItem();
 g.save();
 if(shake>0)g.translate(rand(-shake,shake),rand(-shake,shake));
 if(F[0]&&F[1]){if(F[0].y<=F[1].y){drawF(F[0]);drawF(F[1]);}else{drawF(F[1]);drawF(F[0]);}}else if(F[0])drawF(F[0]);else if(F[1])drawF(F[1]);
 F.forEach(drawSummon);
 drawEffects();
 drawTimeRewindOverlay();
 g.restore();
 if(screenFlash>0){g.fillStyle=`rgba(255,255,255,${Math.min(.22,screenFlash*1.25)})`;g.fillRect(0,0,W,H);}
 battleUI();
 if(cwPerfEnabled)cwDrawPerfHud();
}else if(scene==='result'){twoControls.style.display='none';resultScreen();}cwDrawCanvasPressFeedback();}
const cwPerfEnabled=/(?:^|[?&])perf=1(?:&|$)/.test(location.search);
let cwPerfFps=0,cwPerfRenderedFrames=0,cwPerfWindowStart=0,cwPerfUpdateMs=0,cwPerfRenderMs=0;
function cwMeasuredUpdate(dt,onlineGuest){
 if(!cwPerfEnabled){if(onlineGuest)updateOnlineGuestVisuals(dt);else update(dt);return;}
 const started=performance.now();
 if(onlineGuest)updateOnlineGuestVisuals(dt);else update(dt);
 cwPerfUpdateMs=performance.now()-started;
}
function cwMeasuredRender(){
 if(!cwPerfEnabled){render();return;}
 const started=performance.now();
 render();
 cwPerfRenderMs=performance.now()-started;
 cwPerfRenderedFrames++;
}
function cwSamplePerf(t){
 if(!cwPerfEnabled)return;
 if(!cwPerfWindowStart)cwPerfWindowStart=t;
 const elapsed=t-cwPerfWindowStart;
 if(elapsed>=1000){cwPerfFps=cwPerfRenderedFrames*1000/elapsed;cwPerfRenderedFrames=0;cwPerfWindowStart=t;}
}
function cwDrawPerfHud(){
 if(!cwPerfEnabled||!isAndroidRenderDevice||(scene!=='battle'&&scene!=='ending'))return;
 const label=`FPS ${cwPerfFps.toFixed(0)} · U ${cwPerfUpdateMs.toFixed(1)}ms · R ${cwPerfRenderMs.toFixed(1)}ms · FX ${effects.length} · P ${projectiles.length}`;
 g.save();g.font='8px system-ui';const width=g.measureText(label).width+12;
 g.fillStyle='rgba(3,9,16,.66)';rr(W-width-8,H-23,width,15,4);g.fill();
 g.fillStyle='rgba(190,207,219,.92)';g.textAlign='right';g.textBaseline='middle';g.fillText(label,W-12,H-15.5);g.restore();
}
let idleRenderAccumulator=0;
let androidBattleRenderAccumulator=0;
let jfarmRenderAccumulator=0;
let generalUpdateAccumulator=0;
let continuousRenderAccumulator=0;
let cwLoopRunning=false;
let cwLoopRafId=0;
function loop(t){
 cwLoopRafId=0;
 try{
  const elapsedMs=last>0?Math.max(0,t-last):0;
  const rawDt=Math.min(.05,elapsedMs/1000||0);
  last=t;
  const androidBattleScene=isMobileRenderDevice&&(scene==='battle'||scene==='ending');

  if(androidBattleScene){
   // Android 전투에서는 실제 경과 시간을 누적한 뒤 화면 출력 시점에
   // 전투 업데이트와 렌더링을 함께 실행합니다.
   // 90/120Hz 기기의 중복 AI·충돌 업데이트를 줄이면서 게임 시간은 유지합니다.
   androidBattleRenderAccumulator=Math.min(50,androidBattleRenderAccumulator+Math.min(50,elapsedMs));
   const renderInterval=1000/60;
   const renderIntervalsDue=Math.floor((androidBattleRenderAccumulator+.1)/renderInterval);
   const renderDue=renderIntervalsDue>0;

   if(renderDue){
    const consumedMs=Math.min(androidBattleRenderAccumulator,renderIntervalsDue*renderInterval);
    let dt=Math.min(.05,consumedMs/1000);
    androidBattleRenderAccumulator=Math.max(0,androidBattleRenderAccumulator-consumedMs);

    if(gameMode==='simulation')dt*=simulationSpeed;
    if(scene==='race')updateHorseRace(dt);
    if(scene==='fishingMap'||scene==='fishingGame')updateFishing(dt);
    cwMeasuredUpdate(dt,gameMode==='online'&&onlineRole==='guest');
    if(gameMode==='online'&&onlineRole==='host'&&onlineConn?.open){
     onlineSendAccumulator+=dt;
     const networkStep=1/30;
     if(onlineSendAccumulator>=networkStep){onlineSendAccumulator%=networkStep;sendOnlineState();}
    }

    cwMeasuredRender();
    universalBackButton();
    startupFirstFrameRendered=true;
   }else if(!startupFirstFrameRendered){
    cwMeasuredRender();
    universalBackButton();
    startupFirstFrameRendered=true;
   }
  }else{
   // 120Hz 이상 화면에서도 게임 업데이트는 최대 60Hz로 제한합니다.
   // 정적인 메뉴는 12Hz만 갱신하고, 움직이는 콘텐츠만 60Hz를 사용합니다.
   androidBattleRenderAccumulator=0;
   const liveScene=['battle','ending','vs','race','fishingMap','fishingGame','jfarmMap','jfarmInterior'].includes(scene);
   const updateStep=liveScene?1/60:1/12;
   generalUpdateAccumulator=Math.min(.12,generalUpdateAccumulator+rawDt);
   let dt=0;
   if(generalUpdateAccumulator>=updateStep){
    dt=Math.min(.05,generalUpdateAccumulator);
    generalUpdateAccumulator=0;
    if(gameMode==='simulation')dt*=simulationSpeed;
    if(scene==='race')updateHorseRace(dt);
    if(scene==='fishingMap'||scene==='fishingGame')updateFishing(dt);
    cwMeasuredUpdate(dt,gameMode==='online'&&onlineRole==='guest');
    if(gameMode==='online'&&onlineRole==='host'&&onlineConn?.open){
     onlineSendAccumulator+=dt;
     const networkStep=1/30;
     if(onlineSendAccumulator>=networkStep){onlineSendAccumulator%=networkStep;sendOnlineState();}
    }
   }

   const continuousRender=['battle','ending','vs','race','fishingMap','fishingGame'].includes(scene);
   const smoothScrollRender=!!dragScroll||performance.now()<scrollRenderBoostUntil;
   if(scene==='jfarmMap'||scene==='jfarmInterior'){
    jfarmRenderAccumulator+=dt;
    const moving=Math.hypot(jfarmJoystick.x||0,jfarmJoystick.y||0)>.06||jfarmKeys.up||jfarmKeys.down||jfarmKeys.left||jfarmKeys.right;
    const animated=scene==='jfarmMap'?(!!jfarm.event||jfarm.weather.kind==='rain'||jfarm.weather.kind==='snow'):!!jfarm.house.editMode&&!!jfarm.house.movingUid;
    const farmFrameInterval=moving?1/60:(animated?1/30:(scene==='jfarmInterior'?1/12:1/18));
    if(jfarmRenderAccumulator>=farmFrameInterval||!startupFirstFrameRendered){jfarmRenderAccumulator%=farmFrameInterval;cwMeasuredRender();universalBackButton();startupFirstFrameRendered=true;}
   }else{
    jfarmRenderAccumulator=0;
    if(continuousRender){
     continuousRenderAccumulator+=rawDt;
     if(continuousRenderAccumulator>=1/60){
      continuousRenderAccumulator%=1/60;cwMeasuredRender();universalBackButton();startupFirstFrameRendered=true;
     }
    }else{
     continuousRenderAccumulator=0;idleRenderAccumulator+=rawDt;
     if(smoothScrollRender||idleRenderAccumulator>=.10){
      idleRenderAccumulator=0;cwMeasuredRender();universalBackButton();startupFirstFrameRendered=true;
     }
    }
   }
  }
  if(cwPerfEnabled)cwSamplePerf(t);
  dismissStartupLoading();
  if(startupRecovery)startupRecovery.hidden=true;
  if(cwLoopRunning&&!document.hidden)cwLoopRafId=requestAnimationFrame(loop);
 }catch(err){cwLoopRunning=false;cwLoopRafId=0;showStartupRecovery(err);}
}
function cwResetTransientInput(){
 try{if(typeof cwClearKeyboardState==='function')cwClearKeyboardState();}catch(_){}
 try{if(typeof jfarmJoystick!=='undefined'&&jfarmJoystick){jfarmJoystick.active=false;jfarmJoystick.pointerId=null;jfarmJoystick.x=0;jfarmJoystick.y=0;}}catch(_){}
 try{if(typeof fishingJoystick!=='undefined'&&fishingJoystick){fishingJoystick.active=false;fishingJoystick.pointerId=null;fishingJoystick.x=0;fishingJoystick.y=0;}}catch(_){}
 try{if(typeof fishingReelDirection!=='undefined')fishingReelDirection=0;}catch(_){}
 try{if(typeof siyulPointer!=='undefined')siyulPointer=null;}catch(_){}
}
function cwStartMainLoop(){
 if(cwLoopRunning||document.hidden)return;
 cwLoopRunning=true;last=0;generalUpdateAccumulator=0;continuousRenderAccumulator=0;idleRenderAccumulator=0;jfarmRenderAccumulator=0;androidBattleRenderAccumulator=0;
 cwLoopRafId=requestAnimationFrame(loop);
}
function cwStopMainLoop(){
 cwLoopRunning=false;
 if(cwLoopRafId){cancelAnimationFrame(cwLoopRafId);cwLoopRafId=0;}
 cwResetTransientInput();last=0;generalUpdateAccumulator=0;continuousRenderAccumulator=0;idleRenderAccumulator=0;jfarmRenderAccumulator=0;androidBattleRenderAccumulator=0;
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){cwStopMainLoop();}
 else{cwResetTransientInput();cwStartMainLoop();}
});
window.addEventListener('pagehide',cwStopMainLoop,{passive:true});
window.addEventListener('pageshow',()=>{if(!document.hidden)cwStartMainLoop();},{passive:true});
cwStartMainLoop();
})();
