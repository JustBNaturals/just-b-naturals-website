// Keep the local gallery as a fallback. Load connected media only near this section.
// Verified Instagram reels omitted by the provider. These are real covers, not playable videos.
// Connected copies take precedence, so a newly available video replaces this cover automatically.
const LOCAL_POSTS=[
 {id:'local-new-labels',permalink:'https://www.instagram.com/reel/De7uQEZRIKH/',image:'/images/instagram/new-labels-shelf-20261027.jpg',type:'IMAGE',video:null,timestamp:'2026-10-25',caption:'Freshly cured soaps and crisp new labels — now available',alt:'Just B Natural artisan soaps with their new bilingual kraft paper labels on a wooden display'},
 {id:'local-maple-chai',permalink:'https://www.instagram.com/reel/DekMYRiNu_z/',image:'/images/instagram/maple-chai-cover.webp',type:'IMAGE',video:null,timestamp:'2026-10-16',caption:'Pour and cut of Maple Chai 🍁🫖',alt:'Maple Chai artisan soap from @justb.naturals on Instagram'},
 {id:'local-cozy',permalink:'https://www.instagram.com/reel/Dd4j-BBtVi9/',image:'/images/instagram/cozy-reel-cover.webp',type:'IMAGE',video:null,timestamp:'2026-09-29T20:11:41Z',caption:'Cozy 🪵☕️',alt:'Cozy artisan soap making reel from @justb.naturals on Instagram'},
 {id:'local-boreal',permalink:'https://www.instagram.com/reel/Dd2TW0fOzcD/',image:'/images/instagram/boreal-reel-cover.webp',type:'IMAGE',video:null,timestamp:'2026-09-28T22:54:31Z',caption:'Winter is coming — Boréal',alt:'Blue and cream Boréal artisan soap making reel from @justb.naturals on Instagram'}
];
export function galleryPosts(connected){
 const seen=new Set();
 const posts=[...connected,...LOCAL_POSTS].filter(post=>{const key=post.permalink?.split('/').filter(Boolean).at(-1);if(!key||seen.has(key))return false;seen.add(key);return true;}).sort((a,b)=>(Date.parse(b.timestamp)||0)-(Date.parse(a.timestamp)||0)).slice(0,9);
 // Keep two reels separated by four photos within the nine-tile gallery.
 // Desktop places the second reel last through CSS order.
 const videos=posts.filter(p=>p.type==='VIDEO'&&p.video);
 const photos=posts.filter(p=>!videos.includes(p));
 return videos.length>1?[videos[0],...photos.slice(0,4),videos[1],...photos.slice(4),...videos.slice(2)]:videos.length?[videos[0],...photos]:photos;
}
// The same visibility lifecycle is used for mouse, touch and keyboard users.
// Keep play() in the user-gesture call stack for browsers that block autoplay.
export function reelPlayback(states,{allowed,hidden,visible,onChange=()=>{}}){
 let active=null;
 function stop(state){if(active===state)active=null;state.attempt=(state.attempt||0)+1;state.requested=false;state.manual=false;state.video.pause();state.tile.classList.remove('is-previewing');onChange(state,false);}
 function start(state,manual=false){
  if(state.requested||hidden()||!visible(state)||(!manual&&(!allowed()||state.userPaused||state.blockedAuto)))return;
  // Pause the previous player before issuing the next play request, including taps.
  for(const other of states)if(other!==state&&other.requested)stop(other);
  active=state;state.manual=manual;
  state.requested=true;const attempt=state.attempt=(state.attempt||0)+1;
  state.video.muted=true;state.video.defaultMuted=true;
  if(!state.video.src)state.video.src=state.video.dataset.src;
  Promise.resolve(state.video.play()).then(()=>{
   if(state.attempt!==attempt||!state.requested){if(!state.requested)state.video.pause();return;}
   state.tile.classList.add('is-previewing');state.tile.classList.remove('needs-play');onChange(state,true);
  }).catch(()=>{if(state.attempt!==attempt)return;stop(state);state.blockedAuto=true;state.tile.classList.add('needs-play');sync();});
 }
 function sync(){
  if(hidden()||!allowed()){states.forEach(stop);return;}
  const candidates=states.filter(s=>visible(s)&&!s.userPaused&&!s.blockedAuto).sort((a,b)=>(b.ratio||0)-(a.ratio||0));
  let winner=candidates[0];
  // Keep the current reel during small scroll movements; a manual choice wins while visible.
  if(active&&candidates.includes(active)&&(active.manual||(active.ratio||0)+.15>=(winner?.ratio||0)))winner=active;
  for(const state of states)if(state!==winner&&state.requested)stop(state);
  if(winner)start(winner);
 }
 return {
  sync,
  intersection(state,ratio,defer=false){state.ratio=ratio;if(!ratio){state.userPaused=false;state.blockedAuto=false;}if(!defer)sync();},
  toggle(state){if(state.requested){state.userPaused=true;stop(state);}else{state.userPaused=false;state.blockedAuto=false;start(state,true);}},
  stop(){states.forEach(stop);}
 };
}
export function initializeInstagramGallery(){
 const mount=document.querySelector('[data-instagram-gallery]');if(!mount)return;
 const fr=new URLSearchParams(location.search).get('lang')==='fr',t=(en,french)=>fr?french:en;
 mount.querySelectorAll('[data-social-alt]').forEach(img=>{img.alt=fr?img.dataset.fr:img.dataset.en;});
 let busy=false,signature='',visibility=null,started=false,reels=[],playback=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 680px)');
 const autoAllowed=()=>!reduced.matches&&!navigator.connection?.saveData;
 const visible=state=>(state.ratio||0)>=.35&&state.tile.isConnected&&state.tile.getClientRects().length>0;
 function stopPreviews(){playback?.stop();}
 const profileDoor=mount.querySelector('.social-profile-door')?.cloneNode(true);
 const fallbackTiles=[...mount.querySelectorAll('.social-tile:not(.social-profile-door)')].map(tile=>tile.cloneNode(true));
 document.addEventListener('visibilitychange',()=>{playback?.sync();if(!document.hidden&&started)load();});
 addEventListener('pagehide',stopPreviews);
 addEventListener('pageshow',()=>playback?.sync());
 reduced.addEventListener('change',()=>playback?.sync());
 navigator.connection?.addEventListener?.('change',()=>playback?.sync());
 mobile.addEventListener('change',()=>playback?.sync());
 // Older browsers without IntersectionObserver still get viewport playback.
 function measure(){if(typeof IntersectionObserver!=='undefined')return;for(const state of reels){const b=state.tile.getBoundingClientRect();playback?.intersection(state,b.height?Math.max(0,Math.min(b.bottom,innerHeight)-Math.max(b.top,0))/b.height:0);}}
 addEventListener('scroll',measure,{passive:true});addEventListener('resize',measure,{passive:true});
 async function load(){
  if(busy||document.hidden)return;busy=true;
  try{
   const response=await fetch('/api/instagram',{cache:'no-cache'});if(!response.ok)return;const feed=await response.json();if(feed.username!=='justb.naturals'||!feed.posts?.length)return;
   const nextSignature=JSON.stringify(feed.posts);if(nextSignature===signature)return;
   const posts=galleryPosts(feed.posts);
   const fragment=document.createDocumentFragment();let tiles=[],nextReels=[];
   for(const post of posts){
    const local=LOCAL_POSTS.includes(post);
    if(!local&&(!/^\d+$/.test(post.id)||!post.image?.startsWith('/api/instagram/media?')))continue;
    const href=new URL(post.permalink);if(href.origin!=='https://www.instagram.com')continue;
    const tile=document.createElement('article');tile.className='social-tile social-live-tile';if(post.id==='local-new-labels')tile.classList.add('social-labels-tile');
    const link=document.createElement('a');link.className='social-live-link';link.href=href.href;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label',t('Open Instagram post: ','Ouvrir la publication Instagram : ')+(post.caption||'@justb.naturals').slice(0,100));
    const img=document.createElement('img');img.src=post.image;img.width=700;img.height=900;img.loading='lazy';img.decoding='async';img.alt=post.alt||t('From @justb.naturals on Instagram','Sur le compte Instagram @justb.naturals');link.append(img);
    const overlay=document.createElement('span');overlay.className='social-tile-overlay';const caption=document.createElement('span');caption.className='social-tile-caption';caption.textContent=post.caption?.split('\n').find(line=>line.trim())?.slice(0,110)||'@justb.naturals';const hint=document.createElement('span');hint.className='social-tile-hint';hint.textContent=t('View on Instagram ↗','Voir sur Instagram ↗');overlay.append(caption,hint);link.append(overlay);tile.append(link);
    if(post.type==='VIDEO'&&post.video?.startsWith('/api/instagram/media?')){
     tile.classList.add('is-reel');const video=document.createElement('video');video.className='social-hover-video';video.dataset.src=post.video;video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.preload='none';video.poster=post.image;video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');video.setAttribute('aria-hidden','true');link.insertBefore(video,overlay);
     const state={tile,video};
     nextReels.push(state);
     video.addEventListener('error',()=>{state.blockedAuto=true;state.tile.classList.add('needs-play');state.requested=false;state.tile.classList.remove('is-previewing');});
    }
    fragment.append(tile);tiles.push(tile);
   }
   if(!tiles.length)return;
   // Verify the replacement photos before removing the working fallback gallery.
   const photos=tiles.map(tile=>tile.querySelector('img'));photos.forEach(img=>{img.loading='eager';});
   const results=await Promise.all(photos.map(img=>new Promise(resolve=>{const timer=setTimeout(()=>resolve(false),10000);img.decode().then(()=>{clearTimeout(timer);resolve(true);},()=>{clearTimeout(timer);resolve(false);});})));
   // A broken provider photo must not prevent the other reels from loading.
   results.forEach((ok,i)=>{if(!ok){const tile=photos[i].closest('.social-tile');tile.remove();tiles=tiles.filter(t=>t!==tile);nextReels=nextReels.filter(s=>s.tile!==tile);}});
   if(!tiles.length||mount.contains(document.activeElement))return;
   // Fill any unused slots with existing local photos, avoiding duplicates of specific posts.
   const imageKeys=new Set(tiles.map(tile=>new URL(tile.querySelector('img').getAttribute('src'),location.href).href));
   const postKeys=new Set(tiles.map(tile=>tile.querySelector('a')?.href).filter(Boolean));
   for(const fallback of fallbackTiles){
    if(tiles.length>=9)break;
    const image=fallback.querySelector('img');if(!image)continue;
    const imageKey=new URL(image.getAttribute('src'),location.href).href;
    const href=fallback.href||fallback.querySelector('a')?.href||'';
    if(imageKeys.has(imageKey)||(/\/(reel|p)\//.test(href)&&postKeys.has(href)))continue;
    const tile=fallback.cloneNode(true);fragment.append(tile);tiles.push(tile);imageKeys.add(imageKey);postKeys.add(href);
   }
   if(profileDoor&&tiles.length<9)fragment.append(profileDoor.cloneNode(true));visibility?.disconnect();stopPreviews();mount.replaceChildren(fragment);mount.dataset.connected='true';signature=nextSignature;reels=nextReels;
   playback=reelPlayback(reels,{allowed:autoAllowed,hidden:()=>document.hidden,visible});
   if(typeof IntersectionObserver!=='undefined'){visibility=new IntersectionObserver(entries=>{for(const e of entries){const state=reels.find(s=>s.tile===e.target);if(state)playback.intersection(state,e.isIntersecting?e.intersectionRatio:0,true);}playback.sync();},{threshold:[0,.1,.35,.6,1]});reels.forEach(state=>visibility.observe(state.tile));}else measure();
  }catch{/* Preserve the original local gallery on feed failures. */}finally{busy=false;}
 }
 function begin(){if(started)return;started=true;load();setInterval(()=>{const box=mount.getBoundingClientRect();if(!document.hidden&&box.bottom>0&&box.top<innerHeight+300)load();},300000);}
 if(typeof IntersectionObserver==='undefined')begin();else{const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();begin();}},{rootMargin:'300px'});observer.observe(mount);}
}
