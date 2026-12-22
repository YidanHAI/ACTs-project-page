<p align="center">
  <a href="https://yidanhai.github.io/ACTs-project-page/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/acts-logo-dark.svg">
      <img src="assets/acts-logo.svg" width="184" alt="ACTS">
    </picture>
  </a>
</p>

<h1 align="center">ACTS project page</h1>

<p align="center">
  <strong>Controlling Evidence Acquisition Before Writing Questions for Search Agents</strong><br>
  Yidan Huang · Wentao Tan · Yicheng Wang · Zhixiang Liang · Yifei Liu · Qiong Cao<br>
  <strong>Joy Future Academy</strong> &nbsp; · &nbsp; <strong>Accepted at ICLR 2027</strong>
</p>

<p align="center">
  <a href="https://yidanhai.github.io/ACTs-project-page/">Project page</a> &nbsp; · &nbsp;
  <a href="https://arxiv.org/pdf/2612.30580v1">Paper (PDF)</a> &nbsp; · &nbsp;
  <a href="https://arxiv.org/abs/2612.30580">arXiv:2612.30580</a> &nbsp; · &nbsp;
  <a href="https://openreview.net/forum?id=4tJjN1SYkM">OpenReview</a>
</p>

<p align="center">
  <strong><a href="https://yidanhai.github.io/ACTs-project-page/#trace">Example</a> &nbsp; / &nbsp;
  <a href="https://yidanhai.github.io/ACTs-project-page/#method">Method</a> &nbsp; / &nbsp;
  <a href="https://yidanhai.github.io/ACTs-project-page/#results">Results</a> &nbsp; / &nbsp;
  <a href="https://yidanhai.github.io/ACTs-project-page/#resources">Resources</a> &nbsp; / &nbsp;
  <a href="https://yidanhai.github.io/ACTs-project-page/#citation">Citation</a> &nbsp; / &nbsp;
  <a href="#local-preview">Local preview</a></strong>
</p>

[![ACTS — round two of the published search trace](assets/social.png)](https://yidanhai.github.io/ACTs-project-page/#trace)

Replay the three rounds from [Appendix D.2](https://arxiv.org/pdf/2612.30580v1#page=21),
inspect the [seven candidate subsets](https://yidanhai.github.io/ACTs-project-page/#selection)
and compare the matched ReAct and ACTS results across three backbones.
The site displays the published v1 example and results, not the training split.

## Local Preview

This is a static site. All figures, fonts and scripts are local. Open `index.html` directly, or serve the directory with:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:8000`. The results table in `index.html` is the source for the chart in `script.js`. Keep the site's resource links aligned with actual public availability.

## License

Site code: [Apache 2.0](LICENSE). The bundled [DM Sans](assets/fonts/dm-sans/OFL.txt), [Newsreader](assets/fonts/newsreader/OFL.txt) and [IBM Plex Mono](assets/fonts/ibm-plex-mono/OFL.txt) fonts retain their SIL Open Font Licenses.
