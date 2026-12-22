import type { ReportSection } from "@/components/ai/research-report"
import type { Source } from "@/components/ai/sources"

export const TITLE = "Should Linden Primary replace its gas boilers with heat pumps?"

export const SOURCES: Source[] = [
  { url: "https://linden-primary.example/estates/boiler-survey", title: "Boiler room survey, 2025", description: "Both boilers date from 2004. The left one failed twice last winter." },
  { url: "https://linden-primary.example/finance/energy", title: "Energy bills, 2023 to 2025" },
  { url: "https://building-trust.example/older-schools", title: "Heat pumps in older schools: 14 cases", description: "Schools built before 1940, with measured bills before and after." },
  { url: "https://aldous-heating.example/quotes/2217", title: "Quote 2217, Aldous Heating" },
  { url: "https://low-heat.example/radiator-sizing", title: "Radiator sizing for low temperature heat" },
  { url: "https://school-grants.example/round-4", title: "School energy grant, round 4" },
]

type Written = Pick<ReportSection, "id" | "title" | "thin"> & { text: string }

export const SECTIONS: Written[] = [
  {
    id: "answer",
    title: "Short answer",
    text: "Yes, if the grant comes through. Over 15 years the heat pumps cost about £363,000 with the grant, and new gas boilers cost about £404,000. [2][4]\n\nWithout the grant the heat pumps cost about £29,000 more than gas. The school should apply before it signs anything.",
  },
  {
    id: "building",
    title: "What the building needs",
    text: "The two boilers date from 2004, and one of them failed twice last winter. [1] Replacing them can wait until next summer, but not longer.\n\nHeat pumps run cooler than boilers, so rooms need larger radiators. The survey counted 38 radiators, and 22 of them are too small. [1][5] The hall is the hard part: its ceiling is seven metres high.",
  },
  {
    id: "options",
    title: "Options compared",
    text: "- New gas boilers cost £62,000 to install and about £21,000 a year to run. [2][4]\n- Air source heat pumps cost £148,000 with the larger radiators, and about £17,400 a year to run. [4]\n- A mix of both costs £108,000 and keeps one boiler for the coldest weeks. [4]\n\nIn 14 schools of the same age, bills after the switch were within 8% of the forecast in all but two. [3]",
  },
  {
    id: "grant",
    title: "The grant",
    thin: "One source, and it does not give a date for round 5.",
    text: "Round 4 pays up to £70,000 for a school this size. Applications close on 30 January, and the answer takes about ten weeks. [6]",
  },
  {
    id: "risks",
    title: "What could go wrong",
    text: "- The local power supply may need an upgrade. Nobody has asked the network company yet.\n- Work in term time would close four classrooms for a week each. [4]\n- Two of the 14 schools paid more than planned, both because they kept the old radiators. [3]",
  },
]
