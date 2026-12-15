import {env} from 'cloudflare:workers';

type FirebaseClaims={aud?:string;iss?:string;sub?:string;email?:string;email_verified?:boolean;exp?:number;iat?:number;auth_time?:number};
type Jwk={kid?:string;kty:string;n?:string;e?:string;alg?:string;use?:string};
let keyCache:{keys:Record<string,Jwk>;expires:number}|null=null;

function decodePart(part:string){const normalized=part.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(part.length/4)*4,'=');return new TextDecoder().decode(Uint8Array.from(atob(normalized),c=>c.charCodeAt(0)));}
function signatureBytes(part:string){const normalized=part.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(part.length/4)*4,'=');return Uint8Array.from(atob(normalized),c=>c.charCodeAt(0));}
async function keys(){if(keyCache&&keyCache.expires>Date.now())return keyCache.keys;const response=await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');if(!response.ok)throw Error('Firebase signing keys unavailable.');const data:any=await response.json(),records:Record<string,Jwk>={};for(const key of data.keys||[])if(key.kid)records[key.kid]=key;const maxAge=Number(response.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1]||3600);keyCache={keys:records,expires:Date.now()+Math.max(300,maxAge)*1000};return records;}

export async function firebaseIdentity(request:Request){
 const projectId=String((env as any).FIREBASE_PROJECT_ID||''),authorization=request.headers.get('authorization')||'';
 if(!projectId||!authorization.startsWith('Bearer '))return null;
 const token=authorization.slice(7);
 if(token.length>8192)return null;
 const parts=token.split('.');
 if(parts.length!==3)return null;
 try{
  const header=JSON.parse(decodePart(parts[0])),claims:FirebaseClaims=JSON.parse(decodePart(parts[1]));
  if(header.alg!=='RS256'||typeof header.kid!=='string')return null;
  const jwk=(await keys())[header.kid];
  if(!jwk)return null;
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  const valid=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,signatureBytes(parts[2]),new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  const now=Math.floor(Date.now()/1000);
  if(!valid||claims.aud!==projectId||claims.iss!==`https://securetoken.google.com/${projectId}`||!claims.sub||claims.sub.length>128||!claims.exp||claims.exp<=now||!claims.iat||claims.iat>now||!claims.auth_time||claims.auth_time>now||claims.email_verified!==true||typeof claims.email!=='string')return null;
  return {uid:claims.sub,email:claims.email.trim().toLowerCase()};
 }catch{return null}
}
