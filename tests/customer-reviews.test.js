import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {reviewRoute} from '../worker/reviews.js';
import {PRODUCTS} from '../product-data.js';
import {PRODUCT_NAMES} from '../product-names.js';
import {PRODUCT_SEO} from '../product-seo.js';
import {readFileSync,existsSync} from 'node:fs';
const sqlite=new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE inventory(product_id TEXT PRIMARY KEY, stock_count INTEGER, price_cents INTEGER, is_active INTEGER, availability_status TEXT, available_date TEXT, updated_at TEXT)');
function prepare(sql,params=[]){return {bind:(...args)=>prepare(sql,args),run:async()=>({meta:{changes:Number(sqlite.prepare(sql).run(...params).changes)}}),all:async()=>({results:sqlite.prepare(sql).all(...params)}),first:async()=>sqlite.prepare(sql).get(...params)}}
const db={prepare,exec:async s=>sqlite.exec(s),batch:async commands=>{sqlite.exec('BEGIN');try{const results=[];for(const cmd of commands)results.push(await cmd.run());sqlite.exec('COMMIT');return results;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};
const handlers={json:(v,status=200)=>Response.json(v,{status}),auth:async q=>q.headers.get('Authorization')==='Bearer admin-test',names:PRODUCT_NAMES};
const env={INVENTORY_DB:db,INVENTORY_ADMIN_KEY:'admin-test'};
const route=async(path,options={})=>reviewRoute(new Request('https://justbnatural.ca'+path,{...options,headers:{'Content-Type':'application/json',...(options.admin?{'Authorization':'Bearer admin-test'}:{}),...options.headers}}),env,handlers);
const post=(path,v,admin=false)=>route(path,{method:'POST',body:JSON.stringify(v),admin});
test('new release records, pages, pictures, inventory and SEO are consistent',()=>{
 const newProducts=PRODUCTS.filter(p=>p.newRelease);assert.equal(newProducts.length,11);
 assert.equal(newProducts.filter(p=>p.availabilityStatus==='preorder').length,4);assert.equal(newProducts.filter(p=>p.stock===0).length,7);
 const catalog=JSON.parse(readFileSync(new URL('../inventory-catalog.json',import.meta.url),'utf8'));
 assert.equal(new Set(PRODUCTS.map(p=>p.id)).size,PRODUCTS.length);
 for(const p of newProducts){assert.equal(PRODUCT_NAMES[p.id],p.name);assert.equal(PRODUCT_SEO[p.id].name,p.name);assert(catalog.some(r=>r.id===p.id));assert(existsSync(new URL('../'+p.image,import.meta.url)));assert(existsSync(new URL('../product-'+p.id+'.html',import.meta.url)));assert(p.fr.ingredients.length);}
});
test('review moderation and private photo lifecycle',async()=>{
 let publicData=await (await route('/api/reviews')).json();assert.equal(publicData.reviews.length,1);assert.equal(publicData.reviews[0].rating,null);assert.equal(publicData.reviews[0].author,'Kimberly M.');
 assert.equal((await route('/api/business/customer-reviews')).status,401);
 assert.equal((await post('/api/business/customer-reviews',{id:-20261208,action:'reject'})).status,401);
 assert.equal((await post('/api/reviews',{name:'Test Reviewer',review:'A wonderful product!',rating:5,consent:false})).status,400);
 assert.equal((await post('/api/reviews',{name:'Test Reviewer',review:'A wonderful product!',rating:5,consent:true,productId:'missing'})).status,400);
 const jpg='data:image/jpeg;base64,'+btoa(String.fromCharCode(255,216,255,217));
 assert.equal((await post('/api/reviews',{name:'Test Reviewer',review:'A wonderful product!',rating:5,consent:true,photo:jpg,productId:'gentle-glow-soap',published:true})).status,201);
 publicData=await (await route('/api/reviews')).json();assert.equal(publicData.reviews.length,1);
 const pending=(await (await route('/api/business/customer-reviews',{admin:true})).json()).reviews.find(r=>r.author==='Test Reviewer');assert.equal(pending.status,'pending');
 assert.equal((await route('/api/reviews/photo?id='+pending.id)).status,404);
 assert.equal((await route('/api/business/customer-reviews/photo?id='+pending.id)).status,401);
 assert.equal((await route('/api/business/customer-reviews/photo?id='+pending.id,{admin:true})).status,200);
 assert.equal((await post('/api/business/customer-reviews',{id:pending.id,action:'publish'},true)).status,200);
 publicData=await (await route('/api/reviews')).json();assert.equal(publicData.reviews.length,2);assert.equal((await route('/api/reviews/photo?id='+pending.id)).status,200);
 assert.equal((await post('/api/business/customer-reviews',{id:pending.id,action:'reject'},true)).status,200);
 assert.equal((await (await route('/api/reviews')).json()).reviews.length,1);assert.equal((await route('/api/reviews/photo?id='+pending.id)).status,404);
 assert.equal((await post('/api/business/customer-reviews',{id:-20261208,action:'unpublish'},true)).status,200);
 assert.equal((await (await route('/api/reviews')).json()).reviews.length,0);
 assert.equal((await post('/api/business/customer-reviews',{id:-20261208,action:'publish'},true)).status,200);
 assert.equal((await (await route('/api/reviews')).json()).reviews.length,1);
 // French submission remains intact and does not create a fake English translation.
 assert.equal((await post('/api/reviews',{name:'Marie L.',review:'Un savon vraiment agréable!',rating:4,language:'fr',consent:true})).status,201);
 const french=(await (await route('/api/business/customer-reviews',{admin:true})).json()).reviews.find(r=>r.author==='Marie L.');assert.equal(french.quote_fr,'Un savon vraiment agréable!');assert.equal(french.quote_en,'');
});
