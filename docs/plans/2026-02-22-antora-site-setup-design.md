# NOS220 Antora Site Setup - Design Document

**Date:** 2026-02-22
**Status:** Approved

## Overview

Convert the NOS 220 - Linux Administration I course materials from a flat AsciiDoc book structure to an Antora documentation site, deployed via GitHub Actions to GitHub Pages.

## Decisions

- **Audience:** Student-facing course website
- **Deployment:** GitHub Pages (frazier-at-cpcc.github.io/NOS220)
- **Structure:** Single Antora component with nav-by-week (Approach 1)
- **UI:** Full custom theme based on Antora Default UI
- **Brand:** Professional dark blue/slate (#1e3a5f) primary, warm accent (#e8913a), system fonts

## File Structure

```
NOS220/
├── antora-playbook.yml
├── docs/
│   ├── antora.yml
│   └── modules/
│       └── ROOT/
│           ├── nav.adoc
│           └── pages/
│               ├── index.adoc
│               ├── front-matter/
│               ├── week-01/ ... week-08/
├── ui-bundle/
│   ├── package.json
│   └── src/
│       ├── css/custom.css
│       ├── partials/ (header-content.hbs, footer-content.hbs)
│       └── layouts/default.hbs
├── .github/workflows/publish.yml
├── .gitignore
└── package.json
```

## Content Migration

1. Remove aggregator files (book.adoc, _week-*.adoc, _chapter-*.adoc, _front-matter.adoc)
2. Adjust headings: remove numbered prefixes, ensure each page starts with `= Title`
3. Remove `leveloffset` attributes
4. Convert cross-references to Antora `xref:` syntax
5. Move book-level attributes to `antora.yml`
6. Create `index.adoc` landing page

## Navigation

Hierarchical sidebar: Home > Front Matter > Week 1-8 (each with chapters and sections) > Assignments

## Custom UI

- Fork Antora Default UI, customize templates/CSS
- Dark blue header with course title
- Warm accent for links/highlights
- System font stack, enhanced code block styling
- Simple CPCC footer
- Built with Gulp, outputs ui-bundle.zip

## GitHub Actions

- Trigger: push to main
- Steps: checkout, install Node, install deps, build UI bundle, run Antora, deploy to GitHub Pages
- Uses modern actions/deploy-pages approach
