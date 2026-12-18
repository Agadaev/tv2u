import { env } from 'cloudflare:workers';
import { firebaseIdentity } from './firebase-auth';
import { isAdmin } from './admin-policy.mjs';
export async function adminAllowed(request:Request) {
 const identity=await firebaseIdentity(request);
 return isAdmin(identity?{userId:identity.uid,email:identity.email}:null,(env as any).ADMIN_EMAIL);
}
export function database() { return (env as any).DB; }
export const privateHeaders={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
export function json(data:unknown,status=200){return Response.json(data,{status,headers:privateHeaders});}
