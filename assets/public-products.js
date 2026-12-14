(function(){
var grid=document.querySelector('.pl-grid');
if(!grid)return;
var cards=[].slice.call(grid.querySelectorAll('.pl-card'));
var heads={};[].forEach.call(grid.querySelectorAll('.pl-grouphead'),function(h){heads[h.dataset.group]=h});
var GORDER=['live','pilot','dev'],CORDER=['histo','cyto','qc','plat','model'];
var mode='prog',curCat='all',query='';
var searchInput=document.getElementById('plSearch');
function vis(c){return c.style.display!=='none'}
function matchCard(card){
  var catOk=(curCat==='all'||card.dataset.cat===curCat);
  if(!catOk)return false;
  if(!query)return true;
  return (card.textContent||'').toLowerCase().indexOf(query)!==-1;
}
function applyFilter(){
  cards.forEach(function(card){card.style.display=matchCard(card)?'':'none'});
  syncHeads();
}
function syncHeads(){
  GORDER.forEach(function(g){
    var n=cards.filter(function(c){return c.dataset.group===g&&vis(c)}).length;
    heads[g].style.display=(mode==='prog'&&n)?'':'none';
    heads[g].querySelector('span').textContent=n+' 项';
  });
}
function layout(){
  var seq=[];
  if(mode==='prog'){GORDER.forEach(function(g){seq.push(heads[g]);cards.filter(function(c){return c.dataset.group===g}).forEach(function(c){seq.push(c)})})}
  else{cards.slice().sort(function(a,b){return CORDER.indexOf(a.dataset.cat)-CORDER.indexOf(b.dataset.cat)}).forEach(function(c){seq.push(c)});GORDER.forEach(function(g){seq.push(heads[g])})}
  seq.forEach(function(n){grid.appendChild(n)});
  syncHeads();
}
function toggleCard(card){
  var isOpen=card.classList.toggle('open');
  card.setAttribute('aria-expanded',String(isOpen));
  card.querySelector('.pl-toggle').textContent=isOpen?'收起详情 ▴':'展开产品详情 ▾';
}
document.querySelectorAll('.pl-sort').forEach(function(b){b.addEventListener('click',function(){
  document.querySelectorAll('.pl-sort').forEach(function(x){x.classList.toggle('active',x===b)});
  mode=b.dataset.sort;layout();
});});
document.querySelectorAll('.pl-chip').forEach(function(ch){ch.addEventListener('click',function(){
  document.querySelectorAll('.pl-chip').forEach(function(x){x.classList.toggle('active',x===ch)});
  curCat=ch.dataset.cat;applyFilter();
});});
if(searchInput){
  searchInput.addEventListener('input',function(){
    query=(searchInput.value||'').trim().toLowerCase();
    applyFilter();
  });
}
cards.forEach(function(card){
  card.setAttribute('tabindex','0');
  card.setAttribute('aria-expanded','false');
  card.addEventListener('click',function(e){
    if(e.target.closest('img')&&card.classList.contains('open'))return;
    toggleCard(card);
  });
  card.addEventListener('keydown',function(e){
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      toggleCard(card);
    }
  });
});
layout();
})();
