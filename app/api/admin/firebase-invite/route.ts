import {adminAllowed,database,json} from '../../../../lib/admin';
import {validOrigin} from '../../../../lib/admin-policy.mjs';
import {readBody} from '../../../../lib/client-auth';
import {sendFirebaseInvitation} from '../../../../lib/firebase-admin';

export const dynamic='force-dynamic';

export async function POST(request:Request){
 if(!await adminAllowed(request))return json({error:'Access denied.'},403);
 if(!validOrigin(request))return json({error:'Invalid request origin.'},403);
 let body:any;try{body=await readBody(request)}catch{return json({error:'Invalid request.'},400)}
 if(typeof body.id!=='string'||!/^[a-f0-9-]{36}$/.test(body.id))return json({error:'Invalid client ID.'},400);
 const client:any=await database().prepare("SELECT id,name,email FROM clients WHERE id=? AND status='active'").bind(body.id).first();
 if(!client)return json({error:'An active client account is required.'},404);
 try{
  const result=await sendFirebaseInvitation(client.email,client.name);
  return json({ok:true,created:result.created,email:client.email});
 }catch(error){return json({error:error instanceof Error?error.message:'Firebase invitation failed.'},502)}
}
