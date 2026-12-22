---
title: "Why I built a software factory just for TypeScript"
date: 2026-12-22
type: article
summary: "Why I built my own software factory for TypeScript: any decision you can make outside the agent makes the agent better, and the language is the first one."
tags: [typescript, ai, software-factory, monorepo]
---

I understand why people are excited about software factories. You describe what you want, AI agents plan it, build it and review it, and you get a pull request at the end. I wanted that too. What I didn't want was one general factory for everything.

So this is me trying to build one myself, to see what it entails. I believe each project will need its own factory, different from the next one.

I tried the general route first, and I kept wanting something more specific. A general factory has to leave a lot open, because it doesn't know what you are building or what you are building it with. So the agent has to decide. Which test runner? Where do the tests go? How does the frontend know what the backend returns? It answers those questions again on every task, and it may not answer them the same way twice.

I believe that any decision you can make outside the agent makes the agent better. If I already know the answer, the agent shouldn't be spending its attention on the question. It should be working on the feature.

That belief is behind [tx-factory](https://github.com/topeomot2/tx-factory), and it is behind most of the choices in this article and the next one.

## The first decision is the language

My core language is TypeScript, so that was the first thing I took off the table. Once you settle the language, a lot of other decisions settle with it.

Most projects are a mix of backends and frontends, and I wanted to work on any combination. That led me to a monorepo, built with [Turborepo](https://turborepo.dev/). All the apps in the repo can share one package of contracts, written as [Zod](https://zod.dev) schemas. Every app imports the same schemas, and the TypeScript types come from them. If a contract changes in a way that breaks one of the apps, the type checker says so.

The rest of the tools followed:

- [TypeScript](https://www.typescriptlang.org/) in strict mode, with strict lint rules. Agents get quick feedback before any test runs.
- [Vitest](https://vitest.dev) for unit tests, [fast-check](https://fast-check.dev/) for property tests, and [Playwright](https://playwright.dev) for end-to-end tests. There is a written rule for where each kind of test lives.
- [Testcontainers](https://github.com/testcontainers/testcontainers-node) for real services, such as a Postgres database, in integration tests.
- [Stryker](https://stryker-mutator.io/) for mutation testing. It changes the code on purpose and checks that a test fails.

You may prefer other tools, and that's fine. What matters to me is choosing a set of core tools that can be reused across TypeScript projects.

## Shaping the agent around the language

Choosing the language also lets me be specific in what I tell the agents. They use standard Claude and OpenAI models. The part I shape is what they read: a set of rules and skills written for TypeScript.

Those rules can say things a general factory can't. Don't use `any`. Parse data from outside with a contract schema before you trust it. Start each test name with the ID of the requirement it proves. "Write clean, well-tested code" leaves the agent to work out what I mean, and these don't.

I didn't write all of this from scratch. The TDD skill builds on published ones from [Matt Pocock](https://github.com/mattpocock/skills), [Jesse Vincent](https://github.com/obra/superpowers) and [NarAI Labs](https://github.com/narailabs/claude-agentic-tdd). I compared them, kept the parts I agreed with and shaped them for TypeScript. I say more about what I took from each in part 2.

Most of the rules also have a check behind them. If an agent ignores the rule about `any`, lint fails and the work goes back. The agents can't edit the lint config, the compiler settings or the factory's own settings to get around that, because those files are locked.

## Code runs the flow

I wanted the factory to work the way I normally work: plan, implement, review. The question was who should run that process.

I could have asked an agent to do it, with other agents under it. But the order of the steps is a decision I had already made, so by my own rule it shouldn't belong to an agent. The orchestrator is a plain TypeScript program, and its main flow fits in [one file](https://github.com/topeomot2/tx-factory/blob/main/packages/orchestrator/src/flow.ts):

```text
plan -> critique -> revise -> implement -> checks -> review -> pull request
```

Code doesn't forget a step when the context gets long, and it doesn't decide that a failing check is probably fine. The agents do the parts that need judgement, and the program decides what happens next.

## What it looks like to use

Here is a small feature from my own site. The share links on my articles were words: LinkedIn, X, Bluesky and so on. I wanted icons.

1. I started with [a GitHub issue](https://github.com/topeomot2/personal-site/issues/21) that said what must be true. Each control shows an icon, keeps its name for screen readers and shows that name as a tooltip. The copy icon turns into a tick when the copy works. It also listed what was out of scope. You could start from a tool like Linear or Jira instead, but that is a very subjective decision. I chose a simple flow that anyone can modify to their taste.
2. I read it and added the `approved` label. The factory only starts on issues that I approve.
3. The planner turned the issue into requirements, each with an ID, and a critic read the plan before any code existed.
4. The implementer took the requirements one at a time, writing a test and then the code for it.
5. The checks ran, and a reviewer read the work.
6. The factory opened [a pull request](https://github.com/topeomot2/personal-site/pull/22). It asked for my review because the change added new packages, and I merged it. You can also set the factory to merge pull requests automatically, which I cover in part 2.

My part was at the two ends. I decided what I wanted, and I decided whether to accept it.

## What you can do with it today

You can start a new project with one command:

```sh
npm create @tx-factory@next
```

It creates the monorepo on GitHub and sets up the factory on Fly.io. You need a Fly.io account and API keys from Anthropic and OpenAI, and all three charge for what you use. To see the project files without creating anything on GitHub or Fly.io, add `-- --dry-run`.

A new project starts with no apps in it. You add the first one yourself, such as an API or a website. After that, you write an issue, approve it and review the pull request. You also choose how often the factory stops to ask you, and how much time and money each attempt may use.

tx-factory is still a prerelease, so expect it to change between versions. You can also take the idea without the tool. Pick your language, write down the decisions you keep making, and turn as many of them as you can into checks.

In [part 2](/articles/how-the-agents-in-my-typescript-factory-work/), I explain how the agents work together, and why none of this runs on my computer.

## Links

- Part 2: [How the agents in my TypeScript factory work, and why they don't run on my computer](/articles/how-the-agents-in-my-typescript-factory-work/)
- The factory on GitHub: [topeomot2/tx-factory](https://github.com/topeomot2/tx-factory)
