# AGENTS.md

## Cursor Cloud specific instructions

This repository is the **GitHub Skills "Introduction to GitHub"** interactive exercise. It is
**not a software application** — there is intentionally no source code, no package manager, no
dependencies, no build step, no test suite, and no runnable service.

What the repo actually contains:
- Markdown content: `README.md`, `PROFILE.md`, and step instructions under `.github/steps/`.
- GitHub Actions workflows under `.github/workflows/` (`0-start-exercise.yml` … `4-merge-your-pull-request.yml`)
  that drive the tutorial. These run **server-side on GitHub** (triggered by `push`, `pull_request`,
  and `issues` events) and depend on the external reusable workflow `skills/exercise-toolkit@v0.1.0`.
  They cannot be meaningfully executed in a local sandbox.

Implications for future agents:
- There is nothing to install, build, lint, or test locally. Do not go looking for an app to run —
  there isn't one. The environment update script is a no-op (`git` is the only tool needed).
- The "product" is the Git/GitHub learning flow itself: create a branch, commit a file (the exercise
  edits `PROFILE.md`), open a pull request, and merge it. Demonstrating the environment means
  exercising this git workflow.
- The real GitHub Skills flow expects a branch literally named `my-first-branch` with a change to
  `PROFILE.md` (see `.github/workflows/2-commit-a-file.yml`). Cloud-agent branch-naming rules
  (`cursor/<name>-c669`) will not trigger those exercise workflows; that is expected and fine for
  local development/demonstration.
