const icons=[
 'M-12 -7Q0 -15 12 -7Q0 1 -12 -7V7Q0 15 12 7V-7M-12 0Q0 8 12 0',
 'M-14 -7H-5V7H-14ZM0 -7H4V7H0ZM9 -7H14V7H9Z',
 'M-12 -6L0 -13L12 -6L0 1ZM-12 0L0 7L12 0M-12 6L0 13L12 6',
 'M-13 9V-10M-13 9H13M-10 -8L-5 0L0 -2L5 5L12 6',
 'M-12 -8H12M-12 0H12M-12 8H12M-6 -12V-4M7 -4V4M-2 4V12',
 'M-12 -10H12V6H0L-7 12V6H-12ZM-6 -2L-2 2L5 -5',
 'M-12 -9L-8 -5L-2 -12M2 -8H12M-12 3L-5 10M-12 10L-5 3M2 7H12',
 'M10 -3A11 11 0 1 0 10 5M10 -11V-3H2M-5 0L-1 4L5 -3',
 'M-8 -12L12 0L-8 12Z',
 'M-12 0A10 10 0 1 0 8 0A10 10 0 1 0 -12 0M6 7L13 14M-7 0L-3 4L3 -3'
]
const $=s=>document.querySelector(s)
const stages=JSON.parse($('#stages').textContent)
const keys=Object.keys(stages)
const actions=['Choose the data','Break text into tokens','Design the model','Train the base model','Extend its capabilities','Teach by example','Compare answers','Learn from rewards','Run the model','Test and improve']
const short=['Data','Tokens','Architecture','Pre-training','Mid-training','Fine-tuning','Preferences','RL','Inference','Evaluation']
const questions=[...document.querySelectorAll('details')]
const path=q=>q.dataset.path.split(' ')
const title=q=>q.querySelector('.title').textContent
const slug=s=>s.toLowerCase().replace(/[^a-z]+/g,'-')
const areas=[...new Set(questions.map(q=>q.dataset.area))]
const members=a=>questions.filter(q=>q.dataset.area===a)
const primary=k=>questions.filter(q=>path(q)[0]===k)
const areaNames=k=>areas.filter(a=>path(members(a)[0])[0]===k)
const wheel=$('.wheel'), art=$('.art'), track=$('.track'), cursor=$('.cursor')
const dialog=$('dialog'), search=$('input'), select=$('select')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let index=0, angle=0, filter=[], collection='all', limit=10
function html(parent,tag,cls,label){
  const n=document.createElement(tag)
  n.className=cls
  if(label)n.textContent=label
  parent.append(n)
  return n
}
function draw(parent,tag,attrs){
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [key,value] of Object.entries(attrs))n.setAttribute(key,value)
  parent.append(n)
  return n
}
function fade(node){
  if(reduce.matches)return
  node.getAnimations().forEach(a=>a.cancel())
  node.animate([{opacity:.25,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
}
const xy=(i,r)=>[Math.sin(i*Math.PI/5)*r,-Math.cos(i*Math.PI/5)*r]
const arc=(i,j,r)=>'M'+xy(i,r)+' A'+r+' '+r+' 0 0 1 '+xy(j,r)
for(const r of [132,145])draw(track,'circle',{r})
for(let i=0;i<120;i++)draw(track,'path',{d:'M'+xy(i/12,136)+'L'+xy(i/12,i%3?138:142)})
draw(cursor,'path',{d:arc(-.43,.43,145)})
draw(cursor,'circle',{cy:-145,r:4})
const nodes=keys.map((k,i)=>{
  draw(track,'path',{class:'arc',d:arc(i+.22,i+.78,178)})
  draw(track,'path',{class:'arrow',d:'M-4 -182L1 -178L-4 -174',transform:'rotate('+(i+.5)*36+')'})
  const b=html(wheel,'button','node')
  b.setAttribute('aria-label',stages[k][0])
  const [x,y]=xy(i,178)
  b.style.left=(50+x/5.4)+'%'
  b.style.top=(50+y/5.4)+'%'
  const svg=draw(b,'svg',{viewBox:'-17 -17 34 34','aria-hidden':true})
  draw(svg,'path',{d:icons[i]})
  const name=html(b,'span','',short[i])
  const [dx,dy]=xy(i,1)
  name.style.left=(50+dx*67)+'%'
  name.style.top=(50+dy*72)+'%'
  name.style.transform='translate('+(Math.abs(dx)<.1?-50:dx<0?-100:0)+'%,'+(Math.abs(dy)<.5?-50:dy<0?-100:0)+'%)'
  b.onclick=()=>go(i)
  b.onkeydown=e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return
    e.preventDefault()
    go(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))
    nodes[index].focus()
  }
  return b
})
// Small engravings illustrate the operation performed at each stage.
function illustrate(i){
  art.replaceChildren()
  const g=draw(art,'g',{transform:'translate(0 -29)'})
  const line=(d,cls='')=>draw(g,'path',{d,class:cls})
  const dot=(x,y,r=3,cls='')=>draw(g,'circle',{cx:x,cy:y,r,class:cls})
  if(i===0){
    for(let n=4;n>=0;n--){
      const y=n*10-20
      line('M-65 '+y+'l65 -26 65 26 -65 26Z',n===0?'gold':'paper')
      if(!n)for(let t=1;t<8;t++){
        const x=65*t/8,h=26*t/8
        line('M'+(-65+x)+' '+(y-h)+'l65 26 M'+(65-x)+' '+(y-h)+'l-65 26','fine')
      }
    }
  }else if(i===1){
    for(let n=0;n<3;n++){
      let x=-71
      for(const size of [[38,59,35],[67,25,40],[26,77,29]][n]){
        draw(g,'rect',{x,y:n*26-36,width:size,height:19,rx:4,class:x===-71&&n===1?'gold':'paper'})
        line('M'+(x+7)+' '+(n*26-26)+'h'+(size-14),'fine')
        x+=size+5
      }
    }
  }else if(i===2){
    const layers=[3,5,5,3].map((n,j)=>Array.from({length:n},(_,t)=>[j*42-63,(t-(n-1)/2)*21]))
    layers.slice(1).forEach((layer,j)=>layer.forEach(a=>layers[j].forEach(b=>line('M'+b+'L'+a,'fine'))))
    layers.flat().forEach(([x,y])=>dot(x,y,5,y===0?'gold':'paper'))
  }else if(i===3||i===4){
    for(let n=-2;n<=2;n++)line('M-67 '+n*19+'h134','fine')
    for(let n=0;n<5;n++)line('M-67 -40 Q-52 '+(28-n*10)+' -18 '+(27-n*6)+' T67 '+(40-n*9),'fine')
    line('M-67 -40Q-54 9 -20 11 T67 '+(i===3?28:40),'strong')
    if(i===4)line('M-10 -40V40','dashed')
  }else if(i===5||i===6){
    for(let n=0;n<2;n++){
      const x=n*74-67
      draw(g,'rect',{x,y:-39,width:60,height:78,rx:4,class:n?'gold':'paper'})
      for(let j=0;j<4;j++)line('M'+(x+10)+' '+(j*10-26)+'h'+(j%2?28:39),'fine')
      line('M'+(x+21)+' 20l6 6 13 -15',n?'strong':'fine')
    }
    if(i===5)line('M-70 3L69 -9','dashed')
  }else if(i===7){
    for(let j=0;j<3;j++){
      line(arc(j*10/3+.28,j*10/3+3,41),'strong')
      dot(...xy(j*10/3,41),6,'gold')
    }
    line('M-13 0l9 10 18 -22','strong')
  }else if(i===8){
    for(let n=-4;n<=4;n++)line('M-72 '+n*9+'C-5 '+n*9+' -18 0 30 0','fine')
    line('M-72 0H63m-10 -10l10 10 -10 10','strong')
    dot(21,0,6,'gold')
  }else{
    for(let n=0;n<5;n++)draw(g,'rect',{x:-66+n*28,y:35-[27,56,39,76,62][n],width:17,height:[27,56,39,76,62][n],class:n===3?'gold':'paper'})
    line('M-74 -13H74','dashed')
  }
  fade(art)
}
function connect(q){
  const g=$('.connections')
  g.replaceChildren()
  const route=q?path(q):[]
  nodes.forEach((b,i)=>{
    const hit=i!==index&&route.includes(keys[i])
    b.classList.toggle('related',hit)
    if(hit){
      const diff=(i-index+15)%10-5
      const d=diff>0?arc(index,i,154):arc(i,index,154)
      draw(g,'path',{d,pathLength:1})
      draw(g,'circle',{cx:xy(i,154)[0],cy:xy(i,154)[1],r:3})
    }
  })
}
function render(i){
  index=(i+10)%10
  const k=keys[index]
  angle+=(index-angle%10+15)%10-5
  cursor.style.transform='rotate('+angle*36+'deg)'
  nodes.forEach((b,n)=>b.setAttribute('aria-pressed',n===index))
  illustrate(index)
  $('.centre span').textContent='Stage '+String(index+1).padStart(2,'0')+' of 10'
  $('.centre strong').classList.toggle('long',[5,7].includes(index))
  $('.centre strong').textContent=stages[k][0]
  $('#stage').textContent=actions[index]
  $('#featured').replaceChildren()
  connect()
  for(const area of areaNames(k)){
    const group=html($('#featured'),'section','group')
    const h=html(group,'h3','')
    const all=html(h,'button','area',area)
    const pool=members(area)
    html(all,'span','',pool.length+' questions →')
    all.onclick=()=>browse([k],area)
    for(const q of pool.slice(0,2)){
      const b=html(group,'button','question',title(q))
      b.onmouseenter=b.onfocus=()=>connect(q)
      b.onmouseleave=b.onblur=()=>connect()
      b.onclick=()=>openQuestion(q)
    }
  }
  $('#stageList').textContent='All '+primary(k).length+' stage questions ↓'
  $('#stageList').onclick=e=>{e.preventDefault();browse([k])}
  fade($('#featured'))
}
function address(route,area){
  return location.pathname+(area?'?area='+slug(area):route.length?'?stage='+route.join(','):'')
}
function go(i){
  const k=keys[(i+10)%10]
  history.pushState(null,'',address([k]))
  render(i)
  reset([k])
}
function browse(route,area=''){
  history.pushState(null,'',address(route,area)+'#catalog')
  reset(route,area)
  $('#catalog').scrollIntoView()
}
$('#prev').onclick=()=>go(index-1)
$('#next').onclick=()=>go(index+1)
$('#all').onclick=e=>{e.preventDefault();browse([])}
const sources=[...document.querySelectorAll('.filters button')]
for(const area of areas.sort())select.add(new Option(area,area))
select.add(new Option('All research areas',''),0)
function reset(route,area=''){
  filter=area?[]:route
  select.value=area
  search.value=''
  collection='all'
  results()
}
function results(more=false){
  if(!more)limit=10
  const words=search.value.toLowerCase().trim().split(/\s+/)
  const pool=questions.filter(q=>(
    (!select.value||q.dataset.area===select.value)&&
    (filter.length!==1||stage(q)===filter[0])&&
    (filter.length!==2||filter.every(k=>path(q).includes(k)))&&
    words.every(w=>q.textContent.toLowerCase().includes(w))))
  const found=pool.filter(q=>collection==='all'||collection===q.dataset.collection)
  const visible=new Set(found.slice(0,limit))
  questions.forEach(q=>q.hidden=!visible.has(q))
  sources.forEach(b=>{
    const n=pool.filter(q=>b.dataset.type==='all'||b.dataset.type===q.dataset.collection).length
    b.querySelector('small').textContent=n
    b.setAttribute('aria-pressed',b.dataset.type===collection)
  })
  $('#more').hidden=found.length<=limit
  const name=filter.map(k=>stages[k][0]).join(' × ')
  $('[role=status]').textContent=(name?name+' · ':'')+found.length+(found.length===1?' question':' questions')
  $('#clear').hidden=!(name||select.value||search.value||collection!=='all')
}
const stage=q=>path(q)[0]
sources.forEach(b=>b.onclick=()=>{collection=b.dataset.type;results()})
search.oninput=()=>results()
select.onchange=()=>{
  const area=select.value
  filter=[]
  if(area)render(keys.indexOf(stage(members(area)[0])))
  history.replaceState(null,'',address([],area)+'#catalog')
  results()
}
$('#clear').onclick=()=>browse([])
$('#more').onclick=()=>{limit+=10;results(true)}
function copy(b,q){
  b.onclick=async e=>{
    e.preventDefault()
    const url=location.origin+location.pathname+'#'+q.id
    try{
      await navigator.clipboard.writeText(url)
      b.textContent='Copied'
      setTimeout(()=>b.textContent='Copy link',1800)
    }catch{window.prompt('Question link',url)}
  }
}
function openQuestion(q,push=true){
  if(push)history.pushState({brief:true},'',location.pathname+location.search+'#'+q.id)
  const article=$('article')
  article.replaceChildren()
  $('.bar span').textContent=q.dataset.area
  html(article,'h2','',title(q)).id='question'
  const brief=q.querySelector('.brief').cloneNode(true)
  const trail=brief.querySelector('.trail')
  trail.replaceChildren()
  for(const k of path(q)){
    const b=html(trail,'button','',stages[k][0]+' →')
    b.onclick=()=>{dialog.close();go(keys.indexOf(k));$('.explorer').scrollIntoView()}
  }
  const link=brief.querySelector('.links a')
  link.textContent='Copy link'
  copy(link,q)
  brief.querySelector('.links a:last-child').onclick=()=>dialog.close()
  article.append(brief)
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
function closeBrief(){
  dialog.close()
  if(history.state?.brief)history.back()
  else history.replaceState(null,'',location.pathname+location.search)
}
dialog.oncancel=e=>{e.preventDefault();closeBrief()}
$('.bar button').onclick=closeBrief
dialog.onclick=e=>{if(e.target===dialog)closeBrief()}
for(const q of questions){
  const link=q.querySelector('.links a')
  link.textContent='Copy link'
  copy(link,q)
  q.querySelector('.trail').replaceChildren(...path(q).map(k=>{
    const b=document.createElement('button')
    b.textContent=stages[k][0]+' →'
    b.onclick=()=>{go(keys.indexOf(k));$('.explorer').scrollIntoView()}
    return b
  }))
}
function restore(){
  const url=new URL(location)
  const area=areas.find(a=>slug(a)===url.searchParams.get('area'))
  const route=(url.searchParams.get('stage')||'').split(',').filter(k=>keys.includes(k)).slice(0,2)
  const q=questions.find(item=>item.id===location.hash.slice(1))
  const k=area?stage(members(area)[0]):route[0]||(q?stage(q):keys[0])
  render(keys.indexOf(k))
  reset(route,area)
  if(q)openQuestion(q,false)
  else if(dialog.open)dialog.close()
  if(location.hash==='#catalog'||location.hash==='#share')$(location.hash).scrollIntoView()
}
$('.tools').hidden=false
$('.explorer').hidden=false
window.addEventListener('popstate',restore)
restore()
