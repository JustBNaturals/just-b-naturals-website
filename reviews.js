import { PRODUCTS } from './product-data.js?v=20261218-soaps';
const mount=document.querySelector('[data-review-home]');
const fr=new URLSearchParams(location.search).get('lang')==='fr';
const t=(en,f)=>fr?f:en;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nameFor=id=>{const p=PRODUCTS.find(p=>p.id===id);return p?(fr?p.fr?.name||p.name:p.name):'';};
const nameOptions=PRODUCTS.filter(p=>!p.unlisted).sort((a,b)=>nameFor(a.id).localeCompare(nameFor(b.id))).map(p=>`<option value="${esc(p.id)}">${esc(nameFor(p.id))}</option>`).join('');
function formatDate(s){const d=new Date(s?.includes('T')?s:s?.replace(' ','T')+'Z');return isNaN(d)?'':d.toLocaleDateString(fr?'fr-CA':'en-CA',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});}
function reviewCard(r){
  const quote=fr?(r.quote_fr||r.quote_en):(r.quote_en||r.quote_fr),translated=r.source==='facebook'&&fr;
  const originalLang=fr&&r.quote_fr?'fr':!fr&&r.quote_en?'en':r.quote_fr?'fr':'en';
  const photo=r.photo_url&&(/^\/api\/reviews\/photo\?id=-?\d+$/.test(r.photo_url)||r.photo_url==='/images/reviews/review01.webp')?r.photo_url:'';
  const stars=Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5?`<p class="review-stars" aria-label="${r.rating} ${t('out of 5 stars','étoiles sur 5')}">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</p>`:'';
  return `<figure class="justb-review-card${photo?' with-photo':''}"><div><span class="review-quote-mark" aria-hidden="true">“</span>${stars}<blockquote lang="${originalLang}">${esc(quote)}</blockquote><figcaption><strong>${esc(r.author)}</strong><small>${esc(formatDate(r.created_at))}${r.source==='facebook'?' · '+t("Facebook testimonial","Témoignage Facebook"):''}${translated?' · Traduction':''}</small>${r.product_id?'<small>'+esc(nameFor(r.product_id))+'</small>':''}</figcaption></div>${photo?`<img class="review-photo" src="${esc(photo)}" alt="${t('Customer’s Just B products','Produits Just B du client')}" loading="lazy" decoding="async">`:''}</figure>`;
}
if(mount){
 mount.innerHTML=`<div class="review-heading"><div><h2 id="reviews-title">${t('Customer reviews','Avis clients')}</h2></div><button class="button button-dark" type="button" data-review-open aria-expanded="false" aria-controls="review-form">${t('Write a review','Écrire un avis')} <span aria-hidden="true">→</span></button></div><div data-review-list class="justb-review-list" aria-live="polite"><p>${t('Loading reviews…','Chargement des avis…')}</p></div><button class="button button-outline review-more" type="button" data-review-more hidden>${t('See all reviews','Voir tous les avis')}</button><form class="review-form" id="review-form" hidden><h3>${t('Share your experience','Partagez votre expérience')}</h3><p>${t('Tell us what you thought. Reviews are published after moderation.','Dites-nous ce que vous en pensez. Les avis sont publiés après modération.')}</p>
 <div class="review-form-fields"><label>${t('Display name (first name and last initial)','Nom affiché (prénom et initiale du nom)')}<input name="name" required minlength="2" maxlength="60" autocomplete="given-name" placeholder="${t('e.g. Marie L.','p. ex. Marie L.')}"></label>
 <label>${t('Product purchased (optional)','Produit acheté (facultatif)')}<select name="productId"><option value="">${t('General experience','Expérience générale')}</option>${nameOptions}</select></label></div>
 <fieldset class="review-rating"><legend>${t('Your rating','Votre note')}</legend><div class="review-rating-options">${[1,2,3,4,5].map(n=>`<label class="review-star-option"><input type="radio" name="rating" value="${n}" required aria-label="${n} ${t('out of 5 stars','étoiles sur 5')}"><span class="review-star-glyph" aria-hidden="true">☆</span><span class="review-star-number" aria-hidden="true">${n}</span></label>`).join('')}</div><p class="review-rating-value" data-rating-value role="status" aria-live="polite">${t('Select a rating from 1 to 5 stars','Choisissez une note de 1 à 5 étoiles')}</p></fieldset>
 <label>${t('Your review','Votre avis')}<textarea name="review" rows="5" minlength="10" maxlength="1500" required placeholder="${t('Tell us about your experience…','Parlez-nous de votre expérience…')}"></textarea></label>
 <label>${t('Add a photo (optional)','Ajouter une photo (facultatif)')}<input type="file" name="photo" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"></label><p class="review-help">${t('Please do not include addresses, order labels or other personal information.','Veuillez ne pas inclure d’adresse, d’étiquette d’expédition ni de renseignements personnels.')}</p>
 <label class="review-honey" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
 <label class="review-consent"><input type="checkbox" name="consent" required><span>${t('I agree to have my display name, review, rating and optional photo published on the Just B website after approval.','J’accepte que mon nom affiché, mon avis, ma note et ma photo facultative soient publiés sur le site de Just B après approbation.')}</span></label>
 <div class="review-form-actions"><button class="button button-dark" type="submit">${t('Submit review','Envoyer mon avis')}</button><button class="button button-outline" type="button" data-review-cancel>${t('Cancel','Annuler')}</button></div><p role="status" aria-live="polite" data-review-status></p></form><noscript>${t('Enable JavaScript to submit a review.','Activez JavaScript pour envoyer un avis.')}</noscript>`;
 const open=mount.querySelector('[data-review-open]'),form=mount.querySelector('form'),list=mount.querySelector('[data-review-list]'),more=mount.querySelector('[data-review-more]'),status=mount.querySelector('[data-review-status]');let entries=[],expanded=false;
 function showForm(show){form.hidden=!show;open.setAttribute('aria-expanded',String(show));if(show){form.querySelector('input').focus({preventScroll:true});form.scrollIntoView({block:'nearest',behavior:'smooth'});}else open.focus();}
 open.addEventListener('click',()=>showForm(form.hidden));mount.querySelector('[data-review-cancel]').addEventListener('click',()=>showForm(false));
 function render(){list.innerHTML=entries.length?entries.slice(0,expanded?entries.length:3).map(reviewCard).join(''):`<p>${t('Have you tried our products? Be the first to share your experience.','Avez-vous essayé nos produits? Soyez la première personne à partager votre expérience.')}</p>`;more.hidden=entries.length<=3;more.textContent=expanded?t('Show fewer reviews','Voir moins d’avis'):t('See all reviews','Voir tous les avis');more.setAttribute('aria-expanded',String(expanded));}
 more.addEventListener('click',()=>{expanded=!expanded;render();});
 async function load(){try{const res=await fetch('/api/reviews',{cache:'no-store'});if(!res.ok)throw Error();entries=(await res.json()).reviews||[];render();}catch{list.textContent=t('Reviews could not be loaded. Please refresh to try again.','Impossible de charger les avis. Actualisez la page pour réessayer.');}}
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
