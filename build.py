"""Run python3 build.py after editing the question catalogue."""
from pathlib import Path
from html import escape
import csv
root = Path(__file__).parent
rows = list(csv.reader((root/'lab.tsv').read_text().splitlines(), delimiter='\t'))
field = list(csv.reader((root/'field.tsv').read_text().splitlines(), delimiter='\t'))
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
<p>How does the language a model reasons in affect its answers? Explore this and other research questions through published findings and experiments you can run.</p></div>
<svg aria-hidden="true" viewBox="-200 -145 400 290" fill="none" stroke="#996821" stroke-width=".75">
<path d="M-193 0H193M0 -144V144M-120 -120L120 120M-120 120L120 -120" opacity=".45" stroke-dasharray="3 4"/>
<circle r="124" opacity=".45"/><circle r="134" stroke-dasharray="1 6" stroke-width="4" opacity=".56"/>
'''
for i in range(24):
    out+=f'<ellipse rx="115" ry="48" transform="rotate({7.5*i})" opacity=".62"/>'
out+='''<circle r="35" opacity=".45"/><circle r="5" fill="#996821"/>
<g fill="#996821"><circle cx="124" r="3"/><circle cx="-124" r="3"/><circle cy="-124" r="3"/><circle cy="124" r="3"/></g></svg></section>
<section id="catalog" aria-label="Research questions">
<div class="tools" hidden><div class="filters" role="group" aria-label="Filter by source">'''
for value,name,count in [('field','Across the field',len(field)),('lab','From the lab',len(rows))]:
    out+=f'<button data-type="{value}" aria-pressed="{str(value=="field").lower()}">{name} <small>{count}</small></button>'
out+='''</div><div class="controls"><select aria-label="Filter by topic"></select><label><svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M13 13L19 19"/></svg><input type="search" aria-label="Search current collection" placeholder="Search questions"></label></div></div>
<p role="status"></p><button id="clear" hidden>Clear filters</button>'''
ids=set()
for pos,row in enumerate(field+rows):
    lead=''
    if pos<len(field):
        slug,kind,title,stakes,evidence,test,measure,needs,refs=map(escape,row)
        collection='field'
        n=pos+1
        meta=kind
        lead=f'<span class="stakes">{stakes}</span>'
        links=[]
        for ref in refs.split(';'):
            label,target=ref.split('|')
            if not target.startswith('https://'): target='https://arxiv.org/abs/'+target
            links.append(f'<a href="{target}">{label} ↗</a>')
        sources=''.join(links)
    else:
        n=pos-len(field)+1
        collection='lab'
        slug,kind,source,url,title,evidence,test,measure,needs=map(escape,row)
        if not url.startswith('https://'): url=learn+'recipes/'+url.replace('#','/#')
        meta = source if source.startswith('Paper ') else f'{kind} · {source}'
        sources=f'<a href="{url}">{source} ↗</a>'
        if slug=='grammar':
            sources+=f'<a href="{learn}recipes/inkling-2-mini-sv-hemma-v0.1/#check">Inkling 2 Mini · Hemma v0.1 ↗</a>'
    assert slug not in ids
    ids.add(slug)
    out+=f'''
<details id="{slug}" data-kind="{kind}" data-collection="{collection}">
<summary><span class="num">{n:02}</span><span class="text"><span class="meta">{meta}</span><span class="title">{title}</span>{lead}</span><span class="plus" aria-hidden="true"></span></summary>
<div class="brief"><h2>What the research shows</h2><p>{evidence}</p>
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
(root/'index.html').write_text(out)
