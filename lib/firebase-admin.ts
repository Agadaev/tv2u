import {env} from 'cloudflare:workers';

type FirebaseAccount={localId?:string;email?:string;disabled?:boolean};
let tokenCache:{value:string;expires:number}|null=null;

const encoder=new TextEncoder();
const base64url=(value:Uint8Array|string)=>{
 const bytes=typeof value==='string'?encoder.encode(value):value;
 let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);
 return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
};

function settings(){
 const projectId=String((env as any).FIREBASE_PROJECT_ID||'').trim();
 const apiKey=String((env as any).FIREBASE_API_KEY||'').trim();
 const clientEmail=String((env as any).FIREBASE_CLIENT_EMAIL||'').trim();
 const privateKey=String((env as any).FIREBASE_PRIVATE_KEY||'').replace(/\\n/g,'\n').trim();
 if(!projectId||!apiKey||!clientEmail||!privateKey)throw Error('Firebase administrator invitations are not configured.');
 return {projectId,apiKey,clientEmail,privateKey};
}

function privateKeyBytes(pem:string){
 const encoded=pem.replace(/-----BEGIN PRIVATE KEY-----/g,'').replace(/-----END PRIVATE KEY-----/g,'').replace(/\s/g,'');
 if(!encoded)throw Error('Firebase service-account private key is invalid.');
 return Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
}

async function accessToken(){
 if(tokenCache&&tokenCache.expires>Date.now()+60000)return tokenCache.value;
 const {clientEmail,privateKey}=settings(),now=Math.floor(Date.now()/1000);
 const header=base64url(JSON.stringify({alg:'RS256',typ:'JWT'}));
 const claims=base64url(JSON.stringify({iss:clientEmail,sub:clientEmail,aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600,scope:'https://www.googleapis.com/auth/identitytoolkit'}));
 const key=await crypto.subtle.importKey('pkcs8',privateKeyBytes(privateKey),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
 const signed=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,encoder.encode(`${header}.${claims}`));
 const assertion=`${header}.${claims}.${base64url(new Uint8Array(signed))}`;
 const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})});
 if(!response.ok)throw Error('Firebase service-account authentication failed.');
 const data:any=await response.json();
 if(!data.access_token)throw Error('Firebase did not return an administrator token.');
 tokenCache={value:data.access_token,expires:Date.now()+Math.max(300,Number(data.expires_in)||3600)*1000};
 return tokenCache.value;
}

async function adminRequest(path:string,body:unknown){
 const {projectId}=settings(),response=await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/${path}`,{method:'POST',headers:{Authorization:`Bearer ${await accessToken()}`,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const data:any=await response.json().catch(()=>({}));
 if(!response.ok)throw Error(data?.error?.message||'Firebase administrator request failed.');
 return data;
}

function randomPassword(){const bytes=crypto.getRandomValues(new Uint8Array(32));return `T2!${base64url(bytes)}`;}

export async function sendFirebaseInvitation(email:string,name:string){
 const {apiKey}=settings();
 const lookup=await adminRequest('accounts:lookup',{email:[email]});
 let account:FirebaseAccount|undefined=lookup.users?.[0],created=false;
 if(account?.disabled)throw Error('This Firebase user is disabled. Enable it before sending an invitation.');
 if(!account){
  const result=await adminRequest('accounts',{email,password:randomPassword(),displayName:name,emailVerified:false,disabled:false});
  account={localId:result.localId,email:result.email};created=true;
 }
 const response=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${encodeURIComponent(apiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestType:'PASSWORD_RESET',email})});
 const data:any=await response.json().catch(()=>({}));
 if(!response.ok)throw Error(data?.error?.message||'Firebase could not send the password email.');
 return {created,uid:account.localId||''};
}
