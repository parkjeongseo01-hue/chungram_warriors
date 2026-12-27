
(() => {
 const panel=document.getElementById('installGuide');
 if(!panel)return;
 const ua=navigator.userAgent||'';
 const isIOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const isStandalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
 const intro=document.getElementById('igIntro');
 const shot=document.getElementById('igIosShot');
 const steps=document.getElementById('igSteps');
 const note=document.getElementById('igNote');
 const install=document.getElementById('igInstall');
 const continueBtn=document.getElementById('igContinue');
 let deferredPrompt=null;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e; if(!isStandalone){install.textContent='앱 설치하기';}});
 const close=()=>{panel.classList.remove('is-open');try{sessionStorage.setItem('cwInstallGuideSeen','1');}catch(e){}};
 continueBtn.addEventListener('click',close);
 install.addEventListener('click',async()=>{
  if(deferredPrompt){deferredPrompt.prompt();try{await deferredPrompt.userChoice;}catch(e){}deferredPrompt=null;close();return;}
  if(isIOS){intro.textContent='아래 실제 Safari 화면을 참고해 홈 화면에 추가해 주세요.';note.textContent='공유 메뉴에 항목이 보이지 않으면 메뉴를 아래로 스크롤해 보세요. iOS에서는 이 마지막 추가 동작을 직접 눌러야 합니다.';return;}
  intro.textContent='Chrome 메뉴(⋮)를 열고 “앱 설치” 또는 “홈 화면에 추가”를 선택해 주세요.';
  note.textContent='브라우저 버전에 따라 설치 항목의 이름이 다를 수 있습니다.';
 });
 if(isStandalone)return;
 let seen=false;try{seen=sessionStorage.getItem('cwInstallGuideSeen')==='1';}catch(e){}
 if(!seen){
  if(!isIOS){shot.hidden=true;steps.innerHTML='<li>Chrome 오른쪽 위의 <b>⋮ 메뉴</b>를 누르세요.</li><li><b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 선택하세요.</li><li>화면에 나오는 설치 확인을 진행하세요.</li>';install.textContent='설치하기';note.textContent='Android Chrome에서는 설치 확인 창이 지원될 수 있습니다. 기기와 브라우저에 따라 메뉴가 다를 수 있어요.';}
  panel.classList.add('is-open');
 }
})();
