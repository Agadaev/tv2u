import { adminAllowed, database, json } from '../../../lib/admin';
import { validateClient, validOrigin } from '../../../lib/admin-policy.mjs';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 if(!await adminAllowed(request))return json({error:'Access denied.'},403);
 const results=await database().prepare('SELECT * FROM clients ORDER BY created_at DESC LIMIT 1000').all();
 return json({clients:results.results});
}
export async function POST(request:Request){
 if(!await adminAllowed(request))return json({error:'Access denied.'},403);
 if(!validOrigin(request))return json({error:'Invalid request origin.'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'JSON required.'},415);
 let body:any;try{const raw=await request.text();if(raw.length>10000)return json({error:'Request too large.'},413);body=JSON.parse(raw);}catch{return json({error:'Invalid request.'},400);}
 let client;try{client=validateClient(body);}catch(e){return json({error:(e as Error).message},400);}
 const now=new Date().toISOString();const id=body.id||crypto.randomUUID();
 if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))return json({error:'Invalid client ID.'},400);
 try{
 if(body.id){const db=database();const statements=[db.prepare("UPDATE client_credentials SET version=version+1,password_hash=NULL,setup_hash=NULL,setup_expires=NULL WHERE client_id=? AND EXISTS(SELECT 1 FROM clients WHERE id=? AND email<>? COLLATE NOCASE)").bind(id,id,client.email)];if(client.status==='suspended'){statements.push(db.prepare('UPDATE client_credentials SET version=version+1 WHERE client_id=?').bind(id));statements.push(db.prepare('DELETE FROM client_sessions WHERE client_id=?').bind(id));}statements.push(db.prepare('UPDATE clients SET name=?,email=?,status=?,playlist_label=?,playlist_url=?,updated_at=? WHERE id=?').bind(client.name,client.email,client.status,client.playlist_label,client.playlist_url,now,id));const results=await db.batch(statements);if(!results[results.length-1].meta.changes)return json({error:'Client not found.'},404);}
 else await database().prepare('INSERT INTO clients(id,name,email,status,playlist_label,playlist_url,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)').bind(id,client.name,client.email,client.status,client.playlist_label,client.playlist_url,now,now).run();
 return json({ok:true,id});
 }catch(e){if(String(e).includes('UNIQUE'))return json({error:'An account with this email already exists.'},409);return json({error:'Could not save this client. Please try again.'},500);}
}
