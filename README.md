# Open Research

A Renaissance Labs preview of research questions about AI models. Each entry connects published evidence to a proposed experiment. The proposals are starting points for investigation and may overlap with ongoing research.

Edit `field.tsv` for questions from the wider field or `lab.tsv` for questions drawn from lab work. Run `python3 build.py` and commit the regenerated `index.html`. Use `python3 -m http.server 8792 --bind 127.0.0.1` for local review.

The preview uses GitHub Pages from the root of main. It has no custom domain.

## Training loop

The training stages filter an inline reader. The optional wheel illustrates the stages. A question hash opens the corresponding brief. Stage, area and source filters, searches and two-stage URLs are shareable.

Edit `comparisons.tsv` for the comparison arms and metric of each experiment. Custom illustrations in `app.js` use example inputs and budgets. They do not predict model performance.

The browser loads `catalog.json` for search, renders up to 20 results at once and retrieves full briefs in batches of 40 from `briefs/`. It caches six batches. The search index still grows with the number of questions. The full machine-readable export remains available in `questions.json`.

Edit `areas.tsv` to assign a primary area. Edit `pipeline.py` for the original question paths. Newer proposals use `frontier.tsv` with pipe-delimited ID, stages, source keys, question, motivation, method, metric and requirements. `sources.tsv` stores the corresponding findings and arXiv identifiers. The first stage is primary and later stages describe related decisions. The build checks that each question has a single primary area. Commit `index.html`, `catalog.json`, `briefs/` and `questions.json` after rebuilding.
