import { env } from 'cloudflare:workers';
import { database, json } from './admin';

export type Provider='stripe'|'paypal'|'square'|'wise'|'coingate'|'btcpay'|'anypay'|'interac';
const allowedAmounts=new Set([500,1000,2500,5000,10000]);
export const configured=()=>({
 stripe:!!((env as any).STRIPE_SECRET_KEY&&(env as any).STRIPE_WEBHOOK_SECRET),
 paypal:!!((env as any).PAYPAL_CLIENT_ID&&(env as any).PAYPAL_CLIENT_SECRET),
 square:!!((env as any).SQUARE_ACCESS_TOKEN&&(env as any).SQUARE_LOCATION_ID&&(env as any).SQUARE_WEBHOOK_SIGNATURE_KEY),
 wise:!!(wiseUrl()),
 coingate:!!((env as any).COINGATE_API_TOKEN),
 btcpay:!!((env as any).BTCPAY_SERVER_URL&&(env as any).BTCPAY_API_KEY&&(env as any).BTCPAY_STORE_ID&&(env as any).BTCPAY_WEBHOOK_SECRET),
 anypay:!!((env as any).ANYPAY_MERCHANT_ID&&(env as any).ANYPAY_SECRET_KEY),
 interac:!!(interacEmail()&&interacRate())
});
export function wiseUrl(){const value=String((env as any).WISE_PAYMENT_LINK_URL||'');try{const url=new URL(value);return url.protocol==='https:'&&(url.hostname==='wise.com'||url.hostname.endsWith('.wise.com'))?url.toString():''}catch{return ''}}
export function interacEmail(){const value=String((env as any).INTERAC_PAYMENT_EMAIL||'').trim().toLowerCase();return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)?value:''}
export function interacRate(){const value=Number((env as any).INTERAC_USD_TO_CAD_RATE);return Number.isFinite(value)&&value>=1&&value<=2?value:0}
export function paymentAmount(value:unknown){const cents=Math.round(Number(value)*100);if(!Number.isFinite(cents)||!allowedAmounts.has(cents))throw Error('Choose one of the available top-up amounts.');return cents;}
export function paymentId(){return 'pay_'+crypto.randomUUID().replaceAll('-','');}
export async function createPending(clientId:string,provider:Provider,amountCents:number){const id=paymentId(),now=new Date().toISOString();await database().prepare("INSERT INTO payments(id,client_id,provider,status,amount_cents,currency,created_at,updated_at) VALUES(?,?,?,'pending',?,'USD',?,?)").bind(id,clientId,provider,amountCents,now,now).run();return id;}
export async function failPayment(id:string){await database().prepare("UPDATE payments SET status='failed',updated_at=? WHERE id=? AND status='pending'").bind(new Date().toISOString(),id).run();}
export async function attachProviderOrder(id:string,providerOrderId:string){await database().prepare("UPDATE payments SET provider_order_id=?,updated_at=? WHERE id=? AND status='pending'").bind(providerOrderId,new Date().toISOString(),id).run();}
export async function markPaid(provider:Provider,providerOrderId:string,amountCents:number,currency:string){const now=new Date().toISOString();return database().prepare("UPDATE payments SET status='paid',paid_at=?,updated_at=? WHERE provider=? AND provider_order_id=? AND amount_cents=? AND currency=? AND status='pending'").bind(now,now,provider,providerOrderId,amountCents,currency.toUpperCase()).run();}
export function originOf(request:Request){const url=new URL(request.url);return `${url.protocol}//${url.host}`;}
export function formBody(values:Record<string,string>){const body=new URLSearchParams();for(const [key,value] of Object.entries(values))body.set(key,value);return body;}
export function safeError(message='Payment could not be started. Please try again.'){return json({error:message},400);}
export async function timingSafeEqual(a:string,b:string){const ae=new TextEncoder().encode(a),be=new TextEncoder().encode(b);if(ae.length!==be.length)return false;let diff=0;for(let i=0;i<ae.length;i++)diff|=ae[i]^be[i];return diff===0;}
export async function hmacHex(secret:string,payload:string){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);const signature=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(payload));return [...new Uint8Array(signature)].map(v=>v.toString(16).padStart(2,'0')).join('');}
export async function hmacBase64(secret:string,payload:string){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);const signature=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(payload));return btoa(String.fromCharCode(...new Uint8Array(signature)));}
export async function sha256Hex(payload:string){const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(payload));return [...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('');}
export function coingateBase(){return (env as any).COINGATE_ENVIRONMENT==='sandbox'?'https://api-sandbox.coingate.com/api/v2':'https://api.coingate.com/api/v2';}
export function btcpayBase(){const raw=String((env as any).BTCPAY_SERVER_URL||'').replace(/\/$/,'');const url=new URL(raw);if(url.protocol!=='https:')throw Error('BTCPay Server must use HTTPS.');return url.toString().replace(/\/$/,'');}
export async function paypalAccessToken(){const id=(env as any).PAYPAL_CLIENT_ID,secret=(env as any).PAYPAL_CLIENT_SECRET;if(!id||!secret)throw Error('PayPal is not configured.');const base=(env as any).PAYPAL_ENVIRONMENT==='live'?'https://api-m.paypal.com':'https://api-m.sandbox.paypal.com';const basic=btoa(`${id}:${secret}`);const response=await fetch(`${base}/v1/oauth2/token`,{method:'POST',headers:{Authorization:`Basic ${basic}`,'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'});if(!response.ok)throw Error('PayPal authentication failed.');const data:any=await response.json();return {base,token:data.access_token as string};}
