import { guide, checked } from './market-guide.js';

const statuses=['new','contacted','applied','booked','pass'];
const validDate=value=>/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
const optionalNumber=(n,max)=>n===null||Number.isInteger(n)&&n>=0&&n<=max;

// Called only after the inventory authorization and same-origin checks in businessRoute.
export async function marketReport(request,db,json){
  const events=guide(new URL(request.url).searchParams.get('lang')==='fr');
  await db.prepare(`CREATE TABLE IF NOT EXISTS market_progress (
    market_id TEXT PRIMARY KEY, status TEXT NOT NULL, notes TEXT NOT NULL,
    market_date TEXT NOT NULL, fee_cents INTEGER, daily_visitors INTEGER,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`).run();
  if(request.method==='GET'){
    const {results}=await db.prepare('SELECT market_id,status,notes,market_date,fee_cents,daily_visitors FROM market_progress').all();
    return json({checked,events,progress:results||[]});
  }
  if(request.method!=='POST')return json({error:'Method not allowed.'},405);
  const {id,status,notes,date,feeCents,visitors}=await request.json();
  if(!events.some(event=>event.id===id)||!statuses.includes(status)||
    typeof notes!=='string'||notes.length>1500||typeof date!=='string'||(date&&!validDate(date))||
    !optionalNumber(feeCents,10000000)||!optionalNumber(visitors,10000000)){
    return json({error:'Invalid market update.'},400);
  }
  await db.prepare(`INSERT INTO market_progress (market_id,status,notes,market_date,fee_cents,daily_visitors)
    VALUES(?,?,?,?,?,?) ON CONFLICT(market_id) DO UPDATE SET status=excluded.status,
    notes=excluded.notes,market_date=excluded.market_date,fee_cents=excluded.fee_cents,
    daily_visitors=excluded.daily_visitors,updated_at=CURRENT_TIMESTAMP`)
    .bind(id,status,notes.trim(),date,feeCents,visitors).run();
  return json({ok:true});
}
