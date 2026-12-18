---
title: "Environment Variables In Serverless Framework."
date: 2023-01-22
type: article
summary: "Using external variables safely in a Serverless Framework application, with a .env file locally and Serverless Dashboard parameters in CI."
tags: [serverless-framework, serverless, javascript, amazon-web-services]
---

_Part of the **Serverless** series._

It is an established standard not to put secrets in codebases, for security reasons. Usually secrets are introduced during deployment or code execution.

For Serverless Framework, it is no different. To introduce an environment variable at deployment through the `serverless.yml` file, use the `environment` key under the `provider` key.

```yaml
provider:
  name: aws
  runtime: nodejs14.x
  environment:
    PERSON: tope
    STORE_KEY_ID: 34444
```

In code, you can then read the `PERSON` and `STORE_KEY_ID` environment variables like this:

```js
const { PERSON, STORE_KEY_ID } = process.env;
```

But there is still a security issue here. The `serverless.yml` is still in your repository, and anyone can see the values just by opening the file.

I would like to look at two ways this problem can be solved.

## 1. Read the variables from the deployment environment

Put the environment variables into the environment where the deployment of the serverless application happens, and let `serverless.yml` reference those values.

```yaml
provider:
  name: aws
  runtime: nodejs14.x
  environment:
    PERSON: ${env:PERSON}
    STORE_KEY_ID: ${env:STORE_KEY_ID}
```

How you get the environment variables into the environment depends on the environment. Most CI platforms, like GitHub Actions, have a way for you to specify the secrets you want injected into your CI environment. For GitHub Actions these are called Action Secrets, and you can find out more in [this video](https://www.youtube.com/watch?v=3bz0IR-GDIw).

What I want to focus on now is how to introduce these variables into the environment locally. It turns out Serverless Framework can read from a `.env` file without any third-party plugin. All you need to do is:

- Add a `.env` file to your folder, at the same level as your `serverless.yml` file, with this content:

```ini
PERSON=tope
STORE_KEY_ID=1234
```

- Add the `useDotenv` key to your `serverless.yml` file. This makes Serverless load environment variables automatically from `.env`.

```yaml
useDotenv: true

provider:
  name: aws
  runtime: nodejs14.x
  environment:
    PERSON: ${env:PERSON}
    STORE_KEY_ID: ${env:STORE_KEY_ID}
```

> **Note:** this does not make the variables automatically appear in your code. You still need to pass each one through the `environment` key under `provider`.

Don't forget to add your `.env` file to your `.gitignore` to prevent it from being pushed to your central repository.

## 2. Use parameters from the Serverless Dashboard

The second way is to pass in variables as Serverless parameters from the Serverless Dashboard. The Serverless Dashboard helps you store secrets that can be used across different team members. Generally, use the `.env` file for local development and testing, and use the secrets in the Serverless Dashboard for deployment in your CI.

This is not an article on the Serverless Dashboard, but let me show you where it sits in the serverless deployment process. The first time I used Serverless Framework, it was basically like this:

```text
[serverless framework on machine] ====== deploy ====> [AWS]
```

All AWS secrets and other secrets were introduced during deployment from the machine, which was generally your local device.

Now it is like this:

```text
[serverless framework on machine] =====> [Serverless Cloud] ====== deploy ====> [AWS]
```

All AWS secrets and other secrets are introduced during deployment from the Serverless Cloud. This adds security and removes the risk of just anyone being able to deploy, since there are access checks between any machine and the Serverless Cloud.

The Serverless Dashboard is the dashboard for the Serverless Cloud. One of the things it does is store secrets as parameters. Accessing those parameters in your `serverless.yml` looks like this:

```yaml
provider:
  name: aws
  runtime: nodejs14.x
  environment:
    PERSON: ${param:PERSON}
    STORE_KEY_ID: ${param:STORE_KEY_ID}
```

## Working with both

So how do you write your `serverless.yml` so it works with both `.env` locally and parameters when going through the Serverless Cloud? Serverless Framework gives us an easy way to do that:

```yaml
useDotenv: true

provider:
  name: aws
  runtime: nodejs14.x
  environment:
    PERSON: ${param:PERSON, env:PERSON}
    STORE_KEY_ID: ${param:STORE_KEY_ID, env:STORE_KEY_ID}
```

It checks for `param:PERSON` and falls back to `env:PERSON`. This makes our `serverless.yml` very flexible. For some properties, this can be extended with a default value:

```yaml
PERSON: ${param:ENV, env:ENV, 'dev'}
```

> **Note:** do not use a default value for sensitive information. For secrets, check only the parameter and the `.env` file.

Please reach out with any questions or clarifications you need.
