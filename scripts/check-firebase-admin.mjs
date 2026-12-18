import fs from 'node:fs';
import crypto from 'node:crypto';

const [serviceAccountPath,email,mode,apiKey]=process.argv.slice(2);
if(!serviceAccountPath||!email)throw Error('Pass the service-account JSON path and administrator email.');
const serviceAccount=JSON.parse(fs.readFileSync(serviceAccountPath,'utf8'));
const base64url=value=>Buffer.from(value).toString('base64url');
const now=Math.floor(Date.now()/1000);
const unsigned=`${base64url(JSON.stringify({alg:'RS256',typ:'JWT'}))}.${base64url(JSON.stringify({iss:serviceAccount.client_email,sub:serviceAccount.client_email,aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600,scope:'https://www.googleapis.com/auth/identitytoolkit'}))}`;
const assertion=`${unsigned}.${crypto.sign('RSA-SHA256',Buffer.from(unsigned),serviceAccount.private_key).toString('base64url')}`;
const tokenResponse=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})});
if(!tokenResponse.ok)throw Error('Firebase administrator authentication failed.');
const {access_token}=await tokenResponse.json();
const lookup=await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(serviceAccount.project_id)}/accounts:lookup`,{method:'POST',headers:{Authorization:`Bearer ${access_token}`,'Content-Type':'application/json'},body:JSON.stringify({email:[email]})});
if(!lookup.ok)throw Error('Firebase administrator lookup failed.');
const data=await lookup.json();
let user=data.users?.[0];
if(mode==='--invite'){
 if(!apiKey)throw Error('Pass the Firebase web API key when inviting.');
 if(user?.disabled)throw Error('The Firebase administrator user is disabled.');
 if(!user){
  const password=`T2!${crypto.randomBytes(32).toString('base64url')}`;
  const create=await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(serviceAccount.project_id)}/accounts`,{method:'POST',headers:{Authorization:`Bearer ${access_token}`,'Content-Type':'application/json'},body:JSON.stringify({email,password,emailVerified:true,disabled:false,displayName:'tv2u Administrator'})});
  if(!create.ok)throw Error('Firebase administrator account creation failed.');
  user=await create.json();
 }
 const reset=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${encodeURIComponent(apiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestType:'PASSWORD_RESET',email})});
 if(!reset.ok)throw Error('Firebase password-setup email failed.');
 console.log(JSON.stringify({exists:true,emailVerified:true,disabled:false,passwordSetupEmailSent:true}));
}else console.log(JSON.stringify({exists:Boolean(user),emailVerified:Boolean(user?.emailVerified),disabled:Boolean(user?.disabled)}));
