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
  const values = questions.filter(p => (type==='all'||p.dataset.collection === type) && (!chosenArea||p.dataset.area===chosenArea) && selection.every(k=>paths.get(p).includes(k))).map(p => p.dataset.kind)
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
    const n=questions.filter(q=>(b.dataset.type==='all'||q.dataset.collection===b.dataset.type)&&(!chosenArea||q.dataset.area===chosenArea)&&selection.every(k=>paths.get(q).includes(k))).length
    b.querySelector('small').textContent=n
    b.disabled=!n
  })
  let count = 0
  for (const item of questions) {
    const text = (item.textContent+' '+item.dataset.kind).toLowerCase()
    item.hidden = (chosenArea && item.dataset.area!==chosenArea) || !selection.every(k=>paths.get(item).includes(k)) || (kind!=='all' && item.dataset.collection !== kind) || (topic.value && item.dataset.kind !== topic.value) || !words.every(w => text.includes(w))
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
  if (item.hidden) {
    if (!matching(selection).includes(item)) {history.replaceState(null,'',location.pathname+location.hash);select([],false)}
    else switchList('all')
  }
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
const allMatching = route => questions.filter(q => route.every(k => paths.get(q).includes(k)))
const matching = route => allMatching(route).filter(q=>!chosenArea||q.dataset.area===chosenArea)
const palette = ['#955324','#995c27','#8c5830','#355e84','#365781','#6c4976','#79496b','#884762','#28626d','#235868']
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function enter(node, distance=5){
  if(reduced.matches) return
  node.getAnimations().forEach(a=>a.cancel())
  node.animate([{opacity:.55,transform:'translateY('+distance+'px)'},{opacity:1,transform:'none'}],
    {duration:280,easing:'cubic-bezier(.2,.7,.25,1)'})
}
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
svg.setAttribute('viewBox','-5 -9 650 592')
svg.removeAttribute('aria-hidden')
svg.setAttribute('role','group')
svg.setAttribute('aria-label','Research connections by model development stage')
function activate(node,label,run){
  node.setAttribute('tabindex','0')
  node.setAttribute('role','button')
  node.setAttribute('aria-label',label)
  const hint=plot.querySelector('output')
  node.onpointermove=e=>{
    if(e.pointerType==='touch'||node.classList.contains('sector'))return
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
for(const r of [193,214,224])draw(grid,'circle',{cx:320,cy:287,r,opacity:.43,'stroke-width':.75})
for(let i=0;i<200;i++){
  const t=i/20
  draw(grid,'path',{d:'M'+polar(t,214)+'L'+polar(t,i%5?218:224),opacity:i%5?.4:.85})
}
const bands=draw(svg,'g',{class:'bands'})
const arcs=[]
// Allocate a separate port on each stage for every shared group of questions.
function port(i,j){
  const neighbors=keys.map((_,n)=>(i+keys.length-n)%keys.length).filter(n=>n!==i&&allMatching([keys[i],keys[n]]).length)
  const weights=neighbors.map(n=>Math.sqrt(allMatching([keys[i],keys[n]]).length))
  const sum=list=>list.reduce((a,b)=>a+b,0)
  const n=neighbors.indexOf(j)
  const start=i-.42+.84*sum(weights.slice(0,n))/sum(weights)
  return [start+.008,start+.84*weights[n]/sum(weights)-.008]
}
keys.forEach((a,i)=>keys.slice(i+1).forEach(b=>{
  const j=keys.indexOf(b),pair=[a,b],count=allMatching(pair).length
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
const names=['Data','Tokens','Design','Pre-training','Mid-training','Fine-tuning','Preferences','RL','Inference','Evaluation']
const handoffs=[
  'Collect and filter source material. Evaluation failures from the previous run help decide what to collect next.',
  'Turn text, images or audio into units the model can process. Check coverage and cost before fixing the input format.',
  'Choose how the model stores information and moves it between layers. Prototype the design before scaling up.',
  'Train the base model on broad data. Watch the learning curves and keep checkpoints for later comparisons.',
  'Refine the base with targeted data and longer sequences. Check which earlier abilities survive.',
  'Teach the model how to respond using demonstrations. Generate candidate answers for people to compare.',
  'Collect rankings and train on preferred answers. Decide which behaviors can also be scored automatically.',
  'Let the model practice against rewards. Check for shortcuts before using the policy in an application.',
  'Set the context, tools and compute budget. Record where real tasks expose limits in the trained model.',
  'Test throughout training. Turn failures into fresh examples for the next run and reserve unseen cases to verify progress.'
]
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
const process=draw(svg,'g',{class:'process'})
const hub=draw(process,'g',{'pointer-events':'none'})
const dial=draw(defs,'radialGradient',{id:'dial'})
for(const [offset,c] of [[0,'#fffef9'],[.82,'#fcf8ed'],[1,'#eee2ca']]){
  draw(dial,'stop',{offset,'stop-color':c})
}
const ink=draw(defs,'linearGradient',{id:'ink',x1:0,x2:1,y1:0,y2:1})
draw(ink,'stop',{offset:0,'stop-color':'#30495e'})
draw(ink,'stop',{offset:1,'stop-color':'#122334'})
draw(hub,'circle',{cx:320,cy:287,r:99,fill:'url(#dial)',stroke:'#cdb88e'})
for(let i=0;i<100;i++){
  draw(hub,'path',{d:'M'+polar(i/10,102)+'L'+polar(i/10,i%5?106:111),stroke:'#a18045',opacity:i%5?.48:.95})
}
const needle=draw(hub,'g',{class:'needle'})
draw(needle,'path',{d:'M'+polar(-.39,110)+'A110 110 0 0 1 '+polar(.39,110),fill:'none',stroke:'#aa7330','stroke-width':2})
draw(needle,'path',{d:'M320 171l5 8-5 8-5-8Z',fill:'#986025',stroke:'#fff8e6'})
draw(needle,'path',{d:'M'+polar(-.41,224)+'A224 224 0 0 1 '+polar(.41,224),fill:'none',stroke:'#9d722c','stroke-width':1.9,'stroke-linecap':'round'})
draw(needle,'circle',{cx:320,cy:63,r:3.5,fill:'#a57832',stroke:'#fff8e6','stroke-width':1.5})
let bearing=0
const center=draw(hub,'g',{})
for(let n=0;n<6;n++) draw(center,'ellipse',{cx:320,cy:233,rx:14,ry:6,transform:'rotate('+n*30+' 320 233)',stroke:'#ae803b',fill:'none','stroke-width':.8})
function hubLabel(y,size,face){
  return draw(center,'text',{x:320,y,'text-anchor':'middle',fill:'#3c3327','font-size':size,'font-family':'var(--'+face+')'})
}
const hubPhase=hubLabel(269,11,'sans'),hubName=hubLabel(303,26,'serif'),hubCount=hubLabel(335,14,'sans')
hubPhase.setAttribute('letter-spacing','1.65')
hubPhase.setAttribute('fill','#855d2a')
draw(center,'path',{d:'M303 351h34',stroke:'#bf9b61'})
const dots=keys.map((k,i)=>{
  const group=draw(process,'g',{class:'sector',color:color(k)})
  const total=allMatching([k]).length
  activate(group,stages[k][0]+', '+total+' questions',()=>select(selection.length===1&&selection[0]===k?[]:[k]))
  draw(group,'path',{d:'M'+polar(i-.45,184)+' A184 184 0 0 1 '+polar(i+.45,184),stroke:'currentColor','stroke-width':9,fill:'none',class:'rim'})
  const d='M'+polar(i-.485,118)+' A118 118 0 0 1 '+polar(i+.348,118)+' L'+polar(i+.474,152)+' L'+polar(i+.348,187)+' A187 187 0 0 0 '+polar(i-.485,187)+' L'+polar(i-.36,152)+'Z'
  const tile=draw(group,'g',{class:'tile'})
  tile.style.setProperty('--wait',i*32+'ms')
  tile.style.setProperty('--dx',Math.cos(angle(i))*4+'px')
  tile.style.setProperty('--dy',Math.sin(angle(i))*4+'px')
  draw(tile,'path',{d,fill:'currentColor',class:'blade'})
  draw(tile,'path',{d,fill:'url(#ink)',class:'enamel'})
  const [ix,iy]=point(angle(i),152)
  draw(tile,'path',{d:icons[i],transform:'translate('+ix+','+iy+') scale(1.05)',fill:'none',stroke:'currentColor','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round',class:'icon'})
  const [x,y]=point(angle(i),[2,3,7,8].includes(i)?277:253)
  const label=draw(group,'text',{x,y:y+11,'text-anchor':'middle',class:'stage-name'})
  label.textContent=['Data','Tokens','Architecture','Pre-training','Mid-training','Fine-tuning','Preferences','RL','Inference','Evaluation'][i]
  draw(group,'text',{x,y:y-10,'text-anchor':'middle',class:'total'}).textContent=String(i+1).padStart(2,'0')
  const onActivate=group.onkeydown
  group.onkeydown=e=>{
    if(['ArrowRight','ArrowDown','ArrowUp','ArrowLeft'].includes(e.key)){
      e.preventDefault()
      dots[(i+keys.length+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))%keys.length].focus()
    }else onActivate(e)
  }
  group.onpointerenter=e=>{if(e.pointerType==='mouse')highlight([k])}
  group.onfocus=()=>highlight([k])
  group.onpointerleave=group.onblur=()=>highlight(selection)
  return group
})
const modeButtons=[document.querySelector('#loop'),document.querySelector('#network')]
function setMode(network){
  document.querySelector('#introText').textContent='Explore 20 research areas and 100 questions across the training loop.'
  atlas.classList.remove('overview')
  document.querySelector('#overview').setAttribute('aria-pressed','false')
  atlas.classList.toggle('network',network)
  modeButtons.forEach((b,i)=>b.setAttribute('aria-pressed',Boolean(i)===network))
  atlas.querySelector('.legend').textContent=network?'Select a ribbon to see questions shared by two stages. The dots mark individual questions at their primary stage.':'Start at Data and follow the loop clockwise. Select a stage to filter the collection or a dot to read a question.'
}
modeButtons[0].onclick=()=>setMode(false)
modeButtons[1].onclick=()=>setMode(true)
setMode(false)
const stars=questions.map(q=>{
  const k=paths.get(q)[0]
  const set=questions.filter(t=>paths.get(t)[0]===k)
  const i=keys.indexOf(k)+.84*((set.indexOf(q)+.5)/set.length-.5)
  const [cx,cy]=point(angle(i),204)
  const group=draw(svg,'g',{class:'star',color:color(k)})
  draw(group,'circle',{cx,cy,r:5,fill:'transparent'})
  draw(group,'circle',{cx,cy,r:6,class:'halo',stroke:'currentColor',fill:'none'})
  draw(group,'circle',{cx,cy,r:2.8,stroke:'currentColor',fill:'var(--paper)','stroke-width':1.25})
  activate(group,titleOf(q),()=>{if(selection.length && !matching(selection).includes(q))select([]);show(q);if(mobile.matches)panel.scrollIntoView({block:'nearest'})})
  return group
})
let current=keys[0]
function highlight(route){
  const k=route[0]||current
  const i=keys.indexOf(k)
  const half=keys.length/2
  const delta=(i-bearing%keys.length+keys.length+half)%keys.length-half
  if(delta){
    bearing+=delta
    needle.style.transform='rotate('+bearing*360/keys.length+'deg)'
    enter(center,3)
  }
  hubPhase.textContent=['PREPARATION','PREPARATION','DESIGN','PRE-TRAIN','REFINE','POST-TRAIN','POST-TRAIN','POST-TRAIN','SERVE','FEEDBACK'][i]
  hubName.textContent=i===2?'Architecture':names[i]
  hubName.setAttribute('font-size',hubName.textContent.length>9?22:27)
  hubCount.textContent=allMatching([k]).length+' questions'
  dots.forEach((dot,n)=>dot.classList.toggle('active',n===i))
  for(const {path,pair} of arcs){
    const lit=route.every(k=>pair.includes(k))
    path.style.opacity=!route.length ? (path.classList.contains('trace') ? .72 : .24) : lit ? .68 : .05
  }
  dots.forEach((d,i)=>d.classList.toggle('lit',route.includes(keys[i])))
}
const panel=document.querySelector('.panel')
const prev=panel.querySelector('.prev'), next=panel.querySelector('.next')
function show(q){
  const group=matching(selection).sort((a,b)=>Number(paths.get(b)[0]===selection[0])-Number(paths.get(a)[0]===selection[0]))
  const pos=group.indexOf(q)
  const route=paths.get(q)
  current=selection[0]||route[0]
  const index=keys.indexOf(current)
  if(panel.dataset.question && panel.dataset.question!==q.id)enter(panel.querySelector('[aria-live]'))
  panel.dataset.question=q.id
  document.querySelector('#step').textContent=String(index+1).padStart(2,'0')+' · '+stages[current][0]
  document.querySelector('.handoff').textContent=handoffs[index]
  stars.forEach((el,i)=>el.style.opacity=group.includes(questions[i])?1:.2)
  stars.forEach((el,i)=>el.classList.toggle('current',questions[i]===q))
  panel.querySelector('small').textContent='Question '+String(pos+1).padStart(2,'0')+' / '+group.length
  panel.querySelector('h3').textContent=titleOf(q)
  panel.querySelector('.desc').textContent=q.querySelector('.stakes')?.textContent||q.querySelector('.brief h2 + p').textContent
  panel.querySelector('a').href='#'+q.id
  panel.querySelector('a').onclick=()=>{if(q.hidden)switchList('all');q.open=true}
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
  paintOverview()
}
function select(route, update=true, area=''){
  chosenArea=area
  sectionTitle.textContent=area||route.map(k=>stages[k][0]).join(' × ')||'Research questions'
  document.querySelector('.note').hidden=Boolean(route.length)
  selection = route
  if(update) history.pushState(null,'',location.pathname+(area?'?area='+slug(area):route.length?'?stage='+route.join(','):''))
  highlight(route)
  const pool=matching(route)
  show(pool.find(q=>paths.get(q)[0]===route[0])||pool[0])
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
  const related = route.length===0 ? [['data','base'],['base','rl'],['tokens','inference']] :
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
  if(update && !atlas.classList.contains('overview') && mobile.matches && !panel.contains(document.activeElement)) panel.scrollIntoView({block:'nearest'})
}
for(const [id,delta] of [['back',-1],['forward',1]]){
  document.getElementById(id).onclick=()=>select([keys[(keys.indexOf(current)+delta+keys.length)%keys.length]])
}
document.querySelector('#step').onclick=()=>select([current])
reset.onclick=()=>select([])
atlas.hidden=false

const overview=document.querySelector('#overview')
const spread=atlas.querySelector('.spread')
const topics=atlas.querySelector('.topics')
const branches=atlas.querySelector('.branches')
const spotlight=atlas.querySelector('.spotlight')
const pop=make(spread,'div','dotPreview')
pop.hidden=true
function tooltip(el,q){
  if(overviewNarrow.matches)return
  pop.textContent=titleOf(q)
  pop.hidden=false
  const box=el.getBoundingClientRect(), parent=spread.getBoundingClientRect()
  pop.style.top=(box.top-parent.top-pop.offsetHeight-3)+'px'
  pop.style.left=Math.max(0,Math.min(parent.width-pop.offsetWidth,box.left-parent.left-pop.offsetWidth/2+5))+'px'
}
const sectionTitle=document.querySelector('.listTitle')
const areas=[...new Set(questions.map(q=>q.dataset.area))]
const members = area => questions.filter(q=>q.dataset.area===area)
const stageOf = q=>paths.get(q)[0]
const slug = area=>area.toLowerCase().replace(/[^a-z]+/g,'-')
let chosenArea=''
const areaGroups=[]
const wires=[]
const overviewNarrow=matchMedia('(max-width:980px)')
function make(parent,tag,cls,label){
  const node=document.createElement(tag)
  node.className=cls
  if(label)node.textContent=label
  parent.append(node)
  return node
}
const caption=make(spotlight,'div','caption')
const example=make(spotlight,'a','example')
const readArea=make(spotlight,'a','readArea')
readArea.href='#catalog'
function preview(q){
  const area=q.dataset.area
  caption.textContent=area+' · '+members(area).length+' questions'
  example.textContent=titleOf(q)+' ↗'
  example.href='#'+q.id
  example.onclick=()=>{if(q.hidden)select([]);q.open=true}
  readArea.textContent=chosenArea?'See this area ↓':'Explore this area ↓'
  readArea.onclick=e=>{
    e.preventDefault()
    select([stageOf(q)],true,area)
    document.querySelector('#catalog').scrollIntoView()
  }
}
function light(pool){
  const primary=stageOf(pool[0])
  const linked=new Set(pool.flatMap(q=>paths.get(q)))
  dots.forEach((g,i)=>g.classList.toggle('related',linked.has(keys[i])&&keys[i]!==primary))
  areaGroups.forEach(({node,stage})=>node.classList.toggle('direct',stage===primary))
  wires.forEach(({path,stage})=>{
    path.classList.toggle('hot',stage===primary)
    path.classList.toggle('linked',linked.has(stage)&&stage!==primary)
  })
  highlight([primary])
}
function paintOverview(){
  if(!atlas.classList.contains('overview'))return
  const pool=matching(selection)
  let q=questions.find(item=>item.id===panel.dataset.question)
  if(!pool.includes(q))q=pool[0]
  preview(q)
  const focus=selection[0]||stageOf(q)
  areaGroups.forEach(({node,stage})=>{
    node.classList.toggle('visible',stage===focus)
    node.querySelectorAll('.topic').forEach(b=>b.setAttribute('aria-pressed',b.dataset.name===chosenArea))
  })
  for(const btn of topics.querySelectorAll('.seed')){
    const picked=btn.dataset.id===q.id
    btn.classList.toggle('picked',picked)
    btn.classList.toggle('outside',!pool.includes(document.getElementById(btn.dataset.id)))
  }
  light(chosenArea?members(chosenArea):[q])
  highlight([focus])
  readArea.textContent=selection.length?'See '+pool.length+' questions ↓':'Explore this area ↓'
  if(selection.length)readArea.onclick=null
}
function geometry(){
  if(!atlas.classList.contains('overview')) return
  const intro=overviewNarrow.matches ? 'Choose a stage to see its research areas. Tap a dot to explore a question.' : 'Explore 20 research areas. Each dot represents one question. Dashed lines show the other stages it touches.'
  const heading=document.querySelector('#introText')
  if(heading.textContent!==intro)heading.textContent=intro
  if(overviewNarrow.matches)return
  const bounds=spread.getBoundingClientRect()
  const transform=svg.getScreenCTM()
  if(!transform)return
  for(const {node,path,stage,pin} of wires){
    const box=node.getBoundingClientRect()
    const i=keys.indexOf(stage)
    const right=i<5
    const [x,y]=point(angle(i),197)
    const start=new DOMPoint(x,y).matrixTransform(transform)
    const sx=start.x-bounds.left,sy=start.y-bounds.top
    const ex=(right?box.left:box.right)-bounds.left,ey=box.top-bounds.top+box.height/2
    const bend=(ex-sx)*.58
    pin.setAttribute('cx',sx)
    pin.setAttribute('cy',sy)
    path.setAttribute('d','M'+sx+','+sy+' C'+(sx+bend)+','+sy+' '+(ex-bend*.38)+','+ey+' '+ex+','+ey)
  }
}
keys.forEach((k,i)=>{
  const right=i<5
  const node=make(topics,'div','cluster '+(right?'east':'west'))
  areaGroups.push({stage:k,node})
  node.style.setProperty('--tone',color(k))
  node.style.setProperty('--row',(right?i:9-i)+1)
  const header=make(node,'button','groupTitle',String(i+1).padStart(2,'0')+'   '+stages[k][0])
  header.onclick=()=>select([k])
  const path=draw(branches,'path',{stroke:color(k),fill:'none'})
  const pin=draw(branches,'circle',{r:3,fill:color(k)})
  wires.push({node,path,stage:k,pin})
  for(const area of areas.filter(a=>stageOf(members(a)[0])===k)){
    const row=make(node,'div','areaRow')
    const pool=members(area)
    const button=make(row,'button','topic',area)
    button.dataset.name=area
    button.setAttribute('aria-label',area+', '+pool.length+' questions')
    button.onclick=()=>{
      select([k],true,chosenArea===area?'':area)
      spotlight.scrollIntoView({block:'nearest'})
    }
    button.onfocus=button.onmouseenter=()=>{light(pool);preview(pool[0])}
    button.onblur=button.onmouseleave=paintOverview
    const seeds=make(row,'div','seeds')
    for(const q of pool){
      const seed=make(seeds,'button','seed')
      seed.dataset.id=q.id
      seed.setAttribute('aria-label',titleOf(q))
      seed.onmouseenter=seed.onfocus=()=>{light([q]);preview(q);tooltip(seed,q)}
      seed.onmouseleave=seed.onblur=()=>{pop.hidden=true;paintOverview()}
      seed.onclick=()=>{
        pop.hidden=true
        select([k],true,area)
        show(q)
        spotlight.scrollIntoView({block:'nearest'})
      }
    }
  }
})
new ResizeObserver(geometry).observe(spread)
function openMap(){
  atlas.classList.remove('network')
  atlas.classList.add('overview')
  overview.setAttribute('aria-pressed','true')
  modeButtons.forEach(b=>b.setAttribute('aria-pressed','false'))
  paintOverview()
  geometry()
}
overview.onclick=openMap

function restore(){
  const area=areas.find(a=>slug(a)===new URLSearchParams(location.search).get('area'))

  const route = [...new Set((new URLSearchParams(location.search).get('stage')||'').split(',').filter(k=>keys.includes(k)))].slice(0,2)
  if(route.length===2)setMode(true)

  if(area)select([stageOf(members(area)[0])],false,area)
  else select(allMatching(route).length ? route : [],false)
  if(area)openMap()
  reveal()
}
window.addEventListener('popstate',restore)
window.addEventListener('hashchange',reveal)

restore()
if(selection.length<2)openMap()
for (const item of questions) {
  item.ontoggle = () => {
    if(item.open && !item.hidden)show(item)
    if (!item.open && location.hash === '#' + item.id) history.replaceState(null,'',location.pathname+location.search)
  }
  const link = item.querySelector('.links a')
  if (navigator.clipboard) {
    link.textContent = 'Copy question link'
    link.onclick = async e => {
      e.preventDefault()
      try {
        await navigator.clipboard.writeText(location.origin+location.pathname+link.hash)
        link.textContent = 'Link copied'
        setTimeout(() => link.textContent = 'Copy question link', 2000)
      } catch {location.hash = item.id}
    }
  }
}
