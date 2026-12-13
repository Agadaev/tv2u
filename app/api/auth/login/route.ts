import {database,json} from '../../../../lib/admin';
import {validOrigin} from '../../../../lib/admin-policy.mjs';
import {checkPassword,validPassword} from '../../../../lib/passwords.mjs';
import {readBody,rateLimited,invalidLogin,createSession,sessionResponse} from '../../../../lib/client-auth';
export const dynamic='force-dynamic';
export async function POST(request:Request){if(!validOrigin(request))return json({error:'Invalid request origin.'},403);let b;try{b=await readBody(request);}catch{return json({error:'Invalid request.'},400);}const email=typeof b.email==='string'?b.email.trim().toLowerCase():'';if(!email||email.length>254||!validPassword(b.password))return invalidLogin();if(await rateLimited(request,email))return json({error:'Too many attempts. Try again in 15 minutes.'},429);const c=await database().prepare("SELECT c.id,a.password_hash,a.version FROM clients c LEFT JOIN client_credentials a ON a.client_id=c.id WHERE c.email=? COLLATE NOCASE AND c.status='active'").bind(email).first();if(!await checkPassword(b.password,c?.password_hash))return invalidLogin();return sessionResponse(await createSession(c.id,c.version));}
