import { PRODUCTS } from './product-data.js?v=20261220-soap-scents';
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
function reviewCard(r,i){
  const {quote,originalLang,photo,stars,context}=reviewDetails(r);
  return `<article class="justb-review-card" aria-label="${esc(r.author)}"><div class="review-card-head"><div class="review-credit"><strong>${esc(r.author)}</strong><small>${esc(formatDate(r.created_at))}</small></div>${stars}</div><div class="review-card-body${photo?' has-photo':''}"><blockquote lang="${originalLang}">${esc(quote)}</blockquote>${photo?`<img class="review-photo" src="${esc(photo)}" alt="${t('Customer’s Just B products','Produits Just B du client')}" loading="lazy" decoding="async">`:''}</div><div class="review-card-footer">${context?`<small class="review-context">${esc(context)}</small>`:''}<button type="button" class="review-read-more" data-review-full="${i}" aria-label="${esc(t('Read full review by ','Lire l’avis complet de ')+r.author)}">${t('Read full review','Lire l’avis complet')} <span aria-hidden="true">→</span></button></div></article>`;
}
if(mount&&!mount.dataset.reviewInitialized){
 mount.dataset.reviewInitialized="true";mount.hidden=false;
 mount.innerHTML=`<div class="review-heading"><div><h2 id="reviews-title">${t('Customer reviews','Avis clients')}</h2></div><button class="button button-dark" type="button" data-review-open aria-expanded="false" aria-controls="review-form">${t('Write a review','Écrire un avis')} <span aria-hidden="true">→</span></button></div><div data-review-list class="justb-review-list" role="region" aria-label="${t('Customer reviews carousel','Carrousel des avis clients')}"><p>${t('Loading reviews…','Chargement des avis…')}</p></div><div class="review-carousel-controls" data-review-controls hidden><span class="review-position" data-review-position></span><div class="review-arrows"><button type="button" data-review-prev aria-label="${t('Previous review','Avis précédent')}">←</button><button type="button" data-review-play aria-label="${t('Pause automatic reviews','Mettre le défilement en pause')}" title="${t('Pause automatic reviews','Mettre le défilement en pause')}"><span class="review-play-symbol" aria-hidden="true"></span></button><button type="button" data-review-next aria-label="${t('Next review','Avis suivant')}">→</button></div></div><dialog class="review-detail-dialog" aria-labelledby="review-dialog-title"><div class="review-detail-inner"><button class="review-dialog-close" type="button" aria-label="${t('Close review','Fermer l’avis')}">×</button><div data-review-detail></div></div></dialog><form class="review-form" id="review-form" hidden><h3>${t('Share your experience','Partagez votre expérience')}</h3><p>${t('Tell us what you thought. Reviews are published after moderation.','Dites-nous ce que vous en pensez. Les avis sont publiés après modération.')}</p>
 <div class="review-form-fields"><label>${t('Display name (first name and last initial)','Nom affiché (prénom et initiale du nom)')}<input name="name" required minlength="2" maxlength="60" autocomplete="given-name" placeholder="${t('e.g. Marie L.','p. ex. Marie L.')}"></label>
 <label>${t('Product purchased (optional)','Produit acheté (facultatif)')}<select name="productId"><option value="">${t('General experience','Expérience générale')}</option>${nameOptions}</select></label></div>
 <fieldset class="review-rating"><legend>${t('Your rating','Votre note')}</legend><div class="review-rating-options">${[1,2,3,4,5].map(n=>`<label class="review-star-option"><input type="radio" name="rating" value="${n}" required aria-label="${n} ${t('out of 5 stars','étoiles sur 5')}"><span class="review-star-glyph" aria-hidden="true">☆</span><span class="review-star-number" aria-hidden="true">${n}</span></label>`).join('')}</div><p class="review-rating-value" data-rating-value role="status" aria-live="polite">${t('Select a rating from 1 to 5 stars','Choisissez une note de 1 à 5 étoiles')}</p></fieldset>
 <label>${t('Your review','Votre avis')}<textarea name="review" rows="5" minlength="10" maxlength="1500" required placeholder="${t('Tell us about your experience…','Parlez-nous de votre expérience…')}"></textarea></label>
 <label>${t('Add a photo (optional)','Ajouter une photo (facultatif)')}<input type="file" name="photo" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"></label><p class="review-help">${t('Please do not include addresses, order labels or other personal information.','Veuillez ne pas inclure d’adresse, d’étiquette d’expédition ni de renseignements personnels.')}</p>
 <label class="review-honey" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
 <label class="review-consent"><input type="checkbox" name="consent" required><span>${t('I agree to have my display name, review, rating and optional photo published on the Just B website after approval.','J’accepte que mon nom affiché, mon avis, ma note et ma photo facultative soient publiés sur le site de Just B après approbation.')}</span></label>
 <div class="review-form-actions"><button class="button button-dark" type="submit">${t('Submit review','Envoyer mon avis')}</button><button class="button button-outline" type="button" data-review-cancel>${t('Cancel','Annuler')}</button></div><p role="status" aria-live="polite" data-review-status></p></form><noscript>${t('Enable JavaScript to submit a review.','Activez JavaScript pour envoyer un avis.')}</noscript>`;
 const open=mount.querySelector('[data-review-open]'),form=mount.querySelector('form'),list=mount.querySelector('[data-review-list]'),status=mount.querySelector('[data-review-status]');let entries=[];
 function showForm(show){form.hidden=!show;open.setAttribute('aria-expanded',String(show));if(show){form.querySelector('input').focus({preventScroll:true});form.scrollIntoView({block:'nearest',behavior:'smooth'});}else open.focus();}
 open.addEventListener('click',()=>showForm(form.hidden));mount.querySelector('[data-review-cancel]').addEventListener('click',()=>showForm(false));
 const controls=mount.querySelector('[data-review-controls]'),position=controls.querySelector('[data-review-position]'),prev=controls.querySelector('[data-review-prev]'),next=controls.querySelector('[data-review-next]'),play=controls.querySelector('[data-review-play]'),dialog=mount.querySelector('.review-detail-dialog');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let playing=!reduced.matches,pausedUntil=0,pointerHeld=false,hovered=false,lastOpener=null;
 const pauseBriefly=()=>{pausedUntil=performance.now()+9000;};
 function updatePlay(){
   play.dataset.playing=String(playing);const label=playing?t('Pause automatic reviews','Mettre le défilement en pause'):t('Play automatic reviews','Lancer le défilement automatique');
   play.setAttribute('aria-label',label);play.title=label;play.hidden=reduced.matches;
 }
 function cards(){return [...list.querySelectorAll('.justb-review-card')];}
 function snapPoints(){
   const bounds=list.getBoundingClientRect(),end=Math.max(0,list.scrollWidth-list.clientWidth);
   return [...new Set([0,...cards().map(card=>Math.max(0,Math.min(end,Math.round(card.getBoundingClientRect().left-bounds.left-list.clientLeft+list.scrollLeft)))),end])].sort((a,b)=>a-b);
 }
 function updateControls(){
   const overflow=list.scrollWidth-list.clientWidth>3;controls.hidden=!overflow;
   if(overflow)list.setAttribute('tabindex','0');else list.removeAttribute('tabindex');
   if(!overflow)return;
   const bounds=list.getBoundingClientRect(),visible=cards().map((card,i)=>({i,rect:card.getBoundingClientRect()})).filter(({rect})=>Math.min(rect.right,bounds.right)-Math.max(rect.left,bounds.left)>=rect.width*.65);
   if(visible.length){const first=visible[0].i+1,last=visible.at(-1).i+1;position.textContent=t(`${first===last?first:first+'–'+last} of ${entries.length}`,`${first===last?first:first+'–'+last} sur ${entries.length}`);}
 }
 function move(direction){
   const points=snapPoints(),end=points.at(-1)||0,offset=list.scrollLeft;if(end<3)return;
   const target=direction>0?(points.find(p=>p>offset+3)??0):([...points].reverse().find(p=>p<offset-3)??end);
   list.scrollTo({left:target,behavior:reduced.matches||Math.abs(target-offset)>list.clientWidth*1.5?'instant':'smooth'});
 }
 function updatePreviews(){
   cards().forEach(card=>{const quote=card.querySelector('blockquote'),button=card.querySelector('.review-read-more');button.hidden=!card.querySelector('img')&&quote.scrollHeight<=quote.clientHeight+2;});
 }
 function render(){
   list.dataset.count=String(entries.length);
   list.innerHTML=entries.length?entries.map(reviewCard).join(''):`<p>${t('Have you tried our products? Be the first to share your experience.','Avez-vous essayé nos produits? Soyez la première personne à partager votre expérience.')}</p>`;
   list.scrollLeft=0;requestAnimationFrame(()=>{updatePreviews();updateControls();});
 }
 prev.addEventListener('click',()=>{pauseBriefly();move(-1);});
 next.addEventListener('click',()=>{pauseBriefly();move(1);});
 play.addEventListener('click',()=>{playing=!playing;pausedUntil=0;updatePlay();});
 reduced.addEventListener('change',()=>{playing=!reduced.matches;updatePlay();});
 list.addEventListener('scroll',updateControls,{passive:true});
 list.addEventListener('pointerdown',()=>{pointerHeld=true;pauseBriefly();},{passive:true});
 const release=()=>{if(pointerHeld){pointerHeld=false;pauseBriefly();}};
 window.addEventListener('pointerup',release,{passive:true});window.addEventListener('pointercancel',release,{passive:true});
 list.addEventListener('mouseenter',()=>{hovered=matchMedia('(hover:hover)').matches;});
 list.addEventListener('mouseleave',()=>{hovered=false;});
 list.addEventListener('keydown',e=>{if(e.target!==list||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();pauseBriefly();move(e.key==='ArrowRight'?1:-1);});
 list.addEventListener('click',e=>{
   const button=e.target.closest('[data-review-full]');if(!button)return;const r=entries[Number(button.dataset.reviewFull)];if(!r)return;
   const {quote,originalLang,photo,stars,context}=reviewDetails(r);lastOpener=button;pauseBriefly();
   dialog.querySelector('[data-review-detail]').innerHTML=`<div class="review-detail-head"><h3 id="review-dialog-title">${esc(r.author)}</h3><small>${esc(formatDate(r.created_at))}${context?' · '+esc(context):''}</small>${stars}</div><blockquote lang="${originalLang}">${esc(quote)}</blockquote>${photo?`<img src="${esc(photo)}" alt="${t('Customer’s Just B products','Produits Just B du client')}">`:''}`;
   dialog.showModal();
 });
 dialog.querySelector('.review-dialog-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>{pauseBriefly();lastOpener?.focus({preventScroll:true});});
 if('ResizeObserver' in window)new ResizeObserver(()=>{updatePreviews();updateControls();}).observe(list);
 else window.addEventListener('resize',()=>{updatePreviews();updateControls();});
 document.fonts?.ready.then(updatePreviews);
 updatePlay();
 setInterval(()=>{
   const box=list.getBoundingClientRect(),visible=Math.min(box.bottom,innerHeight)-Math.max(box.top,0);
   if(playing&&!reduced.matches&&!document.hidden&&!pointerHeld&&!hovered&&!list.matches(':focus-visible')&&!list.querySelector(':focus-visible')&&!controls.querySelector(':focus-visible:not([data-review-play])')&&!dialog.open&&form.hidden&&performance.now()>pausedUntil&&visible>Math.min(100,box.height*.5)&&!controls.hidden)move(1);
 },6500);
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
