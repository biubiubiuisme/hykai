(()=>{
  try{
    const session=JSON.parse(localStorage.getItem('hykai_access_v3')||'null');
    if(!session||session.granted!==true)return;
  }catch(_){return}
const portalTabs=[...document.querySelectorAll('.portal-tab')];
const portalFrames=[...document.querySelectorAll('.portal-frame')];
const loading=document.querySelector('#portalLoading');
const labels={public:'客户展示',sales:'医院方案',admin:'销售管理'};
let loadingTimer=null;

function hideLoading(){
  clearTimeout(loadingTimer);
  loading.classList.add('hide');
}

portalFrames.forEach(frame=>frame.addEventListener('load',()=>{
  frame.dataset.ready='1';
  if(frame.classList.contains('active'))hideLoading();
}));

function ensureFrame(name){
  const frame=portalFrames.find(x=>x.dataset.frame===name);
  if(frame&&!frame.src){frame.src=frame.dataset.src}
  return frame;
}

function activatePortal(name){
  const target=labels[name]?name:'public';
  portalTabs.forEach(x=>{
    const isActive=x.dataset.portal===target;
    x.classList.toggle('active',isActive);
    x.setAttribute('aria-selected',String(isActive));
  });
  portalFrames.forEach(x=>x.classList.toggle('active',x.dataset.frame===target));
  document.title=`HYKAI · ${labels[target]}`;
  if(location.hash!==`#${target}`)history.replaceState(null,'',`#${target}`);
  const frame=ensureFrame(target);
  let alreadyLoaded=frame.dataset.ready==='1';
  try{alreadyLoaded=alreadyLoaded||frame.contentDocument?.readyState==='complete'}catch(_){}
  if(alreadyLoaded){
    frame.dataset.ready='1';
    hideLoading();
    return;
  }
  loading.classList.remove('hide');
  clearTimeout(loadingTimer);
  loadingTimer=setTimeout(hideLoading,8000);
  frame.addEventListener('load',hideLoading,{once:true});
}

portalTabs.forEach(x=>x.addEventListener('click',()=>activatePortal(x.dataset.portal)));

const rawHash=location.hash.slice(1);
const initial=['public','sales','admin'].includes(rawHash)?rawHash:(rawHash==='project'?'sales':'public');
activatePortal(initial);

window.addEventListener('hashchange',()=>{
  const h=location.hash.slice(1);
  const name=['public','sales','admin'].includes(h)?h:(h==='project'?'sales':'');
  if(name&&!document.querySelector(`.portal-tab[data-portal="${name}"]`)?.classList.contains('active')){
    activatePortal(name);
  }
});

window.addEventListener('message',event=>{
  const data=event.data||{};
  if(data.type!=='hykai:navigate'&&!data.portal)return;
  const name=data.portal==='sales'?'sales':data.portal==='admin'?'admin':'public';
  activatePortal(name);
  const frame=ensureFrame(name);
  if(name==='sales'&&(data.salesView||data.hospital)){
    const payload={salesView:data.salesView||'project',hospital:data.hospital||''};
    const send=()=>{try{frame.contentWindow.postMessage(payload,'*')}catch(_){}};
    if(frame.dataset.ready==='1')setTimeout(send,80);else frame.addEventListener('load',send,{once:true});
  }
});
})();
