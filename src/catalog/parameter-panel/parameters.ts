import type { Parameter, ParameterPreset } from "@/components/ai/parameter-panel"

export const TEMPERATURE: Parameter = { id: "temperature", type: "range", label: "Temperature", hint: "Low gives steady answers. High gives varied ones.", min: 0, max: 2, step: 0.05, default: 1 }
export const TOP_P: Parameter = { id: "topP", type: "range", label: "Top P", hint: "Leaves out the least likely words. Change this or temperature, not both.", min: 0, max: 1, step: 0.01, default: 1 }
export const OUTPUT: Parameter = { id: "output", type: "range", label: "Max output", hint: "The longest reply, in tokens.", min: 1000, max: 64000, step: 1000, default: 8000 }
export const THINKING: Parameter = { id: "thinking", type: "range", label: "Thinking budget", hint: "Tokens the model may spend before it answers. They count as output.", min: 0, max: 64000, step: 1000, default: 4000 }
export const EFFORT: Parameter = {
  id: "effort",
  type: "choice",
  label: "Effort",
  hint: "How hard the model thinks before it answers.",
  options: [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ],
  default: "medium",
}
export const SEARCH: Parameter = { id: "search", type: "switch", label: "Web search", hint: "The model may look things up. Adds a few seconds.", default: true }

export const PRESETS: ParameterPreset[] = [
  { id: "precise", label: "Precise", values: { temperature: 0.2, effort: "high", output: 4000 } },
  { id: "creative", label: "Creative", values: { temperature: 1.4, search: false, output: 16000 } },
]
