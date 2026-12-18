const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const endpoint='/api/business/customer-reviews';
export async function openReviewAdmin({fetcher,catalog}){
  if(document.querySelector('#review-manager'))return;
  const names=new Map(catalog.map(p=>[p.id,p.name])),root=document.createElement('section');
  root.id='review-manager';root.className='business-panel review-manager';
  root.innerHTML=`<div class="review-heading"><div><h2>Customer reviews</h2><p>Read and approve website submissions before they appear publicly.</p></div><button type="button" class="button button-outline" data-refresh>Refresh reviews</button></div><div class="review-counts" data-counts></div><div class="review-filter"><label>Show <select data-filter><option value="pending">Pending review</option><option value="published">Published</option><option value="rejected">Rejected</option><option value="all">All reviews</option></select></label></div><p role="status" aria-live="polite" data-status></p><div data-entries class="review-admin-list"></div>`;
  document.querySelector('#stock-manager').before(root);
  let data=[],loading=false;const status=root.querySelector('[data-status]'),list=root.querySelector('[data-entries]'),filter=root.querySelector('[data-filter]');
  function render(){
    root.querySelector('[data-counts]').innerHTML=['pending','published','rejected'].map(key=>`<button type="button" class="review-count" data-view="${key}" aria-pressed="${filter.value===key}"><span>${key[0].toUpperCase()+key.slice(1)}</span><strong>${data.filter(r=>r.status===key).length}</strong></button>`).join('');
    const items=data.filter(r=>filter.value==='all'||r.status===filter.value);
    list.innerHTML=items.length?items.map(r=>`<article class="review-admin-card" data-review-id="${r.id}"><div class="review-admin-heading"><div><strong>${esc(r.author)}</strong><p>${esc(r.created_at?.slice(0,10))} · ${esc(r.source==='facebook'?'Facebook testimonial':r.language==='fr'?'French review':'English review')}${r.product_id?' · '+esc(names.get(r.product_id)||r.product_id):''}</p></div><span class="review-state ${esc(r.status)}">${esc(r.status)}</span></div>${r.rating?`<p class="review-stars" aria-label="${r.rating} of 5 stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</p>`:''}<blockquote>${esc(r.quote_en||r.quote_fr)}</blockquote>${r.photo_url?`<img class="review-admin-photo" alt="Submitted customer photo" ${r.source==='facebook'?'src="/images/reviews/review01.webp"':'data-private-photo="'+r.id+'"'}>`:''}<div class="review-admin-actions">${r.status==='published'?'<button type="button" class="button button-outline" data-action="unpublish">Unpublish</button>':'<button type="button" class="button button-dark" data-action="publish">Approve & publish</button>'}${r.status!=='rejected'?'<button type="button" class="button button-outline" data-action="reject">Reject</button>':''}</div></article>`).join(''):'<p>No reviews in this category.</p>';
    list.querySelectorAll('[data-private-photo]').forEach(async img=>{try{const res=await fetcher(endpoint+'/photo?id='+encodeURIComponent(img.dataset.privatePhoto));if(!res.ok)throw Error();const blob=await res.blob();const reader=new FileReader();reader.onload=()=>{if(img.isConnected)img.src=reader.result;};reader.onerror=()=>img.remove();reader.readAsDataURL(blob);}catch{img.remove();}});
  }
  async function refresh(message=''){
    if(loading)return;loading=true;root.querySelector('[data-refresh]').disabled=true;status.textContent='Loading reviews…';try{const res=await fetcher(endpoint),payload=await res.json();if(!res.ok)throw Error(payload.error||'Unable to load reviews.');data=payload.reviews||[];render();status.textContent=message;}catch(e){status.textContent=e.message;}finally{loading=false;root.querySelector('[data-refresh]').disabled=false;}
  }
  root.querySelector('[data-refresh]').addEventListener('click',()=>refresh());
  filter.addEventListener('change',render);
  root.addEventListener('click',async e=>{
    const view=e.target.closest('[data-view]');if(view){filter.value=view.dataset.view;render();return;}
    const button=e.target.closest('[data-action]');if(!button||loading)return;
    const row=button.closest('[data-review-id]'),action=button.dataset.action,id=Number(row.dataset.reviewId);
    row.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent='Saving…';loading=true;
    try{const res=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id})});const payload=await res.json();if(!res.ok)throw Error(payload.error||'Could not update review.');loading=false;await refresh(action==='publish'?'Review published.':action==='reject'?'Review rejected and hidden.':'Review unpublished.');}catch(e){status.textContent=e.message;}finally{loading=false;row.querySelectorAll('button').forEach(b=>b.disabled=false);}
  });
  await refresh();
  if(location.hash==='#review-manager')root.scrollIntoView({block:'start'});
}
