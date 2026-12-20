import test from 'node:test';
import assert from 'node:assert/strict';
import {PRODUCTS} from '../product-data.js';
import {isNewArrival,prioritizeProducts,rankFeatured,storefrontCategory} from '../product-priority.js';
const now=Date.parse('2026-12-18T16:00:00Z');
test('new arrivals are promoted across catalog and featured, including future additions',()=>{
 const recent=PRODUCTS.filter(p=>p.newRelease);
 const favourite={id:'menthol-shower-steamer',featured:true,active:true,stock:2,price:10};
 const future={id:'a-future-product',stock:1,active:true};
 const inactive={id:'another-future-product',active:false,stock:5};
 assert.equal(recent.length,11);
 assert(recent.every(p=>isNewArrival(p,now)));
 assert(!isNewArrival(recent[0],now+91*86400000));
 assert(isNewArrival(future,now));
 assert.equal(prioritizeProducts([favourite,...recent,future],{now})[0].id,future.id);
 const featured=rankFeatured([favourite,...recent,future,inactive],now);
 assert.equal(featured[0].id,future.id);
 assert.equal(featured[2].id,favourite.id);
 assert(recent.filter(p=>storefrontCategory(p)!=="special-requests").every(p=>featured.includes(p)));
 assert(recent.filter(p=>storefrontCategory(p)==="special-requests").every(p=>!featured.includes(p)));
 assert(!featured.includes(inactive));
});

test('special requests retain inventory category and appear in their own storefront collection',()=>{
 const special=PRODUCTS.filter(p=>storefrontCategory(p)==='special-requests');
 assert.deepEqual(special.map(p=>p.id).sort(),['coconut-cream-vanilla-soap','sandalwood-soap']);
 assert(special.every(p=>p.category==='artisan-soap'&&p.image&&p.description&&p.fr?.description));
});
