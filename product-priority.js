// One ranking rule for the storefront. Older stock edits and restocks do not reset launch age.
// Use addedAt (YYYY-MM-DD) for future catalog additions. Undated IDs not in the
// legacy snapshot are promoted automatically until their launch date is recorded.
const LEGACY_IDS=new Set([
  "matcha-lavender-soap",
  "rosemary-sage-soap",
  "lemon-rosemary-soap",
  "ember-ash-soap",
  "sweater-weather-soap",
  "coconut-lavender-soap",
  "whisper-citrus-soap",
  "charcoal-blush-soap",
  "cedar-eucalyptus-loofah-soap",
  "lemongrass-lavender-soap",
  "ylang-ylang-soap",
  "honey-oat-comfort-soap",
  "chocolate-pumpkin-pie-soap",
  "chocolate-pumpkin-soap",
  "almond-milk-mocha-soap",
  "unscented-loofah-soap",
  "mint-eucalyptus-spa-soap",
  "spiced-banana-soap",
  "cedar-lemon-soap",
  "mango-butter",
  "vanilla-infused-tallow",
  "unscented-tallow",
  "just-b-calm",
  "just-b-relieved",
  "cycle-harmony",
  "lavender-bloom-scrub",
  "harvest-spa-scrub",
  "maple-chai-scrub",
  "vanilla-scrub",
  "just-b-rested-room-spray",
  "fresh-linen-room-spray",
  "solid-dish-soap",
  "sourdough-crepe-mix",
  "blue-cedar-soap",
  "chamomile-soap",
  "forest-soap",
  "ocean-soap",
  "rose-matter-soap",
  "serenity-soap",
  "cozy-soap",
  "sunshine-soap",
  "maple-chai-soap",
  "boreal-soap",
  "evergreen-soap",
  "gingerbread-soap",
  "peppermint-twist-soap",
  "grinch-soap",
  "brume-soap",
  "himalayan-salt-scrub",
  "odds-n-ends",
  "menthol-shower-steamer",
  "gift-soap-duo",
  "gift-soap-trio",
  "gift-soap-quartet",
  "gift-soap-and-scrub",
  "gift-soap-and-roll-on",
  "gift-complete-care",
  "gift-little-thank-you"
]);
const LAUNCH_DATES=new Map([
  [
    "aloe-lemongrass-soap",
    "2026-12-18"
  ],
  [
    "cedarwood-ash-soap",
    "2026-12-18"
  ],
  [
    "coco-lavender-soap",
    "2026-12-18"
  ],
  [
    "coconut-cream-vanilla-soap",
    "2026-12-18"
  ],
  [
    "gentle-glow-soap",
    "2026-12-18"
  ],
  [
    "honey-rose-soap",
    "2026-12-18"
  ],
  [
    "lavender-peppermint-mint-soap",
    "2026-12-18"
  ],
  [
    "midnight-purity-soap",
    "2026-12-18"
  ],
  [
    "sandalwood-soap",
    "2026-12-18"
  ],
  [
    "eucalyptus-cedarwood-soap-on-a-rope",
    "2026-12-18"
  ],
  [
    "tea-tree-eucalyptus-soap",
    "2026-12-18"
  ]
]);
const DAY=86400000, WINDOW_DAYS=90;
function launchTime(product){
  const date=product.addedAt||LAUNCH_DATES.get(product.id);
  if(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)){
    const time=Date.parse(date+'T00:00:00Z');
    if(Number.isFinite(time))return time;
  }
  return null;
}
export function isNewArrival(product,now=Date.now()){
  const launch=launchTime(product);
  return launch!==null ? now-launch<WINDOW_DAYS*DAY : product.newRelease===true||!LEGACY_IDS.has(product.id);
}
export function isDiscoverable(product){
  return !product.unlisted&&product.active!==false&&product.availabilityStatus!=='unavailable';
}
const availabilityRank=p=>p.availabilityStatus==='preorder'?1:p.stock===0?0:2;
export function prioritizeProducts(products,{legacyOrder=[],now=Date.now()}={}){
  const positions=new Map(products.map((p,i)=>[p.id,i]));
  const order=new Map(legacyOrder.map((id,i)=>[id,i]));
  const legacyPosition=p=>order.get(p.id)??order.size;
  return [...products].sort((a,b)=>{
    const aNew=isNewArrival(a,now),bNew=isNewArrival(b,now);
    if(aNew!==bNew)return Number(bNew)-Number(aNew);
    if(aNew){
      // Undated new IDs are always discoverable; later catalog additions win ties.
      const dateDiff=(launchTime(b)??now)-(launchTime(a)??now);
      if(dateDiff)return dateDiff;
      return availabilityRank(b)-availabilityRank(a)||positions.get(b.id)-positions.get(a.id);
    }
    return legacyPosition(a)-legacyPosition(b)||Number(Boolean(b.featured))-Number(Boolean(a.featured))||positions.get(a.id)-positions.get(b.id);
  });
}
export function storefrontCategory(product){
  return product.shopCategory || product.category;
}
export function rankFeatured(products,now=Date.now()){
  const visible=products.filter(p=>isDiscoverable(p)&&storefrontCategory(p)!=="special-requests");
  const recent=prioritizeProducts(visible.filter(p=>isNewArrival(p,now)),{now});
  const favourites=prioritizeProducts(visible.filter(p=>!isNewArrival(p,now)&&p.featured&&p.stock!==0&&p.availabilityStatus!=='preorder'&&(!p.requiresPrice||Number.isFinite(p.price))),{now,legacyOrder:['menthol-shower-steamer']});
  // Lead with two arrivals; interleave in-stock favourites so a featured row
  // remains shoppable even when the newest batch is curing or sold out.
  const result=[];
  while(recent.length){result.push(...recent.splice(0,2));if(favourites.length)result.push(favourites.shift());}
  return result.concat(favourites);
}
