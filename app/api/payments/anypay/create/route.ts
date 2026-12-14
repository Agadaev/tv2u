import {env} from 'cloudflare:workers';
import {json} from '../../../../../lib/admin';
import {validOrigin} from '../../../../../lib/admin-policy.mjs';
import {clientUser,readBody} from '../../../../../lib/client-auth';
import {attachProviderOrder,createPending,failPayment,originOf,paymentAmount,safeError,sha256Hex} from '../../../../../lib/payments';

export const dynamic='force-dynamic';

function anyPayOrderId(){return `${Date.now()}${crypto.getRandomValues(new Uint8Array(1))[0]%100}`.slice(0,15).padEnd(15,'0');}

export async function POST(request:Request){
 if(!validOrigin(request))return json({error:'Invalid request origin.'},403);
 const client:any=await clientUser(request);
 if(!client)return json({error:'Sign in required.'},401);
 const merchantId=String((env as any).ANYPAY_MERCHANT_ID||''),secret=String((env as any).ANYPAY_SECRET_KEY||'');
 if(!/^\d+$/.test(merchantId)||!secret)return json({error:'AnyPay is not configured yet.'},503);
 let id='';
 try{
  const body:any=await readBody(request),amountCents=paymentAmount(body.amount),amount=(amountCents/100).toFixed(2);
  id=await createPending(client.id,'anypay',amountCents);
  const payId=anyPayOrderId(),origin=originOf(request),currency='USD',desc='tv2u account credit',successUrl=`${origin}/portal/?payment=anypay-success`,failUrl=`${origin}/portal/?payment=cancelled`;
  const sign=await sha256Hex([merchantId,payId,amount,currency,desc,successUrl,failUrl,secret].join(':'));
  const url=new URL('https://anypay.io/merchant');
  for(const [key,value] of Object.entries({merchant_id:merchantId,pay_id:payId,amount,currency,desc,email:client.email,success_url:successUrl,fail_url:failUrl,lang:'en',sign}))url.searchParams.set(key,value);
  await attachProviderOrder(id,payId);
  return json({url:url.toString()});
 }catch(error){
  if(id)await failPayment(id);
  return safeError(error instanceof Error?error.message:undefined);
 }
}
