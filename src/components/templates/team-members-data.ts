type Role = "owner" | "admin" | "member" | "viewer"

type TeamMember = {
  id: string
  name: string
  email: string
  role: Role
  /** Display text such as "2 hours ago". */
  lastActive: string
  /** Minutes since last active, used to sort. */
  idleMinutes: number
  you?: boolean
}

type PendingInvite = { id: string; email: string; role: Role; sent: string }

const ROLES: { value: Role; label: string; description: string }[] = [
  { value: "owner", label: "Owner", description: "Billing, members and every setting" },
  { value: "admin", label: "Admin", description: "Members, connectors and settings" },
  { value: "member", label: "Member", description: "Chats, projects and agents" },
  { value: "viewer", label: "Viewer", description: "Reads shared chats and projects" },
]

const roleLabel = (role: Role) => ROLES.find((r) => r.value === role)?.label ?? role

const MEMBERS: TeamMember[] = [
  { id: "m1", name: "Ada Okafor", email: "ada@northwind.dev", role: "owner", lastActive: "Now", idleMinutes: 0, you: true },
  { id: "m2", name: "Kofi Mensah", email: "kofi@northwind.dev", role: "admin", lastActive: "12 minutes ago", idleMinutes: 12 },
  { id: "m3", name: "Lena Fischer", email: "lena@northwind.dev", role: "member", lastActive: "1 hour ago", idleMinutes: 60 },
  { id: "m4", name: "Ravi Iyer", email: "ravi@northwind.dev", role: "member", lastActive: "3 hours ago", idleMinutes: 180 },
  { id: "m5", name: "Sofia Marques", email: "sofia@northwind.dev", role: "admin", lastActive: "Yesterday", idleMinutes: 1_440 },
  { id: "m6", name: "Tomás Rivera", email: "tomas@northwind.dev", role: "member", lastActive: "2 days ago", idleMinutes: 2_880 },
  { id: "m7", name: "Hana Sato", email: "hana@northwind.dev", role: "viewer", lastActive: "Last week", idleMinutes: 10_080 },
]

const INVITES: PendingInvite[] = [
  { id: "i1", email: "jonas@northwind.dev", role: "member", sent: "Sent 2 days ago" },
  { id: "i2", email: "priya.k@fjord.capital", role: "viewer", sent: "Sent 5 days ago" },
]

const SEATS = 10
const WORKSPACE = "Northwind"
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

export { EMAIL_RE, INVITES, MEMBERS, ROLES, SEATS, WORKSPACE, initials, roleLabel }
export type { PendingInvite, Role, TeamMember }
