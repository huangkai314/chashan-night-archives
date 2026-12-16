'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2,'0');
  const prefix = 'wmu.memoir.v1.';
  // Both the series homepage and the standalone memoir use this script directory.
  const base = new URL('.', document.currentScript.src);
  const defaults = window.chashanScenes.map(s=>s.url?{...s,url:new URL(s.url,base).href}:s);
  const fallback = new Map();
  let scenes=[], current, editing;
  function warning(){ $('notice').textContent='浏览器无法保存，刷新后记录可能丢失'; }
  function read(key){
    if(fallback.has(key)) return fallback.get(key);
    try { return JSON.parse(localStorage.getItem(prefix+key)); } catch { warning(); return null; }
  }
  function save(key,value){
    try { localStorage.setItem(prefix+key,JSON.stringify(value)); fallback.delete(key); }
    catch { fallback.set(key,value); warning(); }
  }
  function webURL(text){
    try { const u=new URL(text); if(['https:','http:'].includes(u.protocol)&&!u.username&&!u.password) return u.href; } catch {}
    return '';
  }
  function custom(){
    const entries=read('custom');
    return Array.isArray(entries)?entries.filter(s=>s&&typeof s.name==='string'&&typeof s.id==='string'&&webURL(s.url)):[];
  }
  function list(){
    const edits=custom();
    const preset=defaults.map(s=>s.url?s:edits.find(e=>e.id===s.id)||s);
    return [...preset,...edits.filter(e=>!defaults.some(s=>s.id===e.id))];
  }
  function status(scene){
    if(!scene.url) return '未开放';
    if(read('completed.'+scene.id)===true||read('manual.'+scene.id)===true) return '已完成';
    if(read('started.'+scene.id)===true) return '进行中';
    return read('visited.'+scene.id)?'已翻阅':'未开始';
  }
  function render(id=current?.id||history.state?.chapter,animate=false){
    scenes=list(); current=scenes.find(s=>s.id===id)||scenes[0];
    if(history.state?.chapter!==current.id)history.replaceState({chapter:current.id},'');
    const i=scenes.indexOf(current), s=current, auto=read('completed.'+s.id)===true;
    const available=scenes.filter(e=>e.url);
    $('progress').textContent=`已完成 ${available.filter(e=>status(e)==='已完成').length} / ${available.length}`;
    const contents=$('contents'), focus=contents.contains(document.activeElement);
    const nodes=scenes.map((scene,n)=>{
      const state=status(scene), btn=document.createElement('button');
      btn.className='entry'+(!scene.url?' future':state==='已完成'?' done':'');
      const icon=!scene.url?'lock':state==='已完成'?'tick':'';
      btn.innerHTML=`<i>${pad(n+1)}</i><em></em><small>${icon?`<svg aria-hidden="true"><use href="#${icon}"/></svg>`:''}${state}</small>`;
      btn.querySelector('em').textContent=scene.name;btn.title=scene.name;
      if(n===i) btn.setAttribute('aria-current','page');
      btn.onclick=()=>render(scene.id,true);
      return btn;
    });
    contents.replaceChildren(...nodes);
    if(focus)nodes[i].focus({preventScroll:true});
    const offset=nodes[i].getBoundingClientRect().top-contents.getBoundingClientRect().top;
    if(offset<0||offset+nodes[i].offsetHeight>contents.clientHeight+1)contents.scrollTop+=offset;
    $('current').textContent=pad(i+1);$('total').textContent=pad(scenes.length);
    $('prev').disabled=i===0;$('next').disabled=i===scenes.length-1;
    $('photo').src=new URL(`assets/${['hall','phone','green'].includes(s.image)?s.image:'hall'}.webp`,base).href;
    $('time').textContent=s.time||'';$('place').textContent=s.location||'茶山校区';
    $('sequence').textContent='NO. '+pad(i+1);$('title').textContent=s.name;
    $('story').textContent=s.intro||new URL(s.url,location.href).hostname;
    const customPage=!!s.custom;
    $('editBtn').hidden=!customPage;$('markBtn').hidden=!s.url;
    const done=status(s)==='已完成';
    $('markBtn').setAttribute('aria-pressed',String(done));$('markBtn').disabled=auto;
    $('markLabel').textContent=auto?'已通关':done?'已完成':'标记完成';
    $('markBtn').title=auto?'游戏结局已记录':done?'取消手动标记':'标记完成';
    $('cta').textContent=!s.url?'填写网址':done?'重温场景':'进入场景';
    for(const a of [$('photoLink'),$('enter')]){
      if(s.url){
        a.href=s.url;a.removeAttribute('role');a.onclick=()=>{save('visited.'+s.id,true);if(a.target==='_blank')render()};
        a.setAttribute('aria-label',$('cta').textContent+' · '+s.name);a.onkeydown=null;
      }else{
        a.removeAttribute('href');a.setAttribute('role','button');a.setAttribute('aria-label','填写网址 · '+s.name);
        a.onclick=()=>edit(s);a.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();edit(s)}};
      }
    }
    $('enter').tabIndex=0;
    if(animate){$('detail').classList.remove('turn');void $('detail').offsetWidth;$('detail').classList.add('turn')}
  }
  function turn(d){const s=scenes[scenes.indexOf(current)+d];if(s)render(s.id,true)}
  $('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
  });
  $('markBtn').onclick=()=>{save('manual.'+current.id,status(current)!=='已完成');render()};
  $('helpBtn').onclick=()=>$('info').showModal();
  const form=$('form'), editor=$('editor');
  function edit(scene){
    editing=scene;form.reset();$('message').textContent='';$('remove').hidden=!scene?.custom;
    $('editorTitle').textContent=scene?.custom?'编辑场景':'收录场景';
    for(const key of ['name','location','intro','url'])form.elements[key].value=scene?.[key]||'';
    editor.showModal();form.elements[scene?'url':'name'].focus();
  }
  $('add').onclick=()=>edit(null);$('editBtn').onclick=()=>edit(current);
  editor.querySelector('.close').onclick=()=>editor.close();
  form.onsubmit=e=>{
    e.preventDefault();const fields=Object.fromEntries(new FormData(form));
    for(const k in fields)fields[k]=fields[k].trim();
    if(!fields.name){$('message').textContent='请填写场景名。';return}
    const url=webURL(fields.url);
    if(!url){$('message').textContent='请使用完整的 https:// 或 http:// 网址。';return}
    if(scenes.some(s=>s.id!==editing?.id&&s.url&&new URL(s.url,location.href).href===url)){
      $('message').textContent='这个网址已经收录。';return;
    }
    const id=editing?.id||'scene-'+Date.now().toString(36);
    const entry={...fields,url,id,image:editing?.image||'green',time:editing?.time||'',custom:true};
    const edits=custom(), index=edits.findIndex(s=>s.id===id);
    if(index<0)edits.push(entry);else edits[index]=entry;
    save('custom',edits);editor.close();render(id,true);
  };
  $('remove').onclick=()=>{$('confirm').returnValue='';$('confirm').showModal()};
  $('confirm').onclose=()=>{
    if($('confirm').returnValue!=='remove')return;
    const id=editing.id;save('custom',custom().filter(s=>s.id!==id));
    for(const k of ['visited','manual'])save(k+'.'+id,false);
    editor.close();render(id,true);
  };
  window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))render()});
  window.addEventListener('pageshow',()=>render());
  if(location.protocol==='file:')$('notice').textContent='文件模式下请手动标记完成';
  render();
})();
