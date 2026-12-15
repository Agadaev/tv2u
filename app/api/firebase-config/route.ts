import {env} from 'cloudflare:workers';
import {json} from '../../../lib/admin';
export const dynamic='force-dynamic';
export function GET(){const projectId=String((env as any).FIREBASE_PROJECT_ID||''),apiKey=String((env as any).FIREBASE_API_KEY||''),appId=String((env as any).FIREBASE_APP_ID||'');if(!projectId||!apiKey||!appId)return json({enabled:false});return json({enabled:true,config:{apiKey,projectId,appId,authDomain:String((env as any).FIREBASE_AUTH_DOMAIN||`${projectId}.firebaseapp.com`),messagingSenderId:String((env as any).FIREBASE_MESSAGING_SENDER_ID||'')}});}
