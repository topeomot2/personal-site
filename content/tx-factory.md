---
title: "tx-factory: a software factory for TypeScript"
date: 2026-12-22
type: project
summary: "A TypeScript software factory. You describe a feature in a GitHub issue and approve it, and AI agents plan it, write the tests and code, review the work and open a pull request."
tags: [typescript, ai, software-factory, monorepo]
---

tx-factory is a software factory just for TypeScript. You describe a feature in a GitHub issue and approve it. AI agents plan it, write the tests and code, and review the work, then open a pull request for you to merge.

You can find the source at [github.com/topeomot2/tx-factory](https://github.com/topeomot2/tx-factory), and the installer on [npm](https://www.npmjs.com/package/@tx-factory/create). It is still a prerelease, so expect changes between versions.

This site is built with it. The share icons on the articles started as [an issue](https://github.com/topeomot2/personal-site/issues/21) and came back as [a pull request](https://github.com/topeomot2/personal-site/pull/22).

## What it does

- **Project starter:** one command creates a TypeScript monorepo on GitHub with the factory set up and running.
- **Four agents:** a planner, a critic, an implementer and a reviewer. Claude models plan and write the code, and an OpenAI model checks their work.
- **Specs and tests first:** every requirement has an ID, and a test that names it.
- **Checks:** types, lint, unit, integration, end-to-end and mutation tests, plus locked files that the agents cannot change.
- **Its own machine:** the agents run on Fly.io, separate from your computer. A small broker app holds the API keys, so the agents never see them.
- **Limits:** each attempt at a feature has a time limit and a spending limit.

You choose how much it asks you. It can stop after the plan, stop at the pull request (the default), or merge the pull request itself when every check passes. Some changes, such as those to authentication or dependencies, always wait for your review.

## Getting started

You need Node, pnpm, git, the GitHub and Fly.io command line tools, and API keys from Anthropic and OpenAI. Fly.io, Anthropic and OpenAI all charge for what you use.

```bash
npm create @tx-factory@next
```

To see the project files without creating anything on GitHub or Fly.io:

```bash
npm create @tx-factory@next -- --dry-run
```

A new project has no app in it, so you add the first one yourself. After that, you write an issue, add the `approved` label and review the pull request. The [README](https://github.com/topeomot2/tx-factory#readme) has the full steps and settings.

## Read more

I wrote about the decisions behind it in two parts:

- Part 1: [Why I built a software factory just for TypeScript](/articles/why-i-built-a-software-factory-just-for-typescript/)
- Part 2: [How the agents in TypeScript Factory work](/articles/how-the-agents-in-my-typescript-factory-work/)

## Built with

TypeScript, Turborepo, pnpm, Zod, Vitest, fast-check, Playwright, Testcontainers, Stryker and Hono. It is MIT licensed.
