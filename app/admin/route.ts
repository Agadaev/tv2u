import { privateHeaders } from '../../lib/admin';
import html from '../../site-pages/admin.html?raw';
export const dynamic='force-dynamic';
export async function GET(){return new Response(html,{headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8'}});}
