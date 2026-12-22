---
title: "How the agents in my TypeScript factory work, and why they don't run on my computer"
date: 2026-12-22
type: article
summary: "How a planner, a critic, an implementer and a reviewer share the work in tx-factory, where they run, and how I decide what they may do without me."
tags: [typescript, ai, software-factory, monorepo]
---

In [part 1](/articles/why-i-built-a-software-factory-just-for-typescript/), I explained why I built [tx-factory](https://github.com/topeomot2/tx-factory), a software factory just for TypeScript. The idea behind it is that any decision you can make outside the agent makes the agent better. Choosing the language was the first of those decisions.

This part is about the agents: how many there are, what each one may do, where they run, and how much I let them do without me.

## One planner and one critic

The factory has four agents: a planner, a critic, an implementer and a reviewer.

I didn't start there. My first design had two planners working separately on the same issue, and a judge that compared their plans and wrote the final one. It made sense to me at the time. If two planners disagreed, the issue was probably unclear, and I wanted to know that early.

Once I was working with it, I changed my mind. It was a lot of machinery for one plan, and two planners answering the same question is still two agents doing the same job. What a plan needs is somebody trying to find what is wrong with it.

So now one planner writes the plan and a critic reads it once, before any code exists. The planner has to answer every finding, either by fixing it or by saying why not. There is no second round, because I didn't want two agents debating forever.

The critic and the reviewer run on an OpenAI model, while the planner and the implementer run on Claude. A model checking its own family's work may share the same blind spots, so I wanted the checking to come from somewhere else.

## One agent writes the tests and the code

Some developers will disagree with this one. A common suggestion is to have one agent write the tests and another write the code, so that the coder can't bend the tests to fit.

I gave both jobs to the same agent because I want the TDD flow to happen properly. TDD is a loop. You write a failing test, write enough code to pass it, and what you learn shapes the next test. If you split that between two agents, every turn of the loop becomes a handover. The test writer has to guess the shape of code that doesn't exist yet, and the implementer has to send work back when the guess is wrong. I think one agent going round the loop is more efficient.

The worry about honest tests is still fair, so I dealt with it in other places:

- The implementer doesn't decide what is correct. The requirements and contracts come from the plan, and it can't edit them. If it thinks one is wrong, it has to ask for a change.
- Every requirement in the plan names wrong versions of the code that its tests must catch. If a login limit should apply to every email address, a wrong version might apply it only to verified accounts.
- Mutation testing checks that the tests notice when the code changes.
- The reviewer reads the tests against the requirements before it reads the code.

These are decisions made outside the agent again. The implementer is free to work, inside limits it didn't set.

The way the implementer does TDD comes from three open-source skills. From [Matt Pocock's `tdd`](https://github.com/mattpocock/skills), I took testing through the public interface and starting with one thin path that works end to end. From [Jesse Vincent's superpowers](https://github.com/obra/superpowers), I took a question the agent must answer before it writes a test: which bug would make this test fail? From [NarAI Labs' agentic-tdd](https://github.com/narailabs/claude-agentic-tdd), I took the rule that an agent stops after the same step fails three times, and that it sees the other agents' output but never their reasoning.

## Why it doesn't run on my computer

I didn't want the work to happen on my system. I had three reasons.

The first is safety. These agents run commands, install packages and start services. I would rather they did that on a machine that has nothing else on it.

The second is that I want to close my laptop. If a feature is halfway through, it shouldn't matter whether my computer is awake.

The third is that I want to steer from anywhere. GitHub is the control panel. I approve work by adding a label to an issue, the factory reports back on GitHub, and the result is a pull request. I can do all of that from a Claude project or from my phone.

So everything happens between GitHub and Fly.io. The agents run on a Fly.io Sprite, a cloud sandbox that keeps its disk between runs. It checks GitHub every few minutes for approved issues. The Sprite is what I use, but with a little extra work you could replace it with any sandbox. Each feature gets its own git worktree, so its files stay separate.

## The agents never hold the keys

Moving the agents to another machine protects my computer, but that machine still needs to call the models and push to GitHub. If the keys live there, any command an agent runs could read them.

I put the keys in a separate small service that I call the broker. It runs as its own Fly.io app, apart from the Sprite, the machine the agents use. It holds the Anthropic key, the OpenAI key and the GitHub App key, and the agents' machine has none of them. Agents get a token that only lets them reach the models through the broker. They have no GitHub access at all. The orchestrator does the pushing and opens the pull request, and the broker checks that the issue was approved by me before it lets that through.

I could have written "never read the API keys" in the instructions. I prefer that there is nothing there to read.

## How much should it ask me?

I don't want to give the same answer for every feature, so it is a setting. The project has a default, and a label on an issue can change it for that issue:

- `ask` stops after the plan and waits for me to approve it.
- `review` goes all the way to a pull request, and I merge it. This is the default.
- `full` merges the pull request itself when every check passes.

Even on `full`, some changes always wait for me. Those include anything that matches the rules for the database, authentication, secrets or dependencies. A mistake there is harder to undo, so I want to look first.

Each attempt also has a time limit and a spending limit, and I can change both with a label. When the factory reaches a limit or stops making progress, it saves its work on a branch, explains on the issue what happened and waits for me. An agent will usually try again if you let it, so I would rather decide in advance when it has to stop.

## What to take from this

You don't need my factory to work this way. Look at what your agent decides on every task, and ask which of those decisions you have already made. Some can become a rule, a check or a locked file. Others can become a few lines of ordinary code.

The agent still has plenty to do after that, and it can spend its effort on the feature.

The code is on [GitHub](https://github.com/topeomot2/tx-factory) if you want to read it or try it.

## Thank you

tx-factory stands on other people's work, and I'm grateful for it.

- [Matt Pocock](https://github.com/mattpocock/skills), for the `tdd` and `codebase-design` skills.
- [Jesse Vincent](https://github.com/obra/superpowers), for superpowers. The planning, TDD and review skills all borrow from it.
- [NarAI Labs](https://github.com/narailabs/claude-agentic-tdd), for agentic-tdd.
- Anthropic, for the [code review plugin](https://github.com/anthropics/claude-plugins-official) and the [security review](https://github.com/anthropics/claude-code-security-review) that shaped my reviewer.
- The teams behind the tools I linked in part 1: TypeScript, Turborepo, Zod, Vitest, fast-check, Playwright, Testcontainers and Stryker. The broker also runs on [Hono](https://hono.dev).

## Links

- Part 1: [Why I built a software factory just for TypeScript](/articles/why-i-built-a-software-factory-just-for-typescript/)
- The factory on GitHub: [topeomot2/tx-factory](https://github.com/topeomot2/tx-factory)
