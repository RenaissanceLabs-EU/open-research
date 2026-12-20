"""Run python3 build.py after editing the question catalogue."""
from pathlib import Path
from html import escape
import csv, json, re
from html import unescape
from pipeline import stages, paths
root = Path(__file__).parent
rows = list(csv.reader((root/'lab.tsv').read_text().splitlines(), delimiter='\t'))
field = list(csv.reader((root/'field.tsv').read_text().splitlines(), delimiter='\t'))
def table(name):
    return csv.reader((root/name).read_text().splitlines(), delimiter='|')

papers = {key: (identifier, label, finding) for key,identifier,label,finding in table('sources.tsv')}
for slug, route, refs, question, stake, test, metric, needs in table('frontier.tsv'):
    assert slug not in paths
    paths[slug] = route
    refs = [papers[key] for key in refs.split()]
    evidence = ' '.join(finding for _,_,finding in refs)
    links = ';'.join(f'{label} ({2000+int(identifier[:2])})|{identifier}' for identifier,label,_ in refs)
    field.append([slug, stages[route.split()[0]][0], question, stake, evidence, test, metric, needs, links])
areas = {}
for stage, name, members in table('areas.tsv'):
    for identifier in members.split():
        assert identifier not in areas and paths[identifier].split()[0]==stage, identifier
        areas[identifier]=name
lessons=[]
for key,route,area,title,summary,evidence,method,metric,needs,*sources in table('operations.tsv'):
    assert key not in paths and len(sources)%2==0
    paths[key]=route
    areas[key]=area
    refs=';'.join('|'.join(sources[i:i+2]) for i in range(0,len(sources),2))
    lessons.append([key,'Training practice',title,summary,evidence,method,metric,needs,refs])
field=lessons+field
assert set(areas)==set(paths)
learn = 'https://learn.renaissancelabs.eu/'
out = '''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Open Research · Renaissance Labs Preview</title>
<meta name="robots" content="noindex">
<meta name="description" content="Research questions drawn from AI training runs, recipes and papers. Find a starting point, test an idea and share your results.">
<link rel="icon" href="assets/favicon.png"><link rel="stylesheet" href="style.css">
<script defer src="lessons.js"></script><script defer src="app.js"></script></head>
<body><a class="skip" href="#catalog">Skip to questions</a>
<header><nav><a class="brand" href="https://renaissancelabs.eu/"><img src="assets/mark.png" width="32" height="32" alt="">Renaissance Labs</a>
<a href="https://learn.renaissancelabs.eu/recipes/">Recipes</a><a href="https://learn.renaissancelabs.eu/runs/">Runs</a><a href="https://learn.renaissancelabs.eu/runs/renaissancelabs/">Papers</a><a href="#share">Share a result</a></nav></header>
<main>
<section class="intro"><h1>Open Research</h1><p id="stats"></p><button id="toggle" aria-expanded="true" aria-controls="map">Browse index</button></section>
<section id="catalog" aria-label="Research questions">
<div class="strip" aria-label="Training stages"></div>
<div class="workspace">
<aside><section id="map"><div class="wheel">
<svg viewBox="-270 -270 540 540" aria-hidden="true"><g class="track"></g><g class="cursor"></g><g class="art"></g><g class="connections"></g></svg>
<div class="centre"><span></span><strong></strong></div>
</div><div class="lesson"><small>Training loop</small><h2></h2><p></p></div></section>
<div class="tools">
<input type="search" aria-label="Search all questions" placeholder="Search questions, papers, labs…">
<div class="controls"><select id="area" aria-label="Research area"></select><select id="source" aria-label="Collection"><option value="">All sources</option><option value="field">Across the field</option><option value="lab">From the lab</option></select></div>
<div class="counts"><span role="status"></span><button id="reset">Reset</button></div></div>
<div class="results"></div>
<div class="pages"><button id="previous" aria-label="Previous page">←</button><label>Page <input id="pageNumber" type="number" min="1" aria-label="Page number"> <span></span></label><button id="next" aria-label="Next page">→</button></div></aside>
<div class="lessonPane"><div class="navigation"><button id="prior" aria-label="Previous question">←</button><select id="jump" aria-label="Choose a question"></select><button id="advance" aria-label="Next question">→</button></div><article id="reader" tabindex="-1" aria-label="Selected question"></article></div>
</div></section>
<noscript>Enable JavaScript to browse the interactive research catalogue or <a href="questions.json">download the research questions</a>.</noscript>'''
comparisons={key:values for key,*values in table('comparisons.tsv')}
trials={key:values for key,*values in table('trials.tsv')}
ids=set()
records=[]
all_rows = sorted(field+rows, key=lambda row: list(stages).index(paths[row[0]].split()[0]))
field_ids = {row[0] for row in field}
for pos,row in enumerate(all_rows):
    lead=''
    if row[0] in field_ids:
        slug,kind,title,stakes,evidence,test,measure,needs,refs=map(escape,row)
        collection='field'
        meta=kind
        lead=f'<span class="stakes">{stakes}</span>'
        links=[]
        for ref in row[-1].split(';'):
            label,target=map(escape,ref.split('|'))
            if not target.startswith('https://'): target='https://arxiv.org/abs/'+target
            links.append(f'<a href="{target}">{label} ↗</a>')
        sources=''.join(links)
    else:
        collection='lab'
        slug,kind,source,url,title,evidence,test,measure,needs=map(escape,row)
        if not url.startswith('https://'): url=learn+'recipes/'+url.replace('#','/#')
        meta = source if source.startswith('Paper ') else f'{kind} · {source}'
        sources=f'<a href="{url}">{source} ↗</a>'
        if slug=='grammar':
            sources+=f'<a href="{learn}recipes/inkling-2-mini-sv-hemma-v0.1/#check">Inkling 2 Mini · Hemma v0.1 ↗</a>'
    assert slug not in ids
    ids.add(slug)
    route=paths[slug].split()
    assert len(set(route))==len(route) and set(route)<=stages.keys()
    title={
        "checkpoints":"Does the lowest validation loss give the best model?",
        "grammar":"Do small benchmark gains hold up on new examples?",
        "facts":"Does factual recall survive paraphrasing?",
        "clarity":"Can a rewrite simplify text without changing its meaning?",
        "deadlines":"Do formatting changes alter model decisions?",
        "tool-switch":"When should a model delegate a task to a tool?",
        "length-transfer":"Does long-context training transfer between domains?",
        "tags":"Can we recover missing labels in a large dataset?",
        "teacher-style":"What unintended habits can a student learn from a teacher?",
        "compute":"How should I trade model size against training time?",
        "paired-ratio":"Should I label more examples or improve existing labels?",
        "filter-dialects":"Which groups lose useful data when I filter a corpus?",
        "forget-window":"How often must training revisit a fact to retain it?",
        "clip-trigger":"Which signals warn that training is about to become unstable?",
        "reward-drift":"When should I refresh my reward model?",
        "code-tests":"How can I tell if a passing test actually proves a fix?",
        "release-gate":"When should a regression block a model release?"
    }.get(slug,title)
    records.append(dict(id=slug,area=areas[slug],collection=collection,topic=kind,question=unescape(title), stages=route, evidence=unescape(evidence),experiment=unescape(test),measurement=unescape(measure),requirements=unescape(needs),sources=[dict(label=unescape(a),url=unescape(b)) for b,a in re.findall(r'<a href="([^"]+)">([^<]+) ↗</a>',sources)]))
    records[-1].update(summary=row[3] if collection=='field' else '',comparison=comparisons[slug])
    if slug in trials:
        trial=trials[slug]
        assert len(trial)==5 and all(len(pair.split(','))==2 and all(0<=float(v)<=100 for v in pair.split(',')) for pair in trial[3].split()),slug
        assert len(trial[3].split())==len(comparisons[slug])-1,slug
        records[-1]['trial']=trial
assert set(trials)<=ids
assert set(comparisons)==ids
out+='''
<section id="share"><h2>Share a result</h2><p>Tell us which question you investigated. Include the model revision, data, settings and scores for both the baseline and your experiment. Link to code or a public run card so another lab can repeat it. A result that shows no improvement is useful too.</p>
<a class="cta" href="https://discord.gg/6JUezWZbAm">Join the Discord</a></section></main>
<footer><a href="https://renaissancelabs.eu/">Renaissance Labs</a><a href="https://labs.renaissancelabs.eu/">Labs Atlas ↗</a></footer>
</body></html>'''
assert set(paths)==ids
assert len({r['question'] for r in records}) == len(records)
assert all(r['sources'] and r['question'].endswith('?') for r in records)
assert set(r['stages'][0] for r in records) == set(stages)
out=out.replace('<script defer', '<script id="stages" type="application/json">'+json.dumps(stages)+'</script><script defer',1)
(root/'index.html').write_text(out)
(root/'questions.json').write_text(json.dumps(dict(stages=stages,questions=records),indent=2,ensure_ascii=False)+'\n')

chunks=root/'briefs'
chunks.mkdir(exist_ok=True)
catalog=[]
for start in range(0,len(records),40):
    batch=records[start:start+40]
    number=start//40
    (chunks/f'{number}.json').write_text(json.dumps({row['id']:row for row in batch},ensure_ascii=False))
    for row in batch:
        entry={key:row[key] for key in ['id','area','question','collection','stages','topic']}
        entry.update(batch=number,papers=' '.join(s['label'] for s in row['sources']))
        catalog.append(entry)
(root/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False))
