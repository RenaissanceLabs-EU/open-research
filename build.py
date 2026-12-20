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
assert set(areas)==set(paths)
learn = 'https://learn.renaissancelabs.eu/'
out = '''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Open Research · Renaissance Labs Preview</title>
<meta name="robots" content="noindex">
<meta name="description" content="Research questions drawn from AI training runs, recipes and papers. Find a starting point, test an idea and share your results.">
<link rel="icon" href="assets/favicon.png"><link rel="stylesheet" href="style.css">
<script defer src="app.js"></script></head>
<body><a class="skip" href="#catalog">Skip to questions</a>
<header><nav><a class="brand" href="https://renaissancelabs.eu/"><img src="assets/mark.png" width="32" height="32" alt="">Renaissance Labs</a>
<a href="https://learn.renaissancelabs.eu/recipes/">Recipes</a><a href="https://learn.renaissancelabs.eu/runs/">Runs</a><a href="https://learn.renaissancelabs.eu/runs/renaissancelabs/">Papers</a><a href="#share">Share a result</a></nav></header>
<main><section class="intro"><div><div class="preview">Preview</div><h1>Open Research</h1>
<p><span id="introText">Explore 20 research areas and 100 questions across the training loop.</span></p></div></section>
<section class="atlas" hidden aria-label="Research map">
<div class="maphead"><h2>The training loop</h2><div class="modes"><button id="overview" aria-pressed="true">Overview</button><button aria-pressed="true" id="loop">Process</button><button aria-pressed="false" id="network">Connections</button></div><button id="reset">All questions</button></div>
<div class="spread">
<svg class="branches" aria-hidden="true"></svg><div class="topics"></div><div class="plot"><svg></svg><output hidden></output></div>
<div class="panel">
<p class="legend">Follow the arrows from data to evaluation. Each dot is a research question. Select a stage to explore it.</p>
<div class="stepper"><button id="back" aria-label="Previous stage">←</button><button id="step"></button><button id="forward" aria-label="Next stage">→</button></div><div class="handoff"></div><div class="pager"><small></small><button class="prev" aria-label="Previous question">←</button><button class="next" aria-label="Next question">→</button></div>
<div aria-live="polite"><h3></h3><p class="desc"></p><div class="route"></div><a href="#catalog">Read the experiment ↓</a></div>
</div></div>
<div class="spotlight"></div><div class="insight" aria-live="polite"></div>
</section>
<section id="catalog" aria-label="Research questions">
<h2 class="listTitle">Research questions</h2><p class="note">These are proposed studies inspired by published work. The papers provide context. Some questions may already have partial answers.</p>
<div class="tools" hidden><div class="filters" role="group" aria-label="Filter by source">'''
for value,name,count in [('all','All',len(field)+len(rows)),('field','Across the field',len(field)),('lab','From the lab',len(rows))]:
    out+=f'<button data-type="{value}" aria-pressed="{str(value=="all").lower()}">{name} <small>{count}</small></button>'
out+='''</div><div class="controls"><select aria-label="Filter by topic"></select><label><svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M13 13L19 19"/></svg><input type="search" aria-label="Search current collection" placeholder="Search questions"></label></div></div>
<p role="status"></p><button id="clear" hidden>Clear filters</button>'''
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
    records.append(dict(id=slug,area=areas[slug],collection=collection,topic=kind,question=unescape(title), stages=route, evidence=unescape(evidence),experiment=unescape(test),measurement=unescape(measure),requirements=unescape(needs),sources=[dict(label=unescape(a),url=unescape(b)) for b,a in re.findall(r'<a href="([^"]+)">([^<]+) ↗</a>',sources)]))
    trail=' · '.join(escape(stages[k][0]) for k in route)
    out+=f'''
<details data-area="{escape(areas[slug])}" data-path="{paths[slug]}" id="{slug}" data-kind="{kind}" data-collection="{collection}">
<summary><span class="num">{pos+1:02}</span><span class="text"><span class="meta">{escape(stages[route[0]][0])} · {escape(areas[slug])}</span><span class="title">{title}</span></span><span class="plus" aria-hidden="true"></span></summary>
<div class="brief">{lead}<p class="trail">{trail}</p><h2>Published evidence</h2><p>{evidence}</p>
<div class="sources">{sources}</div>
<h2>A proposed experiment</h2><p>{test}</p>
<h2>How to evaluate the result</h2><p>{measure}</p>
<p class="need"><strong>Getting started</strong> {needs}.</p>
<div class="links"><a href="#{slug}">Link to this question</a><a href="#share">Share a result ↓</a></div></div></details>'''
out+='''</section>
<section id="share"><h2>Share a result</h2><p>Tell us which question you investigated. Include the model revision, data, settings and scores for both the baseline and your experiment. Link to code or a public run card so another lab can repeat it. A result that shows no improvement is useful too.</p>
<a class="cta" href="https://discord.gg/6JUezWZbAm">Join the Discord</a></section></main>
<footer><a href="https://renaissancelabs.eu/">Renaissance Labs</a><a href="https://labs.renaissancelabs.eu/">Labs Atlas ↗</a></footer>
</body></html>'''
assert set(paths)==ids
assert len({r['question'] for r in records}) == len(records)
assert all(r['sources'] and r['question'].endswith('?') for r in records)
assert set(r['stages'][0] for r in records) == set(stages)
out=out.replace('<script defer', '<script id="stages" type="application/json">'+json.dumps(stages)+'</script><script defer')
(root/'index.html').write_text(out)
(root/'questions.json').write_text(json.dumps(dict(stages=stages,questions=records),indent=2,ensure_ascii=False)+'\n')
