# Open Research

A Renaissance Labs preview of research questions about AI models. Each entry connects published evidence to a proposed experiment. The proposals are starting points for investigation and may overlap with ongoing research.

Edit `field.tsv` for questions from the wider field or `lab.tsv` for questions drawn from lab work. Run `python3 build.py` and commit the regenerated `index.html`. Use `python3 -m http.server 8792 --bind 127.0.0.1` for local review.

The preview uses GitHub Pages from the root of main. It has no custom domain.

## Research map

The map uses the editorial assignments in `pipeline.py`. List the principal stage first and add another only when the question directly concerns that stage. Every question contributes once per stage and once per unordered pair of its stages. These counts describe the collection, not the prevalence of a topic in the literature. Stages overlap and evaluation can happen throughout training.

The build emits `questions.json` alongside the page. Commit both outputs. Stable IDs support direct links like `#thinking-language` and stage intersections like `?stage=data,base`. Assets and links are relative so the same build can run at a project path or the root of a future research domain.

## Training loop

The process view follows ten editorial stages, starting with data and returning from evaluation to the next data selection. They illustrate a typical workflow. Research and evaluation happen throughout. Each dot is attached to one primary stage. Totals include secondary stages, so they overlap.

The new studies are in `frontier.tsv`, with pipe-delimited fields for slug, stages, source keys, question, motivation, comparison, metric and requirements. `sources.tsv` links the source keys to arXiv identifiers, labels and findings. Keep proposed experiments separate from published results. For legacy field and lab entries, assign stages in `pipeline.py`. Rebuild with `python3 build.py`. The two views share stage URLs and question anchors.

## Area overview

Each line of `areas.tsv` assigns a named area to a stage and lists its question IDs. Select the primary stage by what the proposed experiment changes or audits. Other stages describe a direct comparison, input or measurement. These editorial links are research hypotheses and design choices. The build checks that every question occurs once and that its primary stage matches the area.

The overview shows one dot per question. A solid connector highlights the primary stage and dashed connectors show related stages. Stage filters include related work, while area filters include only the assigned IDs. Use `?area=corpus-quality` to share a research area.
