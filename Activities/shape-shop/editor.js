'use strict';

const b=$('paper'),g=b.getContext('2d'),key='shape-shop-v1',hist=[],touch=new Map()
let items=[],pick=null,msg=$('msg')
try{let data=JSON.parse(localStorage.getItem(key));if(data){items=data.items;msg.value=data.msg}}catch{}
function state(){return JSON.stringify({items,msg:msg.value})}
function mark(){if(hist.at(-1)!==state())hist.push(state());if(hist.length>60)hist.shift()}
function draw(clean=false){
 g.fillStyle='white';g.fillRect(0,0,1500,1000)
 for(let o of items)paint(g,o,!clean&&o===pick)
 g.textAlign='center';g.fillStyle='#304866';g.font='bold 72px sans-serif';g.fillText(msg.value,750,950,1400)
}
function sync(){
 draw();$('tools').disabled=!pick;$('copy').disabled=!pick;$('undo').disabled=!hist.length
 if(pick){$('angle').value=pick.a;$('size').value=pick.d}
 $('status').textContent=items.length?items.length+'こ　'+(pick?C[pick.c]+' '+S[pick.s]:''):'お店で形をもらって、QRをよもう！'
 $('tray').replaceChildren(...items.map(o=>{let t=document.createElement('button'),im=icon(o.c,o.s);im.style.width='32px';t.style.padding='2px';t.title=C[o.c]+' '+S[o.s];t.append(im);t.classList.toggle('on',pick===o);t.onclick=()=>{pick=o;sync()};return t}))
 const tray=$('tray'),active=tray.querySelector('.on')
 if(active){
  const area=tray.getBoundingClientRect(),button=active.getBoundingClientRect()
  if(button.bottom>area.bottom)tray.scrollTop+=button.bottom-area.bottom
  if(button.top<area.top)tray.scrollTop-=area.top-button.top
 }
 try{localStorage.setItem(key,state());$('auto').textContent='この端末に自動保存中'}catch{$('auto').textContent='自動保存できません。画像を保存してね。'}
}
sync()
$('copy').onclick=()=>{
 if(!pick)return
 mark()
 const gap=Math.max(55,Math.min(135,pick.d*.37))
 const angle=pick.a*Math.PI/180
 const radius=pick.d*(Math.abs(Math.cos(angle))+Math.abs(Math.sin(angle)))/2+2
 const mx=Math.min(radius,b.width/2),my=Math.min(radius,b.height/2)
 const position=(x,y)=>({x:bound(x,b.width-mx,mx),y:bound(y,b.height-my,my)})
 // At an edge, move inward. Prefer a new spot so repeated copies stay visible.
 let next
 for(let k=1;k<=12;k++){
  for(const [a,z] of [[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]){
   const {x,y}=position(pick.x+a*gap*k,pick.y+z*gap*k)
   if(items.every(o=>Math.hypot(o.x-x,o.y-y)>gap*.6)){next={x,y};break}
  }
  if(next)break
 }
 pick={...pick,...(next||position(pick.x+(pick.x<750?gap:-gap),pick.y+(pick.y<500?gap:-gap)))}
 items.push(pick)
 sync()
}
function add(n){if(!Number.isInteger(n)||n<1||n>112)return false;mark();n--;pick={c:n>>3,s:n%8,x:650+items.length%5*50,y:400+items.length%4*50,d:265,a:0};items.push(pick);sync();return true}
$('manual').onclick=()=>{let n=prompt('カードの番号（1〜112）');if(n!==null&&!add(+n))alert('番号をたしかめよう')}
$('undo').onclick=()=>{let v=JSON.parse(hist.pop());items=v.items;msg.value=v.msg;pick=null;sync()}
$('reset').onclick=()=>{if(confirm('カードを白紙にもどしますか？')){mark();items=[];pick=null;msg.value='';sync()}}
for(let id of ['front','back','del'])$(id).onclick=()=>{mark();items.splice(items.indexOf(pick),1);if(id==='del')pick=null;else items[id==='front'?'push':'unshift'](pick);sync()}
for(let [id,k] of [['size','d'],['angle','a']]){$(id).onpointerdown=mark;$(id).onkeydown=mark;$(id).oninput=e=>{pick[k]=+e.target.value;sync()}}
msg.onfocus=mark;msg.oninput=sync
$('save').onclick=()=>{draw(true);let a=document.createElement('a');a.href=b.toDataURL();a.download='my-card.png';a.click();draw()}

function point(e){let r=b.getBoundingClientRect();return [(e.clientX-r.left)*1500/r.width,(e.clientY-r.top)*1000/r.height]}
function hit(o,x,y){let a=-o.a*Math.PI/180,X=(x-o.x)*100/o.d,Y=(y-o.y)*100/o.d;return g.isPointInPath(path(o.s),X*Math.cos(a)-Y*Math.sin(a),X*Math.sin(a)+Y*Math.cos(a))}
b.onpointerdown=e=>{if(touch.size>=2)return;let [x,y]=point(e);if(!touch.size){pick=items.findLast(o=>hit(o,x,y))||null;sync();if(!pick)return;mark()}b.setPointerCapture(e.pointerId);touch.set(e.pointerId,[x,y])}
const bound=(v,max,min=0)=>Math.max(min,Math.min(v,max))
b.onpointermove=e=>{
 let old=touch.get(e.pointerId);if(!old||!pick)return
 let p=point(e),q=[...touch.entries()].find(([id])=>id!==e.pointerId)?.[1]
 if(q){let dist=t=>Math.hypot(t[0]-q[0],t[1]-q[1]),ang=t=>Math.atan2(t[1]-q[1],t[0]-q[0]);if(dist(old)>5){pick.d=bound(pick.d*dist(p)/dist(old),1000,35);pick.a=(pick.a+360+(ang(p)-ang(old))*180/Math.PI)%360}}
 pick.x=bound(pick.x+(p[0]-old[0])/touch.size,1500);pick.y=bound(pick.y+(p[1]-old[1])/touch.size,1000);touch.set(e.pointerId,p);draw()
}
b.onlostpointercapture=b.onpointercancel=e=>{if(touch.delete(e.pointerId))sync()}
const dlg=$('reader'),v=document.querySelector('video'),frame=document.createElement('canvas'),ctx=frame.getContext('2d',{willReadFrequently:true})
let session=0
function stop(){session++;v.srcObject?.getTracks().forEach(t=>t.stop());v.srcObject=null;dlg.close()}
$('closeBtn').onclick=stop;dlg.oncancel=stop;window.onpagehide=stop
$('scan').onclick=async()=>{
 let id=++session;dlg.showModal();$('info').textContent='カメラを準備中…'
 try{
 let stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
 if(id!==session)return stream.getTracks().forEach(t=>t.stop())
 v.srcObject=stream;await v.play();$('info').textContent='１つずつ読み取ります'
 function read(){if(id!==session)return
 if(v.readyState>=2&&v.videoWidth){frame.width=Math.min(800,v.videoWidth);frame.height=frame.width*v.videoHeight/v.videoWidth;let {width:w,height:h}=frame;ctx.drawImage(v,0,0,w,h);let result=jsQR(ctx.getImageData(0,0,w,h).data,w,h)
 if(result){let m=/^SHAPE1-([1-9][0-9]{0,2})$/.exec(result.data);if(m&&add(+m[1]))return stop();$('info').textContent='Create a Card のQRを見せてね'}}
 setTimeout(read,140)}
 read()
 }catch{if(id===session){stop();alert('カメラが使えません。「番号で入れる」を使ってね。')}}
}
