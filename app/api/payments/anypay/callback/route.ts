import {env} from 'cloudflare:workers';
import {database} from '../../../../../lib/admin';
import {markPaid,sha256Hex,timingSafeEqual} from '../../../../../lib/payments';

export const dynamic='force-dynamic';
const allowedIps=new Set(['185.162.128.38','185.162.128.39','185.162.128.88']);

async function handle(request:Request){
 const merchantId=String((env as any).ANYPAY_MERCHANT_ID||''),secret=String((env as any).ANYPAY_SECRET_KEY||'');
 if(!merchantId||!secret)return new Response('Not configured',{status:503});
 const sourceIp=request.headers.get('cf-connecting-ip');
 if(!sourceIp||!allowedIps.has(sourceIp))return new Response('Invalid source',{status:403});
 const raw=request.method==='GET'?new URL(request.url).searchParams.toString():await request.text();
 let body:Record<string,string>;
 try{body=request.headers.get('content-type')?.includes('json')?JSON.parse(raw):Object.fromEntries(new URLSearchParams(raw))}catch{return new Response('Invalid payload',{status:400})}
 const payId=String(body.pay_id||''),amountRaw=String(body.amount||''),currency=String(body.currency||'').toUpperCase(),status=String(body.status||'').toLowerCase(),sign=String(body.sign||'');
 if(String(body.merchant_id||'')!==merchantId||!/^\d{1,15}$/.test(payId)||!amountRaw||!sign)return new Response('Invalid callback',{status:400});
 const expected=await sha256Hex([String(body.currency||''),amountRaw,payId,merchantId,String(body.status||''),secret].join(':'));
 if(!await timingSafeEqual(expected.toLowerCase(),sign.toLowerCase()))return new Response('Invalid signature',{status:403});
 if(String(body.test||'0')==='1')return new Response('Test payments are not credited',{status:400});
 if(status!=='paid')return new Response('OK');
 const amountCents=Math.round(Number(amountRaw)*100);
 const payment:any=await database().prepare("SELECT amount_cents,currency FROM payments WHERE provider='anypay' AND provider_order_id=? AND status='pending'").bind(payId).first();
 if(!payment)return new Response('OK');
 if(!Number.isFinite(amountCents)||amountCents!==payment.amount_cents||currency!==payment.currency)return new Response('Amount or currency mismatch',{status:400});
 await markPaid('anypay',payId,amountCents,currency);
 return new Response('OK');
}

export const POST=handle;
export const GET=handle;
