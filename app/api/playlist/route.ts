import { getChatGPTUser } from '../../chatgpt-auth';
import { database,json } from '../../../lib/admin';
export const dynamic='force-dynamic';
export async function GET(){const user=await getChatGPTUser();if(!user)return json({error:'Sign in required.'},401);const client=await database().prepare("SELECT playlist_label,playlist_url FROM clients WHERE email=? COLLATE NOCASE AND status='active'").bind(user.email).first();if(!client||!client.playlist_url)return json({error:'No playlist is available for this account.'},404);return json({label:client.playlist_label||'My playlist',url:client.playlist_url});}
