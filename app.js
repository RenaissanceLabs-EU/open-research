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
const slug=s=>s.toLowerCase().replace(/[^a-z]+/g,'-')
let index=0, angle=0
const wheel=$('.wheel'), art=$('.art'), track=$('.track'), cursor=$('.cursor')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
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
    go((i+(['ArrowLeft','ArrowUp'].includes(e.key)?9:1))%10)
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
  $('.lesson h2').textContent=actions[i]
  $('.lesson p').textContent=stages[k][1]
}
const reader=$('#reader'), search=$('input'), area=$('#area'), source=$('#source')
const compact=matchMedia('(max-width:800px)')
const pageSize=20,cache=new Map()
let rows=[],results=[],selected='',page=0,route=[],revision=0
const primary=q=>q.stages[0]
const inStage=q=>route.length===2?route.every(k=>q.stages.includes(k)):!route.length||route[0]===primary(q)
const stageButtons=['',...keys].map((k,i)=>{
  const b=html($('.strip'),'button','')
  if(i){
    const symbol=draw(b,'svg',{viewBox:'-17 -17 34 34','aria-hidden':true})
    draw(symbol,'path',{d:icons[i-1]})
    b.title=stages[k][0]
  }
  html(b,'span','',i?short[i-1]:'All stages')
  b.onclick=()=>go(i-1)
  return b
})
function go(i){
  if(!$('#map').hidden)search.value=source.value=''

  route=i<0?[]:[keys[i]]
  if(i>=0)render(i)
  if(!$('#map').hidden&&compact.matches)$('#map').scrollIntoView({block:'nearest'})
  area.value=''
  refresh('',true)
}
function browse(open){
  document.body.classList.toggle('indexMode',open)
  $('#map').hidden=open
  $('#toggle').textContent=open?'Training loop':'Browse index'
  $('#toggle').setAttribute('aria-expanded',!open)
  if(open){
    list()
    search.focus({preventScroll:true})
    $('.strip [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  }
}
$('#toggle').onclick=()=>{
  if(!results.length&&rows.length)reset()
  browse(!$('#map').hidden)
}
function move(n){
  if(!results[n])return
  selected=results[n].id
  page=Math.floor(n/pageSize)
  list()
  read(results[n])
  save()
}
function navigate(q){
  const n=results.indexOf(q), jump=$('#jump')
  $('.navigation').hidden=false
  $('#prior').disabled=n===0
  $('#advance').disabled=n===results.length-1
  $('#prior').onclick=()=>move(n-1)
  $('#advance').onclick=()=>move(n+1)
  jump.replaceChildren()
  const offset=Math.floor(n/pageSize)*pageSize
  results.slice(offset,offset+pageSize).forEach((item,i)=>{
    const pos=offset+i
    jump.add(new Option((pos+1)+' / '+results.length+'   ·   '+item.question,pos,false,pos===n))
  })
  jump.onchange=()=>move(+jump.value)
  if(keys[index]!==primary(q))render(keys.indexOf(primary(q)))
  $('.lesson small').textContent=rows.filter(r=>primary(r)===primary(q)).length+' questions in this stage'
}
function save(replace=false){
  const u=new URL(location.pathname,location.origin)
  for(const [k,v] of Object.entries({stage:route.join(','),area:area.value,source:source.value,q:search.value}))if(v)u.searchParams.set(k,v)
  if(selected)u.hash=selected
  history[replace?'replaceState':'pushState'](null,'',u)
}
function restore(){
  const url=new URL(location)
  route=(url.searchParams.get('stage')||'').split(',').filter(k=>keys.includes(k)).slice(0,2)
  search.value=url.searchParams.get('q')||''
  source.value=url.searchParams.get('source')||''
  const id=url.hash.slice(1)
  const target=rows.find(q=>q.id===id)
  render(keys.indexOf(route[0]||target?.stages[0]||keys[0]))
  updateAreas(url.searchParams.get('area'))
  if(search.value||area.value||source.value)browse(true)
  refresh(id,false)
  if(target&&selected!==id){route=[];search.value=source.value=area.value='';refresh(id,false)}
  if(target&&compact.matches)reader.scrollIntoView({behavior:'instant'})
  if(id==='share')$('#share').scrollIntoView()
}
function updateAreas(value){
  area.replaceChildren(new Option('All research areas',''))
  for(const a of [...new Set(rows.filter(inStage).map(q=>q.area))].sort())area.add(new Option(a,slug(a)))
  area.value=value||''
  if(area.selectedIndex<0)area.selectedIndex=0
}
function refresh(id,push){
  updateAreas(area.value)
  stageButtons.forEach((b,i)=>b.setAttribute('aria-pressed',i===0?!route.length:route.includes(keys[i-1])))
  const words=search.value.toLowerCase().trim().split(/\s+/)
  results=rows.filter(q=>inStage(q)&&(!area.value||area.value===q.areaSlug)&&(!source.value||q.collection===source.value)&&words.every(w=>q.text.includes(w)))
  const idx=Math.max(0,results.findIndex(q=>q.id===id))
  page=Math.floor(idx/pageSize)
  $('[role=status]').textContent=results.length+' question'+(results.length===1?'':'s')
  $('#reset').hidden=!(route.length||search.value||source.value||area.value)
  selected=results[idx]?.id||''
  list()
  if(selected)read(results[idx])
  else{
    $('.navigation').hidden=true
    revision++
    reader.replaceChildren()
    html(reader,'h2','','No matching questions')
    html(reader,'button','reset','Clear all filters').onclick=reset
  }
  if(!selected&&!$('#map').hidden)browse(true)
  if(push)save(push==='replace')
}
function list(){
  const box=$('.results')
  box.replaceChildren()
  results.slice(page*pageSize,(page+1)*pageSize).forEach(q=>{
    const b=html(box,'button','row')
    b.dataset.id=q.id
    b.setAttribute('aria-current',q.id===selected)
    html(b,'small','',q.area)
    html(b,'span','',q.question)
    b.onclick=()=>{
      selected=q.id
      box.querySelectorAll('button').forEach(t=>t.setAttribute('aria-current',t===b))
      read(q);save()
      if(compact.matches){reader.focus({preventScroll:true});reader.scrollIntoView()}
    }
  })
  box.scrollTop=0
  const current=box.querySelector('[aria-current=true]')
  if(current&&current.offsetTop-box.offsetTop+current.offsetHeight>box.clientHeight)box.scrollTop=current.offsetTop-box.offsetTop-20
  $('.pages').hidden=results.length<=pageSize
  const number=$('#pageNumber')
  number.max=Math.ceil(results.length/pageSize)
  number.value=page+1
  $('.pages span').textContent='of '+number.max
  $('#previous').disabled=page===0
  $('#next').disabled=(page+1)*pageSize>=results.length
}
function reset(){
  search.value=source.value=area.value=''
  go(-1)
}
$('#reset').onclick=reset
$('#pageNumber').onchange=e=>{
  const field=e.target
  if(field.value&&field.validity.valid)move((+field.value-1)*pageSize)
  else field.value=page+1
}
for(const [id,d] of [['previous',-1],['next',1]])$('#'+id).onclick=()=>move((page+d)*pageSize)
let timer
search.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>refresh('','replace'),120)}
source.onchange=area.onchange=()=>refresh('',true)
function experiment(parent,q){
  if(q.trial||['resume-order','tokens','packing','expert-bursts','filter-proxy','clip-trigger','distill-length','checker-gap','release-gate',
    'quality-audit','leak-check','restart','checkpoint-health','save-frequency','loss-spike','compute','promote','early-stop'].includes(q.id))return lab(parent,q)
  const fig=html(parent,'figure','experiment')
  const head=html(fig,'div','fighead')
  html(head,'b','','Experiment design')
  const options=q.comparison.slice(0,-1),measure=q.comparison.at(-1)
  const visual=html(fig,'div','visual')
  const control=html(fig,'div','control')
  const caption=html(fig,'figcaption','')
  function slider(label,min,max,value,step,render){
    const output=html(head,'output','')
    const s=html(control,'input','')
    s.type='range';s.min=min;s.max=max;s.step=step;s.value=value;s.setAttribute('aria-label',label)
    s.oninput=()=>{visual.replaceChildren();output.textContent=render(+s.value)}
    s.oninput()
  }
  function choices(labels,paint){
    const buttons=labels.map((label,i)=>{
      const b=html(control,'button','choice',label)
      b.onclick=()=>{
        buttons.forEach(t=>t.setAttribute('aria-pressed',t===b))
        visual.replaceChildren()
        paint(i)
      }
      return b
    })
    buttons[0].click()
  }
  if(q.id==='numeric-chunks'){
    choices(['From left','From right','Single digits'],i=>{
      const digits='12345678'
      const groups=i===2?[...digits]:i?[digits.slice(0,2),'345','678']:['123','456','78']
      for(const token of groups)html(visual,'div','digit',token)
      caption.textContent='The number stays the same. Change the grouping and check which tokens contain the units and thousands digits.'
    })
  }else if(['judge','judge-order','length-bias','ties','panel-mix','pair-distance'].includes(q.id)){
    choices(['A first','B first'],i=>{
      for(const [key,text] of (i?[[1,'Water freezes at 0°C at standard pressure.'],[0,'0°C at standard pressure.']]:[[0,'0°C at standard pressure.'],[1,'Water freezes at 0°C at standard pressure.']])){
        const r=html(visual,'div','answer')
        html(r,'b','',key?'B':'A')
        html(r,'p','',text)
      }
      caption.textContent='Example pair with the same fact. Reverse the order to isolate position from wording. The proposed study measures '+measure.toLowerCase()+'.'
    })
  }else if(['thinking-language','trace-translate'].includes(q.id)){
    choices(['Swedish','English','Unconstrained'],i=>{
      for(const [label,value] of [['Question','Hur många är 3 × 7?'],['Written solution',['Tre grupper om sju','Three groups of seven','Model chooses'][i]],['Answer','Tjugoett']]){
        const r=html(visual,'div','answer')
        html(r,'b','',label)
        html(r,'p','',value)
      }
      caption.textContent='Illustrative example. Only the language of the written solution changes. The prompt and answer stay in Swedish.'
    })
  }else if(['deadlines','fact-update','stale-facts'].includes(q.id)){
    choices(['Before','On the date','After'],i=>{
      for(let j=0;j<3;j++){
        const d=html(visual,'div','date'+(j===i?' chosen':''))
        html(d,'b','',String(14+j)+' May')
        html(d,'p','',['14/05','15/05','16/05'][j])
      }
      caption.textContent=q.id==='deadlines'?'Submit by 15 May, inclusive. A submission on '+(14+i)+' May is '+(i===2?'late.':'on time.'):'A fictional rule changes on 15 May. The '+(i===0?'previous':'new')+' version applies on '+(14+i)+' May.'
    })
  }else if(['anneal-mix','batch-shift','long-routing'].includes(q.id)){
    const axes={
      'anneal-mix':[['Fixed rate','Decay'],['Original mix','Curated mix']],
      'batch-shift':[['Small batch','Large batch'],['Low rare share','High rare share']],
      'long-routing':[['Dense','Sparse'],['Memory off','Memory on']]
    }[q.id]
    visual.classList.add('factor')
    choices(['All four',...axes[0]],i=>{
      axes[0].forEach((a,j)=>axes[1].forEach((b,k)=>{
        const cell=html(visual,'div','condition',a+' × '+b)
        if(i&&i!==j+1)cell.style.opacity='.38'
        html(cell,'strong','',[[71,73],[75,84]][j][k]+'%')
      }))
      caption.textContent='Simulated pass rates. '+(i?'Holding '+axes[0][i-1].toLowerCase()+' fixed, switching to '+axes[1][1].toLowerCase()+' gains '+(i===1?2:9)+' points.':'The gain changes from 2 to 9 points across rows. Test each row separately to see the interaction.')+' In a real run compare '+measure.toLowerCase()+'.'
    })
  }else if(q.id==='synthetic-data'){
    slider('Original examples retained each round',0,100,25,5,percent=>{
      for(let i=0;i<4;i++){
        const generation=html(visual,'div','generation')
        const grid=html(generation,'div','matrix')
        for(let j=0;j<40;j++)html(grid,'i',!i||j<percent*.4?'original':'generated')
        html(generation,'span','',i?'Round '+i:'Original')
      }
      caption.textContent='Each round keeps '+percent*.4+' of 40 original examples in gold. Blue marks generated examples. Compare runs on rare patterns.'
      return percent+'% original data'
    })
  }else if(q.id==='budget'||q.id==='rollout-mix'||q.id==='rl-reach'){
    slider('Attempts under one token budget',1,8,4,1,n=>{
      for(let i=0;i<n;i++)html(visual,'div','budget',String(Math.floor(4096/n)))
      caption.textContent='Illustrative split of 4,096 tokens. Each block is one attempt. Compare how often at least one answer is correct.'
      return n+' × '+Math.floor(4096/n)+' tokens'
    })
  }else if(['context','retrieval','length-transfer','cache-cost'].includes(q.id)){
    slider('Location of supporting evidence',1,32,17,1,n=>{
      for(let i=1;i<=32;i++)html(visual,'div','chunk'+(i===n?' key':''))
      caption.textContent='Move the gold passage through a 32-part document. Keep the question fixed and check whether the model finds the same evidence.'
      return 'Passage '+n+' of 32'
    })
  }else if(q.id==='repetition'||q.id==='domain-replay'||q.id==='diversity'){
    slider('Share of training budget',0,100,50,5,n=>{
      html(visual,'div','portion').style.flex=n+' 0 0'
      html(visual,'div','portion alt').style.flex=(100-n)+' 0 0'
      caption.textContent=(q.id==='domain-replay'?'Specialist text':options[0])+' '+n+'%  ·  '+(q.id==='domain-replay'?'Multilingual replay':options[1])+' '+(100-n)+'%. Hold total tokens fixed for this comparison.'
      return 'Training mix'
    })
  }else{
    visual.classList.add('flow')
    const arms=html(visual,'div','arms')
    options.forEach((v,i)=>{
      const arm=html(arms,'div','arm')
      html(arm,'b','',String.fromCharCode(65+i))
      html(arm,'span','',v)
    })
    const connector=draw(visual,'svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':true})
    options.forEach((_,i)=>draw(connector,'path',{d:'M0 '+(100*(i+.5)/options.length)+' C55 '+(100*(i+.5)/options.length)+' 48 50 96 50'}))
    const metric=html(visual,'div','metric')
    html(metric,'small','','Measure')
    html(metric,'span','',measure)
    control.remove();caption.remove()
  }
}
async function read(q){
  navigate(q)
  const rev=++revision
  reader.replaceChildren()
  reader.scrollTop=0
  const head=html(reader,'div','readerhead')
  const back=html(head,'button','return','↑ Questions')
  back.onclick=()=>{browse(true);$('#catalog').scrollIntoView()}
  html(head,'small','',stages[primary(q)][0]+' / '+q.area)
  const copy=html(head,'button','copy','Copy link')
  copy.onclick=async()=>{
    const url=location.origin+location.pathname+'#'+q.id
    try{await navigator.clipboard.writeText(url);copy.textContent='Copied'}catch{prompt('Question link',url)}
  }
  html(reader,'h2','',q.question)
  try{
    if(!cache.has(q.batch)){
      if(cache.size>=6)cache.delete(cache.keys().next().value)
      cache.set(q.batch,fetch('briefs/'+q.batch+'.json').then(r=>r.json()).catch(err=>{cache.delete(q.batch);throw err}))
    }
    const data=(await cache.get(q.batch))[q.id]
    if(rev!==revision)return
    if(data.summary)html(reader,'p','summary',data.summary)
    experiment(reader,data)
    const links=html(reader,'div','related')
    html(links,'span','','Explore stages')
    for(const k of data.stages)html(links,'button','',stages[k][0]+' ↗').onclick=()=>{go(keys.indexOf(k));$('#catalog').scrollIntoView()}
    for(const [title,field] of [['Run the experiment','experiment'],['What to measure','measurement'],['What you’ll need','requirements'],['Published evidence','evidence']]){
      html(reader,'h3','',title)
      html(reader,'p','',data[field])
      if(field==='evidence'){
        const sources=html(reader,'div','sources')
        for(const s of data.sources)html(sources,'a','',s.label+' ↗').href=s.url
      }
    }
    html(reader,'a','result','Share a result ↓').href='#share'
  }catch{
    if(rev===revision)html(reader,'button','retry','Could not load this brief. Retry').onclick=()=>read(q)
  }
}
async function start(){
  rows=await fetch('catalog.json').then(r=>r.json())
  for(const q of rows){
    q.areaSlug=slug(q.area)
    q.text=[q.id.replaceAll('-',' '),q.question,q.topic,q.area,q.papers,...q.stages.map(k=>stages[k][0])].join(' ').toLowerCase()
  }
  $('#stats').textContent=rows.length.toLocaleString()+' questions · '+new Set(rows.map(q=>q.area)).size+' research areas'
  restore()
  window.addEventListener('popstate',restore)
}
start().catch(()=>{reader.textContent='Unable to load the catalogue. ';html(reader,'button','','Try again').onclick=()=>location.reload()})
