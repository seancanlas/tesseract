import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { Agent, Plugin, Skill } from "@opencode/plugin"

const root = fileURLToPath(new URL("..", import.meta.url))
const prefix = "tesseract-"

// shortcut: parses single-line scalar frontmatter only, enough for this repo's skills and agents
function parseFile(path: string) {
  const raw = readFileSync(path, "utf8")
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!match) return { data: {} as Record<string, string>, body: raw }
  const data: Record<string, string> = {}
  for (const line of match[1].split(/\r?\n/)) {
    const entry = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (!entry) continue
    let value = entry[2].trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      try {
        value = JSON.parse(value)
      } catch {
        value = value.slice(1, -1)
      }
    }
    data[entry[1]] = value
  }
  return { data, body: raw.slice(match[0].length).trimStart() }
}

function loadSkills() {
  return readdirSync(join(root, "skills"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const path = join(root, "skills", entry.name, "SKILL.md")
      const { data, body } = parseFile(path)
      return { id: entry.name, name: data.name ?? entry.name, description: data.description, path, content: body }
    })
}

function loadAgents() {
  return readdirSync(join(root, "agents"))
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const id = file.slice(0, -3)
      const { data, body } = parseFile(join(root, "agents", file))
      const tools = (data.tools ?? "")
        .split(",")
        .map((tool) => tool.trim().toLowerCase())
        .filter(Boolean)
      return {
        id,
        name: data.name ?? id,
        description: data.description,
        body,
        tools,
      }
    })
}

// OpenCode actions allowed by each agent's `tools` list; anything else is denied.
const toolActions: Record<string, string> = {
  read: "read",
  grep: "grep",
  glob: "glob",
  bash: "shell",
  edit: "edit",
  write: "edit",
  patch: "edit",
  webfetch: "webfetch",
  websearch: "websearch",
  task: "subagent",
}
const restrictedActions = ["edit", "shell", "webfetch", "websearch", "subagent"]

function deniedActions(tools: string[]) {
  const allowed = new Set(tools.map((tool) => toolActions[tool]).filter(Boolean))
  return restrictedActions.filter((action) => !allowed.has(action))
}

export default Plugin.define({
  id: "tesseract",
  async setup(ctx) {
    const skills = loadSkills()
    await ctx.skill.transform((editor) => {
      for (const skill of skills) {
        editor.add({
          id: Skill.ID.make(`${prefix}${skill.id}`),
          name: Skill.Name.make(`${prefix}${skill.name}`),
          description: skill.description,
          path: Skill.Info.fields.path.make(skill.path),
          content: skill.content,
        })
      }
    })

    const agents = loadAgents()
    await ctx.agent.transform((editor) => {
      for (const agent of agents) {
        const id = `${prefix}${agent.id}`
        const denied = deniedActions(agent.tools)
        editor.update(id, (draft) => {
          draft.name = Agent.Name.make(`${prefix}${agent.name}`)
          draft.description = agent.description
          draft.mode = "subagent"
          draft.system = agent.body
          for (const action of denied) draft.permissions.push({ action, resource: "*", effect: "deny" })
        })
      }
    })
  },
})
