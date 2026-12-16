import {json} from '../../../../../lib/admin';
import {validOrigin} from '../../../../../lib/admin-policy.mjs';
import {clientUser,readBody} from '../../../../../lib/client-auth';
import {attachProviderOrder,createPending,interacEmail,interacRate,paymentAmount,safeError} from '../../../../../lib/payments';
export const dynamic='force-dynamic';
export async function POST(request:Request){if(!validOrigin(request))return json({error:'Invalid request origin.'},403);const client:any=await clientUser(request);if(!client)return json({error:'Sign in required.'},401);const recipient=interacEmail(),rate=interacRate();if(!recipient||!rate)return json({error:'Interac e-Transfer is not configured yet.'},503);try{const body:any=await readBody(request),amount=paymentAmount(body.amount),id=await createPending(client.id,'interac',amount);await attachProviderOrder(id,id);return json({manual:true,provider:'Interac e-Transfer',recipient,reference:id,amount:(amount/100*rate).toFixed(2),currency:'CAD'});}catch(error){return safeError(error instanceof Error?error.message:undefined);}}
