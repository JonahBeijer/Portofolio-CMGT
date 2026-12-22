import './profile-notes.js?v=20261222-animation1';
const stage=document.querySelector('.photo-wall-stage');
const wrap=document.querySelector('.memory-scroll');
const markup=stage.innerHTML;
const narrow=matchMedia('(max-width:767px)');
let controller;
// Only correct an initial deep link; never pull someone back after they start browsing.
const initialHash=location.hash;
const anchorGuard=new AbortController();
let initialAnchorPending=!!initialHash&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward';
const cancelInitialAnchor=()=>{initialAnchorPending=false;anchorGuard.abort();};
for(const event of ['pointerdown','wheel','touchstart','keydown'])window.addEventListener(event,cancelInitialAnchor,{once:true,passive:true,signal:anchorGuard.signal});
const pageLoaded=document.readyState==='complete'?Promise.resolve():new Promise(resolve=>window.addEventListener('load',resolve,{once:true}));
async function restoreInitialAnchor(){
 await Promise.all([pageLoaded,document.fonts.ready]);
 await new Promise(resolve=>requestAnimationFrame(resolve));
 if(initialAnchorPending&&location.hash===initialHash){
  let id;try{id=decodeURIComponent(initialHash.slice(1));}catch{}
  document.getElementById(id)?.scrollIntoView({block:'start',behavior:'instant'});
 }
 cancelInitialAnchor();
}
async function mount(){
 controller?.abort();
 controller=new AbortController();
 const current=controller;
 stage.innerHTML=markup;
 stage.removeAttribute('style');
 stage.classList.remove('is-photo-table','is-wall-visible');
 delete stage.dataset.progress;delete stage.dataset.table;
 wrap.style.removeProperty('height');
 stage.classList.remove('is-mobile-photos');
 wrap.classList.remove('is-mobile-photos');
 const {initPhotoWall}=await import('./photo-wall-scroll.js?v=20261222-animation1');
 if(!current.signal.aborted){await initPhotoWall({signal:current.signal});if(initialAnchorPending)restoreInitialAnchor();}
}
narrow.addEventListener('change',mount);
mount();
