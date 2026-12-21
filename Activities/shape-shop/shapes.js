'use strict';

// Keep the color and shape order in sync with existing SHAPE1 cards.
const $=id=>document.getElementById(id), C='white,red,orange,yellow,green,pink,purple,brown,black,blue,light blue,yellow green,gold,silver'.split(','), P='ffffff eb4245 ff9225 ffdb38 31ae69 ff90bb 9853ce 89553b 26272b 2976da 74d6fa a2d83f d8aa33 b7bfcd'.split(' '), S='circle cross diamond heart rectangle square star triangle'.split(' ')

function path(i){
 let p=new Path2D()
 if(i===0)p.arc(0,0,50,0,7)
 else if(i===3)p=new Path2D('M0 46 C-93 -13 -32 -71 0 -31 C32 -71 93 -13 0 46Z')
 else if(i===4)p.rect(-50,-30,100,60)
 else if(i===5)p.rect(-50,-50,100,100)
 else {
 let pts=i===1?[[-17,-50],[17,-50],[17,-17],[50,-17],[50,17],[17,17],[17,50],[-17,50],[-17,17],[-50,17],[-50,-17],[-17,-17]]:i===2?[[0,-50],[37,0],[0,50],[-37,0]]:i===7?[[0,-45],[50,45],[-50,45]]:Array.from({length:10},(_,k)=>[Math.sin(k*Math.PI/5)*(k%2?21:50),-Math.cos(k*Math.PI/5)*(k%2?21:50)])
 pts.forEach(([x,y])=>p.lineTo(x,y));p.closePath()}
 return p
}
// Keep the metallic effect inside the shape, including on paper and in PNGs.
const finishes={
 gold:['#92520b','#ffc43a','#fff399','#daa01a','#b97606','#ffe362','#fffddd','#ffde41','#cc8400','#fff19b','#a36009'],
 silver:['#56647b','#c1cddd','#ffffff','#aab7c7','#74859c','#d3dfec','#ffffff','#d7e1ef','#8596ab','#eef6ff','#66788e']
}
const shineStops=[0,.14,.24,.36,.45,.55,.61,.66,.77,.9,1]
const gleam=new Path2D('M0 -1 Q.07 -.12 .84 0 Q.07 .12 0 1 Q-.07 .12 -.84 0 Q-.07 -.12 0 -1Z')
function metal(g,p,o,palette){
 const grad=g.createLinearGradient(-33,-42,33,42)
 palette.forEach((color,k)=>grad.addColorStop(shineStops[k],color))
 g.fillStyle=grad;g.fill(p)
 g.save();g.clip(p)
 g.lineWidth=3.3;g.strokeStyle='#fffbd680';g.stroke(p)
 // Anchor the glints in the solid part of each silhouette.
 const [x,y]=[[-19,-18],[-5,-17],[-9,-12],[-23,-19],[-23,-10],[-24,-25],[-5,-8],[-8,7]][o.s]
 for(const [dx,dy,r] of [[x,y,12],[x+11,y-8,5]]){
  g.save();g.translate(dx,dy);g.scale(r,r)
  g.lineWidth=.14;g.strokeStyle=C[o.c]==='gold'?'#bb700760':'#61749566'
  g.stroke(gleam);g.fillStyle='white';g.fill(gleam);g.restore()
 }
 g.restore()
 g.lineWidth=1.1;g.strokeStyle=C[o.c]==='gold'?'#a56806':'#697c93';g.stroke(p)
}
function paint(g,o,sel=false){
 g.save();g.translate(o.x,o.y);g.rotate(o.a*Math.PI/180);g.scale(o.d/100,o.d/100)
 const p=path(o.s),palette=finishes[C[o.c]]
 if(palette)metal(g,p,o,palette)
 else{g.fillStyle='#'+P[o.c];g.fill(p);g.strokeStyle=o.c?'#26354629':'#94a3b4';g.lineWidth=1;g.stroke(p)}
 if(sel){g.strokeStyle='#1577ba';g.lineWidth=3*100/o.d;g.setLineDash([800/o.d,500/o.d]);g.strokeRect(-54,-54,108,108)}g.restore()
}
function icon(c,s,b=document.createElement('canvas'),resolution=120){b.width=b.height=resolution;paint(b.getContext('2d'),{x:resolution/2,y:resolution/2,d:resolution*.85,a:0,c,s});return b}
function qr(n,b=document.createElement('canvas')){
 let q=qrcode(0,'M');q.addData('SHAPE1-'+n);q.make();let m=q.getModuleCount();b.width=b.height=(m+8)*10;let g=b.getContext('2d');g.fillStyle='white';g.fillRect(0,0,b.width,b.height);g.fillStyle='black';for(let i=0;i<m;i++)for(let j=0;j<m;j++)if(q.isDark(i,j))g.fillRect(40+j*10,40+i*10,10,10);return b
}
