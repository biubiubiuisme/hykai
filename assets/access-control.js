(()=>{
  'use strict';
  const STORAGE_KEY='hykai_access_v3';
  const ACCOUNT_HASH='6f5dc6232d16bc8a3c763bda9981fe78e8b2ca36e0b401750ca30c1a95dcd1fb';
  const scriptEl=document.currentScript;
  const scriptSrc=(scriptEl&&scriptEl.getAttribute('src'))||'assets/access-control.js';
  const cleanSrc=scriptSrc.split('?')[0].split('#')[0];
  const assetPrefix=cleanSrc.replace(/[^/]*$/,'')||'assets/';

  function validSession(){
    try{
      const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
      return Boolean(value&&value.granted===true);
    }catch(_){return false}
  }

  function signout(){
    try{localStorage.removeItem(STORAGE_KEY)}catch(_){}
    if(window.top!==window){
      try{window.top.location.reload();return}catch(_){}
    }
    location.reload();
  }

  function bindSignout(){
    const portalBtn=document.getElementById('portalSignout');
    if(portalBtn){
      if(!portalBtn.dataset.bound){
        portalBtn.dataset.bound='1';
        portalBtn.addEventListener('click',signout);
      }
      return;
    }
    if(window.top!==window||document.querySelector('.hykai-access-signout'))return;
    const button=document.createElement('button');
    button.type='button';
    button.className='hykai-access-signout';
    button.textContent='退出访问';
    button.addEventListener('click',signout);
    document.body.appendChild(button);
  }

  function unlock(){
    document.documentElement.classList.remove('access-pending','access-locked');
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bindSignout,{once:true});
    else bindSignout();
  }

  function sha256Fallback(str){
    const bytes=new TextEncoder().encode(str);
    const len=bytes.length;
    const words=[];
    for(let i=0;i<len;i++)words[i>>2]|=bytes[i]<<(24-(i%4)*8);
    words[len>>2]|=0x80<<(24-(len%4)*8);
    words[(((len+8)>>6)<<4)+15]=len*8;
    const K=[
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
    ];
    let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const W=new Array(64);
    const rotr=(x,n)=>(x>>>n)|(x<<(32-n));
    for(let i=0;i<words.length;i+=16){
      for(let t=0;t<16;t++)W[t]=words[i+t]|0;
      for(let t=16;t<64;t++){
        const s0=rotr(W[t-15],7)^rotr(W[t-15],18)^(W[t-15]>>>3);
        const s1=rotr(W[t-2],17)^rotr(W[t-2],19)^(W[t-2]>>>10);
        W[t]=(W[t-16]+s0+W[t-7]+s1)|0;
      }
      let[a,b,c,d,e,f,g,h]=H;
      for(let t=0;t<64;t++){
        const S1=rotr(e,6)^rotr(e,11)^rotr(e,25);
        const ch=(e&f)^((~e)&g);
        const temp1=(h+S1+ch+K[t]+W[t])|0;
        const S0=rotr(a,2)^rotr(a,13)^rotr(a,22);
        const maj=(a&b)^(a&c)^(b&c);
        const temp2=(S0+maj)|0;
        h=g;g=f;f=e;e=(d+temp1)|0;d=c;c=b;b=a;a=(temp1+temp2)|0;
      }
      H=[(H[0]+a)|0,(H[1]+b)|0,(H[2]+c)|0,(H[3]+d)|0,(H[4]+e)|0,(H[5]+f)|0,(H[6]+g)|0,(H[7]+h)|0];
    }
    return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
  }

  async function digest(value){
    if(window.crypto&&window.crypto.subtle){
      try{
        const bytes=new TextEncoder().encode(value);
        const result=await window.crypto.subtle.digest('SHA-256',bytes);
        return Array.from(new Uint8Array(result),byte=>byte.toString(16).padStart(2,'0')).join('');
      }catch(_){}
    }
    return sha256Fallback(value);
  }

  function lock(){
    document.documentElement.classList.remove('access-pending');
    document.documentElement.classList.add('access-locked');
    const gate=document.createElement('main');
    gate.id='hykai-access-gate';
    gate.innerHTML=`<section class="hykai-access-card" aria-labelledby="accessTitle">
      <div class="hykai-access-brand"><img src="${assetPrefix}public-logo.png" alt="华银康集团"><span></span><div><b>HYKAI</b><small>智慧病理方案平台</small></div></div>
      <h1 id="accessTitle">访问验证</h1>
      <p>本平台仅供授权的华银康员工及客户使用。请输入账号和密码继续。</p>
      <form id="hykaiAccessForm">
        <label class="hykai-access-field"><span>账号</span><input id="hykaiAccessUser" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
        <div class="hykai-access-field" style="margin-top:12px">
          <label for="hykaiAccessPassword"><span>密码</span></label>
          <div class="hykai-access-pwd-wrap">
            <input id="hykaiAccessPassword" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required>
            <button type="button" class="hykai-access-toggle" id="hykaiAccessToggle" aria-label="显示密码" aria-pressed="false">显示</button>
          </div>
        </div>
        <button class="hykai-access-submit" type="submit">验证并进入</button>
        <p class="hykai-access-error" id="hykaiAccessError" role="alert"></p>
      </form>
      <div class="hykai-access-foot">验证通过后，本设备将保持登录，直到主动退出或清理浏览器数据。请勿将账号密码发布到公开群或公众平台。</div>
    </section>`;
    document.body.appendChild(gate);
    const form=gate.querySelector('#hykaiAccessForm');
    const user=gate.querySelector('#hykaiAccessUser');
    const password=gate.querySelector('#hykaiAccessPassword');
    const toggle=gate.querySelector('#hykaiAccessToggle');
    const error=gate.querySelector('#hykaiAccessError');
    const submit=gate.querySelector('.hykai-access-submit');
    toggle.addEventListener('click',()=>{
      const show=password.type==='password';
      password.type=show?'text':'password';
      toggle.textContent=show?'隐藏':'显示';
      toggle.setAttribute('aria-label',show?'隐藏密码':'显示密码');
      toggle.setAttribute('aria-pressed',String(show));
    });
    user.focus();
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      submit.disabled=true;
      error.textContent='';
      try{
        const identity=`${user.value.trim().toLowerCase()}:${password.value}`;
        const hash=await digest(identity);
        if(hash===ACCOUNT_HASH){
          localStorage.setItem(STORAGE_KEY,JSON.stringify({granted:true,account:user.value.trim().toLowerCase()}));
          location.reload();
          return;
        }
        error.textContent='账号或密码不正确，请核对后重试。';
        password.select();
      }catch(_){
        error.textContent='验证过程异常，请刷新页面后重试。';
      }finally{
        submit.disabled=false;
      }
    });
  }

  if(validSession())unlock();
  else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',lock,{once:true});
  else lock();
})();
