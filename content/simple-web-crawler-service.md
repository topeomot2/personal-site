---
title: "Simple Web Crawler Service."
date: 2021-08-17
type: article
summary: "A simple web crawler service that takes a page URL and returns the HTML markup of that page, built with Express, Validator, Axios, Jest and Supertest."
tags: [javascript, beginner, api, packages, testing]
---

_Part of the **Projects** series. This was built from Backend Project Idea 1 in the article [15 Project Ideas for Front-end, Back-end, and Full-stack Web Developers](https://hackernoon.com/15-project-ideas-for-front-end-back-end-and-full-stack-web-developers-j06k35pi)._

You can find the project repository at [github.com/topeomot2/simple-web-crawler-service](https://github.com/topeomot2/simple-web-crawler-service).

## Requirements

- A simple web crawler service that takes a page URL and returns the HTML markup of that page.
- It only handles absolute URLs.

```http
GET /?url={page absolute url}
Host: localhost:3000

Response
status: 200 OK
content-type: json
body: {
    data: "html Content"
}


GET /?url={wrong string}
Host: localhost:3000

Response
status: 400
text: 'send absolute url with protocol included'
```

## Installation

```bash
npm install
npm start
```

## Libraries used

### [Express](https://expressjs.com/)

Personally, my go-to web framework for Node.js APIs.

Express lives up to the description on its site: a fast, unopinionated, minimalist web framework for Node.js. Unopinionated and minimalist can be a blessing or a curse, depending on your preferences. It means you need to decide which tools you want to use; Express makes no assumptions for you.

But no worries: with the [express-generator](https://expressjs.com/en/starter/generator.html), spinning up a basic API is simple.

The commands below create a project with Express and some folder and setup opinions. `--no-view` means we are not using a view template engine.

```bash
npx express-generator
express --no-view simple-web-crawler-service
```

Find out more at [expressjs.com/en/starter/generator.html](https://expressjs.com/en/starter/generator.html).

### [Validator](https://www.npmjs.com/package/validator)

A library of string validators and sanitizers. I chose it because of its simple `isURL` function, which checks that the `url` query parameter is an absolute URL with the protocol set.

> _Never use external inputs to your API without validation and sanitization._

```js
if (
  !req.query ||
  !req.query.url ||
  !validator.isURL(req.query.url, {
    require_host: true,
    require_protocol: true,
  })
) {
  return res.status(400).send("send absolute url with protocol included");
}
```

### [Axios](https://axios-http.com/)

A very simple promise-based HTTP client. If you know how to use promises, using Axios will be a breeze. It does all the work of retrieving the content of a page by making a GET request to the URL.

```js
const axios = require("axios");

async function getContent(url) {
  try {
    let response = await axios(url);
    return response.data;
  } catch (error) {
    return null;
  }
}
```

### [Jest](https://jestjs.io/)

Jest is a JavaScript testing framework. It works for any form of JavaScript code, or anything that compiles to JavaScript, e.g. TypeScript. It is simple and I would recommend it anytime. It is the only testing framework I use in JavaScript.

- Install it as a devDependency:

```bash
npm install jest --save-dev
```

- Add the following line to the `scripts` section of `package.json`:

```json
"test": "jest --coverage --watchAll"
```

- `--coverage` tells Jest to create a coverage report.
- `--watchAll` tells Jest to keep watching for code changes and rerun the tests. (This is good for TDD, but can be removed if not wanted.)

The tests can be found in the `tests/app.test.js` file.

### [Supertest](https://www.npmjs.com/package/supertest)

The most important tests you can write for APIs (and software in general) are integration tests. For APIs, "route tests" are the integration tests.

Route tests actually call the endpoints of the API and test the happy paths and sad paths. Supertest is the package for writing route tests. It is built on [superagent](https://github.com/visionmedia/superagent), an HTTP request library, so your Express app is called just as if a user were making a request.

- The **happy path** is when you call the API correctly with all the expected parameters, and you should get the correct successful response.
- The **sad path** is when you call the API incorrectly, and you expect the API to respond with the agreed error response.

Something very important to note: calling APIs this way means all dependencies will be called too. Dependencies include things like databases, third-party APIs and so on. In practice there are two ways to handle dependencies:

- **Mocking:** substituting the response from third-party dependencies so they are not actually called during the test. This is the approach used here. Instead of using the `crawler.js` module to call the URL, I used Jest to mock the module and return a response. This makes the test faster and more predictable.

- **Containerization:** this is good for database-dependent APIs. Instead of mocking the database, you spin up a container for that database, seed it (fill it with test data) and run your tests against it. This can also be used for other infrastructure the API depends on.

> _Note: you can also use mocking for the situation described under containerization. I would advise encapsulating the database in a service or model, which you can then mock._

This is the first of many project ideas I want to get done. Most of them will be picked from project ideas I find online. Please reach out with any advice, improvements or corrections you feel are needed.
