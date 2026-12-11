import { getChatGPTUser,chatGPTSignInPath } from '../chatgpt-auth';
import { adminAllowed,privateHeaders } from '../../lib/admin';
import html from '../../site-pages/admin.html?raw';
export const dynamic='force-dynamic';
export async function GET(request:Request){if(!await getChatGPTUser())return Response.redirect(new URL(chatGPTSignInPath('/admin'),request.url));if(!await adminAllowed())return new Response('Not found',{status:404,headers:privateHeaders});return new Response(html,{headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8'}});}
