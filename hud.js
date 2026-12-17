const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
const tau=2*Math.PI, cyan='#49efff', gold='#ff9940'
let seed=43
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const stars=Array.from({length:900},()=>[random()*800-400,random()*800-400,random()])
function arc(r,w,color,a=0,len=tau){
 c.beginPath();c.arc(0,0,r,a,a+len);c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function line(points,color,w=1){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
 c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
const hudFont=getComputedStyle(document.body).fontFamily
function draw(t){
 // Rebuild the centered coordinate system even after a canvas context reset.
 const k=Math.min(canvas.width,canvas.height)/800
 c.setTransform(k,0,0,k,canvas.width/2,canvas.height/2)
 c.clearRect(-400,-400,800,800)
 for(const [x,y,z] of stars){
 c.fillStyle='rgba(94,222,255,'+z*z*.7+')';c.fillRect(x,y,z*2,z*2)
 }
 const g=c.createRadialGradient(0,0,1,0,0,325)
 ;['#cfffff','#00cfff99','#0086bf44','#00dcff24','#009ddd12','transparent'].forEach((v,i)=>g.addColorStop([0,.07,.35,.5,.82,1][i],v))
 c.fillStyle=g;c.fillRect(-330,-330,660,660)
 for(const r of [116,145,152,179,187,210,217,234,259,267,290,320])arc(r,1,'#36dfff55')
 for(const [r,n,h,w,s] of [[310,180,5,1,0],[275,240,9,2,.02],[240,120,12,3,-.04],[194,180,6,1,.06],[158,90,3,2,-.08]]){
 for(let j=0;j<n;j++)arc(r+(j%5?0:3),h+(j%5?0:7),j%15?'#45dfff88':cyan,j*tau/n+t*s,w/r)
 }
 for(const [r,w,n,portion,s,color] of [
 [299,2,4,.53,.04,cyan],[286,5,3,.24,-.09,'#0bacd8'],[263,3,8,.4,.07,cyan],
 [251,10,6,.74,-.05,'#108caf88'],[227,3,5,.47,.13,cyan],[220,6,3,.09,-.15,gold],
 [204,12,4,.62,-.08,'#00cdf755'],[183,4,3,.36,.18,cyan],[167,2,5,.6,-.2,'#66ffff']]){
 c.shadowColor=color;c.shadowBlur=8
 for(let j=0;j<n;j++)arc(r,w,color,j*tau/n+s*t+r,portion*tau/n)
 c.shadowBlur=0
 }
 for(let j=0;j<4;j++){
 line([[327,-6],[317,0],[327,6],[327,-6]],gold,2)
 line([[332,0],[360,0]],'#56ddff88')
 c.rotate(tau/4)
 }
 c.save();c.rotate(-.35)
 let last
 for(let i=0;i<=34;i++){
 const row=[],a=i*Math.PI/34
 for(let j=0;j<=52;j++){
 const b=j*tau/52+t*.23
 const r=116+11*Math.sin(b*5+a*4+t)*Math.sin(a)+6*Math.cos(7*a-t)
 const x=r*Math.sin(a)*Math.cos(b),z=r*Math.sin(a)*Math.sin(b),y=r*Math.cos(a)
 const p=[x,y*.93+z*.367],front=z*.93-y*.367>0
 row.push(p)
 if(i&&j){
 line([last[j],p,row[j-1],last[j]],front?'#64faffaa':'#0ddfff45',.9)
 c.fillStyle=front?'#baffff':'#09bdff';c.fillRect(x-1,p[1]-1,2,2)
 }
 }
 last=row
 }
 c.restore()
 c.font='bold 12px '+hudFont
 for(const [x,y,label,d] of [[-356,-235,'SYS.01',1],[276,233,'CORE_01',-1]]){
 c.fillStyle=cyan;c.fillText(label,x,y-9)
 const start=d===1?x:x+62,end=start+d*124
 line([[start,y],[start+d*79,y],[end,y-d* -45]],'#53dfffaa')
 c.fillStyle=gold;c.fillRect(end-3,y+d*45-3,6,6)
 }
}
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,elapsed=0,previous=0
const button=document.querySelector('#motion')
function update(){
 document.documentElement.classList.toggle('motion-paused',paused)
 button.textContent=paused?'▶':'Ⅱ'
 button.setAttribute('aria-label',paused?'Play animation':'Pause animation')
}
button.onclick=()=>{paused=!paused;update()}
update()
canvas.addEventListener('contextrestored',()=>draw(elapsed))
new ResizeObserver(()=>{
 canvas.width=canvas.height=Math.min(1700,Math.round(canvas.clientWidth*devicePixelRatio))
 draw(elapsed)
}).observe(canvas)
function frame(now){
 if(now-previous>=32){
 if(!paused&&canvas.getBoundingClientRect().bottom>0){elapsed+=Math.min(.08,(now-previous)/1000);draw(elapsed)}
 previous=now
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
const clock=()=>document.querySelector('time').textContent=new Date().toISOString().slice(11,19)
clock();setInterval(clock,1000)
function highlight(){
 const section=[...document.querySelectorAll('section')].filter(s=>s.getBoundingClientRect().top<innerHeight*.4).pop()
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+section?.id))
}
addEventListener('scroll',highlight);highlight()

const cursorRing=document.createElement('div')
cursorRing.className='cursor-ring'
cursorRing.setAttribute('aria-hidden','true')
document.body.append(cursorRing)
const cursorMotion=matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)')
function hideCursorRing(){
 cursorRing.classList.remove('visible')
}
function trackCursor(event){
 if(paused || !cursorMotion.matches || event.pointerType!=='mouse'){
  hideCursorRing()
  return
 }
 cursorRing.style.translate=event.clientX+'px '+event.clientY+'px'
 cursorRing.classList.toggle('interactive',!!event.target.closest('a,button,summary'))
 cursorRing.classList.add('visible')
}
document.addEventListener('pointermove',trackCursor)
document.addEventListener('pointerdown',event=>{
 trackCursor(event)
 if(cursorRing.classList.contains('visible') && event.button===0){
  cursorRing.animate([
   {scale:'0.75',opacity:1},
   {scale:'2',opacity:0},
   {scale:'1',opacity:0,offset:0.8},
   {scale:'1',opacity:1}
  ],400)
 }
})
document.documentElement.addEventListener('pointerleave',hideCursorRing)
window.addEventListener('blur',hideCursorRing)
cursorMotion.addEventListener('change',hideCursorRing)
button.addEventListener('click',hideCursorRing)
