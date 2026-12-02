import {penState as state,palettes,aiColor} from './pen-model.js';
const root=document.documentElement,stage=document.querySelector('.stage'),svg=document.getElementById('pen-curves');
const mobile=matchMedia('(max-width:760px)').matches,reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const path=svg.querySelector('#hero-bezier'),path2=svg.querySelector('#hero-bezier-two'),arm=svg.querySelector('#pen-arm'),knob=svg.querySelector('#pen-handle');
const cursor=document.getElementById('pen-cursor'),journey=document.getElementById('journey-lines'),main=document.querySelector('main');
let last=0,scheduled=false,activeRegions=[],layoutPending=false;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function updatePointer(e){
 const r=stage.getBoundingClientRect();const x=clamp((e.clientX-r.left)/r.width,.025,.975),y=clamp((e.clientY-r.top)/r.height,.11,.82);
 state.pointer=[x,y];
 if(!mobile||state.dragging)state.target=state.dragging?[x,y]:[state.home[0]+(x-state.home[0])*.65,state.home[1]+(y-state.home[1])*.65];
 cursor.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0)`;
 root.classList.toggle('pen-pointer-on',!mobile&&r.top<=0&&state.progress<.5&&!e.target.closest('a,button'));
}
stage.addEventListener('pointermove',updatePointer,{passive:true});
stage.addEventListener('pointerleave',()=>{root.classList.remove('pen-pointer-on');if(!state.dragging)state.target=[...state.home]});
knob.addEventListener('pointerdown',e=>{state.dragging=true;knob.setPointerCapture(e.pointerId);updatePointer(e);e.preventDefault()});
knob.addEventListener('pointermove',e=>{if(state.dragging)updatePointer(e)});
knob.addEventListener('pointerup',e=>{state.dragging=false;knob.releasePointerCapture(e.pointerId)});
knob.addEventListener('pointercancel',()=>state.dragging=false);
knob.addEventListener('keydown',e=>{const deltas={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]};if(deltas[e.key]){e.preventDefault();state.target=[clamp(state.target[0]+deltas[e.key][0],.025,.975),clamp(state.target[1]+deltas[e.key][1],.11,.94)]}if(e.key==='Home'){e.preventDefault();state.target=[...state.home]}});
addEventListener('site-motion',e=>state.paused=e.detail);
addEventListener('site-scroll',e=>{state.progress=e.detail.progress;state.visible=e.detail.visible;svg.style.opacity=String(1-clamp((state.progress-.18)/.43));svg.style.pointerEvents=state.progress>.6?'none':'auto';root.classList.toggle('hero-past',!state.visible||state.progress>.6)});
function applyLanguage(lang){knob.setAttribute('aria-label',lang==='en'?'Bézier handle. Drag or use arrow keys; Home to reset.':'Uchwyt krzywej Béziera. Przeciągnij lub użyj strzałek; Home resetuje.');document.querySelectorAll('[data-discipline-tag]').forEach(tag=>{const d=tag.dataset.disciplineTag;tag.textContent=d==='ai'?(lang==='en'?'AI production':'AI-produkcja'):d==='edit'?(lang==='en'?'Editing / show':'Montaż / show'):d==='motion'?'Motion / AE':'Houdini / 3D'})}
addEventListener('site-language',e=>applyLanguage(e.detail));applyLanguage(root.lang);
function heroPath(c){return `M${c[0][0]*1000} ${c[0][1]*1000} C${c[1][0]*1000} ${c[1][1]*1000} ${c[2][0]*1000} ${c[2][1]*1000} ${c[3][0]*1000} ${c[3][1]*1000}`}
function drawHero(){
 state.curves[0][2]=[...state.handle];path.setAttribute('d',heroPath(state.curves[0]));path2.setAttribute('d',heroPath(state.curves[1]));
 const c=state.curves[0],x=c[2][0]*1000,y=c[2][1]*1000;
 arm.setAttribute('x1',String(c[3][0]*1000));arm.setAttribute('y1',String(c[3][1]*1000));arm.setAttribute('x2',String(x));arm.setAttribute('y2',String(y));
 knob.setAttribute('cx',String(x));knob.setAttribute('cy',String(y));svg.querySelector('#pen-handle-visible').setAttribute('cx',String(x));svg.querySelector('#pen-handle-visible').setAttribute('cy',String(y));knob.setAttribute('aria-valuenow',String(Math.round(x)));knob.setAttribute('aria-valuetext',`${Math.round(x)}, ${Math.round(y)}`);
 root.dataset.penHandle=`${x.toFixed(1)},${y.toFixed(1)}`;
}
function layoutJourney(){
 layoutPending=false;const base=main.getBoundingClientRect(),width=main.clientWidth,height=main.scrollHeight;
 journey.setAttribute('viewBox',`0 0 ${width} ${height}`);journey.style.height=height+'px';
 const nodes=[document.querySelector('.work-section .section-heading'),...document.querySelectorAll('.case'),...document.querySelectorAll('.wide-case'),document.querySelector('.upcoming'),document.querySelector('#about')];
 const points=nodes.map((el,i)=>{const r=el.getBoundingClientRect();return {x:mobile?11:r.left-base.left+(i%2?r.width-8:8),y:r.top-base.top-18,kind:el.dataset.discipline||el.dataset.disciplineRegion||'ai'}});
 journey.innerHTML='<defs><linearGradient id="journey-ai" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b198ff"/><stop offset=".5" stop-color="#58dece"/><stop offset="1" stop-color="#ff89cf"/></linearGradient></defs>';
 activeRegions=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dy=b.y-a.y,ns='http://www.w3.org/2000/svg';
  const curve=document.createElementNS(ns,'path');curve.setAttribute('d',`M${a.x} ${a.y} C${mobile?35:a.x} ${a.y+dy*.48} ${mobile?-12:b.x} ${b.y-dy*.48} ${b.x} ${b.y}`);curve.setAttribute('pathLength','1');curve.setAttribute('class','journey-curve');curve.setAttribute('stroke',b.kind==='ai'?'url(#journey-ai)':b.kind==='three'?'#ff4713':b.kind==='edit'?'#ea77ff':'#9999ff');journey.appendChild(curve);
  curve.style.stroke=b.kind==='ai'?'url(#journey-ai)':b.kind==='three'?'#ff4713':b.kind==='edit'?'#ea77ff':'#9999ff';
  const anchor=document.createElementNS(ns,'rect');anchor.setAttribute('x',String(b.x-3));anchor.setAttribute('y',String(b.y-3));anchor.setAttribute('width','6');anchor.setAttribute('height','6');anchor.setAttribute('fill',b.kind==='three'?'#ff4713':b.kind==='edit'?'#ea77ff':b.kind==='motion'?'#9999ff':'#b198ff');journey.appendChild(anchor);activeRegions.push({path:curve,y:a.y,end:b.y});
 }
 chooseRegion();
}
function requestLayout(){if(!layoutPending){layoutPending=true;requestAnimationFrame(layoutJourney)}}
function chooseRegion(){
 scheduled=false;const target=innerHeight*.53;let closest=Infinity,kind='ai';
 document.querySelectorAll('[data-discipline-region]').forEach(el=>{const r=el.getBoundingClientRect();const dist=r.top>target?r.top-target:r.bottom<target?target-r.bottom:0;if(dist<closest){closest=dist;kind=el.dataset.disciplineRegion}});
 if(scrollY<document.querySelector('.intro').offsetHeight-innerHeight*.3)kind='ai';
 state.discipline=kind;root.dataset.discipline=kind;
 const mainY=main.getBoundingClientRect().top;
 activeRegions.forEach(r=>{const p=clamp((innerHeight*.85-mainY-r.y)/(r.end-r.y||1));r.path.style.strokeDashoffset=String(1-p)});
}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(chooseRegion)}},{passive:true});
addEventListener('resize',requestLayout);new ResizeObserver(requestLayout).observe(main);document.fonts.ready.then(requestLayout);
function tick(ts){
 requestAnimationFrame(tick);if(document.hidden)return;if(ts-last<(mobile?45:24))return;const dt=Math.min((ts-last)/1000,.08);last=ts;
 if(!state.paused)state.clock+=dt;
 const a=1-Math.pow(.005,dt);state.handle=state.handle.map((v,i)=>v+(state.target[i]-v)*a);drawHero();
 const goal=state.discipline==='ai'?aiColor(state.clock*.15):palettes[state.discipline][0];
 state.color=state.color.map((v,i)=>v+(goal[i]-v)*(1-Math.pow(.025,dt)));
 const rgb=state.color.map(v=>Math.round(clamp(v)*255));root.style.setProperty('--accent',`rgb(${rgb.join(' ')})`);root.style.setProperty('--accent-rgb',rgb.join(', '));
 svg.querySelector('#pen-live-stop').setAttribute('stop-color',`rgb(${rgb.join(' ')})`);
 root.dataset.penColor=rgb.join(',');
}
drawHero();requestLayout();requestAnimationFrame(tick);
root.dataset.pen='ready';
