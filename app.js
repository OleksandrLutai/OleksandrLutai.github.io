(()=>{
  const root=document.documentElement;
  const params=new URLSearchParams(location.search);
  root.dataset.discipline='ai';
  const dict={
    ledNav:['LED & scenografia','LED & stage content'],ledTeaser:['Tworzysz wydarzenie? LED & scenografia','Planning an event? LED & stage content'],
    skip:['Przejdź do realizacji','Skip to work'],work:['Realizacje','Work'],about:['O mnie','About'],contact:['Porozmawiajmy','Let’s talk'],
    offer:['Wideo AI i motion dla marek i agencji — szybko.','AI video & motion for brands and agencies — fast.'],scroll:['Przewiń. Zobacz, co robię.','Scroll. See what I make.'],
    scentouchType:['Film produktowy / AI & motion','Product film / AI & motion'],watchFilm:['Zobacz film','Watch film'],soundOff:['Dźwięk wyłączony','Sound off'],soundOn:['Dźwięk włączony','Sound on'],
    selected:['Wybrane<br>realizacje.','Selected<br>work.'],workIntro:['Od pierwszego pomysłu do ostatniego kadru. AI, motion i 3D w służbie historii.','From the first idea to the final frame. AI, motion and 3D in service of the story.'],
    stopType:['Krótka forma. Mocny początek.','Short format. Strong opening.'],dragonsType:['AI-produkcja miniserialu / ATM','AI miniseries production / ATM'],genoraType:['AI-animation / test dla MobiWays','AI animation / test for MobiWays'],
    excerpt15:['Fragment 00:15','Excerpt 00:15'],excerpt14:['Fragment 00:14','Excerpt 00:14'],experience:['Za obrazem<br>stoi doświadczenie.','Experience<br>behind the image.'],
    experienceIntro:['Duża scena, symulacje i dłuższe historie. Różne skale. Ta sama dbałość o detal.','Live shows, simulations and longer stories. Different scales. The same attention to detail.'],
    disneyRole:['Główny montażysta widowiska 40+ min. Choreografia fontann, montaż dźwięku i lektor.','Lead editor of a 40+ minute live show. Fountain choreography, sound editing and voiceover.'],
    slurpRole:['Symulacje płynów w Houdini. Projekt z amerykańskimi twórcami i światem Fortnite.','Houdini fluid simulations. A project with US creators and the world of Fortnite.'],
    newProject:['Nowy projekt<br>Houdini / 3D','New project<br>Houdini / 3D'],inProgress:['w przygotowaniu','in progress'],aboutTitle:['Za studiem<br>stoi człowiek.','A person<br>behind the studio.'],founder:['Założyciel / Gdynia, Polska','Founder / Gdynia, Poland'],
    bio:['Ponad 10 lat w motion designie. Łączę reżyserię, 3D i Houdini z produkcją AI — dobierając narzędzia do pomysłu, nie odwrotnie.','Over 10 years in motion design. I combine direction, 3D and Houdini with AI production — choosing the tools to fit the idea.'],
    process:['Zaczynam od kierunku i krótkiego preview pod Twój projekt. Potem rozwijam obraz, rytm i dźwięk w gotowy film.','I start with a direction and a short preview for your project. Then I develop the image, rhythm and sound into a finished film.'],
    brandsTitle:['Dla marek','For brands'],brandsBody:['Filmy produktowe, reklamy i krótkie formy.','Product films, advertising and short formats.'],agenciesTitle:['Dla agencji','For agencies'],agenciesBody:['Partner produkcyjny do Twojego zespołu.','A production partner for your team.'],pipelinesTitle:['AI dla zespołów','AI for teams'],pipelinesBody:['Dobór narzędzi i wdrożenie workflow.','Tool selection and workflow implementation.'],
    contactPrompt:['Masz pomysł albo brief?','Have an idea or a brief?'],makeFilm:['Zróbmy<br>dobry film.','Let’s make<br>a great film.'],telegramNote:['Napisz wiadomość po otwarciu Telegrama.','Write your message after opening Telegram.'],privacy:['Polityka prywatności','Privacy policy'],backTop:['Wróć na górę','Back to top']
  };
  let lang=params.get('lang')==='en'?'en':'pl';
  const intro=document.querySelector('.intro'),stage=document.querySelector('.stage'),film=document.getElementById('scentouch-video');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused=reduced, dialogOpen=false, lastProgress=-1;
  function setLang(value){
    lang=value;root.lang=lang;
    document.querySelectorAll('[data-i18n]').forEach(el=>{const pair=dict[el.dataset.i18n];if(pair)el.innerHTML=pair[lang==='en'?1:0]});
    document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===lang)));
    document.querySelector('nav').setAttribute('aria-label',lang==='pl'?'Główna nawigacja':'Main navigation');
    document.getElementById('close-dialog').setAttribute('aria-label',lang==='pl'?'Zamknij film':'Close film');
    document.querySelectorAll('.play-film').forEach(el=>el.setAttribute('aria-label',(lang==='pl'?'Odtwórz: ':'Play: ')+titles[el.dataset.video]));
    document.querySelectorAll('.whatsapp-link').forEach(el=>el.href='https://wa.me/48720754887?text='+encodeURIComponent(lang==='pl'?'Dzień dobry! Potrzebuję filmu / animacji — chcę porozmawiać o projekcie.':"Hi! I need a video / animation — let's talk about a project."));
    document.querySelectorAll('[data-led-link]').forEach(el=>el.href='led.html?lang='+lang);
    updateMotionLabel();updateSound();
    const url=new URL(location);url.searchParams.set('lang',lang);history.replaceState(null,'',url);
    window.dispatchEvent(new CustomEvent('site-language',{detail:lang}));
  }
  const titles={scentouch:'Scentouch / Rosa Nostra',stopscroll:'Stop Scroll',dragons:'Dragons Drama',genora:'Genora',disney:'Disney 100 / Warszawa',slurp:'Slurp Juice × Fortnite'};
  document.querySelectorAll('[data-lang]').forEach(el=>el.addEventListener('click',()=>setLang(el.dataset.lang)));
  function updateMotionLabel(){const el=document.getElementById('motion-toggle');el.setAttribute('aria-pressed',String(paused));el.setAttribute('aria-label',lang==='pl'?(paused?'Wznów animację':'Wstrzymaj animację'):(paused?'Resume animation':'Pause animation'));el.innerHTML=paused?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>'}
  document.getElementById('motion-toggle').addEventListener('click',()=>{paused=!paused;updateMotionLabel();window.dispatchEvent(new CustomEvent('site-motion',{detail:paused}));if(paused)film.pause();else if(lastProgress>.2&&!dialogOpen)film.play().catch(()=>{});});
  function updateSound(){const el=document.getElementById('sound-toggle');el.textContent=dict[film.muted?'soundOff':'soundOn'][lang==='en'?1:0];el.setAttribute('aria-pressed',String(!film.muted));}
  document.getElementById('sound-toggle').addEventListener('click',()=>{film.muted=!film.muted;if(!paused)film.play().catch(()=>{});updateSound()});
  const clamp=x=>Math.max(0,Math.min(1,x));
  let scheduled=false;
  function updateScroll(){
    scheduled=false;
    const rect=intro.getBoundingClientRect();const p=clamp(-rect.top/(intro.offsetHeight-stage.offsetHeight));
    lastProgress=p;
    const reveal=clamp((p-.15)/.62), ease=1-Math.pow(1-reveal,3), textOut=clamp((p-.1)/.4);
    stage.style.setProperty('--hero-opacity',String(1-textOut));
    stage.style.setProperty('--hero-y',`${-textOut*100}px`);
    stage.style.setProperty('--scene-opacity',String(1-clamp((p-.55)/.25)));
    stage.style.setProperty('--film-inset',`${(1-ease)*48}%`);
    stage.style.setProperty('--film-radius',`${(1-ease)*40}px`);
    stage.style.setProperty('--film-opacity',String(clamp(reveal*3)));
    stage.style.setProperty('--film-visibility',p>.15?'visible':'hidden');
    document.querySelector('.film-reveal').inert=p<.55;
    document.querySelectorAll('.hero-copy a').forEach(a=>a.tabIndex=p>.6?-1:0);
    if(p>.2&&rect.bottom>0&&!paused&&!document.hidden&&!dialogOpen){if(film.paused)film.play().catch(()=>{});}else if(!film.paused)film.pause();
    window.dispatchEvent(new CustomEvent('site-scroll',{detail:{progress:p,visible:rect.bottom>0&&rect.top<innerHeight}}));
  }
  function queueScroll(){if(!scheduled){scheduled=true;requestAnimationFrame(updateScroll)}}
  addEventListener('scroll',queueScroll,{passive:true});addEventListener('resize',queueScroll);document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause();else queueScroll()});
  const dialog=document.getElementById('film-dialog'),player=document.getElementById('dialog-video');let opener;
  document.querySelectorAll('.play-film').forEach(button=>button.addEventListener('click',()=>{
    const key=button.dataset.video;opener=button;dialogOpen=true;film.pause();
    document.getElementById('dialog-title').textContent=titles[key];
    player.src=`assets/${key}.mp4?v=${key==='dragons'?'episode1-en':'dmv1'}`;
    const excerpt=['genora','disney','slurp'].includes(key);
    document.getElementById('dialog-note').textContent=excerpt?(lang==='pl'?'Fragment realizacji. Pełny materiał na zapytanie.':'Project excerpt. Full material on request.'):(lang==='pl'?'Film w wersji zoptymalizowanej do internetu.':'Web-optimised film.');
    dialog.showModal();player.play().catch(()=>{});
  }));
  function closeDialog(){player.pause();player.removeAttribute('src');player.load();if(dialog.open)dialog.close();dialogOpen=false;opener?.focus();queueScroll()}
  document.getElementById('close-dialog').addEventListener('click',closeDialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()}});
  setLang(lang);updateScroll();
  root.dataset.motion=paused?'paused':'running';
  window.addEventListener('site-motion',e=>root.dataset.motion=e.detail?'paused':'running');
  window.siteState=()=>({language:lang,discipline:root.dataset.discipline,progress:lastProgress,motionPaused:paused,dialogOpen});
})();
