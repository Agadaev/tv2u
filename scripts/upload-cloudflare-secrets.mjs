import fs from 'node:fs';
import {spawnSync} from 'node:child_process';

const [serviceAccountPath,adminEmail]=process.argv.slice(2);
if(!serviceAccountPath||!adminEmail)throw Error('Pass the Firebase service-account JSON path and administrator email.');
const serviceAccount=JSON.parse(fs.readFileSync(serviceAccountPath,'utf8'));
const secrets={
  ADMIN_EMAIL:adminEmail,
  FIREBASE_CLIENT_EMAIL:serviceAccount.client_email,
  FIREBASE_PRIVATE_KEY:serviceAccount.private_key,
};
for(const [name,value] of Object.entries(secrets)){
  if(!value)throw Error(`Missing ${name}.`);
  const result=spawnSync(process.execPath,['node_modules/wrangler/bin/wrangler.js','secret','put',name,'--config','wrangler.cloudflare.jsonc'],{
    cwd:process.cwd(),
    env:{...process.env,WRANGLER_LOG_PATH:'/tmp/tv2u-wrangler.log'},
    input:`${value}\n`,encoding:'utf8'
  });
  if(result.status!==0){process.stderr.write(result.stderr||result.stdout);process.exit(result.status||1)}
  process.stdout.write(`Uploaded ${name}.\n`);
}
