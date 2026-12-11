export function isAdmin(user, adminEmail) {
 return Boolean(user?.userId && user?.email && adminEmail && user.email.toLowerCase() === adminEmail.trim().toLowerCase());
}
export function validateClient(input) {
 if (!input || typeof input !== 'object') throw new Error('Invalid client details.');
 const text=(key,max)=>{const v=input[key];if(typeof v!=='string'||v.length>max)throw new Error('Invalid '+key+'.');return v.trim();};
 const name=text('name',120),email=text('email',254).toLowerCase(),playlist_label=text('playlist_label',120),playlist_url=text('playlist_url',4096);
 if(!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Enter a name and valid email.');
 if(!['active','suspended'].includes(input.status))throw new Error('Invalid account status.');
 if(playlist_url){let u;try{u=new URL(playlist_url)}catch{throw new Error('Enter a valid playlist URL.');}if(!['https:','http:'].includes(u.protocol))throw new Error('Playlist URLs must use HTTPS or HTTP.');}
 return {name,email,status:input.status,playlist_label,playlist_url};
}
export function validOrigin(request) { return request.headers.get('origin')===new URL(request.url).origin; }
