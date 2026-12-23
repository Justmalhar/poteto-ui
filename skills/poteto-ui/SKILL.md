---
name: poteto-ui
description: Pick, install and compose Poteto UI components (shadcn registry @poteto) for React and Tailwind CSS. Use when building or changing an AI chat, assistant or agent interface, such as a composer, thread, tool call, approval or model picker, or a dashboard or landing page for an AI product, and whenever components.json lists @poteto.
---

# Poteto UI

Poteto UI is a shadcn registry. The shadcn CLI copies the source of each component into the project, so there is no package to import from and every file is yours to edit.

## 1. Pick

Read https://poteto-ui.vercel.app/llms.txt. It lists every item with one line and a link to its page. If the `poteto-ui` MCP server is connected, call `search_components` and `get_component` instead.

Take the largest item that fits, in this order:

1. A **template** or **dashboard page** when the user wants a whole screen. Edit it afterwards.
2. An **AI element**, **generative card** or **section** for one part of a screen.
3. A **base** component for a control. These have the exports of shadcn.

Then read the page of every item you picked, before you write code. The address is `https://poteto-ui.vercel.app/components/<name>.md`. You are done when you have seen the props table and one example of each item you will import.

## 2. Set up once

Look at the project, then take the first line that is true:

- **`components.json` lists `@poteto`.** The project is set up. Go to step 3.
- **The app has a theme of its own.** Keep it. Leave out the command below, and install by address in step 3. https://poteto-ui.vercel.app/docs/installation.md has the details under "Keep your own theme".
- **The app is new, or the user wants the Poteto look.** The command below replaces the theme colors and files such as `lib/utils.ts` without asking. If git shows uncommitted changes, ask the user before you run it. Run it in the root of the app:

```bash
bunx --bun shadcn@latest init https://poteto-ui.vercel.app/r/start.json
```

In an empty folder the CLI asks for a template and a name. Without a terminal to answer in, it stops there, creates nothing and still exits 0. Give the answers in the command:

```bash
bunx --bun shadcn@latest init https://poteto-ui.vercel.app/r/start.json -t next -n my-app --no-monorepo -y
```

It adds a chat screen at `/poteto`. You are done when that page renders.

## 3. Install

```bash
# a project that lists @poteto
bunx --bun shadcn@latest add @poteto/<name> @poteto/<other-name>
# an app that keeps its own theme
bunx --bun shadcn@latest add https://poteto-ui.vercel.app/r/<name>.json
```

Use the runner of the lockfile in the project: `npx`, `pnpm dlx` or `yarn dlx` in place of `bunx --bun`. The CLI also adds every Poteto item and npm package the component needs. When it asks to replace a file the user has edited, keep that file and merge the change by hand.

Without a terminal the CLI cannot ask. It stops at the first file that differs, skips the rest and still exits 0. So commit first, add `--yes --overwrite`, then read `git diff` and restore any edit it replaced.

Import from the path on the page of the component, for example `@/components/ai/composer`.

## 4. Compose

- **Start from an example.** Copy the example closest to the task and replace its data. The examples hold working state, streaming and keyboard handling.
- **Connect a model.** Templates and examples answer from a local script. Follow https://poteto-ui.vercel.app/docs/streaming.md to replace it with a route that streams.
- **Give templates a height.** A template fills its parent, so wrap it in an element with one, such as `<div className="h-svh">`.
- **Render as another element with `render`.** The base layer is Base UI, so write `<Button nativeButton={false} render={<a href="/docs" />}>Docs</Button>`. There is no `asChild`.
- **Merge classes with `cn` from `@/lib/utils`.** That one knows the Poteto type scale. A stock `cn` reads `text-label` as a color and drops the real color beside it.

## 5. Match the design

Read https://poteto-ui.vercel.app/docs/theming.md before you write markup of your own around the components. These are the rules agents miss most often:

- **Greys** come from the wash utilities: `bg-wash`, `bg-wash-firm`, `text-muted-foreground`, `text-ink-64`. They follow the theme in light and dark, and Tailwind `gray-*` and hex values do not.
- **Text** uses the named sizes, `text-ui` for controls and `text-prose` for messages, at `font-medium` or `font-normal`.
- **Cards** sit on `bg-stage` with `shadow-ring`. Only menus, popovers and dialogs take `shadow-float`.
- **Wash controls** go on a card or the page background. On `bg-stage` they have no visible edge.
- **Layout** inside a component answers its own width: put `@container` and a width such as `w-full` on the root, then use `@md:` in place of `md:`.
- **Motion** has a `motion-reduce:` version.

## 6. Check

Run the type checker, then open the screen in light and dark, at 390px and on a desktop. Send a message, stop it halfway, and walk the controls with the keyboard. If text sizes or greys look like plain Tailwind, the Poteto tokens are missing from the global stylesheet: compare it with the installation guide.
