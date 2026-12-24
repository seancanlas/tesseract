import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { Agent, Plugin, Skill } from "@opencode/plugin"

const root = fileURLToPath(new URL("..", import.meta.url))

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
      const tools = (data.tools ?? "").split(",").map((tool) => tool.trim())
      return {
        id,
        name: data.name ?? id,
        description: data.description,
        body,
        writes: tools.some((tool) => /^(edit|write)$/i.test(tool)),
      }
    })
}

export default Plugin.define({
  id: "tesseract",
  async setup(ctx) {
    const skills = loadSkills()
    await ctx.skill.transform((editor) => {
      for (const skill of skills) {
        editor.add({
          id: Skill.ID.make(skill.id),
          name: Skill.Name.make(skill.name),
          description: skill.description,
          path: Skill.Info.fields.path.make(skill.path),
          content: skill.content,
        })
      }
    })

    const agents = loadAgents()
    await ctx.agent.transform((editor) => {
      for (const agent of agents) {
        editor.update(agent.id, (draft) => {
          draft.name = Agent.Name.make(agent.name)
          draft.description = agent.description
          draft.mode = "subagent"
          draft.system = agent.body
          if (!agent.writes) draft.permissions.push({ action: "edit", resource: "*", effect: "deny" })
        })
      }
    })
  },
})
