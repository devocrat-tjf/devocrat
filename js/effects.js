/* Cursor glyphs, button marks and floating theme objects. */
(()=>{
 const worlds=['landing','modern','elegant','hospital','salon','illus','mandala','interior','arch','funny','kids','auto','future'];
 const palettes={landing:'#d4ad35',modern:'#72e7d4',elegant:'#d7bd83',hospital:'#65c9c2',salon:'#ff83bd',illus:'#f5a45b',mandala:'#c8391f',interior:'#8a8b67',arch:'#7db6ff',funny:'#ff6f5d',kids:'#ffcf4a',auto:'#ff5e43',future:'#6cf8ff'};
 const symbols={landing:'✦',modern:'◉',elegant:'◇',hospital:'✚',salon:'♡',illus:'✎',mandala:'✺',interior:'⌂',arch:'⌗',funny:'!',kids:'★',auto:'⚡',future:'⌁'};
 let active='landing';
 function detectWorld(){let id='landing';if(document.getElementById('worldView')?.classList.contains('open')){id=window.currentWorld||document.documentElement.dataset.world||'modern';}active=worlds.includes(id)?id:'landing';document.body.dataset.activeWorld=active;document.body.classList.toggle('world-open',active!=='landing'&&!!document.getElementById('worldView')?.classList.contains('open'));}
 addEventListener('devocrat:world',e=>{const d=e.detail||{};if(d.open&&d.id){active=d.id;document.body.dataset.activeWorld=d.id;document.documentElement.dataset.world=d.id;document.body.classList.add('world-open');decorateButtons()}else{active='landing';document.body.dataset.activeWorld='landing';document.body.classList.remove('world-open')}});
 // Make sure all 13 styles get their own button motif and micro-motion.
 function decorateButtons(){detectWorld();document.querySelectorAll('button,.cta,.navbtn,.ghostbtn,.project').forEach((b,i)=>{if(b.closest('iframe')||b.closest('.lang-dialog')||b.closest('#universe')||b.classList.contains('closefamily')||b.classList.contains('seo-close')||b.dataset.v3decorated)return;b.dataset.v3decorated='1';b.style.setProperty('--fx-color',palettes[active]||palettes.landing);if(!b.querySelector('.v3-button-mark')&&!b.classList.contains('project')){const mark=document.createElement('span');mark.className='v3-button-mark';mark.setAttribute('aria-hidden','true');mark.textContent=symbols[active]||'✦';mark.style.cssText='display:inline-block;margin-right:.45em;transition:transform .3s;';b.prepend(mark);b.addEventListener('mouseenter',()=>{mark.style.transform='rotate(45deg) scale(1.3)'});b.addEventListener('mouseleave',()=>{mark.style.transform='rotate(0) scale(1)'})}})}
 const wv=document.getElementById('worldView');if(wv){new MutationObserver(()=>{decorateButtons();detectWorld()}).observe(wv,{childList:true});}decorateButtons();detectWorld();
})();

(()=>{
 const layer=document.getElementById('themeObjects');if(!layer)return;
 const sets={
 funny:['😂','🤣','😜','🤪','😎','😹','💥','🤡','😆','🙃'],
 auto:['🏎️','🚗','🚙','🏁','🛞','⚙️','🚦','🔧'],
 hospital:['💊','💉','🧴','🩺','🩹','🧪','🫙','➕'],
 salon:['✂️','🪒','💈','💇','🪮','🧴','✨','💇‍♀️'],
 illus:['✏️','🖊️','📏','📐','🖍️','🖌️','✒️','📎'],
 mandala:['✺','❀','❋','✿','❁','❃','✥','❊'],
 interior:['🪑','🛋️','💡','🪞','🪴','🪵','🛏️','🖼️'],
 arch:['📐','📏','🏛️','🧱','🗜️','📏','🏗️','🧰'],
 kids:['🧸','🪁','🪀','🧩','🚂','🪇','🦄','⚽'],
 future:['🛸','🤖','🔋','🛰️','⚡','🧬','🔮','🦾'],
 elegant:['✧','◇','❖','✦','♢','❋','✧'],
 modern:['◈','▣','◉','✳','⌘','⟡','⬡']
 };
 const accents={funny:'#ff5d8f',auto:'#ff3d2e',hospital:'#0b95a6',salon:'#d4607c',illus:'#e76f51',mandala:'#c8391f',interior:'#66765a',arch:'#8bbcff',kids:'#ff7a1a',future:'#00e5ff',elegant:'#b89458',modern:'#5b4ff5'};
 let timer=null, lastWorld='';
 function world(){return document.getElementById('worldView')?.classList.contains('open')?(window.currentWorld||document.documentElement.dataset.world||'modern'):''}
 function safeSpot(){
   const w=innerWidth,h=innerHeight;
   // Bias particles to margins and the hero's illustration side, keeping headings/buttons legible.
   const zones=[{x:.08,y:.25},{x:.9,y:.25},{x:.88,y:.72},{x:.08,y:.78},{x:.72,y:.16},{x:.92,y:.48}];
   const z=zones[Math.floor(Math.random()*zones.length)];
   return {x:Math.max(24,Math.min(w-24,w*z.x+(Math.random()-.5)*w*.09)),y:Math.max(70,Math.min(h-40,h*z.y+(Math.random()-.5)*h*.12))};
 }
 function pop(){const id=world();if(!id){layer.innerHTML='';lastWorld='';return}if(id!==lastWorld){layer.innerHTML='';lastWorld=id}const arr=sets[id]||sets.modern;const el=document.createElement('span');el.className='theme-pop';el.textContent=arr[Math.floor(Math.random()*arr.length)];const p=safeSpot();el.style.setProperty('--x',p.x+'px');el.style.setProperty('--y',p.y+'px');el.style.setProperty('--size',(id==='mandala'?20+Math.random()*18:24+Math.random()*22)+'px');el.style.setProperty('--rot',((Math.random()-.5)*45)+'deg');el.style.setProperty('--life',(1150+Math.random()*850)+'ms');el.style.color=accents[id]||'#fff';layer.appendChild(el);setTimeout(()=>el.remove(),2200);while(layer.children.length>7)layer.firstElementChild.remove();}
 function schedule(){clearTimeout(timer);if(!world()){layer.innerHTML='';lastWorld='';return}timer=setTimeout(()=>{pop();schedule()},450+Math.random()*650)}
 addEventListener('devocrat:world',()=>schedule());
 document.addEventListener('click',()=>{if(world()){pop();setTimeout(pop,130)}});
 schedule();
})();
