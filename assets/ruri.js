(()=>{'use strict';
const $=s=>document.querySelector(s);const tr=key=>{try{return JSON.parse(document.querySelector('#ruri-i18n').textContent)[key]||key}catch{return key}};let waline=null,pageVersion=0;
function syncDark(){const mode=document.documentElement.dataset.theme;document.documentElement.classList.toggle('waline-dark',mode==='dark'||(mode!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches))}
syncDark();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',syncDark);
let archiveObserver=null,tocObserver=null;
/* The folded rail only exists below this width, so every measurement of it is
   skipped on the desktop layout instead of forcing a layout read for nothing. */
const narrow=matchMedia('(max-width:760px)');
document.documentElement.classList.toggle('mobile-ui',narrow.matches);
/* The contents button is rendered with the page, inside #page-shell, so in-page
   navigation brings a fresh one along with the contents it belongs to. The guard
   below only has to cover the case the server cannot: a page whose sidebar was
   emptied at runtime, which must not leave a launcher opening an empty drawer. */
function hasContents(){
  const source=document.querySelector('.reading-sidebar .toc');
  return !!(source&&source.textContent.trim());
}
function buildTocToggle(){
  const button=document.getElementById('toc-toggle');
  return button&&hasContents()?button:null;
}
function buildTocDrawer(){
  const existing=document.getElementById('ruri-toc');if(existing)return existing;
  const aside=document.querySelector('.reading-sidebar');if(!aside)return null;
  /* Move the whole live contents block, never a nested copy: multi-level contents
     would lose their articles if only an inner <details> travelled. */
  const toc=aside.querySelector('.toc');if(!toc||!toc.textContent.trim())return null;
  const template=document.getElementById('ruri-toc-template');if(!template)return null;
  const drawer=document.createElement('aside');
  drawer.id='ruri-toc';drawer.className='toc-drawer';
  drawer.setAttribute('aria-label',aside.getAttribute('aria-label')||document.title);drawer.hidden=true;
  /* Deep contents collapse into dead summaries on touch; keep them open so the
     drawer is scannable in one look. */
  toc.querySelectorAll('details').forEach(item=>{item.open=true});
  /* The comments shortcut belongs with the contents list, not floating alone. */
  const jump=aside.querySelector('.comments-jump');
  drawer.append(template.content.cloneNode(true));
  drawer.append(toc);if(jump)drawer.append(jump);
  document.body.append(drawer);
  return drawer;
}
/* Drop the drawer and its listeners without touching page content. The launcher
   is part of the page itself now, so navigation replaces it along with the shell. */
function dropTocDrawer(){
  uiAbort?.abort();uiAbort=null;
  document.getElementById('ruri-toc')?.remove();
  document.body.classList.remove('toc-open');
  document.documentElement.classList.remove('toc-drawer-active');
  drawerApi=null;
}
/* Leaving the narrow viewport (rotation, window resize) hands the contents back
   to the sidebar it came from; the page itself is still the same one. */
function teardownToc(){
  const drawer=document.getElementById('ruri-toc');
  const aside=document.querySelector('.reading-sidebar');
  if(drawer){
    const toc=drawer.querySelector('.toc');
    if(toc&&aside){
      /* Restore the desktop default: only the top level stays expanded. */
      toc.querySelectorAll('details').forEach(item=>{item.open=false});
      aside.append(toc);
    }
    const jump=drawer.querySelector('.comments-jump');
    if(jump&&aside)aside.append(jump);
  }
  dropTocDrawer();
}
let drawerApi=null,uiAbort=null,activeShell=null;
function initMobileUi(){
  const shell=document.getElementById('page-shell');
  // pageshow can revisit the same shell after its contents moved into the drawer.
  if(narrow.matches&&shell&&shell===activeShell&&document.getElementById('ruri-toc'))return;
  activeShell=shell;
  if(!narrow.matches){teardownToc();return}
  /* Only a page that shipped a launcher may have its contents moved into the
     drawer: a page with the contents switched off has no way to open one, and
     would lose its list to a box nobody can reach. */
  const button=buildTocToggle();
  if(!button){dropTocDrawer();return}
  const drawer=buildTocDrawer();
  if(!drawer)return;
  document.documentElement.classList.add('toc-drawer-active');
  const setOpen=open=>{
    if(open===drawer.classList.contains('is-open'))return;
    if(open&&drawer.hidden){drawer.hidden=false;void drawer.offsetWidth}
    drawer.classList.toggle('is-open',open);
    document.body.classList.toggle('toc-open',open);
    button.setAttribute('aria-expanded',String(open));
    if(open){drawer.hidden=false;drawer.querySelector('.toc-close')?.focus()}
    else drawer.addEventListener('transitionend',()=>{if(!drawer.classList.contains('is-open'))drawer.hidden=true},{once:true});
  };
  if(!uiAbort){
    uiAbort=new AbortController();const signal=uiAbort.signal;
    button.addEventListener('click',()=>drawerApi.open(),{signal});
    drawer.querySelector('.toc-close')?.addEventListener('click',()=>{drawerApi.close();button.focus()},{signal});
    drawer.addEventListener('click',event=>{if(event.target.closest('a'))drawerApi.close()},{signal});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&drawer.classList.contains('is-open'))drawerApi.close()},{signal});
    document.addEventListener('click',event=>{
      if(!drawer.classList.contains('is-open'))return;
      if(!drawer.contains(event.target)&&!button.contains(event.target))drawerApi.close();
    },{signal});
  }
  drawerApi={open:()=>setOpen(true),close:()=>setOpen(false)};
}
/* In-page navigation swaps #page-shell but leaves this furniture in place, so
   the shell script asks for a re-evaluation after every swap. That request also
   arrives once on the first load, where the shell has not changed at all: only
   a genuinely new shell may discard the drawer, otherwise the freshly built
   contents would be thrown away along with it. */
function refreshMobileToc(){
  if(document.getElementById('page-shell')===activeShell)return;
  dropTocDrawer();
  initMobileUi();
}
addEventListener('pageshow',initMobileUi);
narrow.addEventListener('change',event=>{document.documentElement.classList.toggle('mobile-ui',event.matches);drawerApi?.close();initMobileUi()});

function initArchive(){
  archiveObserver?.disconnect();archiveObserver=null;
  const tree=$('.archive-tree');if(!tree)return;
  const years=[...tree.querySelectorAll(':scope > .archive-year')];
  if(years.length<2)return;
  const labels={
    'zh-cn':['加载更早年份','已显示全部年份'],
    'zh-tw':['載入更早年份','已顯示全部年份'],
    en:['Load earlier years','All years displayed'],
    ja:['以前の年を読み込む','すべての年を表示しました']
  };
  const [more,done]=labels[document.documentElement.lang.toLowerCase()]||labels.en;
  years.slice(1).forEach(year=>year.hidden=true);
  let shown=1;
  const footer=document.createElement('div');footer.className='archive-load';
  const button=document.createElement('button');button.type='button';
  const status=document.createElement('p');status.setAttribute('role','status');
  footer.append(button,status);tree.after(footer);
  const update=()=>{button.textContent=more+' · '+years[shown]?.dataset.year};update();
  const load=()=>{
    if(shown>=years.length||!tree.isConnected)return;
    years[shown++].hidden=false;
    if(shown===years.length){button.hidden=true;status.textContent=done;archiveObserver?.disconnect()}
    else update();
  };
  button.addEventListener('click',load);
  if('IntersectionObserver' in window){
    archiveObserver=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting))load();
    },{rootMargin:'0px 0px 160px 0px'});
    archiveObserver.observe(footer);
  }
}
function localizePlayer(){
 document.querySelectorAll('[data-ruri-label]').forEach(el=>{const label=tr(el.dataset.ruriLabel);el.setAttribute('aria-label',label);if(el.hasAttribute('title'))el.title=label});
 updateOrder();syncVolume();syncPlayback();updatePlayer();if(songs.length)$('#music-count').textContent=songs.length+tr('tracks');
}
function shuffleFriends(root=document){
  root.querySelectorAll('.friend-grid[data-shuffle="true"]').forEach(grid=>{
    const links=[...grid.children];
    for(let i=links.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [links[i],links[j]]=[links[j],links[i]];
    }
    grid.append(...links);
  });
}
function initFriendResources(){
  const details = $('.friend-resources');
  if (!details) return;
  const panel = details.querySelector('.friend-resource-cards');
  const status = details.querySelector('[role="status"]');
  const retry = details.querySelector('button');
  let markup, loading = false;

  async function load(){
    if (!details.open || loading || panel.childElementCount) return;
    loading = true;
    retry.hidden = true;
    status.textContent = status.dataset.loading;
    try {
      if (markup === undefined) {
        const response = await fetch(details.dataset.src, {signal: AbortSignal.timeout(15000)});
        if (!response.ok) throw Error();
        markup = await response.json();
      }
      if (details.open && details.isConnected) {
        panel.innerHTML = markup;
        shuffleFriends(panel);
      }
    } catch {
      retry.hidden = false;
    } finally {
      loading = false;
      status.textContent = '';
    }
  }
  details.addEventListener('toggle', load);
  retry.addEventListener('click', load);
  if (details.open) load();
}
function initPage(){tocObserver?.disconnect();localizePlayer();shuffleFriends();initFriendResources();
initArchive();window.RuriFeatures.init();
document.querySelectorAll('.nav-dropdown').forEach(menu=>{
  menu.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')menu.open=true});
  menu.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!menu.contains(document.activeElement))menu.open=false});
  menu.addEventListener('focusout',e=>{if(!menu.contains(e.relatedTarget))menu.open=false});
  menu.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}});
});
$('#theme-toggle')?.addEventListener('click',()=>{const dark=document.documentElement.dataset.theme==='dark'||(document.documentElement.dataset.theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);const mode=dark?'light':'dark';document.documentElement.dataset.theme=mode;try{localStorage.setItem('ruri-theme',mode)}catch{}syncDark()});

initTabs();initComments();loadMusic();
document.querySelectorAll('.reading-sidebar .toc ul ul').forEach(list=>{
  const item=list.parentElement;
  if(!item||item.querySelector(':scope > details'))return;
  const details=document.createElement('details');
  const summary=document.createElement('summary');
  const link=item.querySelector(':scope > a');
  if(link)summary.append(link);
  details.append(summary,list);
  item.append(details);
});
refreshMobileToc();
const toc=document.querySelector('.toc');
if(toc){
  const links=[...toc.querySelectorAll('a[href^="#"]')];
  const headings=document.querySelectorAll('.prose h2,.prose h3,.prose h4,.prose h5,.prose h6');
  tocObserver=new IntersectionObserver(entries=>{
    if(toc.closest('.toc-drawer'))return;
    const first=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];
    if(!first)return;
    toc.querySelectorAll('details').forEach(details=>details.open=false);
    const link=links.find(link=>link.getAttribute('href')==='#'+first.target.id);
    for(let details=link?.closest('details');details;details=details.parentElement.closest('details')){
      details.open=true;
    }
  },{rootMargin:'-18% 0px -68% 0px',threshold:0});
  headings.forEach(heading=>tocObserver.observe(heading));
}
document.querySelectorAll('.copy-link').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.url);b.textContent=tr('copied')}catch{b.textContent=b.dataset.url}}));
}
const audio=$('#music-audio'),tracks=$('#music-tracks'),player=$('#floating-player');
const titleText=$('#music-title'),seek=$('#music-seek'),lyricOverlay=$('#music-lyrics');
let songs=[],current=0,loading=false,lyrics=[],lyricController=null;
const lyricCache=new WeakMap();
let order='sequence',lyricsEnabled=true,hovering=false,touchOpen=false,listOpen=false,focusInside=false,volumeOpen=false;
try{order=localStorage.getItem('ruri-play-order')||order;lyricsEnabled=localStorage.getItem('ruri-lyrics')!=='off'}catch{}
if(!['sequence','single','shuffle'].includes(order))order='sequence';
const feedback=message=>{$('#music-feedback').textContent=message};
const saveMusicSetting=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
function showVolume(open){if(open&&listOpen)showPlaylist(false);volumeOpen=open;$('#music-volume-panel').hidden=!open;$('#music-volume-toggle').setAttribute('aria-expanded',String(open));updatePlayer()}
$('#music-volume-toggle').addEventListener('click',()=>showVolume(!volumeOpen));
function syncVolume(){
  const level=Math.round(audio.volume*100),muted=audio.muted||level===0;
  $('#music-volume').value=level;
  $('#music-volume').style.setProperty('--volume',level+'%');
  $('#music-volume-value').textContent=muted?'0%':level+'%';
  $('#music-volume').setAttribute('aria-valuetext',level+'%');
  $('#music-mute').setAttribute('aria-pressed',String(audio.muted));
  $('#music-mute').setAttribute('aria-label',audio.muted?tr('unmute'):tr('mute'));
  $('#music-mute').title=audio.muted?tr('unmute'):tr('mute');
  player.classList.toggle('is-muted',muted);
  saveMusicSetting('ruri-volume',String(audio.volume));saveMusicSetting('ruri-muted',String(audio.muted));
}
try{const saved=localStorage.getItem('ruri-volume');if(saved!==null&&Number.isFinite(Number(saved)))audio.volume=Math.max(0,Math.min(1,Number(saved)));audio.muted=localStorage.getItem('ruri-muted')==='true'}catch{}
audio.addEventListener('volumechange',syncVolume);
$('#music-volume').addEventListener('input',()=>{audio.volume=Number($('#music-volume').value)/100;audio.muted=false;syncVolume()});
$('#music-mute').addEventListener('click',()=>{audio.muted=!audio.muted;syncVolume()});
syncVolume();
function musicTime(value){if(!Number.isFinite(value)||value<0)return '0:00';return Math.floor(value/60)+':'+String(Math.floor(value%60)).padStart(2,'0')}
function measureMarquee(label){
  const overflow=label.offsetWidth-label.parentElement.clientWidth;
  label.classList.toggle('is-scrolling',overflow>1);
  if(overflow>1){
    label.style.setProperty('--title-shift',-overflow+'px');
    label.style.setProperty('--title-duration',Math.max(8,overflow/24+4)+'s');
  }
}
function updatePlaylistScroll(){
  if(listOpen)tracks.querySelectorAll('.track-line>span').forEach(measureMarquee);
}
function updateTitleScroll(){
  measureMarquee(titleText);
  updateRailTitleScroll();
}
/* The folded rail sets its title vertically, so its overflow runs along the
   block axis and the same marquee idea pans the text up and down instead. The
   window is what clips, so the window is what the text has to be compared to. */
function updateRailTitleScroll(){
  if(!narrow.matches)return;
  const win=$('#player-rail-window'),el=$('#player-rail-title');if(!win||!el)return;
  const overflow=el.offsetHeight-win.clientHeight;
  const long=overflow>4;
  el.classList.toggle('is-scrolling',long);
  el.style.setProperty('--rail-shift',Math.min(0,-overflow)+'px');
  el.style.setProperty('--rail-duration',Math.max(9,overflow/24+5)+'s');
}
if(window.ResizeObserver){
  const measure=new ResizeObserver(updateTitleScroll);
  measure.observe(titleText.parentElement);
  new ResizeObserver(updatePlaylistScroll).observe(tracks);
  /* The rail title only gains a box once the player takes its folded shape, so
     observe it directly and re-measure the moment it becomes visible. */
  const railWindow=$('#player-rail-window');if(railWindow)measure.observe(railWindow);
}
/* Only a really open player lifts the floating lyrics out of the way. */
function updatePlayer(){
  const expanded=hovering||touchOpen||listOpen||volumeOpen||focusInside;
  player.classList.toggle('rail',narrow.matches);
  player.classList.toggle('expanded',expanded);
  document.body.classList.toggle('player-expanded',expanded);
  requestAnimationFrame(updateTitleScroll);
}
function showPlaylist(open){
  if(open&&volumeOpen)showVolume(false);
  listOpen=open;$('#music-playlist').hidden=!open;
  $('#music-list-toggle').setAttribute('aria-expanded',String(open));
  if(open)updatePlaylistScroll();
  updatePlayer();
}
player.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovering=true;updatePlayer()}});
player.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovering=false;updatePlayer()}});
player.addEventListener('focusin',e=>{focusInside=e.target!==$('#player-toggle');updatePlayer()});
player.addEventListener('focusout',e=>{
  if(player.contains(e.relatedTarget))return;
  focusInside=false;if(e.relatedTarget)touchOpen=false;updatePlayer();
});
player.addEventListener('keydown',e=>{if(e.key==='Escape'){touchOpen=false;showVolume(false);showPlaylist(false);$('#player-toggle').focus()}});
$('#music-list-toggle').addEventListener('click',()=>showPlaylist(!listOpen));
$('#music-list-close').addEventListener('click',()=>{showPlaylist(false);$('#music-list-toggle').focus()});
document.addEventListener('pointerdown',e=>{if(!player.contains(e.target)){touchOpen=false;focusInside=false;hovering=false;showVolume(false);showPlaylist(false)}});
// Keep the touch panel open as focus moves from the cover to a control.
$('#player-toggle').addEventListener('click',()=>{
  const collapsed=player.classList.contains('rail')&&!player.classList.contains('expanded');
  if(collapsed||matchMedia('(hover: none)').matches){touchOpen=true;updatePlayer()}
  if(!collapsed)toggleMusic()
});
narrow.addEventListener('change',()=>{touchOpen=false;updatePlayer()});
function updateOrder(){const label={sequence:tr('sequence'),single:tr('single'),shuffle:tr('shuffle')}[order];$('#music-order').dataset.order=order;$('#music-order').setAttribute('aria-label',label+tr('order_hint'));$('#music-order').title=label+tr('order_hint')}
updateOrder();
$('#music-order').addEventListener('click',()=>{const modes=['sequence','single','shuffle'];order=modes[(modes.indexOf(order)+1)%3];saveMusicSetting('ruri-play-order',order);updateOrder()});
function renderLyric(){
  let currentLine=null;
  if(lyricsEnabled&&!audio.paused&&!audio.ended&&!audio.error){
    for(const line of lyrics){if(line.time>audio.currentTime)break;currentLine=line}
  }
  const original=lyricOverlay.querySelector('.lyric-original'),translation=lyricOverlay.querySelector('.lyric-translation');
  original.textContent=currentLine?.text||'';
  translation.textContent=currentLine?.translation||'';
  translation.hidden=!translation.textContent;
  lyricOverlay.hidden=!original.textContent;
}
$('#music-lyrics-toggle').setAttribute('aria-pressed',String(lyricsEnabled));
$('#music-lyrics-toggle').addEventListener('click',()=>{lyricsEnabled=!lyricsEnabled;saveMusicSetting('ruri-lyrics',lyricsEnabled?'on':'off');$('#music-lyrics-toggle').setAttribute('aria-pressed',String(lyricsEnabled));
  if(lyricsEnabled)loadLyrics();
  else lyricController?.abort();
  renderLyric();
});
function parseMusicLrc(text){
  const result=[],offset=Number(text.match(/\[offset:([+-]?\d+)\]/i)?.[1]||0)/1000;
  for(const row of text.split(String.fromCharCode(10))){
    const tags=[...row.matchAll(/\[(\d+):(\d{1,2}(?:\.\d+)?)\]/g)];
    if(!tags.length)continue;
    const words=row.replace(/\[[^\]]*\]/g,'').trim();
    for(const tag of tags)result.push({time:Math.max(0,Number(tag[1])*60+Number(tag[2])+offset),text:words});
  }
  result.sort((a,b)=>a.time-b.time);
  return result;
}
function combineMusicLyrics(original,translated=[]){
  const grouped=[];
  for(const line of original){
    let group=grouped[grouped.length-1];
    if(!group||Math.abs(group.time-line.time)>.001){group={time:line.time,text:line.text,translation:''};grouped.push(group)}
    else if(line.text&&line.text!==group.text){group.translation=[group.translation,line.text].filter(Boolean).join(' / ')}
  }
  for(const group of grouped){
    const matches=translated.filter(line=>Math.abs(line.time-group.time)<.15&&line.text&&line.text!==group.text);
    if(matches.length)group.translation=[...new Set(matches.map(line=>line.text))].join(' / ');
  }
  return grouped;
}
async function loadLyrics(){
  const song=songs[current];
  if(!lyricsEnabled||audio.paused||audio.ended||!song)return;
  if(lyricCache.has(song)){
    lyrics=lyricCache.get(song);
    renderLyric();
    return;
  }
  if(lyricController && !lyricController.signal.aborted)return;
  const controller=new AbortController();
  lyricController=controller;
  async function readSource(source){
    if(source&&typeof source==='object')return source;
    if(typeof source!=='string'||!source.trim())return '';
    if(parseMusicLrc(source).length)return source;
    const url=new URL(source,location.href);if(!['http:','https:'].includes(url.protocol))return '';
    const response=await fetch(url,{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(10000)])});
    if(!response.ok)throw Error('lyrics');
    const text=await response.text();try{return JSON.parse(text)}catch{return text}
  }
  const lyricText=value=>typeof value==='string'?value:(value?.lyric||'');
  try{
    const payload=await readSource(song.lrc||song.lyric||'');
    const data=typeof payload==='object'?(payload.data||payload):null;
    const original=typeof payload==='string'?payload:lyricText(data?.lrc||data?.lyric);
    const translationSource=data?.tlyric||data?.translation||song.tlyric||song.translation||song.translatedLyric;
    let translated='';
    // Translation failures must not hide otherwise playable original lyrics.
    try{const result=await readSource(translationSource);translated=lyricText(result?.tlyric||result?.lrc||result)}catch{}
    if(controller.signal.aborted)return;
    lyrics=combineMusicLyrics(parseMusicLrc(original),parseMusicLrc(translated));
    lyricCache.set(song,lyrics);
    renderLyric();
  }catch{ /* Playback continues when lyrics are unavailable. */ }
  finally{if(lyricController===controller)lyricController=null}
}
async function playMusic(){
  const song=songs[current];
  try{await audio.play();if(song===songs[current])feedback('')}
  catch(error){if(song===songs[current]&&error.name!=='AbortError')feedback(tr('play_error'))}
}
function toggleMusic(){if(!songs.length)return;if(audio.paused)playMusic();else audio.pause()}
$('#music-play').addEventListener('click',toggleMusic);
$('#cover-state').addEventListener('click',e=>{e.stopPropagation();toggleMusic()});
function syncPlayback(){
  const playing=!audio.paused&&!audio.ended;
  for(const id of ['#cover-state','#player-toggle','#music-play']){
    const label=id==='#music-play'?tr(playing?'pause':'play'):tr(playing?'pause_music':'play_music');
    const button=$(id);button.setAttribute('aria-label',label);button.title=label;
    button.setAttribute('aria-pressed',String(playing));
  }
  player.classList.toggle('is-playing',playing);renderLyric();
}
function syncProgress(){
  const duration=audio.duration,valid=Number.isFinite(duration)&&duration>0;
  const elapsed=musicTime(audio.currentTime),total=musicTime(valid?duration:songs[current]?.duration);
  seek.disabled=!valid;seek.value=valid?Math.round(audio.currentTime/duration*1000):0;
  seek.style.setProperty('--progress',Number(seek.value)/10+'%');
  $('#music-elapsed').textContent=elapsed;$('#music-duration').textContent=total;
  seek.setAttribute('aria-valuetext',elapsed+' / '+total);renderLyric();
}
seek.addEventListener('input',()=>{if(Number.isFinite(audio.duration)&&audio.duration>0){audio.currentTime=Number(seek.value)/1000*audio.duration;syncProgress()}});
for(const event of ['timeupdate','durationchange','loadedmetadata','emptied','seeked'])audio.addEventListener(event,syncProgress);
audio.addEventListener('playing',loadLyrics);
for(const event of ['play','pause','ended'])audio.addEventListener(event,syncPlayback);
function trackTitle(name,artist=''){
  titleText.textContent=name;
  if(artist){
    const credit=document.createElement('span');credit.className='track-artist';
    credit.textContent=' · '+artist;titleText.append(credit);
  }
  const text=titleText.textContent;
  titleText.parentElement.title=text;const railTitle=$('#player-rail-title');railTitle.textContent=text;railTitle.title=text;requestAnimationFrame(updateTitleScroll);
}
function selectTrack(n,play=false){
  if(!songs.length)return;
  audio.pause();
  lyricController?.abort();
  lyrics=[];current=(n+songs.length)%songs.length;
  const song=songs[current];audio.src=song.url;
  trackTitle(song.name,artistName(song));
  tracks.querySelectorAll('button').forEach((button,i)=>{button.setAttribute('aria-current',String(i===current))});
  const cover=$('#music-cover');cover.src=song.pic||song.cover||player.dataset.fallback;cover.onerror=()=>{cover.onerror=null;cover.src=player.dataset.fallback};
  feedback('');syncProgress();syncPlayback();if(play)playMusic();
}
function nextIndex(direction=1){if(order==='shuffle'&&songs.length>1)return(current+1+Math.floor(Math.random()*(songs.length-1)))%songs.length;return current+direction}
$('#music-prev').addEventListener('click',()=>selectTrack(nextIndex(-1),true));
$('#music-next').addEventListener('click',()=>selectTrack(nextIndex(),true));
audio.addEventListener('ended',()=>{if(order==='single'){audio.currentTime=0;playMusic()}else selectTrack(nextIndex(),true)});
audio.addEventListener('error',()=>{feedback(tr('audio_error'));renderLyric()});
function artistName(song){return Array.isArray(song.artist)?song.artist.join(' / '):(song.artist||'')}
function trackLine(tag,text){
  const line=document.createElement(tag),label=document.createElement('span');
  line.className='track-line';line.title=text;label.textContent=text;line.append(label);return line;
}
function renderTracks(){
  tracks.replaceChildren();
  songs.forEach((song,i)=>{
    const li=document.createElement('li'),button=document.createElement('button');
    button.type='button';button.setAttribute('aria-current',String(i===current));
    button.append(trackLine('strong',song.name),trackLine('small',artistName(song)));
    if(song.duration){
      const time=document.createElement('span');time.className='track-duration';
      time.textContent=musicTime(song.duration);button.append(time);
    }
    button.addEventListener('click',()=>selectTrack(i,true));li.append(button);tracks.append(li);
  });
  $('#music-count').textContent=songs.length+tr('tracks');
  updatePlaylistScroll();
}
async function loadMusic(){
  if(!player||player.dataset.enabled==='false'||!player.hidden||loading)return;
  const {api,server,type,id}=player.dataset;
  loading=true;
  try{
    let playlist=JSON.parse(player.dataset.audio||'null');
    if(!Array.isArray(playlist)||!playlist.length){
      if(!api)return;
      const url=api.replace(':server',encodeURIComponent(server)).replace(':type',encodeURIComponent(type)).replace(':id',encodeURIComponent(id)).replace(':r',String(Math.random()));
      const response=await fetch(url,{signal:AbortSignal.timeout(15000)});
      if(!response.ok)return;
      playlist=await response.json();
    }
    songs=playlist.filter(song=>/^https?:\/\//.test(song?.url));
    if(!songs.length)return;
    renderTracks();player.hidden=false;selectTrack(0);
  }catch{songs=[]}finally{loading=false}
}
let walineModule;
async function initComments(){const button=$('#comments-load');if(!button)return;const version=pageVersion;button.disabled=true;button.textContent=tr('comments_loading');try{if(!$('#waline-css')){const css=document.createElement('link');css.id='waline-css';css.rel='stylesheet';css.href='https://cdn.jsdelivr.net/npm/@waline/client@3/dist/waline.css';document.head.append(css)}walineModule??=import('https://cdn.jsdelivr.net/npm/@waline/client@3/dist/waline.js').catch(e=>{walineModule=null;throw e});const {init}=await walineModule;if(version!==pageVersion||!button.isConnected)return;waline=init({...JSON.parse(button.dataset.options),el:'#waline',serverURL:button.dataset.server,lang:button.dataset.lang,path:location.pathname,comment:true,dark:'html.waline-dark'});button.hidden=true}catch{if(!button.isConnected)return;button.disabled=false;button.textContent=tr('comments_error');button.onclick=initComments}}
const postIndexes=new Map();
function loadPostIndex(url){
  if(!postIndexes.has(url)){
    const request=fetch(url,{signal:AbortSignal.timeout(12000)})
      .then(response=>{
        if(!response.ok)throw Error('Post index unavailable');
        return response.json();
      })
      .catch(error=>{
        postIndexes.delete(url);
        throw error;
      });
    postIndexes.set(url,request);
  }
  return postIndexes.get(url);
}

function randomPosts(candidates){
  const shuffled=[...candidates];
  for(let i=shuffled.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  return shuffled.slice(0,5);
}

async function popularPosts(widget,candidates){
  const ranked=[];
  for(let i=0;i<candidates.length;i+=20){
    if(!widget.isConnected)return [];
    const batch=candidates.slice(i,i+20);
    const url=new URL(widget.dataset.server.replace(/\/$/,'')+'/api/article');
    url.searchParams.set('path',batch.map(post=>post.url).join(','));
    url.searchParams.set('type','time');
    const response=await fetch(url,{signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw Error('View counts unavailable');
    const {data}=await response.json();
    if(!Array.isArray(data))throw Error('Invalid view counts');
    batch.forEach((post,index)=>{
      const count=Number(data[index]?.time);
      if(count>0)ranked.push({...post,count});
    });
  }
  return ranked.sort((a,b)=>b.count-a.count).slice(0,5);
}

function initTabs(){
  const widget=$('.post-tabs');
  if(!widget)return;
  const tabs=[...widget.querySelectorAll('[role=tab]')];
  const panels=[...widget.querySelectorAll('[data-panel]')];
  const loaded=new Set();
  for(const [index,tab] of tabs.entries()){
    tab.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      const step=event.key==='ArrowRight'?1:-1;
      const next=tabs[(index+step+tabs.length)%tabs.length];
      next.focus();
      next.click();
    });
    tab.addEventListener('click',async()=>{
      const name=tab.dataset.tab;
      tabs.forEach(button=>button.setAttribute('aria-selected',String(button===tab)));
      panels.forEach(panel=>panel.hidden=panel.dataset.panel!==name);
      if(name==='latest'||loaded.has(name))return;
      loaded.add(name);
      const panel=widget.querySelector('#panel-'+name);
      const status=panel.querySelector('[aria-live]');
      const popular=name==='popular';
      if(popular)status.textContent=tr('views_loading');
      try{
        const candidates=await loadPostIndex(widget.dataset.candidates);
        if(!widget.isConnected)return;
        const posts=popular?await popularPosts(widget,candidates):randomPosts(candidates);
        if(!widget.isConnected)return;
        const list=panel.querySelector('ol');
        for(const post of posts){
          const item=document.createElement('li');
          const link=document.createElement('a');
          link.href=post.url;
          link.textContent=popular?post.title+' · '+post.count:post.title;
          item.append(link);
          list.append(item);
        }
        status.textContent=popular?tr(posts.length?'views_sort':'views_empty'):'';
      }catch{
        loaded.delete(name);
        status.textContent=tr(popular?'views_error':'retry');
      }
    });
  }
}
let navigationController;
const pageScriptLoads=new Map();
function setNavigationLoading(active){
  document.documentElement.classList.toggle('is-navigating',active);
  const status=$('#navigation-status');
  if(status){status.textContent=active?tr('navigation_loading'):'';status.hidden=!active}
  const shell=$('#page-shell');
  if(active)shell?.setAttribute('aria-busy','true');else shell?.removeAttribute('aria-busy');
}
function loadPageScript(old){
  const library=old.dataset.pageLibrary;
  if(library&&window[library]){old.remove();return Promise.resolve(true)}
  if(library&&pageScriptLoads.has(old.src)){old.remove();return pageScriptLoads.get(old.src)}
  const load=new Promise(resolve=>{
    const script=document.createElement('script');
    for(const attr of old.attributes)if(attr.name!=='onload')script.setAttribute(attr.name,attr.value);
    script.textContent=old.textContent;
    script.onload=()=>resolve(true);
    script.onerror=()=>{if(library)pageScriptLoads.delete(old.src);resolve(false)};
    old.replaceWith(script);
  });
  if(library)pageScriptLoads.set(old.src,load);
  return load;
}
async function initPageScripts(next,controller){
  const scripts=[...next.querySelectorAll('script[data-page-script]')];
  for(const old of scripts){
    if(controller.signal.aborted)return;
    if(old.src)await loadPageScript(old);
    else{
      const script=document.createElement('script');
      for(const attr of old.attributes)script.setAttribute(attr.name,attr.value);
      script.textContent=old.textContent;old.replaceWith(script);
    }
  }
  if(!controller.signal.aborted&&scripts.some(script=>script.dataset.pageLibrary==='renderMathInElement')&&window.renderMathInElement){
    window.renderMathInElement(next.querySelector('.prose'),{delimiters:[{left:'$$',right:'$$',display:true},{left:'\\[',right:'\\]',display:true},{left:'$',right:'$',display:false},{left:'\\(',right:'\\)',display:false}],throwOnError:false});
  }
}
async function navigate(url,push=true){
  navigationController?.abort();
  const controller=new AbortController();navigationController=controller;
  setNavigationLoading(true);
  const timeout=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch(url,{signal:controller.signal,headers:{'X-Ruri-Navigation':'1'}});
    if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))throw Error();
    const html=await response.text();clearTimeout(timeout);
    if(navigationController!==controller)return;
    const doc=new DOMParser().parseFromString(html,'text/html'),next=doc.querySelector('#page-shell');
    if(!next)throw Error();
    window.RuriFeatures.destroy();waline?.destroy();waline=null;pageVersion++;
    document.querySelectorAll('#ruri-page-extras').forEach(x=>x.remove());
    $('#page-shell').replaceWith(next);
    document.title=doc.title;document.documentElement.lang=doc.documentElement.lang;
    document.querySelectorAll('head link[rel=canonical],head link[rel=alternate],head meta[name=description],head meta[property^="og:"]').forEach(x=>x.remove());
    doc.querySelectorAll('head link[rel=canonical],head link[rel=alternate],head meta[name=description],head meta[property^="og:"]').forEach(x=>document.head.append(x.cloneNode(true)));
    if(push)history.pushState({},'',response.url+new URL(url).hash);
    initPage();
    const hash=new URL(url).hash,target=hash?document.getElementById(decodeURIComponent(hash.slice(1))):null;
    if(target)target.scrollIntoView({behavior:'instant'});else window.scrollTo({top:0,left:0,behavior:'instant'});
    setNavigationLoading(false);
    await initPageScripts(next,controller);
  }catch{
    if(navigationController===controller)location.assign(url);
  }finally{
    clearTimeout(timeout);
    if(navigationController===controller){navigationController=null;setNavigationLoading(false)}
  }
}
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||!/^https?:$/.test(u.protocol)||/\.[a-z0-9]+$/i.test(u.pathname))return;if(u.pathname===location.pathname&&u.search===location.search&&u.hash)return;e.preventDefault();navigate(u.href)});
window.addEventListener('popstate',()=>navigate(location.href,false));document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();$('#search-open')?.click()}});
initPage();
})();
