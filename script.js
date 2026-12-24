// Música instrumental suave generada en el navegador (sin archivos externos).
let audioContext=null, musicTimer=null, musicStep=0, musicOn=false, musicMaster=null;
const melody=[523.25,659.25,783.99,659.25,587.33,698.46,783.99,698.46,
              493.88,587.33,659.25,587.33,440.00,523.25,659.25,523.25];
function playNote(freq, start, duration, volume=1){
 const osc=audioContext.createOscillator(), gain=audioContext.createGain();
 osc.type='sine'; osc.frequency.setValueAtTime(freq,start);
 gain.gain.setValueAtTime(0.0001,start);
 gain.gain.exponentialRampToValueAtTime(volume,start+0.06);
 gain.gain.setTargetAtTime(0.0001,start+duration-0.08,0.035);
 osc.connect(gain);gain.connect(musicMaster || audioContext.destination);
 osc.start(start);osc.stop(start+duration+0.12);
}
function musicLoop(){
 if(!musicOn||!audioContext)return;
 const now=audioContext.currentTime;
 const note=melody[musicStep%melody.length];
 playNote(note,now,0.62,1);
 if(musicStep%4===0) playNote(note/2,now,1.05,0.45);
 if(musicStep%8===0) playNote(note*1.5,now+0.12,0.42,0.25);
 musicStep++;
 musicTimer=setTimeout(musicLoop,620);
}
async function startMusic(){
 try{
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtx)return;
  if(!audioContext){
   audioContext=new AudioCtx();
   const compressor=audioContext.createDynamicsCompressor();
   compressor.threshold.setValueAtTime(-8,audioContext.currentTime);
   compressor.knee.setValueAtTime(12,audioContext.currentTime);
   compressor.ratio.setValueAtTime(8,audioContext.currentTime);
   compressor.attack.setValueAtTime(0.003,audioContext.currentTime);
   compressor.release.setValueAtTime(0.22,audioContext.currentTime);
   musicMaster=audioContext.createGain();
   musicMaster.gain.setValueAtTime(1,audioContext.currentTime);
   musicMaster.connect(compressor);
   compressor.connect(audioContext.destination);
  }
  if(audioContext.state==='suspended')await audioContext.resume();
  if(musicOn)return;
  musicOn=true;musicLoop();updateMusicButton();
 }catch(e){updateMusicButton(false)}
}
function stopMusic(){
 musicOn=false;if(musicTimer){clearTimeout(musicTimer);musicTimer=null}
 updateMusicButton();
}
function updateMusicButton(){
 const btn=document.getElementById('musicToggle');
 if(!btn)return;
 btn.classList.toggle('playing',musicOn);
 btn.setAttribute('aria-pressed',String(musicOn));
 btn.setAttribute('aria-label',musicOn?'Desactivar música':'Activar música');
}
document.getElementById('musicToggle').addEventListener('click',()=>musicOn?stopMusic():startMusic());


const heart=document.getElementById('heart'),bar=document.getElementById('bar'),hint=document.getElementById('hint');
let progress=0,timer=null,completed=false;
function startFill(){startMusic();if(completed||timer)return;timer=setInterval(()=>{progress=Math.min(100,progress+2);bar.style.width=progress+'%';if(progress>=100){clearInterval(timer);timer=null;completed=true;document.querySelector('.heart').textContent='❤️';hint.textContent='¡Sorpresa desbloqueada!';setTimeout(()=>{document.getElementById('intro').classList.add('hidden');document.getElementById('welcome').classList.remove('hidden')},650)}},55)}
function stopFill(){if(timer){clearInterval(timer);timer=null}}
heart.addEventListener('pointerdown',startFill);heart.addEventListener('pointerup',stopFill);heart.addEventListener('pointerleave',stopFill);heart.addEventListener('pointercancel',stopFill);
heart.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();startFill();setTimeout(stopFill,2800)}});
function showMain(){startMusic();document.getElementById('welcome').classList.add('hidden');document.getElementById('main').classList.remove('hidden');showOnly('letter')}
function showOnly(id){['letter','quiz','ending'].forEach(section=>document.getElementById(section).classList.toggle('hidden',section!==id));window.scrollTo(0,0)}
function goToQuiz(){showOnly('quiz')}
const questions=[
 {q:'¿Qué quiere más Thiago?',a:['Los videojuegos','El fútbol','La última opción: dormir todo el día'],correct:1},
 {q:'¿Qué teléfono quiere Camilo?',a:['Samsung Galaxy S26 Ultra','iPhone 18 Pro Max','Google Pixel'],correct:1},
 {q:'¿Qué consola le gusta a Mateo?',a:['Xbox Series X','Nintendo Switch','PlayStation 5'],correct:2}
];
let qi=0;
function launchConfetti(){
 const symbols=['✦','❄','❤','✧','✺'];
 for(let n=0;n<42;n++){
  const piece=document.createElement('div');piece.className='confetti';
  piece.textContent=symbols[Math.floor(Math.random()*symbols.length)];
  piece.style.left=Math.random()*100+'vw';
  piece.style.animationDuration=(3+Math.random()*3)+'s';
  piece.style.animationDelay=(Math.random()*.8)+'s';
  piece.style.color=['#b99554','#9bb5a0','#c98591'][n%3];
  document.body.appendChild(piece);setTimeout(()=>piece.remove(),7000);
 }
}
function renderQuestion(){
 const area=document.getElementById('questionArea'),q=questions[qi];
 area.innerHTML=`<p style="color:#f4d58b;font:13px Arial,sans-serif">PREGUNTA ${qi+1} DE ${questions.length}</p><h2 style="font-size:1.65rem">${q.q}</h2><div class="answers">${q.a.map((a,i)=>`<button onclick="answer(${i})">${a}</button>`).join('')}</div>`;
}
function answer(i){
 const f=document.getElementById('feedback');
 if(i===questions[qi].correct){qi++;if(qi===questions.length){showOnly('ending');launchConfetti()}else{f.textContent='¡Muy bien! ❤️';setTimeout(()=>{f.textContent='';renderQuestion()},700)}}else{f.textContent='¡Casi! Intenten otra vez. ❤️'}
}
renderQuestion();
