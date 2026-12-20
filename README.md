# Open Research

A Renaissance Labs preview of research questions about AI models. Each entry connects published evidence to a proposed experiment. The proposals are starting points for investigation and may overlap with ongoing research.

Edit `field.tsv` for questions from the wider field or `lab.tsv` for questions drawn from lab work. Run `python3 build.py` and commit the regenerated `index.html`. Use `python3 -m http.server 8792 --bind 127.0.0.1` for local review.

The preview uses GitHub Pages from the root of main. It has no custom domain.

## Training loop

The explorer shows four questions for one stage, drawn from two primary areas. Change stages with the wheel, arrow keys or previous and next buttons. Question links open a brief. Select a related stage there to return to the loop. The catalogue supports search, source and area filters. Share a question with its hash, a stage using `?stage=data`, or an area using `?area=corpus-quality`. Older two-stage links filter the catalogue by shared questions.

Edit `areas.tsv` to assign a primary area. Edit `pipeline.py` for the original question paths. Newer proposals use `frontier.tsv` with pipe-delimited ID, stages, source keys, question, motivation, method, metric and requirements. `sources.tsv` stores the corresponding findings and arXiv identifiers. The first stage is primary and later stages describe related decisions. The build checks that each question has a single primary area. Commit both generated files, `index.html` and `questions.json`.
