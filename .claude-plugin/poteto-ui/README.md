# Poteto UI plugin for Claude Code

This plugin adds two things to Claude Code: the Poteto UI MCP server, which finds components and returns their props and install commands, and the Poteto UI skill.

```bash
claude plugin install poteto-ui --marketplace Justmalhar/poteto-ui
```

Then ask for what you need, such as "Add a chat screen to this app with Poteto UI".

`skills/poteto-ui` is a link to the skill at the root of this repository. The plugin has a folder of its own because Claude Code installs the npm packages of any plugin folder that has a `package.json` and a lockfile, and the root of this repository is a Next.js app.
