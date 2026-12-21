function twig(c,x,y,a,l){
 c.save();c.translate(x,y);c.rotate(a);
 poly(c,'#805535',-3,0,0,-l,3,0)
 for(let i=0;i<l;i+=3)for(let s of [-1,1]){
 let b=(24+rand()*30)*s*(1-i/l*.45);
 poly(c,['#164439','#246550','#488162','#133f37'][Math.floor(rand()*4)],0,-i,b,-i-20-rand()*36,0,-i-9)}
 c.restore()
}
let spr=$('sprigs').getContext('2d');
for(let [x,y,a,l] of [[260,330,-.55,260],[255,300,-1,210],[230,260,.31,185],[960,690,1.25,200],[980,680,1.77,160],[945,660,2,178]])twig(spr,x,y,a,l)
for(let [x,y] of [[180,167],[213,133],[225,180],[1080,690],[1054,735],[1101,735]]){
 circle(spr,x,y,24,'#8d1023');circle(spr,x-4,y-4,19,'#c8252c');circle(spr,x-11,y-10,5,'#ffab89')}
spr.save();spr.translate(935,235);spr.rotate(.4);spr.lineCap='round';spr.beginPath();spr.moveTo(0,200);spr.lineTo(0,-70);spr.arc(62,-70,62,Math.PI,2*Math.PI);spr.lineWidth=49;spr.strokeStyle='#fff5dc';spr.stroke();spr.lineCap='butt';spr.strokeStyle='#d33736';spr.setLineDash([24,26]);spr.stroke();spr.restore()

const tree=$('tree'),c=tree.getContext('2d'),lights=[];
function decorate(){
 seed=725;c.clearRect(0,0,960,880);lights.length=0;
 glow(c,480,450,435,'#ffd18c59')
 for(let i=0;i<62;i++)star(c,90+rand()*780,60+rand()*710,4+rand()*11,'#ffe59a')
 c.fillStyle='#d7e9ff';c.beginPath();c.ellipse(480,821,387,54,0,0,7);c.fill();
 c.fillStyle='#fff8ea';c.beginPath();c.ellipse(480,813,373,46,0,0,7);c.fill();
 c.fillStyle='#713c26';c.fillRect(450,740,60,89)
 for(let row=8;row>=0;row--){
 let y=175+row*68,b=70+row*29;
 poly(c,'#103e37',480,y-108,480-b,y+20,480,y+74,480+b,y+20);
 for(let j=-b;j<=b;j+=13)twig(c,480+j*.54,y-65+rand()*18,Math.PI-j/b*.98,130+rand()*25)
 if(row%2==0){
 c.beginPath();for(let j=-b;j<=b;j+=2){
 let x=480+j,t=y+58-66*(j/b)**2;c.lineTo(x,t);
 if((j+b)%28===0)lights.push([x,t])}
 c.strokeStyle='#dcaa58';c.lineWidth=3;c.stroke()
 }}
 for(let [x,y] of lights){glow(c,x,y,32,'#ffb733');circle(c,x,y,6,'#fff5ba')}
 for(let i=0;i<8;i++)for(let j=0;j<=Math.floor(i/2)+1;j++){
 let b=60+i*29,x=480-b+j*2*b/(Math.floor(i/2)+1)+rand()*25,y=240+i*63+rand()*34,r=14+rand()*9;
 let red=(i+j)%2;circle(c,x,y,r,red?'#9e1424':'#c08031');circle(c,x-3,y-3,r*.83,red?'#eb4030':'#ffce62');circle(c,x-7,y-8,4,'#fff4ca')}
 glow(c,480,89,100,'#ffce57');star(c,480,89,65,'#ffc054',5);star(c,480,84,48,'#fff1a7',5);
 for(let [x,y,b,col,rib] of [[197,769,124,'#ae192e','#ffc777'],[765,778,146,'#ecc282','#b72530'],[649,813,99,'#b82029','#ffdc86'],[320,813,98,'#faf0d5','#a52b2b']]){
 c.fillStyle=col;c.fillRect(x-b/2,y-b*.44,b,b*.88);c.fillStyle='#0003';c.fillRect(x-b/2,y-b*.25,b,9);c.fillStyle=col;c.fillRect(x-b*.54,y-b*.45,b*1.08,b*.2);
 c.fillStyle=rib;c.fillRect(x-b*.085,y-b*.45,b*.17,b*.89);
 for(let s of [-1,1]){c.beginPath();c.ellipse(x+s*b*.14,y-b*.55,b*.16,b*.08,s*0.5,0,7);c.strokeStyle=rib;c.lineWidth=8;c.stroke()}}
}
decorate()
function shimmer(t){
 if(document.body.classList.contains('open')){
 c.clearRect(0,0,960,880);c.drawImage(base,0,0);
 for(let [x,y] of lights)if(Math.sin(t*.003+x)>.62)star(c,x,y,15+5*Math.sin(t*.005+x),'#fff9d0');
 requestAnimationFrame(shimmer)}
}
const base=document.createElement('canvas');base.width=960;base.height=880;base.getContext('2d').drawImage(tree,0,0);
let audio,timer,step=0;
function bell(n,delay=0){
 audio??=new AudioContext();let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
 o.frequency.value=440*2**(n/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.064,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+1.9);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+2)
}
$('sound').onclick=()=>{
 if(timer){clearInterval(timer);timer=null;audio.suspend()}
 else{
 audio?.resume();let notes=[3,8,8,10,8,7,5,5,5,10,10,12,10,8,7,3,3,12,12,13,12,10,8,5,3,3,5,10,7,8,null,null];
 function tick(){let n=notes[step++%notes.length];if(n!==null)bell(n)}
 tick();timer=setInterval(tick,410)}
 $('sound').setAttribute('aria-pressed',String(!!timer));$('sound').setAttribute('aria-label',timer?'음악 끄기':'음악 켜기')
}
function burst(){
 for(let i=0;i<46;i++){
  let s=document.createElement('i'),a=i*2.4,r=16+Math.random()*20;
  s.className='spark';s.setAttribute('aria-hidden','true');document.querySelector('section').append(s);
  let flight=s.animate([{transform:'scale(0)'},{opacity:1,offset:.22},{opacity:0,transform:'translate('+Math.sin(a)*r+'em,'+(Math.cos(a)*r*.7-10)+'em) rotate(150deg) scale(1.6)'}],{delay:550+Math.random()*320,duration:1050+Math.random()*550,easing:'ease-out',fill:'both'});
  flight.onfinish=()=>s.remove()
 }
}
function openCard(){
 if(document.body.classList.contains('open')){$('note').showModal();return}
 document.body.classList.add('open');$('mail').disabled=true;$('label').textContent='편지 읽기';$('again').hidden=false;
 if(!reduce){burst();requestAnimationFrame(shimmer)}
 if(timer)[3,7,10,15].forEach((n,i)=>bell(n,.5+i*.14))
}
$('mail').onclick=$('action').onclick=tree.onclick=openCard;
$('close').onclick=()=>$('note').close()
$('note').onclick=e=>{if(e.target===$('note')&&!e.target.matches(':hover'))e.target.close()}
$('again').onclick=()=>{
 document.querySelectorAll('.spark').forEach(s=>s.remove());document.body.classList.remove('open');$('mail').disabled=false;$('label').textContent='편지 열기';$('again').hidden=true;$('action').focus({preventScroll:true})
}

