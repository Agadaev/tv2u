import {json} from '../../../lib/admin';
import {clientUser} from '../../../lib/client-auth';
import {configured} from '../../../lib/payments';
export const dynamic='force-dynamic';
export async function GET(request:Request){const client:any=await clientUser(request);if(!client)return json({error:'Sign in required.'},401);const db=(await import('../../../lib/admin')).database();const payments=await db.prepare("SELECT id,provider,status,amount_cents,currency,created_at,paid_at FROM payments WHERE client_id=? ORDER BY created_at DESC LIMIT 20").bind(client.id).all();const current:any=await db.prepare('SELECT balance_cents FROM clients WHERE id=?').bind(client.id).first();return json({balanceCents:current?.balance_cents||0,providers:configured(),payments:payments.results||[]});}
