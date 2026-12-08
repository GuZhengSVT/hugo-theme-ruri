/* Reading tools. Each init is scoped to the current page; destroy runs before navigation. */
(()=>{'use strict';
const $=s=>document.querySelector(s);
const messages={
 'zh-cn':['复制','已复制','复制失败，请手动选择','收起','展开','分享二维码','关闭','加载更多','搜索中…','条结果','加载失败，请重试','扫一扫在微信中打开','图片'],
 'zh-tw':['複製','已複製','複製失敗，請手動選取','收起','展開','分享二維碼','關閉','載入更多','搜尋中…','筆結果','載入失敗，請重試','掃描以在微信中開啟','圖片'],
 en:['Copy','Copied','Copy failed; select manually','Collapse','Expand','Share QR code','Close','Load more','Searching…','results','Failed to load; retry','Scan to open in WeChat','Image'],
 ja:['コピー','コピーしました','コピー失敗：手動で選択してください','折りたたむ','展開','共有QRコード','閉じる','もっと見る','検索中…','件','読み込み失敗：再試行してください','WeChatでスキャンしてください','画像']
};
const label=i=>(messages[document.documentElement.lang.toLowerCase()]||messages.en)[i];
let controller,lightbox,qrPromise,searchModules=new Map(),epoch=0;
const vendor=()=>document.body.dataset.vendor;
function bindDialog(dialog){
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
 dialog.querySelector('[data-close]')?.addEventListener('click',()=>dialog.close());
}
function modal(title){
 const d=document.createElement('dialog');d.className='media-dialog';d.dataset.featureDialog='';
 const head=document.createElement('header'),h=document.createElement('strong'),close=document.createElement('button');
 h.id='media-dialog-title';h.textContent=title;d.setAttribute('aria-labelledby',h.id);close.type='button';close.className='card-dialog-close';close.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';close.setAttribute('aria-label',label(6));close.dataset.close='';head.append(h,close);d.append(head);$('#page-shell').append(d);bindDialog(d);d.addEventListener('close',()=>d.remove());return d;
}
function qrLibrary(){
 if(window.QRCode)return Promise.resolve(window.QRCode);
 return qrPromise??=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=vendor()+'qrcode.js';s.onload=()=>resolve(window.QRCode);s.onerror=()=>{s.remove();qrPromise=null;reject(Error('QR library'))};document.head.append(s)});
}
function initQR(){
 document.querySelectorAll('[data-personal-qr]').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const d=modal(a.dataset.personalQr==='qq'?'QQ':'WeChat'),img=document.createElement('img');img.src=a.href;img.alt=a.dataset.personalQr;d.append(img);d.showModal()}));
 document.querySelectorAll('.share-weixin').forEach(button=>button.addEventListener('click',async()=>{
  const d=modal(label(5)),title=document.createElement('p'),canvas=document.createElement('canvas'),status=document.createElement('p'),link=document.createElement('a');
  title.textContent=button.dataset.title;link.href=button.dataset.url;link.textContent=button.dataset.url;status.textContent=label(11);d.append(title,canvas,status,link);d.showModal();
  try{const qr=await qrLibrary();if(!d.isConnected)return;await qr.toCanvas(canvas,button.dataset.url,{width:280,margin:4,errorCorrectionLevel:'M'});canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label(5))}catch{status.textContent=label(10)}
 }));
}
function initHeatmapDismissal(){
 const tooltip=$('#heatmap-tooltip');
 if(!tooltip)return;
 document.addEventListener('click',event=>{
   if(event.target.closest('#heatmap .tile[data-date]'))return;
   if(!tooltip.contains(event.target)||event.target.closest('.tooltip-close')){
     tooltip.style.display='none';
   }
 },{signal:controller.signal});
}
function initCode(){
 document.querySelectorAll('.prose pre').forEach((pre,i)=>{
  const code=pre.querySelector('code');if(!code||pre.closest('.mermaid')||code.classList.contains('language-mermaid'))return;
  // Chroma line-number tables have a second, non-source pre element.
  if(pre.closest('.lntd')&&!code.dataset.lang&&!code.querySelector('.cl'))return;
  const root=pre.closest('.highlight')||pre;if(root.dataset.codeTools)return;root.dataset.codeTools='';
  const box=document.createElement('section');box.className='code-box';root.before(box);
  const toolbar=document.createElement('div');toolbar.className='code-toolbar';
  const language=document.createElement('span'),copy=document.createElement('button'),fold=document.createElement('button'),body=document.createElement('div');
  language.textContent=code.dataset.lang||[...code.classList].find(x=>x.startsWith('language-'))?.slice(9)||'text';
  body.className='code-body';body.id='code-body-'+i;copy.type=fold.type='button';copy.textContent=label(0);fold.textContent=label(3);fold.setAttribute('aria-controls',body.id);fold.setAttribute('aria-expanded','true');
  copy.addEventListener('click',async()=>{const clean=code.cloneNode(true);clean.querySelectorAll('.ln,.lnt,.lnlinks').forEach(x=>x.remove());try{await navigator.clipboard.writeText(clean.textContent);copy.textContent=label(1)}catch{copy.textContent=label(2)}});
  fold.addEventListener('click',()=>{body.hidden=!body.hidden;fold.textContent=label(body.hidden?4:3);fold.setAttribute('aria-expanded',String(!body.hidden))});
  toolbar.append(language,copy,fold);body.append(root);box.append(toolbar,body);
 });
}
async function initLightbox(version){
 const images=[...document.querySelectorAll('.prose img:not(.no-lightbox),.article-cover')].filter(img=>!img.closest('a,button,.no-lightbox'));
 if(!images.length)return;
 if(!$('#photoswipe-css')){const css=document.createElement('link');css.id='photoswipe-css';css.rel='stylesheet';css.href=vendor()+'photoswipe.css';document.head.append(css)}
 try{
  const {default:Lightbox}=await import(vendor()+'photoswipe-lightbox.esm.min.js');if(version!==epoch)return;
  lightbox=new Lightbox({pswpModule:()=>import(vendor()+'photoswipe.esm.min.js')});lightbox.init();
  images.forEach(img=>{
   const a=document.createElement('a');a.className='lightbox-link';a.href=img.dataset.originalSrc||img.currentSrc||img.src;a.setAttribute('aria-label',img.alt||label(12));img.before(a);a.append(img);
   a.addEventListener('click',async e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();try{await img.decode()}catch{}if(version!==epoch)return;
    const data=images.map(x=>({src:x.dataset.originalSrc||x.currentSrc||x.src,width:Number(x.dataset.originalWidth)||x.naturalWidth||1600,height:Number(x.dataset.originalHeight)||x.naturalHeight||900,alt:x.alt}));lightbox.loadAndOpen(images.indexOf(img),data);
   });
  });
 }catch{/* Images remain readable without the optional viewer. */}
}
function initSearch(){
 const dialog=$('#search-dialog');if(!dialog)return;
 const input=$('#search-input'),idle=$('#search-idle'),results=$('#search-results'),status=$('#search-status'),signal=controller.signal;
 let sequence=0,timer;
 function state(name,message){dialog.dataset.state=name;idle.hidden=name!=='idle';status.textContent=message}
 function update(){
  clearTimeout(timer);const token=++sequence,q=input.value.trim();results.replaceChildren();
  if(!q){state('idle','');return}
  state('loading',label(8));
  const current=()=>!signal.aborted&&dialog.open&&token===sequence;
  timer=setTimeout(async()=>{
   if(!current())return;
   try{
    const lang=document.documentElement.lang.toLowerCase(),key=dialog.dataset.index+'?lang='+encodeURIComponent(lang);
    if(!searchModules.has(key))searchModules.set(key,import(key).then(async m=>{await m.options({language:lang});return m}).catch(e=>{searchModules.delete(key);throw e}));
    const pagefind=await searchModules.get(key);if(!current())return;
    const found=await pagefind.search(q);if(!current())return;
    const total=found.results.length;if(!total){state('empty',dialog.dataset.noResults);return}
    let shown=0;
    const more=document.createElement('button');more.type='button';more.className='search-more';more.textContent=label(7);
    async function next(){
     if(!current()||more.hasAttribute('aria-disabled'))return;
     more.setAttribute('aria-disabled','true');state('loading',label(8));
     try{
      const batch=await Promise.all(found.results.slice(shown,shown+10).map(r=>r.data()));if(!current())return;
      const links=batch.map(item=>{
       const a=document.createElement('a'),title=document.createElement('strong'),excerpt=document.createElement('small');a.className='search-result';a.href=item.url;title.textContent=item.meta.title||item.url;
       // Allow only Pagefind's mark highlighting, never arbitrary indexed HTML.
       const doc=new DOMParser().parseFromString(item.excerpt||'','text/html');function append(node,parent){for(const child of node.childNodes){if(child.nodeType===3)parent.append(document.createTextNode(child.textContent));else if(child.nodeType===1){if(child.tagName==='MARK'){const mark=document.createElement('mark');append(child,mark);parent.append(mark)}else append(child,parent)}}}append(doc.body,excerpt);
       a.append(title,excerpt);return a;
      });
      const fromMore=document.activeElement===more;results.append(...links);shown+=links.length;
      if(shown<total)results.append(more);else more.remove();
      state('results',total+' '+label(9));if(fromMore)links[0].focus();
     }catch{if(current()){state('error',label(10));if(!more.parentNode)results.append(more)}}
     finally{more.removeAttribute('aria-disabled')}
    }
    more.addEventListener('click',next);await next();
   }catch{if(current())state('error',label(10))}
  },180);
 }
 bindDialog(dialog);$('#search-open')?.addEventListener('click',()=>{
  if(!dialog.open){input.value='';update();dialog.showModal()}
  input.focus();
 },{signal});
 input.addEventListener('input',update,{signal});signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
}
async function initBangumi(){
 const root=$('[data-bangumi-user]');if(!root)return;const signal=controller.signal;
 try{const module=await import(root.dataset.module);if(!signal.aborted)module.init(root,{signal})}
 catch{if(!signal.aborted)root.querySelector('.bangumi-status').textContent=JSON.parse(root.dataset.labels).error}
}
async function initCulture(){
 const root=$('[data-culture]');if(!root)return;const signal=controller.signal;
 try{const module=await import(root.dataset.cultureModule);if(!signal.aborted)module.init(root,{signal})}
 catch{if(!signal.aborted)root.querySelector('.bangumi-status').textContent=JSON.parse(root.dataset.labels).error}
}
function initSeason(){
  const root=document.documentElement;
  const button=$('#season-toggle');
  if(!button)return;
  const hero=$('.hero-image[data-season-banner]');
  let snowReady=false;
  function apply(){
    const season=root.dataset.season;
    const winter=season==='winter';
    button.setAttribute('aria-pressed',String(winter));
    button.title=winter ? button.dataset.classicTitle : button.dataset.winterTitle;
    if(hero){
      const template=hero.querySelector('template[data-season="'+season+'"]');
      hero.querySelector(':scope > img')?.remove();
      hero.prepend(template.content.cloneNode(true));
    }
    if(winter && !snowReady){
      initWinterSnow();
      snowReady=true;
    }
  }
  apply();
  button.hidden=false;
  button.addEventListener('click',()=>{
    const season=root.dataset.season==='winter' ? 'classic' : 'winter';
    root.dataset.season=season;
    try{localStorage.setItem('ruri-season',season)}catch{}
    apply();
  },{signal:controller.signal});
}
function initWinterSnow(){
  for(const layer of document.querySelectorAll('.winter-snow')){
    const bokeh=layer.classList.contains('winter-snow--bokeh');
    const crystals=layer.classList.contains('winter-snow--crystals');
    function scatter(flake){
      const size=bokeh ? 55+Math.random()*70 : crystals ? 22+Math.random()*34 : 2+Math.random()*2.5;
      const opacity=bokeh ? 0.28+Math.random()*0.37 : crystals ? 0.14+Math.random()*0.18 : 0.28+Math.random()*0.34;
      const drift=bokeh ? (Math.random()-0.5)*64 : crystals ? (Math.random()-0.5)*56 : (Math.random()-0.5)*40;
      const spin=crystals ? (Math.random()<0.5?-1:1)*(70+Math.random()*90) : 0;
      flake.style.left=(Math.random()*100)+'%';
      flake.style.setProperty('--flake-size',size.toFixed(1)+'px');
      flake.style.setProperty('--flake-opacity',opacity.toFixed(2));
      flake.style.setProperty('--drift-x',drift.toFixed(1)+'px');
      flake.style.setProperty('--spin',spin.toFixed(0)+'deg');
    }
    for(const flake of layer.children){
      const seconds=bokeh ? 34+Math.random()*18 : crystals ? 24+Math.random()*18 : 12+Math.random()*10;
      flake.style.animationDuration=seconds.toFixed(1)+'s';
      flake.style.animationDelay=(-Math.random()*seconds).toFixed(1)+'s';
      scatter(flake);
    }
    // Reuse the flake when its fall wraps above the viewport.
    layer.addEventListener('animationiteration',event=>scatter(event.target),{signal:controller.signal});
  }
}
window.RuriFeatures={init(){controller=new AbortController();const version=++epoch;initSeason();initSearch();initHeatmapDismissal();initCode();initQR();initLightbox(version);initBangumi();initCulture()},destroy(){epoch++;controller?.abort();lightbox?.destroy();lightbox=null;document.querySelectorAll('[data-feature-dialog]').forEach(d=>{d.close();d.remove()})}};
})();
