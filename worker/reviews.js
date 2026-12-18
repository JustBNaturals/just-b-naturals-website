// Review publication is server-controlled; submissions never set permission, status or publication.
import { ensureBusiness } from './business.js';
const IMPORT_ID=-20261208;
const IMPORT_EN='Look what just arrived! Her Sourdough Crêpe Mix, Ylang Ylang soap, Vanilla Infused Tallow Body Moisturizer, Lavender Bloom Sugar Scrub, and her Balanced Botanical Roll-On. Everything smells AMAZING and the packaging is so thoughtful — even the little pinecone and cinnamon stick on top!';
const IMPORT_FR='Regardez ce qui vient d’arriver! Son mélange pour crêpes au levain, son savon Ylang Ylang, son hydratant corporel au suif infusé à la vanille, son exfoliant au sucre Fleur de lavande et son huile botanique à bille Équilibré. Tout sent INCROYABLEMENT bon et l’emballage est si soigné — même la petite pomme de pin et le bâton de cannelle sur le dessus!';
const initialized=new WeakSet();
async function ensure(db){
  if(initialized.has(db))return;
  await ensureBusiness(db);
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS customer_review_meta (review_id INTEGER PRIMARY KEY, rating INTEGER CHECK(rating BETWEEN 1 AND 5), product_id TEXT NOT NULL DEFAULT '', language TEXT NOT NULL DEFAULT 'en', status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','published','rejected')), photo TEXT, source TEXT NOT NULL DEFAULT 'website', submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)"),
    db.prepare("CREATE TABLE IF NOT EXISTS review_rate (bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires_at TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS review_seed (key TEXT PRIMARY KEY)"),
    db.prepare("CREATE TABLE IF NOT EXISTS review_notification (review_id INTEGER PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0, next_attempt_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, sent_at TEXT)"),
    db.prepare("CREATE INDEX IF NOT EXISTS review_notification_due ON review_notification(sent_at,next_attempt_at)"),
    db.prepare("CREATE INDEX IF NOT EXISTS customer_review_status ON customer_review_meta(status, review_id)")
  ]);
  // The supplied Facebook testimonial has no star rating. Seed it only once; never republish an unpublished review.
  await db.batch([
    db.prepare("INSERT OR IGNORE INTO business_reviews(id,author,quote_en,quote_fr,permission,published,created_at) SELECT ?,?,?,?,1,1,'2026-12-08T12:00:00.000Z' WHERE NOT EXISTS(SELECT 1 FROM review_seed WHERE key='facebook-20261208')").bind(IMPORT_ID,'Kimberly M.',IMPORT_EN,IMPORT_FR),
    db.prepare("INSERT OR IGNORE INTO customer_review_meta(review_id,rating,language,status,source,submitted_at) SELECT ?,NULL,'en','published','facebook','2026-12-08T12:00:00.000Z' WHERE NOT EXISTS(SELECT 1 FROM review_seed WHERE key='facebook-20261208')").bind(IMPORT_ID),
    db.prepare("INSERT OR IGNORE INTO review_seed(key) VALUES('facebook-20261208')")
  ]);
  initialized.add(db);
}
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const cols="r.id,r.author,r.quote_en,r.quote_fr,r.created_at, m.rating,COALESCE(m.product_id,'') product_id,COALESCE(m.language,'en') language,COALESCE(m.source,'legacy') source, CASE WHEN r.published=1 AND r.permission=1 THEN 'published' WHEN m.status='rejected' THEN 'rejected' ELSE 'pending' END status, CASE WHEN m.photo IS NOT NULL THEN 1 ELSE 0 END has_photo";
function toPublic(r){
  const {status,has_photo,...fields}=r;
  return {...fields,photo_url:r.source==='facebook'?'/images/reviews/review01.webp':has_photo?'/api/reviews/photo?id='+r.id:null};
}
function toAdmin(r){return {...toPublic(r),status:r.status,photo_url:r.source==='facebook'?'/images/reviews/review01.webp':r.has_photo?'/api/business/customer-reviews/photo?id='+r.id:null};}
async function rateLimit(db,request,env){
  const ip=request.headers.get('CF-Connecting-IP')||'unknown';
  const hour=new Date().toISOString().slice(0,13);
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode((env.INVENTORY_ADMIN_KEY||'')+'|review|'+hour+'|'+ip));
  const bucket=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  const result=await db.prepare("INSERT INTO review_rate(bucket,attempts,expires_at) VALUES (?,1,datetime('now','+2 hours')) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts<6").bind(bucket).run();
  if(Math.random()<0.1)await db.prepare("DELETE FROM review_rate WHERE expires_at < CURRENT_TIMESTAMP").run();
  return result.meta.changes>0;
}
function validPhoto(p){
  if(typeof p!=='string'||p.length>240000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(p))return false;
  try{const raw=atob(p.split(',')[1]);return raw.length>=4&&raw.length<=180000&&raw.charCodeAt(0)===255&&raw.charCodeAt(1)===216&&raw.charCodeAt(raw.length-2)===255&&raw.charCodeAt(raw.length-1)===217;}catch{return false;}
}
// Claim before sending, so concurrent requests/cron runs do not duplicate emails.
async function sendPendingReviewNotification(db,id,notify){
  if(typeof notify!=='function')return;
  const row=await db.prepare("SELECT r.id,r.author,r.quote_en,r.quote_fr,m.rating,m.product_id,m.language FROM review_notification n JOIN business_reviews r ON r.id=n.review_id JOIN customer_review_meta m ON m.review_id=r.id WHERE n.review_id=? AND n.sent_at IS NULL AND n.attempts<5 AND n.next_attempt_at<=CURRENT_TIMESTAMP AND r.published=0 AND m.status='pending'").bind(id).first();
  if(!row)return;
  const claim=await db.prepare("UPDATE review_notification SET attempts=attempts+1,next_attempt_at=datetime('now','+30 minutes') WHERE review_id=? AND sent_at IS NULL AND attempts<5 AND next_attempt_at<=CURRENT_TIMESTAMP").bind(id).run();
  if(!claim.meta.changes)return;
  try{await notify(row);await db.prepare("UPDATE review_notification SET sent_at=CURRENT_TIMESTAMP WHERE review_id=?").bind(id).run();}
  catch(error){console.error('Review notification failed',error?.message);}
}
export async function retryReviewNotifications(env,notify){
  const db=env.INVENTORY_DB;if(!db)return;
  await ensure(db);
  const due=await db.prepare("SELECT n.review_id FROM review_notification n JOIN customer_review_meta m ON m.review_id=n.review_id JOIN business_reviews r ON r.id=n.review_id WHERE n.sent_at IS NULL AND n.attempts<5 AND n.next_attempt_at<=CURRENT_TIMESTAMP AND m.status='pending' AND r.published=0 ORDER BY n.next_attempt_at LIMIT 30").all();
  for(const row of due.results||[])await sendPendingReviewNotification(db,row.review_id,notify);
}
export async function reviewRoute(request,env,h){
  const url=new URL(request.url),path=url.pathname.replace(/\/+$/,'');
  const admin=path==='/api/business/customer-reviews'||path==='/api/business/customer-reviews/photo';
  if(!admin&&path!=='/api/reviews'&&path!=='/api/reviews/photo')return null;
  const origin=request.headers.get('Origin');
  if(origin&&origin!==url.origin)return h.json({error:'Request not allowed.'},403);
  if(admin&&!await h.auth(request,env))return h.json({error:'Open the private inventory first.'},401);
  const db=env.INVENTORY_DB;if(!db)return h.json({error:'Reviews are temporarily unavailable.'},503);
  try{
    await ensure(db);
    if(path.endsWith('/photo')&&request.method==='GET'){
      const id=Number(url.searchParams.get('id'));if(!Number.isSafeInteger(id)||!id)return h.json({error:'Not found.'},404);
      const row=await db.prepare("SELECT m.photo FROM customer_review_meta m JOIN business_reviews r ON r.id=m.review_id WHERE r.id=? "+(admin?'':'AND r.permission=1 AND r.published=1')).bind(id).first();
      if(!row?.photo||!validPhoto(row.photo))return h.json({error:'Not found.'},404);
      const raw=atob(row.photo.split(',')[1]);return new Response(Uint8Array.from(raw,c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/jpeg','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
    }
    if(path==='/api/reviews'&&request.method==='GET'){
      const result=await db.prepare('SELECT '+cols+' FROM business_reviews r LEFT JOIN customer_review_meta m ON m.review_id=r.id WHERE r.permission=1 AND r.published=1 ORDER BY r.created_at DESC,r.id DESC LIMIT 100').all();
      return h.json({reviews:(result.results||[]).map(toPublic)});
    }
    if(path==='/api/reviews'&&request.method==='POST'){
      const d=await request.json();if(d.website)return h.json({ok:true},201);
      const author=clean(d.name,60),quote=clean(d.review,1500),rating=Number(d.rating),language=d.language==='fr'?'fr':'en';
      const product=clean(d.productId,100);
      if(author.length<2||quote.length<10||!Number.isInteger(rating)||rating<1||rating>5||d.consent!==true||(product&&!Object.hasOwn(h.names,product)))return h.json({error:'Please provide your display name, rating, review and publication permission.'},400);
      if(d.photo&&!validPhoto(d.photo))return h.json({error:'The photo is invalid or too large.'},400);
      if(!d.photo&&d.photo!==null&&d.photo!==undefined&&d.photo!=='')return h.json({error:'Invalid photo.'},400);
      if(!await rateLimit(db,request,env))return h.json({error:'Too many submissions. Please try again later.'},429);
      if(d.photo&&d.photo.length>240000)return h.json({error:'Photo too large.'},413);
      // A positive random integer makes a single transactional batch possible without last_insert_rowid().
      const parts=crypto.getRandomValues(new Uint32Array(2));const id=parts[0]*1048576+(parts[1]&1048575);
      await db.batch([
        db.prepare("INSERT INTO business_reviews(id,author,quote_en,quote_fr,permission,published) VALUES(?,?,?,?,1,0)").bind(id,author,language==='en'?quote:'',language==='fr'?quote:''),
        db.prepare("INSERT INTO customer_review_meta(review_id,rating,product_id,language,status,photo) VALUES(?,?,?,?,'pending',?)").bind(id,rating,product,language,d.photo||null),
        db.prepare("INSERT INTO review_notification(review_id) VALUES(?)").bind(id)
      ]);
      // The review is already safely pending. Email failures never undo it.
      const notification=sendPendingReviewNotification(db,id,h.notify).catch(error=>console.error('Review notification error',error?.message));
      if(h.defer)h.defer(notification);else await notification;
      return h.json({ok:true},201);
    }
    if(path==='/api/business/customer-reviews'&&request.method==='GET'){
      const result=await db.prepare('SELECT '+cols+' FROM business_reviews r LEFT JOIN customer_review_meta m ON m.review_id=r.id ORDER BY CASE WHEN r.published=0 AND COALESCE(m.status,\'pending\')<>\'rejected\' THEN 0 ELSE 1 END,r.created_at DESC LIMIT 200').all();
      return h.json({reviews:(result.results||[]).map(toAdmin)});
    }
    if(path==='/api/business/customer-reviews'&&request.method==='POST'){
      const d=await request.json(),id=Number(d.id),status={publish:'published',reject:'rejected',unpublish:'pending'}[d.action];
      if(!Number.isSafeInteger(id)||!id||!status)return h.json({error:'Choose a valid review and action.'},400);
      const r=await db.prepare('SELECT permission FROM business_reviews WHERE id=?').bind(id).first();
      if(!r)return h.json({error:'Review not found.'},404);
      if(status==='published'&&r.permission!==1)return h.json({error:'This review does not have publication permission.'},400);
      await db.batch([
        db.prepare('UPDATE business_reviews SET published=? WHERE id=?').bind(status==='published'?1:0,id),
        db.prepare("INSERT INTO customer_review_meta(review_id,status) VALUES(?,?) ON CONFLICT(review_id) DO UPDATE SET status=excluded.status").bind(id,status)
      ]);
      return h.json({ok:true});
    }
    return h.json({error:'Method not allowed.'},405);
  }catch(error){console.error('Review operation failed',error?.message);return h.json({error:'Reviews are temporarily unavailable. Please try again.'},503);}
}
