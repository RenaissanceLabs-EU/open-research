// Inputs in this file are teaching examples. They never represent a published run.
function lab(parent,q){
  const fig=html(parent,'figure','experiment lab')
  const header=html(fig,'div','fighead')
  html(header,'b','','Practice with simulated data')
  const reset=html(header,'button','copy','Reset')
  reset.onclick=()=>{const holder=document.createElement('div');lab(holder,q);fig.replaceWith(holder.firstChild)}
  const prompt=html(fig,'p','instruction')
  const chart=html(fig,'div','chart')
  const controls=html(fig,'div','switches')
  const note=html(fig,'figcaption','')
  note.setAttribute('aria-live','polite')
  function range(name,min,max,value,step,update){
    const label=html(controls,'label','range')
    html(label,'span','',name)
    const out=html(label,'output','')
    const s=html(label,'input','')
    Object.assign(s,{type:'range',min,max,step,value})
    s.setAttribute('aria-label',name)
    s.oninput=()=>{chart.replaceChildren();out.textContent=update(+s.value)}
    s.oninput()
    return s
  }
  function tabs(labels,update){
    const buttons=labels.map((text,i)=>{
      const b=html(controls,'button','choice',text)
      b.onclick=()=>{buttons.forEach(t=>t.setAttribute('aria-pressed',t===b));chart.replaceChildren();update(i)}
      return b
    })
    buttons[0].click()
  }
  function bar(name,x,unit='%',max=100){
    const row=html(chart,'div','score')
    html(row,'span','',name)
    const line=html(row,'div','rail')
    html(line,'i','').style.width=Math.min(100,x*100/max)+'%'
    html(row,'strong','',Number(x.toFixed(1))+unit)
  }
  function series(values,selected,domain=values){
    const svg=draw(chart,'svg',{viewBox:'0 0 480 126',role:'img','aria-label':'Value by step '+values.join(', ')})
    const lo=Math.min(...domain),hi=Math.max(...domain)
    const x=i=>36+i*420/(values.length-1)
    const y=v=>94-(v-lo)*76/(hi-lo)
    for(const t of [lo,hi]){
      draw(svg,'path',{d:'M32 '+y(t)+'H466',stroke:'#cdbf9e'})
      draw(svg,'text',{x:0,y:y(t)+4}).textContent=t.toFixed(2)
    }
    draw(svg,'polyline',{points:values.map((v,i)=>[x(i),y(v)].join(',')).join(' '),fill:'none',stroke:'#254b67','stroke-width':2.5})
    values.forEach((v,i)=>{
      draw(svg,'circle',{cx:x(i),cy:y(v),r:i===selected?6:3,fill:i===selected?'#b4771b':'#254b67'})
      draw(svg,'text',{x:x(i),y:118,'text-anchor':'middle'}).textContent=(i+1)*100
    })
  }
  function cells(name,items,paint){
    html(chart,'div','legend',name)
    const row=html(chart,'div','sequence')
    items.forEach((v,i)=>html(row,'span',paint(v,i),String(v)))
  }
  if(q.id==='resume-order'){
    prompt.textContent='The job saved after batch 4. Compare the next four updates against the original data order.'
    tabs(['Exact restore','Reshuffle unread','Repeat shard'],i=>{
      const stream=[[5,6,7,8],[7,5,8,6],[1,2,3,4]][i]
      cells('Original batch IDs',[1,2,3,4,5,6,7,8],(_,j)=>j<4?'past':'')
      cells('Restored stream',[1,2,3,4,...stream],(v,j)=>j<4?'past':v===j+1?'':'changed')
      note.textContent=['The next four IDs match. Check random state and optimizer updates too.','Coverage is identical, but all four updates use different batches. Compare loss at matched token counts.','Four batches repeat. Check the saved shard offset before spending more compute.'][i]
    })
  }else if(q.id==='tokens'){
    prompt.textContent='Two translations have eight paragraphs each. The answer is in paragraph 6. Which version fits?'
    range('Context limit in tokens',100,1200,600,50,n=>{
      for(const size of [100,150])cells(size+' tokens per paragraph',Array.from({length:8},(_,j)=>j+1),v=>v*size>n?'past':v===6?'changed':'')
      note.textContent='Grey paragraphs do not fit in full. '+(n<600?'Neither version reaches the complete answer.':n<900?'Only the first reaches the answer in gold.':'Both include the answer in gold.')+' Compare equal paragraph counts to isolate truncation from reasoning.'
      return n
    })
  }else if(q.id==='packing'){
    prompt.textContent='Can the last token in a packed sequence attend to the previous document? Blue cells are visible. Gold marks the query.'
    tabs(['Shared context','Document mask'],i=>{
      cells('Document A  /  Document B',['Ada','lives','in','Oslo.','Lin','lives','in','?'],(_,j)=>j===7?'changed':i&&j<4?'past':'')
      note.textContent=i?'The mask blocks Oslo as a clue. Keep token order and training targets fixed when comparing masks.':'Oslo is visible to the second prediction. Test whether the model borrows it more often when document pairs repeat.'
    })
  }else if(q.id==='expert-bursts'){
    prompt.textContent='Two experts each serve four requests per step. Each receives 16 requests in total. Change the arrival order.'
    tabs(['Mixed','Domain burst'],i=>{
      const loads=i?[8,8,0,0]:[4,4,4,4]
      for(const a of [loads,loads.map(v=>8-v)]){
        let pending=0
        cells('Arrivals per step · expert '+(a===loads?'A':'B'),a,()=>'')
        cells('Queue after service',a.map(v=>pending=Math.max(0,pending+v-4)),v=>v?'changed':'past')
      }
      note.textContent=i?'Peak backlog reaches eight. The second expert still has eight requests after step four. Measure drain time and tail latency.':'Queues clear at every step. Compare the busiest interval with the run average.'
    })
  }else if(q.id==='filter-proxy'){
    prompt.textContent='Rank four corpora by held-out accuracy. Check whether a proxy would select the same winner.'
    tabs(['First seed','Second seed'],i=>{
      const order=i?['C','B','A','D']:['A','C','B','D']
      cells('Small model · best first',['A','B','C','D'],()=>'')
      cells('Larger model · best first',order,(v,j)=>v==='ABCD'[j]?'':'changed')
      note.textContent=i?'The proxy picks A, third on the larger run. Compare score gaps and repeat with more seeds.':'Two ranks move in gold, but the top choice survives. Try the second seed before selecting a corpus.'
    })
  }else if(q.id==='clip-trigger'){
    prompt.textContent='A run diverges at step 800. Choose a signal and find its first crossing of a threshold set on separate runs.'
    tabs(['Attention logits','Gradient norm','Residual size'],i=>{
      const values=[[1,1.3,1.4,2.4,3.8,4,6,9],[1,1,1.2,1.3,1.4,1.9,3,9],[1,1.1,1.4,1.7,2.4,2.6,4,9]][i]
      const j=values.findIndex(v=>v>2)
      series(values,j)
      note.textContent='Signal relative to baseline. First crossing of 2× at step '+(j+1)*100+' gives '+(7-j)*100+' steps of warning. Check false alarms on stable runs before using this trigger.'
    })
  }else if(q.id==='distill-length'){
    prompt.textContent='A full solution costs 500 tokens, a short one 200 and a final answer 50. Which comparison isolates explanation length?'
    tabs(['100 examples each','50,000 tokens each'],i=>{
      ;[500,200,50].forEach((v,j)=>bar(['Full','Short','Answer'][j],i?50000/v:v*100,i?' examples':' tokens',i?1000:50000))
      note.textContent=i?'Shorter answers expose the student to more tasks. Repeat with the same 100 prompts.':'The same prompts cost ten times as many target tokens with full solutions as with answers. Compare both budgets on unseen tasks.'
    })
  }else if(q.id==='checker-gap'){
    prompt.textContent='A checker sees 80 canonical answers and 20 equivalent fractions. All are correct. Where do ten false rejections fall?'
    tabs(['Clean','Proportional errors','Concentrated errors'],i=>{
      bar('Canonical accepted',[100,90,100][i])
      bar('Fractions accepted',[100,90,50][i])
      note.textContent=i?'Overall acceptance stays at 90% in both noisy cases. Compare how often the policy still generates valid fractions.':'All valid solutions earn reward. Now compare two ways to introduce the same number of errors.'
    })
  }else if(q.id==='release-gate'){
    prompt.textContent='A candidate gains 4 points on common tasks and loses 12 on rare tasks. Require a positive mean and at most a 5-point drop on any family.'
    range('Rare tasks in the evaluation',0,100,10,5,n=>{
      const gain=4-.16*n
      bar('Baseline',75)
      bar('Candidate',75+gain)
      note.textContent='Mean change '+gain.toFixed(1)+' points. '+(gain>0?'The mean passes.':'The mean fails.')+' The rare family always fails the 5-point gate. Verify the drop with paired examples.'
      return n+'%'
    })
  }else if(q.trial){
    const [a,b,metric,raw,advice]=q.trial
    const values=raw.split(' ').map(pair=>pair.split(',').map(Number))
    prompt.textContent=metric+' (%) · Change the mix of examples and compare the weighted scores.'
    let mix
    function update(n){
      chart.replaceChildren()
      const scores=values.map(([x,y])=>x*(100-n)/100+y*n/100)
      scores.forEach((x,i)=>bar(q.comparison[i],x))
      const d0=values[0][0]-values[1][0],d1=values[0][1]-values[1][1]
      const gap=scores[0]-scores[1]
      const contrast=Math.abs(gap)<.05?'The first two rates differ by less than 0.05 points.':
        q.comparison[gap>0?0:1]+' is '+Math.abs(gap).toFixed(1)+' points above '+q.comparison[gap>0?1:0]+'.'
      const crossover=d0*d1<0?' The two rates cross at '+(100*d0/(d0-d1)).toFixed(1)+'% '+b.toLowerCase()+'.':''
      note.textContent=contrast+crossover+' '+advice
      return n+'%'
    }
    mix=range('Share of '+b.toLowerCase(),0,100,50,1,update)
    const table=html(fig,'table','rates')
    const header=table.createTHead().insertRow()
    for(const name of ['Edit rates (%)',a,b])html(header,'th','',name)
    const body=table.createTBody()
    values.forEach((pair,i)=>{
      const row=body.insertRow()
      html(row,'th','',q.comparison[i])
      pair.forEach((v,j)=>{
        const input=html(row.insertCell(),'input','')
        Object.assign(input,{type:'number',min:0,max:100,value:v,step:'any',required:true})
        input.setAttribute('aria-label',q.comparison[i]+' '+[a,b][j]+' percent')
        input.oninput=()=>{if(input.validity.valid){values[i][j]=+input.value;update(+mix.value)}}
        input.onchange=()=>{if(!input.validity.valid)input.value=values[i][j]}
      })
    })
  }else if(q.id==='quality-audit'){
    prompt.textContent='Review 200 documents. Of those, 120 are useful. Move the quality cutoff and watch what you lose.'
    range('Minimum quality score',0,100,50,10,n=>{
      const good=[120,119,118,116,112,106,98,84,66,34,0][n/10]
      const bad=[80,69,55,39,26,14,7,4,2,1,0][n/10]
      const grid=html(chart,'div','audit')
      for(let j=0;j<200;j++)html(grid,'i',j<good?'keep':j<120?'miss':j<120+bad?'bad':'drop')
      if(good+bad)bar('Precision',good*100/(good+bad))
      bar('Recall',good*100/120)
      note.textContent=good+' useful kept (blue), '+bad+' unwanted kept (red), '+(120-good)+' useful lost (gold). '+(good?'Audit rejected samples by source before raising the cutoff.':'No documents passed. Precision is undefined.')
      return n
    })
  }else if(q.id==='leak-check'){
    prompt.textContent='Hold clean accuracy at 62% and overlapping accuracy at 92%. How much can the headline score move?'
    range('Validation overlap',0,100,20,5,n=>{
      bar('Clean slice',62);bar('Reported mix',62+.3*n)
      note.textContent='The mix adds '+(.3*n).toFixed(1)+' percentage points with no change to the model. Audit overlap before comparing runs.'
      return n+'%'
    })
  }else if(['restart','checkpoint-health'].includes(q.id)){
    const cases=q.id==='restart'?[
      ['Worker stopped','Pass','Match','Stable','Resume from the verified save after replacing the failed worker. Account for work since the save.'],
      ['Loss diverged','Pass','Match','Nonfinite','Stop updates. Preserve logs, isolate the first bad step and replay from a verified earlier snapshot.'],
      ['Metric jumped','Pass','Match','Stable','Check the evaluation code and batch composition. A dashboard jump alone does not justify a rollback.']
    ]:[
      ['Missing shard','Fail','Untested','Untested','Reject this restore. Recover the complete save or test an older snapshot before resuming.'],
      ['Weights only','Pass','Missing optimizer','Untested','Weights can support inference. Find a full training save for an exact resume. A fresh optimizer starts a separate experiment.'],
      ['Replay mismatch','Pass','Match','Outside tolerance','Compare random state, sample IDs, precision and hardware. A mismatch alone does not prove corrupt weights.'],
      ['Clean replay','Pass','Match','Stable','Resume on a small watch window. Compare the next several updates with the reference before scaling up.']
    ]
    prompt.textContent='Inspect the checks in order. Change the incident to see which evidence changes the decision.'
    tabs(cases.map(c=>c[0]),i=>{
      const c=cases[i]
      ;['Save manifest','Training state','Fixed-batch replay'].forEach((label,j)=>{
        const r=html(chart,'div','check')
        html(r,'span','',label)
        html(r,'b',['Pass','Match','Stable'].includes(c[j+1])?'pass':'warn',c[j+1])
      })
      note.textContent=c[4]
    })
  }else if(q.id==='save-frequency'){
    prompt.textContent='Model 24 hours of useful training with a two-minute save stall and four random interruptions.'
    range('Minutes between saves',10,240,60,10,n=>{
      const stall=Math.floor(1440/n)*2,lost=4*n/2
      bar('Save stalls',stall,' min',500);bar('Expected replay',lost,' min',500)
      note.textContent=(stall+lost)+' minutes of overhead. This assumes uniformly timed failures and durable saves, excluding restore time. Substitute real job events before choosing an interval.'
      return n
    })
  }else if(q.id==='loss-spike'){
    prompt.textContent='Loss by step. Branch from the same healthy snapshot and change one condition at a time.'
    tabs(['Original batch','Matched replacement','Different state'],i=>{
      series([[2.6,2.4,2.3,2.2,6.8,5.1,4.7],[2.6,2.4,2.3,2.2,2.1,2.1,2],[2.8,2.6,2.4,2.3,2.4,2.2,2.1]][i],4,[2,6.8])
      note.textContent=['At step 500 the spike persists. Save the batch IDs and check for nonfinite updates before proceeding.','The replacement recovers. Try the original batch on another healthy state before excluding it.','The original batch works on this state. Test a batch–state interaction before blaming the dataset.'][i]
    })
  }else if(q.id==='promote'){
    prompt.textContent='Three checkpoints finish the same pilot. Maximize task accuracy while preserving a minimum score on existing skills.'
    range('Minimum retained skill score',70,95,82,1,n=>{
      const rows=[[91,71],[85,83],[76,86]]
      rows.forEach(([keep,task],i)=>{
        bar(['Early','Middle','Late'][i]+' · retained '+keep+'%',task)
        const row=chart.lastElementChild
        row.classList.toggle('excluded',keep<n)
        html(row,'small','',keep<n?'Below floor':'Eligible')
      })
      const winner=rows.reduce((w,[keep,task],i)=>keep>=n&&(w<0||task>rows[w][1])?i:w,-1)
      note.textContent=winner<0?'None passes. Keep the incumbent and inspect the regression.':['Early','Middle','Late'][winner]+' leads among eligible checkpoints. Confirm on a separate holdout and compare uncertainty before promotion.'
      return n+'%'
    })
  }else if(q.id==='early-stop'){
    prompt.textContent='Validation loss at 100-step intervals. Stop after consecutive checks without improvement.'
    range('Patience in checks',1,4,2,1,n=>{
      const all=[2.5,2.1,1.9,1.93,1.81,1.85,1.90,1.96,2.01]
      let best=0,end=0
      for(let i=1;i<all.length;i++){end=i;if(all[i]<all[best])best=i;if(i-best>=n)break}
      series(all.slice(0,end+1),best)
      note.textContent='Stop at step '+(end+1)*100+'. Restore step '+(best+1)*100+' (gold). Try another patience value to see whether a later improvement was missed.'
      return n
    })
  }else if(q.id==='compute'){
    prompt.textContent='Compare two models that meet the same quality floor. The smaller model costs more to train and less to serve.'
    range('Millions of requests',0,100,25,5,n=>{
      bar('Small · 80 + 1 per million',80+n,'k',350)
      bar('Large · 40 + 3 per million',40+3*n,'k',350)
      note.textContent='Costs in thousands of example dollars. '+(n===20?'Equal lifetime cost.':n<20?'The larger model costs less at this volume.':'The smaller model recovers the extra training cost.')
      return n+'M'
    })
  }else throw Error('Missing lesson '+q.id)
}
