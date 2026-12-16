const channelDialog=document.querySelector('#channel-browser');
const channelSearch=document.querySelector('#channel-search');

const channelList=document.querySelector('#channel-list');
const channelStatus=document.querySelector('#channel-status');
const categoryNames={sport:'Sports',entertainment:'Entertainment',federal:'General',movies:'Movies',cinemas:'Cinema',kids:'Kids',documentary:'Documentary',music:'Music',news:'News',adult:'Adults',uhd:'UHD / 4K',nature:'Nature',educational:'Education',other:'Other',family:'Family'};
let catalogPromise,activeChannels=[],channelRequest=0;
function renderChannels(){
 const query=channelSearch.value.trim().toLocaleLowerCase();
 const matches=activeChannels.filter(c=>c.name.toLocaleLowerCase().includes(query));
 channelStatus.textContent=`${matches.length.toLocaleString()} of ${activeChannels.length.toLocaleString()} channels`;
 channelList.replaceChildren();
 const groups=Object.groupBy(matches,c=>{const n=c.name.replace(/^[A-Z]{2}:\s*/, '');return /^[0-9]/.test(n)?'0–9':n.charAt(0).toLocaleUpperCase()});
 for(const category of Object.keys(groups).sort((a,b)=>(categoryNames[a]||a).localeCompare(categoryNames[b]||b))){
  const section=document.createElement('section');const heading=document.createElement('h3');heading.textContent=`${categoryNames[category]||category} (${groups[category].length})`;section.append(heading);
  const list=document.createElement('ul');
  for(const channel of groups[category].sort((a,b)=>a.name.localeCompare(b.name))){const li=document.createElement('li');li.textContent=channel.name;li.dir='auto';list.append(li)}
  section.append(list);channelList.append(section);
 }
 if(!matches.length){const empty=document.createElement('p');empty.textContent='No channels found. Try another name or category.';channelList.append(empty)}
}
async function openChannels(id,name){
 const request=++channelRequest;document.querySelector('#channel-title').textContent=name+' channels';activeChannels=[];channelSearch.value='';channelList.replaceChildren();channelStatus.textContent='Loading channels…';channelDialog.showModal();
 try{
  catalogPromise??=fetch('./channels.json').then(r=>{if(!r.ok)throw new Error('Unavailable');return r.json()}).catch(e=>{catalogPromise=null;throw e});
  const catalog=await catalogPromise;if(request!==channelRequest)return;activeChannels=catalog.packages[id]||[];
  renderChannels();
 }catch{channelStatus.textContent='Channel lists could not be loaded. Close this window and try again.'}
}
document.querySelectorAll('[data-channels]').forEach(button=>button.addEventListener('click',()=>openChannels(button.dataset.channels,button.dataset.name)));
channelSearch.addEventListener('input',renderChannels);
document.querySelector('#close-channels').onclick=()=>channelDialog.close();
channelDialog.addEventListener('click',e=>{if(e.target===channelDialog)channelDialog.close()});
