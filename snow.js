const screenCanvas=document.querySelector('canvas'), ctx=screenCanvas.getContext('2d')
const scene=document.createElement('canvas'), c=scene.getContext('2d')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let w,h,s,topY,dpr,seed,lights,snow,bursts=[]
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function dot(g,x,y,r,color){
  g.fillStyle=color; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill()
}
function glow(g,x,y,r,color){
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,color); grad.addColorStop(1,color.slice(0,7)+'00')
  dot(g,x,y,r,grad)
}
function star(g,x,y,r,n=4){
  g.beginPath()
  for(let i=0;i<n*2;i++){
    const a=i*Math.PI/n, k=i%2?r*(n===5?.46:.19):r
    g.lineTo(x+Math.sin(a)*k,y-Math.cos(a)*k)
  }
  g.closePath(); g.fillStyle='#ffeaac'; g.fill()
}
function line(x,y,X,Y,width,color){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
// Draw the needles along each drooping branch, from trunk to tip.
function branch(x,y,L,dy,color,thick,frost){
  line(x,y,x+L,y+dy,thick*.4,color)
  for(let i=0;i<65;i++){
    const t=i/65, X=x+t*L,Y=y+t*dy+Math.sin(t*Math.PI)*thick*.24
    const a=thick*(1-t*.7)*(.45+rand()*.8)
    line(X,Y,X+Math.sign(L)*a*(.25+rand()),Y+a*(rand()*1.55-.65),1+rand()*2,color)
    if(frost && rand()<.65) line(X,Y-a*.15,X+Math.sign(L)*a*.74,Y-a*rand()*.75,1+rand()*2,'#b6dfdb99')
  }
}
function present(x,y,W,H,color,ribbon,angle){
  c.save();c.translate(x,y);c.rotate(angle)
  c.fillStyle=color;c.fillRect(-W/2,-H,W,H)
  c.fillStyle='#02092c44';c.fillRect(-W/2,-H,W,12)
  c.fillStyle=color;c.fillRect(-W/2-2,-H-3,W+4,10)
  c.fillStyle=ribbon;c.fillRect(-5,-H-3,10,H+3)
  for(const side of [-1,1]){
    c.beginPath();c.ellipse(side*9,-H-9,11,5,side*-.55,0,Math.PI*2)
    c.strokeStyle=ribbon;c.lineWidth=3;c.stroke()
  }
  c.restore()
}
function draw(){
  seed=1225;lights=[];w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio,2)
  for(const el of [screenCanvas,scene]){el.width=w*dpr;el.height=h*dpr}
  c.scale(dpr,dpr);c.lineCap='round'
  s=Math.min(h*.66/600,w*.91/550);topY=h*.57-300*s
  const sky=c.createLinearGradient(0,0,0,h)
  ;['#050e23','#10305a','#37618a','#93b5d0'].forEach((v,i)=>sky.addColorStop([0,.55,.83,1][i],v))
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  glow(c,w/2,h*.53,h*.52,'#5fa4b855')
  for(let i=0;i<w*h/2900;i++){
    const x=rand()*w,y=rand()*h*.82
    if(rand()<.09)star(c,x,y,2+rand()*4)
    else dot(c,x,y,rand()*1.2,'#fff8d999')
  }
  for(let j=0;j<3;j++){
    const hill=x=>h*(.81+j*.054+.035*Math.sin(x/w*6+j*3)-.05*Math.abs(2*x/w-1))
    for(let x=-20;x<w+40;x+=4+rand()*13){
      const y=hill(x),H=h*(.025+rand()**2*(.08+j*.065))*(.55+Math.abs(x/w-.5))
      c.fillStyle=['#45658b','#29486c','#132f50'][j]
      for(let k=0;k<7;k++){
        const b=y-H+k*H*.12,r=H*(.04+k*.023)
        c.beginPath();c.moveTo(x,b);c.lineTo(x-r,b+H*.32);c.lineTo(x+r,b+H*.32);c.fill()
      }
    }
    c.beginPath();c.moveTo(0,h)
    for(let x=0;x<=w+5;x+=5)c.lineTo(x,hill(x))
    c.lineTo(w,h);c.fillStyle=['#88a6c3','#abc5da','#d6e5ed'][j];c.fill()
  }
  const ground=topY+562*s
  c.beginPath();c.moveTo(0,h);c.lineTo(0,ground+26*s)
  c.quadraticCurveTo(w*.37,ground-38*s,w*.67,ground+6*s)
  c.quadraticCurveTo(w*.86,ground+26*s,w,ground-4*s);c.lineTo(w,h)
  const drift=c.createLinearGradient(0,ground,0,h)
  drift.addColorStop(0,"#e7f4ff");drift.addColorStop(1,"#a8c5e0");c.fillStyle=drift;c.fill()
  c.translate(w/2,topY);c.scale(s,s)
  c.save();c.translate(0,588);c.scale(1,.13);glow(c,0,0,340,'#112d56bf');c.restore()
  line(0,480,0,581,34,'#412e29')
  for(let j=10;j>=0;j--){
    const y=10+j*42,R=31+j*20
    for(let k=0;k<35;k++){
      const u=(1-k/35)*(k%2?1:-1)
      branch(0,y+rand()*28,R*u,55+rand()*40+24*(1-Math.abs(u)),
        ['#052c33','#06413f','#0c5248','#146458','#227467'][Math.floor(rand()*5)],Math.min(R*.4,34),k%7===1)
    }
  }
  for(let j=0;j<7;j++){
    const r=31+j*29
    let last
    for(let i=0;i<=r/7;i++){
      const t=i*7/r, x=(2*t-1)*r,y=52+j*71+Math.sin(t*Math.PI)*r*.23+(t-.5)*31*(j%2?1:-1)
      if(last)line(...last,x,y,1.6,'#bf9358')
      last=[x,y];lights.push([x,y,rand()*7])
    }
  }
  for(let j=0;j<7;j++){
    const r=32+j*28
    for(let i=0;i<=j+1;i++){
      const x=(2*(i+.25+rand()*.5)/(j+2)-1)*r,y=89+j*69+rand()*24+Math.sin((x/r+1)*Math.PI/2)*r*.17
      const R=6+rand()*7
      line(x,y-R,x,y-R-4,5,'#efc482')
      const g=c.createRadialGradient(x-R*.35,y-R*.42,0,x,y,R)
      const red=rand()<.62
      g.addColorStop(0,red?'#ff9875':'#fff8c5');g.addColorStop(.48,red?'#df2634':'#f1b146');g.addColorStop(1,red?'#780e26':'#9a5520')
      dot(c,x,y,R,g);dot(c,x-R*.32,y-R*.45,R*.15,'#fff6d9')
    }
  }
  glow(c,0,0,99,'#ffb53499');star(c,0,0,35,5)
  for(let i=0;i<5;i++){
    c.rotate(Math.PI*2/5);c.beginPath();c.moveTo(0,0);c.lineTo(0,-35);c.lineTo(9.46,-13);c.fillStyle='#f4b640';c.fill()
  }
  present(-134,589,84,71,'#ac2438','#ffd37b',-.09)
  present(-76,601,63,46,'#edd198','#b52532',.055)
  present(120,582,74,80,'#d89945','#fff0b8',.09)
  present(167,599,79,50,'#b62437','#f3c475',-.06)
  present(68,596,47,46,'#963242','#ffdfa2',-.12)
  snow=Array.from({length:Math.min(500,w*h/2300)},()=>[rand()*w,rand()*h,.4+rand()**3*2.8])
}
function frame(ms){
  const t=reduce.matches?0:ms/1000
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(scene,0,0)
  ctx.scale(dpr,dpr);ctx.save();ctx.translate(w/2,topY);ctx.scale(s,s)
  for(const [x,y,a] of lights){
    const b=.7+.3*Math.sin(a+t*2)
    glow(ctx,x,y,19*b,'#ffb020cf');dot(ctx,x,y,3*b,'#fff7bc')
  }
  glow(ctx,0,0,23+8*Math.sin(t*2),'#fffdddcc');ctx.restore()
  for(const [x,y,r] of snow)dot(ctx,(x+20*Math.sin(t*.6+y)+w)%w,(y+t*(8+r*12))%(h+8)-4,r,'#ffffffad')
  bursts=bursts.filter(([x,y,start])=>{
    const age=(ms-start)/1000
    if(age>1)return false
    for(let i=0;i<18;i++)star(ctx,x+Math.cos(i*7)*age*98,y+Math.sin(i*7)*age*98+age*age*65,6*(1-age))
    return true
  })
  if(!reduce.matches||bursts.length) requestAnimationFrame(frame)
}
function reset(){draw();if(reduce.matches)frame(performance.now())}
window.onresize=reset
reduce.onchange=()=>requestAnimationFrame(frame)
screenCanvas.onpointerdown=e=>{
  if(!reduce.matches)bursts.push([e.clientX,e.clientY,performance.now()])
}
draw();requestAnimationFrame(frame)

// Jingle Bells, played as soft chimes.
const button=document.querySelector('button')
let audio,timer
button.onclick=()=>{
  if(audio){
    clearInterval(timer); audio.close(); audio=null
  }else{
    audio=new AudioContext()
    const tune='EEE-EEE-EGCDE---FFFFFEEEEDDED-G-EEE-EEE-EGCDE---FFFFFEEEGGFDC---'
    let beat=0
    function play(){
      const note=tune[beat++%tune.length]
      if(note==='-')return
      const time=audio.currentTime
      for(const harmonic of [1,2,3]){
        const osc=audio.createOscillator(),gain=audio.createGain()
        osc.frequency.value=({C:523,D:587,E:659,F:698,G:784})[note]*harmonic
        gain.gain.setValueAtTime(0,time)
        gain.gain.linearRampToValueAtTime(.085/harmonic**2,time+.009)
        gain.gain.exponentialRampToValueAtTime(.00001,time+1.9/harmonic)
        osc.connect(gain).connect(audio.destination);osc.start();osc.stop(time+2)
      }
    }
    play();timer=setInterval(play,310)
  }
  button.setAttribute('aria-pressed',String(!!audio))
  button.setAttribute('aria-label',audio?'停止音乐':'播放音乐')
}
