import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '../app/chatgpt-auth';
import { isAdmin } from './admin-policy.mjs';
export async function adminAllowed() { return isAdmin(await getChatGPTUser(), (env as any).ADMIN_EMAIL); }
export function database() { return (env as any).DB; }
export const privateHeaders={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
export function json(data:unknown,status=200){return Response.json(data,{status,headers:privateHeaders});}
