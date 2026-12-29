import { PRODUCTS } from './product-data.js?v=20261228-market';
const mount=document.querySelector('[data-customer-reviews]');
const fr=new URLSearchParams(location.search).get('lang')==='fr';
const t=(en,f)=>fr?f:en;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nameFor=id=>{const p=PRODUCTS.find(p=>p.id===id);return p?(fr?p.nameFr||p.fr?.name||p.name:p.name):'';};
const nameOptions=PRODUCTS.filter(p=>!p.unlisted).sort((a,b)=>nameFor(a.id).localeCompare(nameFor(b.id))).map(p=>`<option value="${esc(p.id)}">${esc(nameFor(p.id))}</option>`).join('');
function formatDate(s){const d=new Date(s?.includes('T')?s:s?.replace(' ','T')+'Z');return isNaN(d)?'':d.toLocaleDateString(fr?'fr-CA':'en-CA',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});}
function reviewDetails(r){
  const english=String(r.quote_en??'').trim(),french=String(r.quote_fr??'').trim();
  const originalLang=fr?(french?'fr':'en'):(english?'en':'fr');
  const quote=originalLang==='fr'?french:english;
  const photo=r.photo_url&&(/^\/api\/reviews\/photo\?id=-?\d+$/.test(r.photo_url)||r.photo_url==='/images/reviews/review01.webp')?r.photo_url:'';
  const stars=Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5?`<span class="review-stars" role="img" aria-label="${r.rating} ${t('out of 5 stars','étoiles sur 5')}">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</span>`:'';
  const context=[r.product_id?nameFor(r.product_id):'',r.source==='facebook'?t('Facebook testimonial','Témoignage Facebook'):'',r.source==='facebook'&&fr?'Traduction':''].filter(Boolean).join(' · ');
  return {quote,originalLang,photo,stars,context};
}
const reviewTones=['sage','apricot','mist','honey','lavender'];
function reviewCard(r,i,all){
  const initial=Array.from(String(r.author||'').trim())[0]?.toLocaleUpperCase(fr?'fr':'en')||'✿';
  // Don't repeat the same colour when looping from the last review to the first.
  const tone=reviewTones[i%reviewTones.length];
  const colour=i>0&&i===all.length-1&&tone===reviewTones[0]?reviewTones[1]:tone;
  const {quote,originalLang,photo,stars,context}=reviewDetails(r);
  return `<article class="justb-review-card" data-tone="${colour}" aria-label="${esc(r.author)}"><div class="review-card-head"><span class="review-monogram" aria-hidden="true">${esc(initial)}</span><div class="review-credit"><strong>${esc(r.author)}</strong><small>${esc(formatDate(r.created_at))}</small></div>${stars}</div><div class="review-card-body${photo?' has-photo':''}"><blockquote lang="${originalLang}">${esc(quote)}</blockquote>${photo?`<img class="review-photo" src="${esc(photo)}" alt="${t('Customer’s Just B products','Produits Just B du client')}" loading="lazy" decoding="async">`:''}</div><div class="review-card-footer">${context?`<small class="review-context">${esc(context)}</small>`:''}<button type="button" class="review-read-more" data-review-full="${i}" aria-label="${esc(t('Read full review by ','Lire l’avis complet de ')+r.author)}">${t('Read full review','Lire l’avis complet')} <span aria-hidden="true">→</span></button></div></article>`;
}
if(mount&&!mount.dataset.reviewInitialized){
 mount.dataset.reviewInitialized="true";mount.hidden=false;
 mount.innerHTML=`<div class="review-heading"><div><p class="eyebrow">${t('Check out our reviews','Lisez les avis')}</p><h2 id="reviews-title">${t('What are people loving from Just B?','Quels sont vos coups de cœur chez Just B?')}</h2></div><button class="button button-dark" type="button" data-review-open aria-expanded="false" aria-controls="review-form">${t('Write a review','Écrire un avis')} <span aria-hidden="true">→</span></button></div><div data-review-list class="justb-review-list" role="region" aria-label="${t('Customer reviews carousel','Carrousel des avis clients')}"><p>${t('Loading reviews…','Chargement des avis…')}</p></div><div class="review-carousel-controls" data-review-controls hidden><span class="review-position" data-review-position aria-live="polite" aria-atomic="true"></span><div class="review-arrows"><button type="button" data-review-prev aria-label="${t('Previous review','Avis précédent')}">←</button><button type="button" data-review-play aria-label="${t('Pause automatic reviews','Mettre le défilement en pause')}" title="${t('Pause automatic reviews','Mettre le défilement en pause')}"><span class="review-play-symbol" aria-hidden="true"></span></button><button type="button" data-review-next aria-label="${t('Next review','Avis suivant')}">→</button></div></div><dialog class="review-detail-dialog" aria-labelledby="review-dialog-title"><div class="review-detail-inner"><button class="review-dialog-close" type="button" aria-label="${t('Close review','Fermer l’avis')}">×</button><div data-review-detail></div></div></dialog><form class="review-form" id="review-form" hidden><h3>${t('Share your experience','Partagez votre expérience')}</h3><p>${t('Tell us what you thought. Reviews are published after moderation.','Dites-nous ce que vous en pensez. Les avis sont publiés après modération.')}</p>
 <div class="review-form-fields"><label>${t('Display name (first name and last initial)','Nom affiché (prénom et initiale du nom)')}<input name="name" required minlength="2" maxlength="60" autocomplete="given-name" placeholder="${t('e.g. Marie L.','p. ex. Marie L.')}"></label>
 <label>${t('Product purchased (optional)','Produit acheté (facultatif)')}<select name="productId"><option value="">${t('General experience','Expérience générale')}</option>${nameOptions}</select></label></div>
 <fieldset class="review-rating"><legend>${t('Your rating','Votre note')}</legend><div class="review-rating-options">${[1,2,3,4,5].map(n=>`<label class="review-star-option"><input type="radio" name="rating" value="${n}" required aria-label="${n} ${t('out of 5 stars','étoiles sur 5')}"><span class="review-star-glyph" aria-hidden="true">☆</span><span class="review-star-number" aria-hidden="true">${n}</span></label>`).join('')}</div><p class="review-rating-value" data-rating-value role="status" aria-live="polite">${t('Select a rating from 1 to 5 stars','Choisissez une note de 1 à 5 étoiles')}</p></fieldset>
 <label>${t('Your review','Votre avis')}<textarea name="review" rows="5" minlength="10" maxlength="1500" required placeholder="${t('Tell us about your experience…','Parlez-nous de votre expérience…')}"></textarea></label>
 <label>${t('Add a photo (optional)','Ajouter une photo (facultatif)')}<input type="file" name="photo" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"></label><p class="review-help">${t('Please do not include addresses, order labels or other personal information.','Veuillez ne pas inclure d’adresse, d’étiquette d’expédition ni de renseignements personnels.')}</p>
 <label class="review-honey" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
 <label class="review-consent"><input type="checkbox" name="consent" required><span>${t('I agree to have my display name, review, rating and optional photo published on the Just B website after approval.','J’accepte que mon nom affiché, mon avis, ma note et ma photo facultative soient publiés sur le site de Just B après approbation.')}</span></label>
 <div class="review-form-actions"><button class="button button-dark" type="submit">${t('Submit review','Envoyer mon avis')}</button><button class="button button-outline" type="button" data-review-cancel>${t('Cancel','Annuler')}</button></div><p role="status" aria-live="polite" data-review-status></p></form><noscript>${t('Enable JavaScript to submit a review.','Activez JavaScript pour envoyer un avis.')}</noscript>`;
 const open=mount.querySelector('[data-review-open]'),form=mount.querySelector('form'),list=mount.querySelector('[data-review-list]'),status=mount.querySelector('[data-review-status]');let entries=[];
 function showForm(show){form.hidden=!show;schedule();open.setAttribute('aria-expanded',String(show));if(show){form.querySelector('input').focus({preventScroll:true});form.scrollIntoView({block:'nearest',behavior:'smooth'});}else open.focus();}
 open.addEventListener('click',()=>showForm(form.hidden));mount.querySelector('[data-review-cancel]').addEventListener('click',()=>showForm(false));
 const controls=mount.querySelector('[data-review-controls]'),position=controls.querySelector('[data-review-position]'),prev=controls.querySelector('[data-review-prev]'),next=controls.querySelector('[data-review-next]'),play=controls.querySelector('[data-review-play]'),dialog=mount.querySelector('.review-detail-dialog');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active=0,cards=[],playing=!reduced.matches,timer,inView=!('IntersectionObserver' in window);
 let turning=false,gesture=null,lastOpener=null,swiped=false;
 const interval=10000;

 function updatePlay(){
   play.dataset.playing=String(playing);
   position.setAttribute('aria-live',playing?'off':'polite');
   const label=playing?t('Pause automatic reviews','Mettre les avis en pause'):t('Play automatic reviews','Faire défiler les avis');
   play.setAttribute('aria-label',label);play.title=label;play.hidden=reduced.matches;
 }
 function schedule(){
   clearTimeout(timer);
   if(cards.length<2||turning||!playing||!inView||document.hidden||dialog.open||!form.hidden||gesture)return;
   if(list.matches(':focus-visible')||list.querySelector(':focus-visible'))return;
   timer=setTimeout(()=>turn(1),interval);
 }
 function updatePreview(){
   const card=cards[active];
   if(!card)return;
   const quote=card.querySelector('blockquote'),button=card.querySelector('.review-read-more');
   button.hidden=!card.querySelector('img')&&quote.scrollHeight<=quote.clientHeight+2;
 }
 function arrange(departing=null){
   const count=cards.length;
   // The outgoing review shares the centre cell until the two faces pass.
   cards.forEach((card,i)=>{
     let slot=(i-active+count)%count;
     if(slot>count/2)slot-=count;
     const leaving=card===departing;
     const preview=slot!==0&&!leaving;
     card.hidden=Math.abs(slot)>2&&!leaving;
     card.dataset.slot=leaving?'leaving':String(slot);
     card.classList.toggle('review-preview',preview);
     card.setAttribute('aria-hidden',String(slot!==0));
     card.inert=leaving;
     if(preview)card.querySelector('[data-review-full]').hidden=true;
   });
   position.textContent=(active+1)+t(' of ',' sur ')+count;
   updatePreview();
 }
 async function turn(delta){
   if(turning||cards.length<2||!delta)return;
   clearTimeout(timer);
   turning=true;
   const direction=Math.sign(delta);
   const flip=!reduced.matches&&typeof list.animate==='function';
   const previous=cards[active];
   const animations=[];
   active=(active+delta+cards.length)%cards.length;
   try{
     if(!flip){arrange();return;}
     const centres=new Map();
     for(const preview of list.querySelectorAll('.review-preview:not([hidden])')){
       const rect=preview.getBoundingClientRect();
       if(rect.width)centres.set(preview,rect.left+rect.width/2);
     }
     arrange(previous);
     // Keep the text facing the reader. Forward and back use opposite edges.
     const pose=(x,angle,scale,opacity)=>({
       transform:'perspective(960px) translateX('+(direction*x)+'%) rotateY('+(direction*angle)+'deg) scale('+scale+')',
       opacity
     });
     const face=pose(0,0,1,1);
     animations.push(previous.animate([face,pose(-23,-38,.95,.93),pose(-83,-83,.79,0)],
       {duration:470,easing:'cubic-bezier(.35,0,.55,1)',fill:'both'}));
     animations.push(cards[active].animate([pose(81,82,.79,0),pose(29,41,.94,.98),face],
       {delay:130,duration:530,easing:'cubic-bezier(.21,.62,.32,1)',fill:'both'}));
     for(const preview of list.querySelectorAll('.review-preview:not([hidden])')){
       const rect=preview.getBoundingClientRect();
       if(!rect.width)continue;
       const distance=centres.has(preview)?centres.get(preview)-rect.left-rect.width/2:direction*rect.width*1.3;
       animations.push(preview.animate([
         {transform:'translateX('+distance+'px)',opacity:centres.has(preview) ? 1 : 0},
         {transform:'translateX(0)',opacity:1}
       ],{duration:590,easing:'ease-in-out'}));
     }
     await Promise.allSettled(animations.map(animation=>animation.finished));
   }finally{
     for(const animation of animations)animation.cancel();
     if(flip){
       arrange();
       if(!previous.hidden&&!reduced.matches)previous.animate([{opacity:0},{opacity:1}],{duration:160});
     }
     turning=false;
     schedule();
   }
 }
 function render(){
   list.dataset.count=String(entries.length);
   list.innerHTML=entries.length?entries.map(reviewCard).join(''):`<p>${t('Have you tried our products? Be the first to share your experience.','Avez-vous essayé nos produits? Soyez la première personne à partager votre expérience.')}</p>`;
   cards=[...list.querySelectorAll('.justb-review-card')];
   controls.hidden=cards.length<2;
   if(!controls.hidden)list.tabIndex=0;
   if(cards.length)arrange();
   schedule();
 }
 prev.addEventListener('click',()=>turn(-1));
 next.addEventListener('click',()=>turn(1));
 play.addEventListener('click',()=>{playing=!playing;updatePlay();schedule();});
 reduced.addEventListener('change',()=>{playing=!reduced.matches;updatePlay();schedule();});
 list.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key)||cards.length<2)return;
   e.preventDefault();
   list.focus({preventScroll:true});
   turn(e.key==='ArrowRight'?1:-1);
 });
 list.addEventListener('focusin',schedule);
 list.addEventListener('focusout',()=>queueMicrotask(schedule));
 list.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||cards.length<2)return;
   swiped=false;
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
   clearTimeout(timer);
 });
 function release(e){
   if(gesture?.id!==e.pointerId)return;
   const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
   gesture=null;
   swiped=e.type==='pointerup'&&Math.abs(dx)>Math.max(35,Math.abs(dy)*1.3);
   if(swiped)turn(dx<0?1:-1);
   else schedule();
 }
 window.addEventListener('pointerup',release);
 window.addEventListener('pointercancel',release);
 list.addEventListener('click',e=>{
   if(turning||(swiped&&e.detail))return;
   const slot=Number(e.target.closest('[data-slot]')?.dataset.slot);
   if(slot){turn(slot);return;}
   const button=e.target.closest('[data-review-full]');if(!button)return;const r=entries[Number(button.dataset.reviewFull)];if(!r)return;
   const {quote,originalLang,photo,stars,context}=reviewDetails(r);lastOpener=button;clearTimeout(timer);
   dialog.querySelector('[data-review-detail]').innerHTML=`<div class="review-detail-head"><h3 id="review-dialog-title">${esc(r.author)}</h3><small>${esc(formatDate(r.created_at))}${context?' · '+esc(context):''}</small>${stars}</div><blockquote lang="${originalLang}">${esc(quote)}</blockquote>${photo?`<img src="${esc(photo)}" alt="${t('Customer’s Just B products','Produits Just B du client')}">`:''}`;
   dialog.showModal();
 });
 dialog.querySelector('.review-dialog-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>{lastOpener?.focus({preventScroll:true});schedule();});
 if('ResizeObserver' in window)new ResizeObserver(updatePreview).observe(list);
 else window.addEventListener('resize',updatePreview);
 if('IntersectionObserver' in window){
   new IntersectionObserver(([item])=>{
     inView=item.intersectionRatio>=.4;
     schedule();
   },{threshold:.4}).observe(list);
 }
 document.addEventListener('visibilitychange',schedule);
 document.fonts?.ready.then(updatePreview);
 updatePlay();
 async function load(){try{const res=await fetch('/api/reviews',{cache:'no-store'});if(!res.ok)throw Error();const data=await res.json();entries=(Array.isArray(data.reviews)?data.reviews:[]).filter(r=>r&&reviewDetails(r).quote);render();}catch{list.textContent=t('Reviews could not be loaded. Please refresh to try again.','Impossible de charger les avis. Actualisez la page pour réessayer.');}}
 // Re-encode customer images as small JPEGs (strips metadata and enforces the API's strict size cap).
 async function photoData(file){
   if(!file?.size)return null;
   if(file.size>15*1024*1024)throw Error(t('Please choose a photo under 15 MB.','Choisissez une photo de moins de 15 Mo.'));
   const data=await new Promise((resolve,reject)=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
   const img=await new Promise((resolve,reject)=>{let image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error(t('Please select a JPG, PNG or WebP photo.','Choisissez une photo JPG, PNG ou WebP.')));image.src=data;});
   let max=1000;for(let a=0;a<5;a++,max=Math.floor(max*0.75)){
     const ratio=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
     for(let q of [.82,.65,.48]){const jpeg=canvas.toDataURL('image/jpeg',q);if(jpeg.length<=240000)return jpeg;}
   }throw Error(t('Photo could not be resized. Try a smaller image.','Impossible de redimensionner la photo. Essayez une image plus petite.'));
 }
 const radios=[...form.querySelectorAll('[name=rating]')];
 const ratingValue=form.querySelector('[data-rating-value]');
 function updateRating(value){
   const rating=Math.min(5,Math.max(0,Number(value)||0));
   radios.forEach(r=>{
     const filled=Number(r.value)<=rating, option=r.closest('label');
     option.classList.toggle('selected',filled);
     option.querySelector('.review-star-glyph').textContent=filled?'★':'☆';
   });
   ratingValue.textContent=rating?t(`${rating} out of 5 stars`,`${rating} ${rating===1?'étoile':'étoiles'} sur 5`):t('Select a rating from 1 to 5 stars','Choisissez une note de 1 à 5 étoiles');
 }
 form.addEventListener('change',e=>{if(e.target.name==='rating')updateRating(e.target.value);});
 window.addEventListener('pageshow',()=>updateRating(radios.find(r=>r.checked)?.value||0));
 updateRating(radios.find(r=>r.checked)?.value||0);
 form.addEventListener('submit',async e=>{e.preventDefault();const submit=form.querySelector('[type=submit]');if(submit.disabled)return;
   submit.disabled=true;status.textContent=t('Submitting…','Envoi en cours…');
   try{const data=new FormData(form),photo=await photoData(data.get('photo'));const response=await fetch('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:data.get('name'),productId:data.get('productId'),rating:Number(data.get('rating')),review:data.get('review'),website:data.get('website'),photo,language:fr?'fr':'en',consent:data.get('consent')==='on'})});
    if(!response.ok)throw Error(response.status===429?t('Too many submissions. Please try again later.','Trop d’envois. Réessayez plus tard.'):t('Your review could not be saved. Please try again.','Votre avis n’a pas pu être enregistré. Réessayez.'));
    form.reset();updateRating(0);status.textContent=t('Thank you! Your review was received and is awaiting approval.','Merci! Votre avis a été reçu et est en attente d’approbation.');
   }catch(error){status.textContent=error.message||t('Please try again.','Veuillez réessayer.');}finally{submit.disabled=false;}
 });load();
}
