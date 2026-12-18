---
title: "wp-rest-mcp: a WordPress MCP server"
date: 2026-12-11
type: project
summary: "A Model Context Protocol server that lets an AI assistant manage a WordPress site's posts, pages, media, categories and tags through the WordPress REST API."
tags: [python, mcp, wordpress, ai]
---

wp-rest-mcp is a [Model Context Protocol](https://modelcontextprotocol.io) server that lets an AI assistant work with a WordPress site through the WordPress REST API. It runs on your computer over stdio, signs in as one WordPress user with an Application Password, and gives the assistant 23 tools for posts, pages, media (including uploads), categories, tags, site search and the signed-in user.

You can find the source at [github.com/topeomot2/wp-rest-mcp](https://github.com/topeomot2/wp-rest-mcp), and the package on [PyPI](https://pypi.org/project/wp-rest-mcp/). Version 0.1.0 shipped on 11 December 2026. It is still alpha, so tool names and inputs may change before 1.0.

## What it does

- **Posts and pages:** list with search, filters and pagination, read one as plain text or raw block markup, create or update, and move to the trash or delete.
- **Media:** browse the library, upload a local file and attach it to a post, edit titles, alt text and captions, and delete.
- **Categories and tags:** list, read, create, update and delete.
- **Search and identity:** search posts, pages and terms in one call, and check which user the credentials sign in as, with its roles and capabilities.

It works with any MCP client, including Claude Desktop, Claude Code, Cursor, VS Code and Codex.

## Getting started

You need [uv](https://docs.astral.sh/uv/), a WordPress 5.6+ site served over HTTPS, and an Application Password for the user the server should act as.

```bash
uvx wp-rest-mcp --version
```

Then add it to your client. For Claude Code:

```bash
claude mcp add --transport stdio --scope user \
  --env WP_URL=https://example.com \
  --env WP_USERNAME=your-username \
  --env "WP_APP_PASSWORD=xxxx xxxx xxxx xxxx xxxx xxxx" \
  wordpress -- uvx wp-rest-mcp
```

Restart the client and ask: _"Who am I signed in as on WordPress?"_

## Security

The server can do whatever its WordPress user can do, including publishing and permanently deleting content. Give it a dedicated user with the lowest role that covers your work, use an Application Password rather than the login password, and keep that password out of version control. Uploads only send media files, refuse hidden files and folders, and can be limited to folders you choose with `WP_UPLOAD_DIRS`.

## Built with

Python 3.11+, the MCP Python SDK, httpx, uv, pytest, Ruff and Pyright, with a throwaway Docker WordPress site for manual testing. It is MIT licensed.
