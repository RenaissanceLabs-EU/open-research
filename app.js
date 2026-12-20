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
const mobile = matchMedia('(max-width:760px)')
let selection = []
const matching = route => questions.filter(q => route.every(k => paths.get(q).includes(k)))
const dots = keys.map((k,i) => {
  const button = document.createElement('button')
  button.className = 'station'
  button.style.setProperty('--pos', ((i+.5)*100/keys.length)+'%')
  button.innerHTML = '<strong>'+matching([k]).length+'</strong><span>'+stages[k][0]+'</span>'
  button.onclick = () => select(selection.length===1 && selection[0]===k ? [] : [k])
  plot.append(button)
  return button
})
const arcs = []
keys.forEach((a,i) => keys.slice(i+1).forEach(b => {
  const count = matching([a,b]).length
  if (!count) return
  const path = document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('stroke-width',1+Math.sqrt(count)*1.5)
  const tooltip = document.createElementNS(svg.namespaceURI,'title')
  tooltip.textContent = stages[a][0]+' × '+stages[b][0]+' · '+count+(count===1?' question':' questions')
  path.append(tooltip)
  path.onclick = () => select([a,b])
  path.onmouseenter = () => highlight([a,b])
  path.onmouseleave = () => highlight(selection)
  svg.append(path)
  arcs.push({path, pair:[a,b]})
}))
function layout(){
  const vertical = mobile.matches
  const step = (vertical ? plot.clientHeight : plot.clientWidth)/keys.length
  for(const {path,pair} of arcs){
    const [a,b]=pair.map(k => (keys.indexOf(k)+.5)*step)
    const lift = (vertical ? plot.clientWidth-180 : 183)*Math.pow((b-a)/(step*6),.75)
    path.setAttribute('d',vertical ?
      'M151 '+a+' c'+lift+' 0 '+lift+' '+(b-a)+' 0 '+(b-a) :
      'M'+a+' 157 c0 -'+lift+' '+(b-a)+' -'+lift+' '+(b-a)+' 0')
  }
}
function highlight(route){
  for(const {path,pair} of arcs){
    const lit = route.every(k => pair.includes(k))
    path.style.opacity = !route.length ? .49 : lit ? .98 : .09
    path.style.stroke = route.length && lit ? '#875b20' : '#bd8b42'
  }
  dots.forEach((button,i)=>button.classList.toggle('lit',route.includes(keys[i])))
}
dots.forEach((button,i) => {
  button.onmouseenter = button.onfocus = () => highlight([keys[i]])
  button.onmouseleave = button.onblur = () => highlight(selection)
})
function select(route, update=true){
  selection = route
  if(update) history.pushState(null,'',location.pathname+(route.length?'?stage='+route.join(','):''))
  highlight(route)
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
  if(update && mobile.matches) insight.scrollIntoView({block:'nearest'})
}
reset.onclick=()=>select([])
atlas.hidden=false
new ResizeObserver(layout).observe(plot)
function restore(){
  const route = [...new Set((new URLSearchParams(location.search).get('stage')||'').split(',').filter(k=>keys.includes(k)))].slice(0,2)
  select(matching(route).length ? route : [],false)
  reveal()
}
window.addEventListener('popstate',restore)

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
