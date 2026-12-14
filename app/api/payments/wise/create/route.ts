import {json} from '../../../../../lib/admin';
import {validOrigin} from '../../../../../lib/admin-policy.mjs';
import {clientUser,readBody} from '../../../../../lib/client-auth';
import {attachProviderOrder,createPending,paymentAmount,safeError,wiseUrl} from '../../../../../lib/payments';
export const dynamic='force-dynamic';
export async function POST(request:Request){if(!validOrigin(request))return json({error:'Invalid request origin.'},403);const client:any=await clientUser(request);if(!client)return json({error:'Sign in required.'},401);const url=wiseUrl();if(!url)return json({error:'Wise Business is not configured yet.'},503);try{const body:any=await readBody(request),amount=paymentAmount(body.amount),id=await createPending(client.id,'wise',amount);await attachProviderOrder(id,id);return json({url,reference:id,manual:true});}catch(error){return safeError(error instanceof Error?error.message:undefined);}}
