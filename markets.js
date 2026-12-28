const fr=new URLSearchParams(location.search).get('lang')==='fr';
const t=(en,french)=>fr?french:en;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=new Intl.NumberFormat(fr?'fr-CA':'en-CA',{style:'currency',currency:'CAD'});
const formatted=date=>new Date(date+'T12:00:00Z').toLocaleDateString(fr?'fr-CA':'en-CA',{dateStyle:'medium',timeZone:'America/Toronto'});
const statuses={new:t('To explore','À explorer'),contacted:t('Contacted','Contacté'),applied:t('Applied','Candidature'),booked:t('Booked','Réservé'),pass:t('Skip','Écarté')};
const options=values=>Object.entries(values).map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
const outside=(title,url)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} <span aria-hidden="true">↗︎</span></a>`;
function inquiry(event){
  // Use the organizer's local language regardless of the manager interface.
  const qc=event.area==='QC';
  const subject=qc?`Kiosque de savons artisanaux · ${event.name} 2027`:`Handmade soap booth · ${event.name} 2027`;
  const body=qc?
    `Bonjour,\n\nJe m’appelle Brigitte et je fabrique les savons et les soins corporels Just B à Aylmer. Avez-vous encore de la place pour une savonnerie artisanale au ${event.name} en 2027?\n\nQuelles dates sont disponibles et comment puis-je m’inscrire? Quel est le coût total avec les taxes, la table et les autres frais obligatoires? Faut-il une assurance ou du matériel particulier?\n\nCombien de personnes visitent le marché en moyenne par jour et combien de savonneries sont habituellement sur place?\n\nMerci!\nBrigitte\nJust B\nhttps://justbnatural.ca`:
    `Hello,\n\nI’m Brigitte. I make Just B soaps and body care products in Aylmer, Québec. Are you still accepting handmade soap vendors from Québec for ${event.name} in 2027?\n\nCould you share available dates, the application deadline and the total cost including tax, a table and any required fees? What insurance or equipment would I need?\n\nHow many people typically visit per day, and how many other soap makers usually attend?\n\nThank you!\nBrigitte\nJust B\nhttps://justbnatural.ca`;
  return 'mailto:'+event.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
}

function reportRow(event,progress){
  const row=document.createElement('details');
  row.className='market-row';
  const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(event.address);
  const facts=[
    [t('When and where','Date et lieu'),`<p>${esc(event.timing)}</p><p>${event.verifyLocation?t('Previous location · ','Ancien emplacement · '):''}${outside(event.address,map)}</p>`],
    [t('Booking contact','Personne à joindre'),`<p>${esc(event.owner)}</p><a href="mailto:${esc(event.email)}">${esc(event.email)}</a>${event.phone?`<br><a href="tel:+1${event.phone.replace(/\D/g,'')}">${esc(event.phone)}</a>`:''}`],
    [t('What it costs','Budget à prévoir'),`<p>${esc(event.terms)}</p>`],
    [t('Reputation and fit','Réputation et clientèle'),`<p>${esc(event.reputation)}</p>`],
    [t('Average foot traffic','Achalandage moyen'),`<p>${esc(event.traffic||t('No verified daily count. Ask for visits on a typical day and on a rainy day.','Aucune moyenne vérifiée. Demander le nombre de visiteurs lors d’une journée habituelle et d’une journée de pluie.'))}</p>`],
    [t('Sources and forms','Sources et formulaires'),`<div class="market-sources">${event.sources.map(([label,url])=>outside(label,url)).join('')}</div>`]
  ];
  row.innerHTML=`
    <summary>
      <span class="market-name"><strong>${esc(event.name)}</strong><small>${esc(event.city)}</small></span>
      <span class="market-when"></span><span class="market-cost"></span><span class="market-stage"></span>
    </summary>
    <div class="market-content">
      <div class="market-step"><div><h4>${t('Next step','Prochaine étape')}</h4><p>${esc(event.step)}</p></div>
        <a class="market-compose" href="${esc(inquiry(event))}">${event.area==='QC'?t('Draft email in French','Préparer un courriel en français'):t('Draft email in English','Préparer un courriel en anglais')} ↗︎</a>
      </div>
      <dl>${facts.map(([heading,description])=>`<div><dt>${heading}</dt><dd>${description}</dd></div>`).join('')}</dl>
      <form class="market-notes">
        <h4>${t('My booking details','Ma réservation')}</h4>
        <div class="market-fields">
          <label>${t('Progress','Suivi')}<select name="status">${options(statuses)}</select></label>
          <label>${t('My show date','Ma date')}<input type="date" name="date"></label>
          <label>${t('Total quote (CAD)','Total proposé (CAD)')}<input name="fee" type="number" min="0" max="100000" step="0.01" inputmode="decimal"></label>
          <label>${t('Visitors per day','Visiteurs par jour')}<input name="visitors" type="number" min="0" max="10000000" step="1" inputmode="numeric"></label>
        </div>
        <label>${t('Private notes','Notes privées')}<textarea name="notes" rows="2" maxlength="1500" placeholder="${t('Contact, deadline, deposit, booth number…','Contact, échéance, acompte, numéro de kiosque…')}"></textarea></label>
        <div><button type="submit">${t('Save details','Enregistrer')}</button><span role="status"></span></div>
      </form>
      <p class="market-print-note"></p>
    </div>`;
  const form=row.querySelector('form'),field=name=>form.elements.namedItem(name);
  field('status').value=progress.status||'new';
  field('date').value=progress.market_date||'';
  field('fee').value=progress.fee_cents==null?'':progress.fee_cents/100;
  field('visitors').value=progress.daily_visitors??'';
  field('notes').value=progress.notes||'';
  return {row,form,field};
}

export function openMarkets(fetcher){
  const panel=document.querySelector('#artisan-markets'),root=panel.querySelector('[data-market-report]');
  const endpoint='/api/business/markets?lang='+(fr?'fr':'en');
  const dirty=new Set();
  let loading=false,loaded=false;
  async function load(){
    if(loading||loaded||!panel.open)return;
    loading=true;root.textContent=t('Loading the market guide…','Chargement du guide…');
    try{
      const response=await fetcher(endpoint);
      if(!response.ok)throw Error();
      build(await response.json());loaded=true;
    }catch{
      root.innerHTML=`<p role="status">${t('Unable to open the report. Check your sign-in and try again.','Impossible de charger le rapport. Vérifiez votre connexion et réessayez.')}</p><button type="button">${t('Retry','Réessayer')}</button>`;
      root.querySelector('button').onclick=load;
    }finally{loading=false;}
  }
  function build({checked,events,progress}){
    const dateParts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(part=>[part.type,part.value]));
    const today=[dateParts.year,dateParts.month,dateParts.day].join('-');
    root.innerHTML=`
      <div class="market-intro">
        <div><h3>${t('Where to sell next','Où vendre prochainement')}</h3>
        <p>${t('Outaouais and Ottawa','Outaouais et Ottawa')} · ${t('Researched','Vérifié le')} ${formatted(checked)}</p></div>
        <button type="button" data-print>${t('Print / Save PDF','Imprimer / PDF')}</button>
      </div>
      <div class="market-stats"></div>
      <p class="market-tip">${t('Open a market for contacts, application links and a ready-to-edit email. Check availability and current fees with the organizer before paying. Prices in CAD include the minimum booking where known.','Ouvrez une fiche pour consulter les coordonnées, les formulaires et un courriel à personnaliser. Confirmez les places et les tarifs avant de payer. Les prix en dollars canadiens tiennent compte de la réservation minimale connue.')}</p>
      <div class="market-filters">
        <label>${t('Dates','Dates')}<select name="period">${options({future:t('Upcoming','À venir'),exact:t('Dated','Dates connues'),lead:t('Pending','À confirmer'),past:t('Archived','Archives')})}</select></label>
        <label>${t('Area','Secteur')}<select name="area">${options({any:t('All areas','Tous les secteurs'),QC:'Outaouais',ON:'Ottawa'})}</select></label>
        <label>${t('Starting cost','Coût de départ')}<select name="budget">${options({any:t('All budgets','Tous les prix'),to50:t('$50 or less','50 $ ou moins'),to100:t('$100 or less','100 $ ou moins'),more:t('Over $100','Plus de 100 $')})}</select></label>
        <label>${t('Progress','Suivi')}<select name="stage">${options({any:t('All stages','Tout'),...statuses})}</select></label>
      </div>
      <div class="market-results"><strong role="status"></strong><button type="button" data-reset>${t('Reset filters','Réinitialiser')}</button></div>
      <div class="market-list"></div>
      <p class="market-foot">${t('Listings are a dated research snapshot. Daily attendance is historical when provided. Ratings reflect public visitors, not vendor earnings. A saved quote or date takes priority in your filters. Saving here does not contact or book an organizer.','Le guide reflète les renseignements disponibles à la date de recherche. L’achalandage est historique et les évaluations proviennent des visiteurs. Les devis et les dates enregistrés ont priorité dans les filtres. Enregistrer une fiche ne réserve rien et ne contacte personne.')}</p>`;
    const list=root.querySelector('.market-list');
    const rows=events.map(event=>{
      const saved=progress.find(item=>item.market_id===event.id)||{};
      const {row,form,field}=reportRow(event,saved);
      list.append(row);
      const entry={row,event,saved};
      const message=form.querySelector('[role=status]');
      form.oninput=()=>{dirty.add(event.id);message.textContent=t('Unsaved changes','Modifications non enregistrées');};
      form.onsubmit=async e=>{
        e.preventDefault();
        const data={id:event.id,status:field('status').value,date:field('date').value,feeCents:field('fee').value===''?null:Math.round(field('fee').valueAsNumber*100),visitors:field('visitors').value===''?null:field('visitors').valueAsNumber,notes:field('notes').value.trim()};
        const inputs=[...form.elements];inputs.forEach(item=>item.disabled=true);
        message.textContent=t('Saving…','Enregistrement…');
        try{
          const response=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
          if(!response.ok||!(await response.json()).ok)throw Error();
          Object.assign(saved,{status:data.status,market_date:data.date,fee_cents:data.feeCents,daily_visitors:data.visitors,notes:data.notes});
          dirty.delete(event.id);message.textContent=t('Saved in Inventory','Enregistré dans l’inventaire');refresh();
        }catch{message.textContent=t('Could not save. Your changes are still here. Try again.','Échec de l’enregistrement. Vos modifications sont conservées ici. Réessayez.');}
        finally{inputs.forEach(item=>item.disabled=false);}
      };
      return entry;
    });
    const filters=[...root.querySelectorAll('.market-filters select')];
    function refresh(){
      const [period,area,budget,stage]=filters.map(f=>f.value);
      let shown=0,upcoming=0,under=0,booked=0;
      for(const {row,event,saved} of rows){
        const {market_date:date,fee_cents:fee,daily_visitors:visitors,status='new',notes}=saved;
        const price=fee==null?event.cost:fee/100;
        const past=(date||event.end||event.expiry)<today;
        const exact=Boolean(date||event.end);
        if(!past){upcoming++;if(price<=100)under++;if(status==='booked')booked++;}
        const visible=(period==='past'?past:!past&&(period==='future'||(period==='exact')===exact))&&
          (area==='any'||event.area===area)&&(stage==='any'||status===stage)&&
          (budget==='any'||(budget==='more'?price>100:price<=Number(budget.slice(2))));
        row.hidden=!visible;if(visible)shown++;
        const summary=(element,title,sub)=>{
          const node=row.querySelector(element);
          node.innerHTML=`<strong>${esc(title)}</strong><small>${esc(sub)}</small>`;
        };
        summary('.market-when',date?formatted(date):event.timing,past?t('Archived','Archivé'):date?t('My date','Ma date'):exact?t('Dates announced','Dates annoncées'):t('Lead to confirm','À confirmer'));
        summary('.market-cost',fee==null?event.price:money.format(price),fee==null?event.basis:t('My quote','Mon devis'));
        row.dataset.budget=price<=100?'within':'over';
        const badge=row.querySelector('.market-stage');
        badge.dataset.status=status;badge.textContent=statuses[status];
        row.querySelector('.market-print-note').textContent=[visitors!=null?t(`Reported visits per day · ${visitors}`,`Visites par jour déclarées · ${visitors}`):'',notes].filter(Boolean).join('\n');
      }
      root.querySelector('.market-stats').innerHTML=[
        [upcoming,t('Upcoming & leads','À venir et pistes')],
        [under,t('Up to $100','100 $ ou moins')],
        [booked,t('Booked','Réservés')]
      ].map(([n,label])=>`<div><b>${n}</b> ${label}</div>`).join('');
      root.querySelector('.market-results strong').textContent=shown?t(shown===1?'1 market':`${shown} markets`,shown===1?'1 marché':`${shown} marchés`):t('No matches. Try a different filter.','Aucun résultat. Modifiez les filtres.');
    }
    filters.forEach(select=>select.onchange=refresh);
    root.querySelector('[data-reset]').onclick=()=>{filters.forEach(f=>f.selectedIndex=0);refresh();};
    root.querySelector('[data-print]').onclick=()=>{
      const closed=rows.filter(({row})=>!row.hidden&&!row.open);
      closed.forEach(({row})=>row.open=true);
      document.body.classList.add('printing-markets');
      const restore=()=>{closed.forEach(({row})=>row.open=false);document.body.classList.remove('printing-markets');};
      window.addEventListener('afterprint',restore,{once:true});
      window.print();
    };
    refresh();
  }
  function reveal(){
    panel.open=true;load();
    requestAnimationFrame(()=>panel.scrollIntoView({block:'start'}));
  }
  panel.addEventListener('toggle',load);
  document.querySelector('a[href="#artisan-markets"]').addEventListener('click',reveal);
  window.addEventListener('hashchange',()=>{if(location.hash==='#artisan-markets')reveal();});
  window.addEventListener('beforeunload',e=>{if(dirty.size){e.preventDefault();e.returnValue='';}});
  if(location.hash==='#artisan-markets')reveal();else if(panel.open)load();
}
