const tools = document.querySelector('.tools')
const buttons = [...tools.querySelectorAll('button')]
const questions = [...document.querySelectorAll('details')]
const search = tools.querySelector('input')
const clear = document.querySelector('#clear')
const message = document.querySelector('[role=status]')
const topic = tools.querySelector('select')
let kind
function switchList(type) {
  search.value = ''
  const values = questions.filter(p => (type==='all'||p.dataset.collection === type) && selection.every(k=>paths.get(p).includes(k))).map(p => p.dataset.kind)
  topic.replaceChildren(new Option(type === 'lab' ? 'All sources' : 'All topics', ''))
  for (const value of [...new Set(values)].sort()) topic.add(new Option(value,value))
  filter(type)
}
topic.onchange = () => filter(kind)
function filter(type) {
  kind = type
  const words = search.value.toLowerCase().trim().split(/\s+/)
  buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.type === kind))
  buttons.forEach(b=>{
    const n=questions.filter(q=>(b.dataset.type==='all'||q.dataset.collection===b.dataset.type)&&selection.every(k=>paths.get(q).includes(k))).length
    b.querySelector('small').textContent=n
    b.disabled=!n
  })
  let count = 0
  for (const item of questions) {
    const text = item.textContent.toLowerCase()
    item.hidden = !selection.every(k=>paths.get(item).includes(k)) || (kind!=='all' && item.dataset.collection !== kind) || (topic.value && item.dataset.kind !== topic.value) || !words.every(w => text.includes(w))
    if (!item.hidden) count++
    if (item.hidden && location.hash === '#' + item.id) history.replaceState(null,'',location.pathname+location.search)
  }
  clear.hidden = count > 0
  message.textContent = !count ? 'No matching questions.' : search.value ? count + (count === 1 ? ' match' : ' matches') : ''
}
tools.hidden = false
buttons.forEach(b => b.onclick = () => switchList(b.dataset.type))
search.oninput = () => filter(kind)
clear.onclick = () => {switchList(kind); search.focus()}
function reveal() {
  const item = document.getElementById(location.hash.slice(1))
  if (!item || item.tagName !== 'DETAILS') return
  if (item.hidden) select([],false)
  show(item)
  item.open = true
  item.scrollIntoView()
}
const stages = JSON.parse(document.querySelector('#stages').textContent)
const keys = Object.keys(stages)
const atlas = document.querySelector('.atlas')
const plot = atlas.querySelector('.plot')
const svg = plot.querySelector('svg')
const insight = atlas.querySelector('.insight')
const reset = atlas.querySelector('#reset')
const paths = new Map(questions.map(q => [q, q.dataset.path.split(' ')]))
const mobile = matchMedia('(max-width:850px)')
let selection = []
const matching = route => questions.filter(q => route.every(k => paths.get(q).includes(k)))
const palette = ['#ac542a','#996e20','#28648b','#654d90','#b5485a','#147572','#425285']
const NS = svg.namespaceURI
const draw = (parent,name,attrs) => {
  const el=document.createElementNS(NS,name)
  for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v)
  parent.append(el)
  return el
}
const tau = Math.PI*2
const step = tau/keys.length
const angle = i => i*step-Math.PI/2
const point = (a,r) => [320+r*Math.cos(a),287+r*Math.sin(a)]
const polar = (i,r) => point(angle(i),r).join(',')
const color = k => palette[keys.indexOf(k)]
const titleOf = q=>q.querySelector('.title').textContent
svg.setAttribute('viewBox','0 0 640 574')
svg.removeAttribute('aria-hidden')
svg.setAttribute('role','group')
svg.setAttribute('aria-label','Research connections by model development stage')
function activate(node,label,run){
  node.setAttribute('tabindex','0')
  node.setAttribute('role','button')
  node.setAttribute('aria-label',label)
  const hint=plot.querySelector('output')
  node.onpointermove=e=>{
    if(e.pointerType==='touch')return
    const box=plot.getBoundingClientRect()
    hint.textContent=label
    hint.hidden=false
    hint.style.left=Math.max(0,Math.min(box.width-hint.offsetWidth,e.clientX-box.x+12))+'px'
    hint.style.top=(e.clientY-box.y-hint.offsetHeight-16)+'px'
  }
  node.onpointerleave=()=>hint.hidden=true
  node.onclick=()=>{hint.hidden=true;run()}
  node.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();run()}
  }

}
const defs=draw(svg,'defs',{})
const grid=draw(svg,'g',{'pointer-events':'none',stroke:'#9d7f4b',fill:'none'})
for(const r of [66,125,179,211,228])draw(grid,'circle',{cx:320,cy:287,r,opacity:.32,'stroke-dasharray':r===228?'1 4':'none','stroke-width':.8})
for(let i=0;i<140;i++)draw(grid,'path',{d:'M'+polar(i/20,212)+'L'+polar(i/20,i%5?216:223),opacity:.58})
const bands=draw(svg,'g',{})
const arcs=[]
// Allocate a separate port on each stage for every shared group of questions.
function port(i,j){
  const neighbors=keys.map((_,n)=>(i+7-n)%7).filter(n=>n!==i&&matching([keys[i],keys[n]]).length)
  const weights=neighbors.map(n=>Math.sqrt(matching([keys[i],keys[n]]).length))
  const sum=list=>list.reduce((a,b)=>a+b,0)
  const n=neighbors.indexOf(j)
  const start=i-.42+.84*sum(weights.slice(0,n))/sum(weights)
  return [start+.008,start+.84*weights[n]/sum(weights)-.008]
}
keys.forEach((a,i)=>keys.slice(i+1).forEach(b=>{
  const j=keys.indexOf(b),pair=[a,b],count=matching(pair).length
  if(!count)return
  const [u,v]=port(i,j),[w,x]=port(j,i)
  const grad=draw(defs,'linearGradient',{id:'g'+i+j,gradientUnits:'userSpaceOnUse',x1:point(angle(i),178)[0],y1:point(angle(i),178)[1],x2:point(angle(j),178)[0],y2:point(angle(j),178)[1]})
  ;[a,b].forEach((k,n)=>draw(grad,'stop',{offset:n,'stop-color':color(k)}))
  const paint='url(#g'+i+j+')'
  const path=draw(bands,'path',{d:'M'+polar(u,178)+' A178 178 0 0 1 '+polar(v,178)+' Q320,287 '+polar(w,178)+' A178 178 0 0 1 '+polar(x,178)+' Q320,287 '+polar(u,178),fill:paint,stroke:paint,'stroke-width':1.2})
  activate(path,stages[a][0]+' × '+stages[b][0]+', '+count+' shared',()=>select(pair))
  path.onmouseenter=path.onfocus=()=>highlight(pair)
  path.onmouseleave=path.onblur=()=>highlight(selection)
  arcs.push({path,pair})
}))
const dots=keys.map((k,i)=>{
  const group=draw(svg,'g',{class:'sector',color:color(k)})
  const total=matching([k]).length
  activate(group,stages[k][0]+', '+total+' questions',()=>select(selection.length===1&&selection[0]===k?[]:[k]))
  const d='M'+polar(i-.456,186)+' A186 186 0 0 1 '+polar(i+.456,186)
  draw(group,'path',{d,stroke:'currentColor','stroke-width':12,fill:'none'})
  draw(group,'path',{d,stroke:'transparent','stroke-width':28,fill:'none'})
  const [x,y]=point(angle(i),i===2||i===5?235:246)
  const anchor=i===0?'middle':i<4?'start':'end'
  const label=draw(group,'text',{x,y:y-3,'text-anchor':anchor,fill:'currentColor'})
  const names=['Data','Tokens','Pre-training','Fine-tuning','Preferences','Inference','Evaluation']
  label.textContent=names[i]
  draw(group,'text',{x,y:y+17,'text-anchor':anchor,class:'total'}).textContent=(i===4?'& RL · ':'')+total
  group.onmouseenter=group.onfocus=()=>highlight([k])
  group.onmouseleave=group.onblur=()=>highlight(selection)
  return group
})
const stars=questions.map(q=>{
  const k=paths.get(q)[0]
  const set=questions.filter(t=>paths.get(t)[0]===k)
  const i=keys.indexOf(k)+.84*((set.indexOf(q)+.5)/set.length-.5)
  const [cx,cy]=point(angle(i),204)
  const group=draw(svg,'g',{class:'star',color:color(k)})
  draw(group,'circle',{cx,cy,r:10,fill:'transparent'})
  draw(group,'circle',{cx,cy,r:5,stroke:'currentColor',fill:'var(--paper)','stroke-width':2})
  activate(group,titleOf(q),()=>{if(!matching(selection).includes(q))select([]);show(q)})
  return group
})
function highlight(route){
  for(const {path,pair} of arcs){
    const lit=route.every(k=>pair.includes(k))
    path.style.opacity=!route.length ? (path.classList.contains('trace') ? .72 : .24) : lit ? .68 : .05
  }
  dots.forEach((d,i)=>d.classList.toggle('lit',route.includes(keys[i])))
}
const panel=document.querySelector('.panel')
const prev=panel.querySelector('.prev'), next=panel.querySelector('.next')
function show(q){
  const group=matching(selection)
  const pos=group.indexOf(q)
  const route=paths.get(q)
  stars.forEach((el,i)=>el.classList.toggle('current',questions[i]===q))
  panel.querySelector('small').textContent='Question '+String(pos+1).padStart(2,'0')+' / '+group.length
  panel.querySelector('h3').textContent=titleOf(q)
  panel.querySelector('.desc').textContent=q.querySelector('.stakes')?.textContent||q.querySelector('.brief h2 + p').textContent
  panel.querySelector('a').href='#'+q.id
  const trail=panel.querySelector('.route')
  trail.replaceChildren()
  for (const k of route){
    const b=document.createElement('button')
    b.style.color=color(k)
    b.textContent=stages[k][0]
    b.onclick=()=>{select([k]);show(q)}
    trail.append(b)
  }
  prev.disabled=next.disabled=group.length===1
  prev.onclick=()=>show(group[(pos+group.length-1)%group.length])
  next.onclick=()=>show(group[(pos+1)%group.length])
  for(const {path,pair} of arcs)path.classList.toggle('trace',pair.every(k=>route.includes(k)))
  highlight(selection)
}
function select(route, update=true){
  selection = route
  if(update) history.pushState(null,'',location.pathname+(route.length?'?stage='+route.join(','):''))
  highlight(route)
  show(matching(route)[0])
  dots.forEach((b,i) => b.setAttribute('aria-pressed',route.includes(keys[i])))
  reset.textContent = route.length ? 'Clear selection' : questions.length+' questions'
  reset.disabled = !route.length
  const count = matching(route).length
  const title = route.map(k=>stages[k][0]).join(' × ')
  insight.replaceChildren()
  const line = document.createElement('p')
  line.textContent = route.length ? title+' · '+count+(count===1?' question':' questions') : 'Where would you start?'
  insight.append(line)
  const desc = document.createElement('span')
  desc.textContent = route.length ? stages[route[0]][1] : 'Try a connection between two stages.'
  if (route.length < 2) insight.append(desc)
  const related = route.length===0 ? [['data','base'],['base','align'],['tokens','inference']] :
    route.length===1 ? keys.filter(k=>!route.includes(k)).map(k=>[...route,k]) : route.map(k=>[k])
  for(const pair of related){
    const total = matching(pair).length
    if(!total) continue
    const btn=document.createElement('button')
    btn.textContent=(route.length===1 ? pair.slice(-1) : pair).map(k=>stages[k][0]).join(' × ')+' ('+total+')'
    btn.onclick=()=>select(pair)
    btn.onmouseenter=btn.onfocus=()=>highlight(pair)
    btn.onmouseleave=btn.onblur=()=>highlight(selection)
    insight.append(btn)
  }
  if(route.length){
    const jump=document.createElement('a')
    jump.href='#catalog'
    jump.textContent='See questions ↓'
    insight.append(jump)
  }
  switchList('all')
  if(update && mobile.matches) panel.scrollIntoView({block:'nearest'})
}
reset.onclick=()=>select([])
atlas.hidden=false

function restore(){
  const route = [...new Set((new URLSearchParams(location.search).get('stage')||'').split(',').filter(k=>keys.includes(k)))].slice(0,2)
  select(matching(route).length ? route : [],false)
  reveal()
}
window.addEventListener('popstate',restore)
window.addEventListener('hashchange',reveal)

restore()
for (const item of questions) {
  item.ontoggle = () => {
    if (!item.open && location.hash === '#' + item.id) history.replaceState(null,'',location.pathname+location.search)
  }
  const link = item.querySelector('.links a')
  if (navigator.clipboard) {
    link.textContent = 'Copy question link'
    link.onclick = async e => {
      e.preventDefault()
      try {
        await navigator.clipboard.writeText(link.href)
        link.textContent = 'Link copied'
        setTimeout(() => link.textContent = 'Copy question link', 2000)
      } catch {location.hash = item.id}
    }
  }
}
