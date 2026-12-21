const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=348,rand=()=> (seed=seed*16807%2147483647)/2147483647;
function context(el,w,h){
 let scale=Math.min(devicePixelRatio,2);
 el.width=w*scale;el.height=h*scale;
 let c=el.getContext('2d');c.scale(scale,scale);return c
}
function circle(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()
}
function glow(c,x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');circle(c,x,y,r,g)
}
function poly(c,color,...p){
 c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()
}
function star(c,x,y,r,color,n=4){
 let p=[];for(let i=0;i<n*2;i++){
 let a=i*Math.PI/n,l=i%2?r*(n==4?.17:.48):r;p.push(x+Math.sin(a)*l,y-Math.cos(a)*l)}
 poly(c,color,...p)
}
function pine(c,x,y,h,col,snow){
 c.save();c.translate(x,y);c.scale(h,h);c.fillStyle=col;c.fillRect(-.014,-1,.028,1);
 for(let i=1;i<=13;i++){
 let d=i/14,b=d*.24+.012;
 for(let s of [-1,1]){
 let edge=b*s*(.77+rand()*.33),t=d-1;
 poly(c,col,0,t-.15,edge,t,edge*.72,t-.014,edge*.88,t+.025,0,t-.045);
 if(snow)poly(c,snow,0,t-.15,edge*.98,t,edge*.72,t-.02,edge*.49,t-.065,edge*.32,t-.05,0,t-.11)
 }}
 c.restore()
}
function cabin(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);
 poly(c,'#392934',-55,0,-55,-43,15,-43,15,0);
 poly(c,'#754332',10,0,10,-43,38,-81,66,-43,66,0);
 c.fillStyle='#402939';c.fillRect(-28,-92,11,32);
 poly(c,'#adc9e4',-67,-40,-36,-83,39,-83,9,-40);
 poly(c,'#eff6ff',-67,-40,-62,-47,7,-47,38,-86,75,-39,67,-39,38,-74,11,-38);
 c.fillStyle='#352732';c.fillRect(30,-32,16,32)
 for(let [a,b] of [[-36,-22],[-8,-22],[38,-52],[55,-20]]){
 glow(c,a,b,34,'#ff9436cc');c.fillStyle='#ffe395';for(let j of [-6,1])for(let l of [-8,1])c.fillRect(a+j,b+l,5,7)}
 for(let i=0;i<11;i++)circle(c,-61+i*6.6,-38,1.25,'#ffda82');
 for(let i=0;i<13;i++)circle(c,-22+i*2+5*Math.sin(i*.6),-100-i*5,4+i*.6,'#f1e6ff10')
 c.restore()
}
let flakes=[],w,h,fx;
function landscape(){
 seed=33;w=innerWidth;h=innerHeight;
 let c=context($('sky'),w,h),g=c.createLinearGradient(0,0,0,h);
 ['#061126','#102748','#234771','#678aaf','#f0ccd0'].forEach((v,i)=>g.addColorStop([0,.43,.66,.84,1][i],v));
 c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<w*h/1700;i++){
 let x=rand()*w,y=rand()*h*.8,r=rand();
 if(r>.91){glow(c,x,y,14,'#ffc57045');star(c,x,y,2+rand()*5,'#ffe4a7')}
 else circle(c,x,y,r*1.25,'#fffbdacc')}
 let mx=w*.135,my=h*.15,r=Math.min(29,w*.04,h*.034);
 glow(c,mx,my,r*4,'#ffe69655');
 c.save();c.translate(mx,my);c.rotate(-.45);c.beginPath();c.arc(0,0,r,-1.3,1.3,true);c.bezierCurveTo(-.67*r,.59*r,-.67*r,-.59*r,.267*r,-.964*r);c.fillStyle='#fff1bf';c.fill();c.restore()
 let unit=Math.min(w/1150,h/790);
 for(let i=0;i<3;i++){
 let base=x=>h*(.83+i*.068+.035*Math.sin(5*x/w+i*2)-.105*Math.pow(2*x/w-1,4));
 for(let x=0;x<w;x+=5+rand()*12)pine(c,x,base(x)+6,(25+rand()*92)*(.5+unit*.5),['#48688f','#23466c','#102e53'][i]);
 if(i===1)cabin(c,w*.815,base(w*.815)+4,unit*1.08);
 let p=[0,h];for(let x=0;x<w+5;x+=4)p.push(x,base(x));
 poly(c,['#86a4c5','#bfd3eb','#e3edfa'][i],...p,w,h)
 }
 for(let s of [0,1])for(let [i,j] of [[.12,.25],[.023,.52],[.07,.34],[-.024,.43],[.16,.16]]){
 let x=w*Math.abs(s-i),a=h*j*Math.min(1,w/h*1.4);
 pine(c,x,h*1.035,a,'#09213e','#789cc4');
 for(let t=0;t<a/10;t++){let d=rand(),b=x+(rand()-.5)*d*a*.39,y=h*1.035-a*(1-d);glow(c,b,y,8,'#ffb749aa');circle(c,b,y,1.4,'#ffe697')}
 }
 fx=context($('snow'),w,h);flakes=Array.from({length:Math.min(220,w/6+45)},()=>[rand()*w,rand()*h,rand()*2+.45]);fall(0)
}
function fall(t){
 fx.clearRect(0,0,w,h);for(let [x,y,r] of flakes)circle(fx,x+14*Math.sin(t/3000+y),((y+t*r*.017)%(h+8))-4,r,'#ffffff88')
}
landscape();addEventListener('resize',landscape);
if(!reduce)requestAnimationFrame(function loop(t){fall(t);requestAnimationFrame(loop)})
