export const INSTALL_MANAGERS = [
  { id: "bun", label: "bun", runner: "bunx --bun" },
  { id: "pnpm", label: "pnpm", runner: "pnpm dlx" },
  { id: "npm", label: "npm", runner: "npx" },
  { id: "yarn", label: "yarn", runner: "yarn dlx" },
] as const

export type PackageManager = (typeof INSTALL_MANAGERS)[number]["id"]

const MANAGER_IDS = new Set<PackageManager>(INSTALL_MANAGERS.map((manager) => manager.id))

export function isPackageManager(value: string | null | undefined): value is PackageManager {
  return !!value && MANAGER_IDS.has(value as PackageManager)
}

export function getInstallCommand(slug: string, manager: PackageManager = "bun") {
  return getShadcnCommand(`add @poteto/${slug}`, manager)
}

export function getShadcnCommand(args: string, manager: PackageManager = "bun") {
  const entry = INSTALL_MANAGERS.find((candidate) => candidate.id === manager) ?? INSTALL_MANAGERS[0]
  return `${entry.runner} shadcn@latest ${args}`
}

// Sets up a project and adds a chat screen, from an empty folder or an existing Next.js app.
export const startArgs = (site: string) => `init ${site}/r/start.json`

export const INSTALL_MANAGER_KEY = "poteto-install-manager"
