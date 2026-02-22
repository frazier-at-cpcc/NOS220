# NOS220 Antora Site Setup - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Convert the NOS 220 Linux Administration I course from flat AsciiDoc to an Antora documentation site deployed to GitHub Pages with a custom UI.

**Architecture:** Single Antora component (`nos220`) with a ROOT module. All ~150 section files become standalone pages organized by week/chapter in the `pages/` directory. Navigation is a single `nav.adoc` with a hierarchical week > chapter > section structure. A custom UI bundle overrides the Antora Default UI with school branding. GitHub Actions builds the UI bundle and site on push to `main`, deploying to GitHub Pages.

**Tech Stack:** Antora 3.x, Node.js 20, Gulp (UI build), GitHub Actions, GitHub Pages

---

### Task 1: Create Antora Directory Structure

**Files:**
- Create: `docs/antora.yml`
- Create: `docs/modules/ROOT/nav.adoc` (placeholder)
- Create: `docs/modules/ROOT/pages/` (directory)

**Step 1: Create the directory structure**

Run:
```bash
mkdir -p docs/modules/ROOT/pages
```

**Step 2: Create `docs/antora.yml`**

```yaml
name: nos220
title: NOS 220 - Linux Administration I
version: ~
nav:
  - modules/ROOT/nav.adoc
asciidoc:
  attributes:
    icons: font
    source-highlighter: highlight.js
    sectnums: ''
    sectnumlevels: 4
```

**Step 3: Create placeholder `docs/modules/ROOT/nav.adoc`**

```asciidoc
* xref:index.adoc[Home]
```

**Step 4: Commit**

```bash
git add docs/antora.yml docs/modules/ROOT/nav.adoc
git commit -m "chore: create Antora directory structure and component descriptor"
```

---

### Task 2: Move Content Files to Antora Pages Directory

**Files:**
- Move: `front-matter/*.adoc` (excluding `_front-matter.adoc`) -> `docs/modules/ROOT/pages/front-matter/`
- Move: `week-01/` through `week-08/` contents -> `docs/modules/ROOT/pages/week-01/` through `week-08/`

This task moves all content files while preserving the week/chapter/section directory structure. Aggregator files (`book.adoc`, `_*.adoc`) are left in place for now (removed in Task 3).

**Step 1: Create target directories and copy front-matter**

Run:
```bash
mkdir -p docs/modules/ROOT/pages/front-matter
cp front-matter/document-conventions.adoc docs/modules/ROOT/pages/front-matter/
cp front-matter/introduction.adoc docs/modules/ROOT/pages/front-matter/
cp front-matter/classroom-environment.adoc docs/modules/ROOT/pages/front-matter/
cp front-matter/lab-exercises.adoc docs/modules/ROOT/pages/front-matter/
```

**Step 2: Copy week directories (content files only, skip aggregators)**

Run this script to copy all section, overview, assignment, and exam files while preserving directory structure:

```bash
for week in week-01 week-02 week-03 week-04 week-05 week-06 week-07 week-08; do
  # Create week directory
  mkdir -p "docs/modules/ROOT/pages/${week}"

  # Copy week overview and assignments
  for f in "${week}"/week-*-overview.adoc "${week}"/week-*-assignments.adoc; do
    [ -f "$f" ] && cp "$f" "docs/modules/ROOT/pages/${week}/"
  done

  # Copy exam files if they exist (midterm, final)
  for f in "${week}"/midterm-exam.adoc "${week}"/final-exam.adoc; do
    [ -f "$f" ] && cp "$f" "docs/modules/ROOT/pages/${week}/"
  done

  # Copy chapter directories (section files only, skip _chapter-*.adoc)
  for chapter_dir in "${week}"/chapter-*/; do
    [ -d "$chapter_dir" ] || continue
    chapter_name=$(basename "$chapter_dir")
    mkdir -p "docs/modules/ROOT/pages/${week}/${chapter_name}"
    for section in "${chapter_dir}"/section-*.adoc; do
      [ -f "$section" ] && cp "$section" "docs/modules/ROOT/pages/${week}/${chapter_name}/"
    done
  done
done
```

**Step 3: Verify file count**

Run:
```bash
find docs/modules/ROOT/pages -name "*.adoc" | wc -l
```
Expected: approximately 150 files (all section, overview, assignment, and exam files).

**Step 4: Commit**

```bash
git add docs/modules/ROOT/pages/
git commit -m "chore: copy content files to Antora pages directory"
```

---

### Task 3: Fix AsciiDoc Headings for Antora Compatibility

**Files:**
- Modify: All `docs/modules/ROOT/pages/**/section-*.adoc` files
- Modify: All `docs/modules/ROOT/pages/**/week-*-overview.adoc` files
- Modify: All `docs/modules/ROOT/pages/**/week-*-assignments.adoc` files
- Modify: All `docs/modules/ROOT/pages/**/*-exam.adoc` files
- Modify: All `docs/modules/ROOT/pages/front-matter/*.adoc` files

Antora pages must each start with a level-0 heading (`= Title`). Current section files have numbered prefixes like `= 1.1. Changing the Shell Environment` that need to become `= Changing the Shell Environment`.

**Step 1: Write a script to fix section headings**

Create `scripts/fix-headings.sh`:

```bash
#!/bin/bash
# Remove numbered prefixes from section headings
# Transforms "= 1.1. Title" to "= Title"
# Transforms "= 12.3. Title" to "= Title"
# Only modifies the first line if it matches the pattern

find docs/modules/ROOT/pages -name "section-*.adoc" | while read -r file; do
  # Match patterns like "= 1.1. ", "= 10.2. ", "= 5.12. "
  if head -1 "$file" | grep -qE '^= [0-9]+\.[0-9]+\. '; then
    sed -i '' '1s/^= [0-9]*\.[0-9]*\. /= /' "$file"
  fi
done

echo "Done. Headings fixed."
```

**Step 2: Run the script**

Run:
```bash
chmod +x scripts/fix-headings.sh
bash scripts/fix-headings.sh
```

**Step 3: Spot-check a few files**

Run:
```bash
head -1 docs/modules/ROOT/pages/week-01/chapter-01/section-01-01.adoc
head -1 docs/modules/ROOT/pages/week-06/chapter-10/section-10-01.adoc
head -1 docs/modules/ROOT/pages/week-08/chapter-18/section-18-09.adoc
```

Expected:
```
= Changing the Shell Environment
= Creating and Managing File Systems on Standard Partitions
= Summary
```

**Step 4: Commit**

```bash
git add docs/modules/ROOT/pages/ scripts/
git commit -m "fix: remove numbered prefixes from section headings for Antora"
```

---

### Task 4: Create the Landing Page

**Files:**
- Create: `docs/modules/ROOT/pages/index.adoc`

**Step 1: Write the landing page**

```asciidoc
= NOS 220: Linux Administration I
:page-layout: home

An 8-week practical guide to Linux system administration based on Red Hat Enterprise Linux 10 (RHEL 10).

== Course Overview

This course covers essential Linux system administration skills including shell scripting, task scheduling, system logging, SELinux security, storage management, network security, containers, and more.

== Weekly Schedule

[cols="1,3",options="header"]
|===
|Week |Topics

|xref:week-01/week-01-overview.adoc[Week 1]
|Shell Scripting and Text Processing

|xref:week-02/week-02-overview.adoc[Week 2]
|Task Scheduling

|xref:week-03/week-03-overview.adoc[Week 3]
|System Logging and Time Synchronization

|xref:week-04/week-04-overview.adoc[Week 4]
|SELinux Security + Midterm Exam

|xref:week-05/week-05-overview.adoc[Week 5]
|Archiving, File Transfer, and Performance Tuning

|xref:week-06/week-06-overview.adoc[Week 6]
|Storage Management and Logical Volumes

|xref:week-07/week-07-overview.adoc[Week 7]
|System Recovery, Network Security, NFS, and Installation

|xref:week-08/week-08-overview.adoc[Week 8]
|Containers, Image-based RHEL, and Course Review + Final Exam
|===

== Getting Started

Start with the xref:front-matter/introduction.adoc[Introduction] to learn about this course, then review the xref:front-matter/classroom-environment.adoc[Classroom Environment] setup.
```

**Step 2: Commit**

```bash
git add docs/modules/ROOT/pages/index.adoc
git commit -m "feat: add landing page for Antora site"
```

---

### Task 5: Build the Complete Navigation File

**Files:**
- Modify: `docs/modules/ROOT/nav.adoc`

This is the sidebar navigation. It must reference every content page using `xref:` syntax. Build it from the complete file inventory gathered during exploration.

**Step 1: Write the full nav.adoc**

The nav file should follow this structure (abbreviated — the full version must include ALL section files):

```asciidoc
* xref:index.adoc[Home]

.Front Matter
* xref:front-matter/introduction.adoc[Introduction]
* xref:front-matter/document-conventions.adoc[Document Conventions]
* xref:front-matter/classroom-environment.adoc[Classroom Environment]
* xref:front-matter/lab-exercises.adoc[Lab Exercises]

.Week 1: Shell Scripting and Text Processing
* xref:week-01/week-01-overview.adoc[Overview]
* Chapter 1: Shell Scripting and the Command Line
** xref:week-01/chapter-01/section-01-01.adoc[Changing the Shell Environment]
** xref:week-01/chapter-01/section-01-02.adoc[Guided Exercise: Change the Shell Environment]
** xref:week-01/chapter-01/section-01-03.adoc[Writing Simple Bash Scripts]
** xref:week-01/chapter-01/section-01-04.adoc[Guided Exercise: Write Simple Bash Scripts]
** xref:week-01/chapter-01/section-01-05.adoc[Running Loops and Conditional Commands]
** xref:week-01/chapter-01/section-01-06.adoc[Guided Exercise: Run Loops and Conditional Commands]
** xref:week-01/chapter-01/section-01-07.adoc[Lab: Shell Scripting and the Command Line]
** xref:week-01/chapter-01/section-01-08.adoc[Summary]
* Chapter 2: Using Regular Expressions
** xref:week-01/chapter-02/section-02-01.adoc[Matching Text with Regular Expressions]
** xref:week-01/chapter-02/section-02-02.adoc[Guided Exercise: Match Text with Regular Expressions]
** xref:week-01/chapter-02/section-02-03.adoc[Quiz: Matching Text with Regular Expressions]
** xref:week-01/chapter-02/section-02-04.adoc[Summary]
* xref:week-01/week-01-assignments.adoc[Assignments]

.Week 2: Task Scheduling
* xref:week-02/week-02-overview.adoc[Overview]
* Chapter 3: Scheduling User Tasks
** xref:week-02/chapter-03/section-03-01.adoc[Scheduling a Future User Job]
** xref:week-02/chapter-03/section-03-02.adoc[Guided Exercise: Schedule a Future User Job]
** xref:week-02/chapter-03/section-03-03.adoc[Scheduling Recurring User Jobs]
** xref:week-02/chapter-03/section-03-04.adoc[Guided Exercise: Schedule Recurring User Jobs]
** xref:week-02/chapter-03/section-03-05.adoc[Quiz: Scheduling User Tasks]
** xref:week-02/chapter-03/section-03-06.adoc[Summary]
* Chapter 4: Scheduling System Tasks
** xref:week-02/chapter-04/section-04-01.adoc[Managing Repeating Jobs by Using Systemd Timer Units]
** xref:week-02/chapter-04/section-04-02.adoc[Guided Exercise: Manage Repeating Jobs by Using Systemd Timer Units]
** xref:week-02/chapter-04/section-04-03.adoc[Managing Temporary Files]
** xref:week-02/chapter-04/section-04-04.adoc[Guided Exercise: Manage Temporary Files]
** xref:week-02/chapter-04/section-04-05.adoc[Scheduling Recurring System Tasks with Cron]
** xref:week-02/chapter-04/section-04-06.adoc[Guided Exercise: Schedule a Recurring System Task with Cron]
** xref:week-02/chapter-04/section-04-07.adoc[Quiz: Scheduling User Tasks]
** xref:week-02/chapter-04/section-04-08.adoc[Summary]
* xref:week-02/week-02-assignments.adoc[Assignments]

.Week 3: System Logging and Time Synchronization
* xref:week-03/week-03-overview.adoc[Overview]
* Chapter 5: Analyzing and Storing Logs
** xref:week-03/chapter-05/section-05-01.adoc[The System Log Architecture]
** xref:week-03/chapter-05/section-05-02.adoc[Quiz: The System Log Architecture]
** xref:week-03/chapter-05/section-05-03.adoc[Interpreting and Managing Syslog Events]
** xref:week-03/chapter-05/section-05-04.adoc[Guided Exercise: Interpret and Manage Syslog Events]
** xref:week-03/chapter-05/section-05-05.adoc[Finding and Interpreting System Journal Log Entries]
** xref:week-03/chapter-05/section-05-06.adoc[Guided Exercise: Find and Interpret System Journal Log Entries]
** xref:week-03/chapter-05/section-05-07.adoc[Configuring a Persistent System Journal]
** xref:week-03/chapter-05/section-05-08.adoc[Guided Exercise: Configure a Persistent System Journal]
** xref:week-03/chapter-05/section-05-09.adoc[Maintaining Synchronized Time]
** xref:week-03/chapter-05/section-05-10.adoc[Guided Exercise: Maintain Synchronized Time]
** xref:week-03/chapter-05/section-05-11.adoc[Lab: Analyze and Store Logs]
** xref:week-03/chapter-05/section-05-12.adoc[Summary]
* xref:week-03/week-03-assignments.adoc[Assignments]

.Week 4: SELinux Security + Midterm Exam
* xref:week-04/week-04-overview.adoc[Overview]
* Chapter 6: Managing Security with SELinux
** xref:week-04/chapter-06/section-06-01.adoc[Operating SELinux]
** xref:week-04/chapter-06/section-06-02.adoc[Guided Exercise: Operate SELinux]
** xref:week-04/chapter-06/section-06-03.adoc[Controlling SELinux File Contexts]
** xref:week-04/chapter-06/section-06-04.adoc[Guided Exercise: Control SELinux File Contexts]
** xref:week-04/chapter-06/section-06-05.adoc[Tuning the SELinux Policy by Adjusting Booleans]
** xref:week-04/chapter-06/section-06-06.adoc[Guided Exercise: Tune the SELinux Policy by Adjusting Booleans]
** xref:week-04/chapter-06/section-06-07.adoc[Investigating and Resolving SELinux Issues]
** xref:week-04/chapter-06/section-06-08.adoc[Guided Exercise: Investigate and Resolve SELinux Issues]
** xref:week-04/chapter-06/section-06-09.adoc[Lab: Manage Security with SELinux]
** xref:week-04/chapter-06/section-06-10.adoc[Summary]
* xref:week-04/midterm-exam.adoc[Midterm Exam]
* xref:week-04/week-04-assignments.adoc[Assignments]

.Week 5: Archiving, File Transfer, and Performance Tuning
* xref:week-05/week-05-overview.adoc[Overview]
* Chapter 7: Archiving Files
** xref:week-05/chapter-07/section-07-01.adoc[Managing Compressed Tar Archives]
** xref:week-05/chapter-07/section-07-02.adoc[Guided Exercise: Manage Compressed Tar Archives]
** xref:week-05/chapter-07/section-07-03.adoc[Summary]
* Chapter 8: Transferring Files
** xref:week-05/chapter-08/section-08-01.adoc[Transferring Files Between Systems]
** xref:week-05/chapter-08/section-08-02.adoc[Guided Exercise: Transfer Files Between Systems]
** xref:week-05/chapter-08/section-08-03.adoc[Synchronizing Content Between Systems]
** xref:week-05/chapter-08/section-08-04.adoc[Guided Exercise: Synchronize Content Between Systems]
** xref:week-05/chapter-08/section-08-05.adoc[Lab: Transfer Files]
** xref:week-05/chapter-08/section-08-06.adoc[Summary]
* Chapter 9: Tuning System Performance
** xref:week-05/chapter-09/section-09-01.adoc[Setting a Tuning Profile]
** xref:week-05/chapter-09/section-09-02.adoc[Guided Exercise: Set a Tuning Profile]
** xref:week-05/chapter-09/section-09-03.adoc[Influencing Process Scheduling]
** xref:week-05/chapter-09/section-09-04.adoc[Guided Exercise: Influence Process Scheduling]
** xref:week-05/chapter-09/section-09-05.adoc[Lab: Tune System Performance]
** xref:week-05/chapter-09/section-09-06.adoc[Summary]
* xref:week-05/week-05-assignments.adoc[Assignments]

.Week 6: Storage Management and Logical Volumes
* xref:week-06/week-06-overview.adoc[Overview]
* Chapter 10: Managing Basic Storage
** xref:week-06/chapter-10/section-10-01.adoc[Creating and Managing File Systems on Standard Partitions]
** xref:week-06/chapter-10/section-10-02.adoc[Guided Exercise: Create and Manage File Systems on Standard Partitions]
** xref:week-06/chapter-10/section-10-03.adoc[Managing Swap Space]
** xref:week-06/chapter-10/section-10-04.adoc[Guided Exercise: Manage Swap Space]
** xref:week-06/chapter-10/section-10-05.adoc[Lab: Manage Basic Storage]
** xref:week-06/chapter-10/section-10-06.adoc[Summary]
* Chapter 11: Managing Storage with Logical Volume Manager
** xref:week-06/chapter-11/section-11-01.adoc[Creating Logical Volumes]
** xref:week-06/chapter-11/section-11-02.adoc[Guided Exercise: Create Logical Volumes]
** xref:week-06/chapter-11/section-11-03.adoc[Extending a Logical Volume]
** xref:week-06/chapter-11/section-11-04.adoc[Guided Exercise: Extend a Logical Volume]
** xref:week-06/chapter-11/section-11-05.adoc[Replacing Physical Volumes and Managing LVM]
** xref:week-06/chapter-11/section-11-06.adoc[Quiz: Replacing Physical Volumes and Managing LVM]
** xref:week-06/chapter-11/section-11-07.adoc[Lab: Manage Storage with Logical Volume Manager]
** xref:week-06/chapter-11/section-11-08.adoc[Summary]
* Chapter 12: Controlling and Troubleshooting the Boot Process
** xref:week-06/chapter-12/section-12-01.adoc[Managing the Boot Loader and Kernel Command Line]
** xref:week-06/chapter-12/section-12-02.adoc[Guided Exercise: Manage the Boot Loader and Kernel Command Line]
** xref:week-06/chapter-12/section-12-03.adoc[Exploring the Boot Process and Selecting a Boot Target]
** xref:week-06/chapter-12/section-12-04.adoc[Guided Exercise: Explore the Boot Process and Select a Boot Target]
** xref:week-06/chapter-12/section-12-05.adoc[Repairing Damaged File Systems at Boot Time]
** xref:week-06/chapter-12/section-12-06.adoc[Guided Exercise: Repair a Damaged File System at Boot Time]
** xref:week-06/chapter-12/section-12-07.adoc[Lab: Control and Troubleshoot the Boot Process]
** xref:week-06/chapter-12/section-12-08.adoc[Summary]
* xref:week-06/week-06-assignments.adoc[Assignments]

.Week 7: System Recovery, Network Security, NFS, and Installation
* xref:week-07/week-07-overview.adoc[Overview]
* Chapter 13: Recovering Superuser Access
** xref:week-07/chapter-13/section-13-01.adoc[Regaining Superuser Access and Resetting the Root Password]
** xref:week-07/chapter-13/section-13-02.adoc[Guided Exercise: Regain Superuser Access and Reset the Root Password]
** xref:week-07/chapter-13/section-13-03.adoc[Summary]
* Chapter 14: Managing Network Security
** xref:week-07/chapter-14/section-14-01.adoc[Managing Server Firewalls]
** xref:week-07/chapter-14/section-14-02.adoc[Guided Exercise: Manage a Server Firewall]
** xref:week-07/chapter-14/section-14-03.adoc[SELinux Port Labeling]
** xref:week-07/chapter-14/section-14-04.adoc[Guided Exercise: SELinux Port Labeling]
** xref:week-07/chapter-14/section-14-05.adoc[Lab: Manage Network Security]
** xref:week-07/chapter-14/section-14-06.adoc[Summary]
* Chapter 15: Accessing Network-attached Storage
** xref:week-07/chapter-15/section-15-01.adoc[Mounting NFS File Systems]
** xref:week-07/chapter-15/section-15-02.adoc[Guided Exercise: Mount NFS File Systems]
** xref:week-07/chapter-15/section-15-03.adoc[Automounting Storage Devices]
** xref:week-07/chapter-15/section-15-04.adoc[Guided Exercise: Automount Storage Devices]
** xref:week-07/chapter-15/section-15-05.adoc[Lab: Access Network-attached Storage]
** xref:week-07/chapter-15/section-15-06.adoc[Summary]
* Chapter 16: Installing Red Hat Enterprise Linux
** xref:week-07/chapter-16/section-16-01.adoc[Installing Red Hat Enterprise Linux Interactively]
** xref:week-07/chapter-16/section-16-02.adoc[Guided Exercise: Install Red Hat Enterprise Linux Interactively]
** xref:week-07/chapter-16/section-16-03.adoc[Automating Red Hat Enterprise Linux Installation with Kickstart]
** xref:week-07/chapter-16/section-16-04.adoc[Guided Exercise: Automate Red Hat Enterprise Linux Installation with Kickstart]
** xref:week-07/chapter-16/section-16-05.adoc[Quiz: Installing Red Hat Enterprise Linux]
** xref:week-07/chapter-16/section-16-06.adoc[Summary]
* xref:week-07/week-07-assignments.adoc[Assignments]

.Week 8: Containers, Image-based RHEL, and Course Review + Final Exam
* xref:week-08/week-08-overview.adoc[Overview]
* Chapter 17: Managing Containers with Podman
** xref:week-08/chapter-17/section-17-01.adoc[Introduction to Containers]
** xref:week-08/chapter-17/section-17-02.adoc[Quiz: Introduction to Containers]
** xref:week-08/chapter-17/section-17-03.adoc[Running Containers with Podman]
** xref:week-08/chapter-17/section-17-04.adoc[Guided Exercise: Run Containers with Podman]
** xref:week-08/chapter-17/section-17-05.adoc[Creating and Managing Container Images]
** xref:week-08/chapter-17/section-17-06.adoc[Guided Exercise: Create and Manage Container Images]
** xref:week-08/chapter-17/section-17-07.adoc[Lab: Manage Containers with Podman]
** xref:week-08/chapter-17/section-17-08.adoc[Summary]
* Chapter 18: Working with Image-based Red Hat Enterprise Linux
** xref:week-08/chapter-18/section-18-01.adoc[Image Mode for Red Hat Enterprise Linux]
** xref:week-08/chapter-18/section-18-02.adoc[Quiz: Image Mode for Red Hat Enterprise Linux]
** xref:week-08/chapter-18/section-18-03.adoc[Creating Installable Images for Image Mode]
** xref:week-08/chapter-18/section-18-04.adoc[Guided Exercise: Create Installable Images for Image Mode]
** xref:week-08/chapter-18/section-18-05.adoc[Installing Red Hat Enterprise Linux by Using Image Mode]
** xref:week-08/chapter-18/section-18-06.adoc[Guided Exercise: Install Red Hat Enterprise Linux by Using Image Mode]
** xref:week-08/chapter-18/section-18-07.adoc[Managing Image Mode-based Systems]
** xref:week-08/chapter-18/section-18-08.adoc[Guided Exercise: Manage Image Mode-based Systems]
** xref:week-08/chapter-18/section-18-09.adoc[Summary]
* Chapter 19: Comprehensive Review
** xref:week-08/chapter-19/section-19-01.adoc[Comprehensive Review]
** xref:week-08/chapter-19/section-19-02.adoc[Lab: Fix Boot Issues and Maintain Servers]
** xref:week-08/chapter-19/section-19-03.adoc[Lab: Configure and Manage File Systems and Storage]
** xref:week-08/chapter-19/section-19-04.adoc[Lab: Configure and Manage Server Security]
** xref:week-08/chapter-19/section-19-05.adoc[Lab: Run Containers]
* xref:week-08/final-exam.adoc[Final Exam]
* xref:week-08/week-08-assignments.adoc[Assignments]
```

**Step 2: Commit**

```bash
git add docs/modules/ROOT/nav.adoc
git commit -m "feat: add complete navigation file for all 19 chapters"
```

---

### Task 6: Create Root Playbook and Package Configuration

**Files:**
- Create: `antora-playbook.yml`
- Create: `package.json`
- Create: `.gitignore`

**Step 1: Create `antora-playbook.yml`**

```yaml
site:
  title: NOS 220 - Linux Administration I
  url: https://frazier-at-cpcc.github.io/NOS220
  start_page: nos220::index.adoc

content:
  sources:
    - url: .
      start_path: docs
      branches: HEAD

ui:
  bundle:
    url: ./ui-bundle/build/ui-bundle.zip
    snapshot: true

asciidoc:
  attributes:
    page-pagination: ''
```

**Step 2: Create `package.json`**

```json
{
  "name": "nos220-antora-site",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build:ui": "cd ui-bundle && npx gulp bundle",
    "build:site": "npx antora antora-playbook.yml",
    "build": "npm run build:ui && npm run build:site",
    "preview": "npx http-server build/site -c-1"
  },
  "devDependencies": {
    "@antora/cli": "^3.1.0",
    "@antora/site-generator": "^3.1.0"
  }
}
```

**Step 3: Create `.gitignore`**

```
node_modules/
build/
ui-bundle/build/
ui-bundle/node_modules/
.cache/
```

**Step 4: Commit**

```bash
git add antora-playbook.yml package.json .gitignore
git commit -m "chore: add Antora playbook, package.json, and .gitignore"
```

---

### Task 7: Create Custom UI Bundle

**Files:**
- Create: `ui-bundle/package.json`
- Create: `ui-bundle/gulpfile.js`
- Create: `ui-bundle/src/css/custom.css`
- Create: `ui-bundle/src/layouts/default.hbs`
- Create: `ui-bundle/src/partials/header-content.hbs`
- Create: `ui-bundle/src/partials/footer-content.hbs`
- Create: `ui-bundle/src/helpers/year.js`
- Create: `ui-bundle/preview-src/ui-model.yml`
- Create: `ui-bundle/src/img/` (directory)

This task creates a custom UI bundle that extends the Antora Default UI. The approach is to use `@antora/ui-default` as a base and apply CSS overrides and custom Handlebars partials on top.

**Step 1: Create `ui-bundle/package.json`**

```json
{
  "name": "nos220-antora-ui",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "gulp bundle"
  },
  "devDependencies": {
    "@antora/ui-default": "^0.3.0",
    "gulp": "^4.0.0",
    "gulp-zip": "^6.0.0",
    "merge-stream": "^2.0.0",
    "vinyl-fs": "^4.0.0",
    "through2": "^4.0.0"
  }
}
```

**Step 2: Create `ui-bundle/gulpfile.js`**

```javascript
'use strict'

const { parallel, series, src, dest } = require('gulp')
const zip = require('gulp-zip')
const merge = require('merge-stream')
const path = require('path')
const through = require('through2')
const vfs = require('vinyl-fs')

const UI_SRC = 'src'
const UI_DEST = 'build'
const BUNDLE_NAME = 'ui-bundle.zip'

// Get the default UI files
const defaultUiPath = path.dirname(require.resolve('@antora/ui-default'))

function bundleDefaultUi () {
  return vfs.src([
    path.join(defaultUiPath, '**/*'),
    '!' + path.join(defaultUiPath, 'css/**'),
    '!' + path.join(defaultUiPath, 'layouts/**'),
    '!' + path.join(defaultUiPath, 'partials/header-content.hbs'),
    '!' + path.join(defaultUiPath, 'partials/footer-content.hbs'),
  ])
}

function bundleDefaultCss () {
  return vfs.src(path.join(defaultUiPath, 'css/**'))
}

function bundleCustomSrc () {
  return vfs.src(path.join(UI_SRC, '**/*'))
}

function bundle () {
  return merge(bundleDefaultUi(), bundleDefaultCss(), bundleCustomSrc())
    .pipe(zip(BUNDLE_NAME))
    .pipe(dest(UI_DEST))
}

module.exports = { bundle, default: bundle }
```

**Step 3: Create `ui-bundle/src/css/custom.css`**

```css
/* NOS 220 Custom Theme */
/* Color palette: Dark blue #1e3a5f, Accent #e8913a, Light gray #f4f5f7 */

:root {
  --color-brand-primary: #1e3a5f;
  --color-brand-accent: #e8913a;
  --color-brand-light: #f4f5f7;
  --color-brand-dark: #0f1f33;
  --color-text-primary: #2c3e50;
  --color-text-secondary: #5a6b7d;
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', 'SF Mono', 'Cascadia Code', monospace;
}

/* Typography */
html {
  font-family: var(--font-sans);
  color: var(--color-text-primary);
}

/* Navbar */
.navbar {
  background-color: var(--color-brand-primary) !important;
  border-bottom: 3px solid var(--color-brand-accent);
}

.navbar .navbar-brand {
  color: #fff !important;
  font-weight: 700;
  font-size: 1.15rem;
  letter-spacing: -0.01em;
}

.navbar a {
  color: rgba(255, 255, 255, 0.9) !important;
}

.navbar a:hover {
  color: var(--color-brand-accent) !important;
}

/* Navigation sidebar */
.nav-panel-menu {
  background: var(--color-brand-light);
  border-right: 1px solid #e0e3e8;
}

.nav-panel-menu .nav-link {
  color: var(--color-text-primary);
  font-size: 0.875rem;
  padding: 0.3rem 0.75rem;
  border-radius: 4px;
  transition: background 0.15s ease;
}

.nav-panel-menu .nav-link:hover {
  background: rgba(30, 58, 95, 0.08);
  color: var(--color-brand-primary);
}

.nav-panel-menu .nav-link.is-current-page {
  background: rgba(30, 58, 95, 0.12);
  color: var(--color-brand-primary);
  font-weight: 600;
}

.nav-panel-menu .nav-text {
  color: var(--color-brand-primary);
  font-weight: 700;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  margin-top: 1rem;
}

/* Content area */
.doc {
  font-size: 1rem;
  line-height: 1.7;
  max-width: 48rem;
}

.doc h1 {
  color: var(--color-brand-primary);
  font-weight: 800;
  font-size: 2rem;
  border-bottom: 3px solid var(--color-brand-accent);
  padding-bottom: 0.5rem;
  margin-bottom: 1.5rem;
}

.doc h2 {
  color: var(--color-brand-primary);
  font-weight: 700;
  font-size: 1.5rem;
  margin-top: 2rem;
}

.doc h3 {
  color: var(--color-text-primary);
  font-weight: 600;
  font-size: 1.25rem;
}

/* Links */
.doc a {
  color: var(--color-brand-accent);
  text-decoration: none;
  font-weight: 500;
  border-bottom: 1px solid transparent;
  transition: border-color 0.15s ease;
}

.doc a:hover {
  border-bottom-color: var(--color-brand-accent);
}

/* Code blocks */
.doc .listingblock pre {
  background: #1a1a2e;
  color: #e0e0e0;
  border-radius: 8px;
  padding: 1.25rem;
  font-family: var(--font-mono);
  font-size: 0.875rem;
  line-height: 1.6;
  border: 1px solid #2d2d44;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
}

.doc .listingblock pre code {
  background: transparent;
  color: inherit;
  font-family: inherit;
}

/* Inline code */
.doc code {
  background: #eef1f6;
  color: var(--color-brand-primary);
  padding: 0.15em 0.4em;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.875em;
  font-weight: 500;
}

/* Admonition blocks */
.doc .admonitionblock {
  border-radius: 8px;
  padding: 1rem 1.25rem;
  margin: 1.5rem 0;
  border-left: 4px solid;
}

.doc .admonitionblock.note {
  background: #e8f4fd;
  border-color: #3498db;
}

.doc .admonitionblock.important {
  background: #fdf2e8;
  border-color: var(--color-brand-accent);
}

.doc .admonitionblock.warning {
  background: #fde8e8;
  border-color: #e74c3c;
}

.doc .admonitionblock.tip {
  background: #e8fde8;
  border-color: #27ae60;
}

/* Tables */
.doc table {
  border-collapse: collapse;
  width: 100%;
  margin: 1.5rem 0;
}

.doc table th {
  background: var(--color-brand-primary);
  color: #fff;
  padding: 0.75rem 1rem;
  text-align: left;
  font-weight: 600;
}

.doc table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e0e3e8;
}

.doc table tr:hover td {
  background: rgba(30, 58, 95, 0.03);
}

/* Pagination (next/prev) */
.pagination {
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e0e3e8;
}

.pagination a {
  color: var(--color-brand-primary);
  font-weight: 600;
}

/* Footer */
.footer {
  background: var(--color-brand-dark);
  color: rgba(255, 255, 255, 0.7);
  padding: 1.5rem 0;
  font-size: 0.875rem;
  text-align: center;
}

.footer a {
  color: var(--color-brand-accent);
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .doc h1 {
    font-size: 1.5rem;
  }

  .doc {
    font-size: 0.9375rem;
  }
}
```

**Step 4: Create `ui-bundle/src/partials/header-content.hbs`**

```handlebars
<header class="navbar">
  <div class="navbar-brand">
    <a class="navbar-item" href="{{or siteRootPath (or site.url '/')}}">NOS 220 &mdash; Linux Administration I</a>
    <span class="navbar-item" style="font-size: 0.8rem; opacity: 0.7;">Central Piedmont Community College</span>
  </div>
</header>
```

**Step 5: Create `ui-bundle/src/partials/footer-content.hbs`**

```handlebars
<footer class="footer">
  <div class="container">
    <p>NOS 220 &mdash; Linux Administration I &bull; Central Piedmont Community College</p>
    <p>Based on Red Hat Enterprise Linux 10 (RHEL 10)</p>
  </div>
</footer>
```

**Step 6: Create `ui-bundle/src/helpers/year.js`**

```javascript
'use strict'

module.exports = () => new Date().getFullYear()
```

**Step 7: Commit**

```bash
git add ui-bundle/
git commit -m "feat: add custom Antora UI bundle with CPCC branding"
```

---

### Task 8: Create GitHub Actions Workflow

**Files:**
- Create: `.github/workflows/publish.yml`

**Step 1: Create the workflow file**

```yaml
name: Build and Deploy Antora Site

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install root dependencies
        run: npm ci

      - name: Install UI dependencies
        run: cd ui-bundle && npm ci

      - name: Build UI bundle
        run: npm run build:ui

      - name: Build Antora site
        run: npm run build:site

      - name: Setup Pages
        uses: actions/configure-pages@v5

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: build/site

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

**Step 2: Commit**

```bash
git add .github/workflows/publish.yml
git commit -m "ci: add GitHub Actions workflow for Antora site deployment"
```

---

### Task 9: Remove Old Aggregator Files

**Files:**
- Delete: `book.adoc`
- Delete: `front-matter/_front-matter.adoc`
- Delete: `week-01/_week-01.adoc`, `week-01/chapter-01/_chapter-01.adoc`, `week-01/chapter-02/_chapter-02.adoc`
- Delete: All `_*.adoc` aggregator files in week-02 through week-08 and their chapter subdirectories

These files used `include::` directives that are replaced by Antora's `nav.adoc`.

**Step 1: Remove all aggregator files**

Run:
```bash
# Remove book.adoc
rm book.adoc

# Remove all _*.adoc aggregator files
find . -name '_*.adoc' -not -path './docs/*' -delete

# Verify they're gone
find . -name '_*.adoc' -not -path './docs/*'
```

Expected: no output (all aggregator files removed).

**Step 2: Commit**

```bash
git add -A
git commit -m "chore: remove old aggregator files replaced by Antora nav"
```

---

### Task 10: Install Dependencies and Test Local Build

**Step 1: Install root dependencies**

Run:
```bash
cd /Users/frazier/Downloads/NOS220
npm install
```

**Step 2: Install UI bundle dependencies**

Run:
```bash
cd /Users/frazier/Downloads/NOS220/ui-bundle
npm install
```

**Step 3: Build the UI bundle**

Run:
```bash
cd /Users/frazier/Downloads/NOS220
npm run build:ui
```

Expected: `ui-bundle/build/ui-bundle.zip` is created.

**Step 4: Build the Antora site**

Run:
```bash
npm run build:site
```

Expected: `build/site/` directory is created with HTML files. Check for errors in the output — Antora will report any broken xrefs or missing pages.

**Step 5: Preview locally (optional)**

Run:
```bash
npm run preview
```

Then open http://localhost:8080 in a browser.

**Step 6: Fix any issues found during the build**

If Antora reports broken xrefs or missing pages, fix them and re-run the build.

**Step 7: Commit any fixes**

```bash
git add -A
git commit -m "fix: resolve build issues found during local testing"
```

---

### Task 11: Enable GitHub Pages and Push

**Step 1: Ensure GitHub Pages is configured for Actions deployment**

In the GitHub repository settings (`Settings > Pages`), set the source to "GitHub Actions".

**Step 2: Push to main**

Run:
```bash
git push origin main
```

**Step 3: Verify the Actions workflow runs**

Check the GitHub Actions tab for the repository. The workflow should build the UI, build the site, and deploy to GitHub Pages.

**Step 4: Verify the site is live**

Visit: `https://frazier-at-cpcc.github.io/NOS220/`

---

## Summary

| Task | Description |
|------|-------------|
| 1 | Create Antora directory structure and component descriptor |
| 2 | Move content files to Antora pages directory |
| 3 | Fix AsciiDoc headings (remove numbered prefixes) |
| 4 | Create landing page (index.adoc) |
| 5 | Build complete navigation file |
| 6 | Create playbook, package.json, .gitignore |
| 7 | Create custom UI bundle |
| 8 | Create GitHub Actions workflow |
| 9 | Remove old aggregator files |
| 10 | Install dependencies and test local build |
| 11 | Enable GitHub Pages and push |
