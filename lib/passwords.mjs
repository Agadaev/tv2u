import { scrypt, randomBytes, createHash, timingSafeEqual } from 'node:crypto';
export const token=()=>randomBytes(32).toString('base64url');
export const digest=value=>createHash('sha256').update(value).digest('hex');
export const validPassword=p=>typeof p==='string' && p.length>=12 && p.length<=128;
const derive=(p,salt)=>new Promise((resolve,reject)=>scrypt(p,salt,32,{N:16384,r:8,p:5,maxmem:32*1024*1024},(e,key)=>e?reject(e):resolve(key)));
export async function hashPassword(p){if(!validPassword(p))throw Error('Use a password between 12 and 128 characters.');const salt=randomBytes(16).toString('hex');return 'scrypt$16384$8$5$'+salt+'$'+(await derive(p,salt)).toString('hex');}
export async function checkPassword(p,stored){if(!validPassword(p))return false;const parts=(stored||'').split('$');const valid=parts.length===6&&parts.slice(0,4).join('$')==='scrypt$16384$8$5'&&/^[a-f0-9]{32}$/.test(parts[4])&&/^[a-f0-9]{64}$/.test(parts[5]);const result=await derive(p,valid?parts[4]:'00000000000000000000000000000000');return valid&&timingSafeEqual(result,Buffer.from(parts[5],'hex'));}
