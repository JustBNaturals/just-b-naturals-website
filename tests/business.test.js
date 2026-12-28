import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';
import worker from '../worker/index.js';import {PRODUCTS} from '../product-data.js';import {scentFamilies} from '../growth.js';
function setup(){const db=new DatabaseSync(':memory:');db.exec("CREATE TABLE inventory(product_id TEXT PRIMARY KEY,stock_count INTEGER,price_cents INTEGER,is_active INTEGER,availability_status TEXT,available_date TEXT,updated_at TEXT DEFAULT CURRENT_TIMESTAMP)");for(const id of ['matcha-lavender-soap','rosemary-sage-soap'])db.prepare("INSERT INTO inventory(product_id,stock_count,price_cents,is_active,availability_status) VALUES(?,4,800,1,'available')").run(id);const api={exec:async sql=>db.exec(sql),prepare(sql){let args=[];return{bind(...values){args=values;return this},async all(){return{results:db.prepare(sql).all(...args)}},async first(){return db.prepare(sql).get(...args)||null},async run(){return db.prepare(sql).run(...args)}}},async batch(statements){db.exec('BEGIN');try{const results=[];for(const statement of statements)results.push(await statement.run());db.exec('COMMIT');return results}catch(error){db.exec('ROLLBACK');throw error}}};return {db,env:{INVENTORY_DB:api,INVENTORY_ADMIN_KEY:'test-key',BREVO_API_KEY:'test',ORDER_EMAIL:'business@example.com'}}}
const request=(path,body,auth=false)=>new Request('https://justbnatural.ca'+path,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json',Origin:'https://justbnatural.ca'}:{}),...(auth?{Authorization:'Bearer test-key'}:{})},...(body?{body:JSON.stringify(body)}:{})});
const order=items=>({firstName:'Test',lastName:'Customer',email:'customer@example.com',fulfillment:'pickup',payment:'cash',items:items||[{id:'matcha-lavender-soap',quantity:2}]});
async function withMail(run){const original=globalThis.fetch;const sent=[];globalThis.fetch=async(url,options)=>{sent.push(JSON.parse(options.body));return Response.json({messageId:'local'})};try{await run(sent)}finally{globalThis.fetch=original}}
test('order quantities validated on server; confirm reserves once; cancellation restores only on explicit action',()=>withMail(async()=>{const {db,env}=setup();try{assert.equal((await worker.fetch(request('/api/order',order([{id:'matcha-lavender-soap',quantity:5}])),env)).status,400);const result=await(await worker.fetch(request('/api/order',order()),env)).json();assert.equal(db.prepare("SELECT stock_count FROM inventory WHERE product_id='matcha-lavender-soap'").get().stock_count,4);for(const status of ['confirmed','paid','completed'])assert.equal((await worker.fetch(request('/api/business/order',{orderId:result.orderId,status},true),env)).status,200);assert.equal(db.prepare("SELECT stock_count FROM inventory WHERE product_id='matcha-lavender-soap'").get().stock_count,2);await worker.fetch(request('/api/business/order',{orderId:result.orderId,status:'refunded',restock:true},true),env);assert.equal(db.prepare("SELECT stock_count FROM inventory WHERE product_id='matcha-lavender-soap'").get().stock_count,4);await worker.fetch(request('/api/business/order',{orderId:result.orderId,status:'refunded',restock:true},true),env);assert.equal(db.prepare("SELECT stock_count FROM inventory WHERE product_id='matcha-lavender-soap'").get().stock_count,4);}finally{db.close()}}));
test('stock reservation is atomic when another request consumed the remaining bar',()=>withMail(async()=>{const {db,env}=setup();try{const result=await(await worker.fetch(request('/api/order',order([{id:'matcha-lavender-soap',quantity:2},{id:'rosemary-sage-soap',quantity:2}])),env)).json();db.prepare("UPDATE inventory SET stock_count=1 WHERE product_id='rosemary-sage-soap'").run();const response=await worker.fetch(request('/api/business/order',{orderId:result.orderId,status:'confirmed'},true),env);assert.equal(response.status,400);assert.equal(db.prepare("SELECT stock_count FROM inventory WHERE product_id='matcha-lavender-soap'").get().stock_count,4);assert.equal(db.prepare('SELECT status FROM campaign_orders WHERE order_id=?').get(result.orderId).status,'pending');assert.equal(db.prepare('SELECT count(*) AS n FROM order_stock').get().n,0);}finally{db.close()}}));
test('retrying same request key reuses the order and does not resend delivered receipts',()=>withMail(async sent=>{const {db,env}=setup();try{const data={...order(),requestKey:'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'};const first=await(await worker.fetch(request('/api/order',data),env)).json();const second=await(await worker.fetch(request('/api/order',data),env)).json();assert.equal(first.orderId,second.orderId);assert.equal(second.reused,true);assert.equal(sent.length,2);assert.equal(db.prepare('SELECT count(*) AS n FROM campaign_orders').get().n,1);const changed=await worker.fetch(request('/api/order',{...data,items:[{id:'matcha-lavender-soap',quantity:1}]}),env);assert.equal(changed.status,409);}finally{db.close()}}));
test('failed customer receipt preserves the request; protected retry sends only the missing receipt',async()=>{const {db,env}=setup();const original=globalThis.fetch;const sent=[];let fail=true;globalThis.fetch=async(url,options)=>{const body=JSON.parse(options.body);sent.push(body);if(fail&&body.to[0].email==='customer@example.com')return new Response('unavailable',{status:503});return Response.json({messageId:'local'})};try{const result=await(await worker.fetch(request('/api/order',{...order(),requestKey:'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'}),env)).json();assert.equal(result.ok,true);assert.equal(result.emailPending,true);assert.equal((await worker.fetch(request('/api/business/retry-email',{orderId:result.orderId}),env)).status,401);fail=false;const retry=await(await worker.fetch(request('/api/business/retry-email',{orderId:result.orderId},true),env)).json();assert.equal(retry.complete,true);assert.equal(sent.filter(m=>m.to[0].email==='business@example.com').length,1);assert.equal(sent.filter(m=>m.to[0].email==='customer@example.com').length,2);}finally{globalThis.fetch=original;db.close()}});
test('reviews need permission and publishing; sizes and private analytics are protected',async()=>{const {db,env}=setup();try{assert.equal((await worker.fetch(request('/api/business/summary'),env)).status,401);assert.equal((await worker.fetch(request('/api/business/reviews',{author:'Real customer',quoteEn:'Lovely soap',published:true},true),env)).status,400);await worker.fetch(request('/api/business/reviews',{author:'Real customer',quoteEn:'Lovely soap',permission:true,published:false},true),env);let data=await(await worker.fetch(request('/api/storefront'),env)).json();assert.equal(data.reviews.length,0);await worker.fetch(request('/api/business/reviews',{author:'Real customer',quoteEn:'Lovely soap',quoteFr:'Un beau savon',permission:true,published:true},true),env);await worker.fetch(request('/api/business/details',{productId:'matcha-lavender-soap',sizeLabel:'100 g',lowStock:2},true),env);data=await(await worker.fetch(request('/api/storefront'),env)).json();assert.equal(data.reviews.length,1);assert.equal(data.details[0].size_label,'100 g');await worker.fetch(request('/api/metrics',{event:'product_view',productId:'matcha-lavender-soap',source:'instagram'}),env);assert.equal((await worker.fetch(request('/api/metrics',{event:'paid'}),env)).status,400);const stats=await(await worker.fetch(request('/api/business/summary',undefined,true),env)).json();assert.equal(stats.metrics.find(m=>m.event==='product_view').count,1);const cols=db.prepare('PRAGMA table_info(business_metrics)').all().map(c=>c.name);assert.deepEqual(cols,['day','event','product_id','source','count']);}finally{db.close()}});
test('legacy paid orders do not deduct stock retrospectively',()=>withMail(async()=>{const {db,env}=setup();try{const result=await(await worker.fetch(request('/api/order',order()),env)).json();db.prepare('DELETE FROM order_delivery WHERE order_id=?').run(result.orderId);await worker.fetch(request('/api/business/order',{orderId:result.orderId,status:'completed'},true),env);assert.equal(db.prepare("SELECT stock_count FROM inventory WHERE product_id='matcha-lavender-soap'").get().stock_count,4);}finally{db.close()}}));
test('scent filters use actual scent ingredients; generated metadata names and sitemap match catalogue',()=>{assert.ok(scentFamilies(PRODUCTS.find(p=>p.id==='matcha-lavender-soap')).includes('floral'));assert.deepEqual(scentFamilies(PRODUCTS.find(p=>p.id==='unscented-loofah-soap')),['unscented']);for(const p of PRODUCTS){const html=readFileSync(new URL(`../product-${p.id}.html`,import.meta.url),'utf8');assert.ok(html.includes('<title>'+p.name.replaceAll('&','&amp;')+' | Just B Natural</title>'));assert.match(html,/data-product-schema/);assert.match(html,/hreflang="fr-CA"/);}assert.match(readFileSync(new URL('../sitemap.xml',import.meta.url),'utf8'),/local-pickup/);});
test('live product structured data reads trusted stock and localizes French metadata',async()=>{const {db,env}=setup();env.ASSETS={fetch:async()=>new Response(readFileSync(new URL('../product-matcha-lavender-soap.html',import.meta.url),'utf8'),{headers:{'Content-Type':'text/html'}})};try{const response=await worker.fetch(request('/product-matcha-lavender-soap?lang=fr'),env);const html=await response.text();assert.match(html,/<html lang="fr">/);assert.match(html,/'?priceCurrency'?":"CAD"/);assert.match(html,/"price":"8.00"/);assert.match(html,/InStock/);assert.doesNotMatch(html,/Cedarwood & Charcoal/);}finally{db.close()}});
test('dashboard uses all period orders without shipping/contact data or a 250-order cap',async()=>{const {db,env}=setup();try{await worker.fetch(request('/api/storefront'),env);const payload=JSON.stringify({estimatedTotalCents:1400,items:[],qualifyingPairs:1});const insert=db.prepare("INSERT INTO campaign_orders(order_id,created_at,order_json,status,retained_pairs,email_status) VALUES(?,datetime('now'),?,?,1,'sent')");for(let i=0;i<300;i++)insert.run('summary-'+i,payload,i<260?'paid':'pending');await worker.fetch(request('/api/metrics',{event:'page_view',source:'email'}),env);const response=await worker.fetch(request('/api/business/summary',undefined,true),env);const data=await response.json();assert.equal(data.orderStats.request_count,300);assert.equal(data.orderStats.paid_count,260);assert.equal(data.orderStats.paid_value_cents,364000);assert.equal(data.daily[0].views,1);assert.equal(data.stockOverview.available,2);assert.equal(data.orders,undefined);assert.equal(response.headers.get('Cache-Control'),'no-store');}finally{db.close()}});
test('availability requests require explicit one-time consent before storing or emailing',()=>withMail(async sent=>{const {db,env}=setup();try{for(const consent of [undefined,false,'true']){const response=await worker.fetch(request('/api/notify',{productId:'matcha-lavender-soap',email:'customer@example.com',consent}),env);assert.equal(response.status,400);}assert.equal(sent.length,0);}finally{db.close()}}));
test('review visibility can be changed only by the inventory administrator',async()=>{const {db,env}=setup();try{await worker.fetch(request('/api/business/reviews',{author:'Customer',quoteEn:'Lovely handmade soap.',permission:true,published:false},true),env);const id=db.prepare('SELECT id FROM business_reviews').get().id;assert.equal((await worker.fetch(request('/api/business/reviews',{action:'publish',id}),env)).status,401);assert.equal((await(await worker.fetch(request('/api/storefront'),env)).json()).reviews.length,0);await worker.fetch(request('/api/business/reviews',{action:'publish',id},true),env);assert.equal((await(await worker.fetch(request('/api/storefront'),env)).json()).reviews.length,1);await worker.fetch(request('/api/business/reviews',{action:'unpublish',id},true),env);assert.equal((await(await worker.fetch(request('/api/storefront'),env)).json()).reviews.length,0);}finally{db.close()}});

test('arranged delivery or pickup saves a request without an address or a fabricated fee',()=>withMail(async sent=>{
  const {db,env}=setup();
  try {
    for (const language of ['en','fr']) {
      const data={...order(),fulfillment:'arrange',language,deliveryFeeCents:999999};
      const response=await worker.fetch(request('/api/order',data),env);
      assert.equal(response.status,200);
      const result=await response.json();
      const saved=JSON.parse(db.prepare('SELECT order_json FROM order_delivery WHERE order_id=?').get(result.orderId).order_json);
      assert.equal(saved.fulfillment,'arrange');
      assert.equal(saved.deliveryFeeCents,null);
      assert.equal(saved.estimatedTotalCents,saved.itemSubtotalCents);
    }
    assert(sent.some(message=>message.htmlContent.includes('Local delivery or pickup')));
    assert(sent.some(message=>message.htmlContent.includes('À confirmer avant le paiement')));
  }finally{db.close()}
}));

test('recent picks expose only available product IDs from recent paid sales, with an honest cart fallback',async()=>{
 const {db,env}=setup();
 try {
   const get=async()=>await(await worker.fetch(request('/api/recent-picks'),env)).json();
   assert.deepEqual(await get(),{kind:'cart',ids:[]});
   const first='matcha-lavender-soap',other='rosemary-sage-soap';
   const sale=(id,status,product,when='-1 day')=>db.prepare("INSERT INTO campaign_orders(order_id,status,order_json,created_at,retained_pairs) VALUES (?,?,?,datetime('now',?),0)")
     .run(id,status,JSON.stringify({customer:'Not for the public',items:[{id:product,quantity:5,name:'Not for display'}]}),when);
   for(const status of ['confirmed','pending','refunded','cancelled','partial_refund'])sale(status,status,other);
   sale('old','paid',other,'-31 days');
   await worker.fetch(request('/api/metrics',{event:'add_to_cart',productId:other}),env);
   assert.deepEqual(await get(),{kind:'cart',ids:[other]});
   sale('paid','paid',first);
   sale('complete','completed',first);
   assert.deepEqual(await get(),{kind:'purchased',ids:[first]});
   db.prepare('UPDATE inventory SET stock_count=0 WHERE product_id=?').run(first);
   assert.deepEqual(await get(),{kind:'cart',ids:[other]});
   sale('new','completed',other);
   assert.deepEqual(await get(),{kind:'purchased',ids:[other]});
   db.exec('UPDATE inventory SET is_active=0');
   assert.deepEqual(await get(),{kind:'cart',ids:[]});
   assert.equal((await worker.fetch(request('/api/recent-picks',{}),env)).status,405);
 }finally{db.close();}
});
test('market report and booking updates require manager access, validate fields and stay out of the storefront',async()=>{
 const {db,env}=setup();
 try {
   const path='/api/business/markets';
   const get=async()=>await worker.fetch(request(path+'?lang=fr',undefined,true),env);
   assert.equal((await worker.fetch(request(path),env)).status,401);
   const response=await get();
   assert.equal(response.headers.get('Cache-Control'),'no-store');
   const {events,progress}=await response.json();
   assert.equal(progress.length,0);
   assert.ok(events.length>=8&&events.every(e=>e.name&&e.email&&e.cost>0&&e.sources.length&&e.reputation&&(e.end||e.expiry)));
   assert.ok(events.some(e=>e.price.includes('jour')));
   const data={id:events[0].id,notes:'Private test notes',feeCents:5000,visitors:180,date:'2027-06-12',status:'booked'};
   const save=async update=>await worker.fetch(request(path,{...data,...update},true),env);
   assert.equal((await worker.fetch(request(path,data),env)).status,401);
   for(const bad of [{id:'unknown'},{status:'invalid'},{date:'2027-02-30'},{feeCents:-10},{visitors:0.75},{notes:'x'.repeat(1501)}])assert.equal((await save(bad)).status,400);
   assert.equal((await save({})).status,200);
   assert.equal((await save({status:'contacted'})).status,200);
   const rows=(await(await get()).json()).progress;
   assert.deepEqual(rows,[{market_id:data.id,status:'contacted',notes:data.notes,fee_cents:5000,daily_visitors:180,market_date:data.date}]);
   for(const route of ['/api/storefront','/api/reviews','/api/recent-picks'])assert.doesNotMatch(await(await worker.fetch(request(route),env)).text(),/Private test notes|market_progress/);
 }finally{db.close();}
});
