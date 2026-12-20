import type { Source } from "@/components/ai/sources"

type FocusMode = "web" | "academic" | "code"

/** One run of answer text; `cite` is a 1-based index into the script's sources, shown as a pill after the text. */
type Part = { text: string; cite?: number }
type Block = { kind: "p" | "h"; parts: Part[] }

type ResearchScript = {
  id: string
  keywords: RegExp
  queries: string[]
  sources: Source[]
  /** Each Rewrite streams the next take. */
  takes: Block[][]
  related: string[]
}

const p = (...parts: (string | [string, number])[]): Block => ({
  kind: "p",
  parts: parts.map((part) => (typeof part === "string" ? { text: part } : { text: part[0], cite: part[1] })),
})
const h = (text: string): Block => ({ kind: "h", parts: [{ text }] })

const HEAT_PUMPS: ResearchScript = {
  id: "heat-pumps",
  keywords: /heat pump|cold climate|heating|furnace/i,
  queries: ["cold climate heat pump performance below freezing", "heat pump COP at -15C field study", "heat pump vs gas furnace running cost"],
  sources: [
    { url: "https://www.energy.gov/energysaver/heat-pump-systems", title: "Heat pump systems", description: "How air source heat pumps move heat and where they work best." },
    { url: "https://www.nrel.gov/news/cold-climate-heat-pumps.html", title: "Cold climate heat pumps hold up in field tests", description: "Field data from homes in Minnesota and Maine through two winters." },
    { url: "https://www.iea.org/reports/the-future-of-heat-pumps", title: "The future of heat pumps", description: "Global outlook on heat pump adoption, costs and performance." },
    { url: "https://neep.org/heating-electrification/ccashp-specification-product-list", title: "Cold climate air source heat pump list", description: "Specification and product list for units rated at 5F and below." },
    { url: "https://www.canada.ca/en/natural-resources-canada/heat-pumps.html", title: "Heating and cooling with a heat pump", description: "A homeowner guide covering sizing, backup heat and defrost." },
    { url: "https://www.carbonswitch.com/heat-pump-cold-weather", title: "Do heat pumps work in cold weather?", description: "A plain language explainer with performance curves." },
    { url: "https://www.consumerreports.org/heat-pumps/cost-guide", title: "Heat pump cost guide", description: "Install and running costs compared with gas and oil." },
    { url: "https://www.mass.gov/info-details/heat-pump-performance", title: "Heat pump performance in Massachusetts homes", description: "Monitoring study of 40 homes across a winter season." },
  ],
  takes: [
    [
      p(
        ["Modern cold climate heat pumps keep heating well below freezing. They still move two to three units of heat for every unit of electricity at around -15°C", 2],
        " and many models are rated to keep running at -25°C or lower.",
      ),
      h("Why they work in the cold"),
      p(
        ["There is still usable heat in outdoor air far below freezing. Variable speed compressors and better refrigerants let current units pull that heat in efficiently", 1],
        ", which is the main change from the units that earned heat pumps a poor reputation a decade ago.",
      ),
      p(
        ["Efficiency does fall as it gets colder, so installers size the system for your coldest typical day and some homes keep a small backup heater for rare extremes", 5],
        ". ",
        ["Units on the cold climate list are tested to hold most of their capacity at -15°C", 4],
        ".",
      ),
      h("What it means for running cost"),
      p(
        ["Across a full winter, monitored homes in the northeastern US used 40 to 60 percent less energy for heating than with oil or propane", 8],
        ". ",
        ["Against natural gas the savings depend on local prices and can be close to even", 7],
        ".",
      ),
    ],
    [
      p(
        ["Yes. A cold climate heat pump still delivers two to three times more heat than the electricity it uses at -15°C", 2],
        ", and keeps running into the -20s.",
      ),
      p(
        ["Size it for your coldest typical day, keep a small backup for extremes", 5],
        ", and ",
        ["expect clear savings over oil or propane and smaller ones over gas", 7],
        ".",
      ),
    ],
  ],
  related: ["What does a heat pump cost to install?"],
}

const HEAT_PUMP_COST: ResearchScript = {
  id: "heat-pump-cost",
  keywords: /heat pump.*(cost|price|install)|rebate/i,
  queries: ["heat pump installation cost 2026", "heat pump rebates and tax credit"],
  sources: [
    { url: "https://www.consumerreports.org/heat-pumps/cost-guide", title: "Heat pump cost guide", description: "Install and running costs compared with gas and oil." },
    { url: "https://www.energystar.gov/about/federal-tax-credits/air-source-heat-pumps", title: "Air source heat pump tax credit", description: "Eligibility and limits for the federal credit." },
    { url: "https://www.rewiringamerica.org/app/ira-calculator", title: "Savings calculator", description: "Estimate rebates and credits for your household." },
    { url: "https://www.energysage.com/heat-pumps/costs-and-benefits", title: "How much does a heat pump cost?", description: "Quotes from installers across the US." },
    { url: "https://www.thisoldhouse.com/heating-cooling/heat-pump-cost", title: "Heat pump installation cost", description: "What drives the price up or down." },
  ],
  takes: [
    [
      p(
        ["A whole home air source heat pump typically costs between $12,000 and $24,000 installed in the US", 4],
        ", with ductless mini splits for one or two rooms starting nearer $4,000.",
      ),
      p(
        ["The biggest swings come from ductwork, electrical panel upgrades and how many indoor units you need", 5],
        ". ",
        ["Rebates and credits can take several thousand dollars off, depending on income and where you live", 3],
        ".",
      ),
    ],
  ],
  related: [],
}

const FASTING: ResearchScript = {
  id: "fasting",
  keywords: /fasting|calorie|diet|weight/i,
  queries: ["intermittent fasting vs calorie restriction randomized trial", "time restricted eating meta analysis weight loss", "intermittent fasting adherence long term"],
  sources: [
    { url: "https://www.nejm.org/doi/full/10.1056/NEJMoa2114833", title: "Calorie restriction with or without time restricted eating", description: "A 12 month randomized trial in 139 adults with obesity." },
    { url: "https://jamanetwork.com/journals/jamainternalmedicine/fullarticle/2768095", title: "Effect of time restricted eating on weight loss", description: "The TREAT randomized clinical trial." },
    { url: "https://www.bmj.com/content/381/bmj-2022-073847", title: "Intermittent fasting strategies and their effects", description: "An umbrella review of meta analyses." },
    { url: "https://www.annualreviews.org/doi/10.1146/annurev-nutr-intermittent-fasting", title: "Intermittent fasting: a review of the evidence", description: "Mechanisms, outcomes and open questions." },
    { url: "https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD013496", title: "Intermittent fasting for weight loss in adults", description: "A systematic review of randomized trials." },
    { url: "https://pubmed.ncbi.nlm.nih.gov/32060194", title: "Alternate day fasting vs daily calorie restriction", description: "Adherence and dropout across a year." },
    { url: "https://www.health.harvard.edu/blog/intermittent-fasting-surprising-update", title: "Intermittent fasting: the latest research", description: "A clinician summary for general readers." },
    { url: "https://www.thelancet.com/journals/landia/article/time-restricted-eating", title: "Time restricted eating in type 2 diabetes", description: "Glucose control outcomes over six months." },
  ],
  takes: [
    [
      p(
        ["For weight loss, intermittent fasting and plain calorie restriction work about equally well when total calories are matched", 1],
        ". ",
        ["A year long trial found no meaningful difference in weight, waist size or metabolic markers between the two", 1],
        ".",
      ),
      h("Where fasting can help"),
      p(
        ["The main advantage is practical. Some people find a fixed eating window easier to stick to than counting every meal", 3],
        ", ",
        ["though dropout rates in longer trials are similar for both approaches", 6],
        ".",
      ),
      h("Where the evidence is thin"),
      p(
        ["Claims about fasting improving longevity or metabolism beyond weight loss mostly come from animal studies and short human trials", 4],
        ". ",
        ["People on glucose lowering medication should talk to a clinician first, since long gaps between meals can change dosing needs", 8],
        ".",
      ),
    ],
    [
      p(
        ["Not for weight loss itself. With calories matched, results after a year are about the same", 1],
        ". ",
        ["Pick whichever pattern you can keep, since adherence matters more than the method", 3],
        ".",
      ),
    ],
  ],
  related: ["Does time restricted eating help with blood sugar?"],
}

const BLOOD_SUGAR: ResearchScript = {
  id: "blood-sugar",
  keywords: /blood sugar|glucose|diabetes|insulin|time restricted/i,
  queries: ["time restricted eating glucose control trial", "early time restricted eating insulin sensitivity"],
  sources: [
    { url: "https://www.thelancet.com/journals/landia/article/time-restricted-eating", title: "Time restricted eating in type 2 diabetes", description: "Glucose control outcomes over six months." },
    { url: "https://www.cell.com/cell-metabolism/fulltext/S1550-4131(18)30253-5", title: "Early time restricted feeding improves insulin sensitivity", description: "A controlled feeding trial in men with prediabetes." },
    { url: "https://diabetesjournals.org/care/article/time-restricted-eating", title: "Time restricted eating and HbA1c", description: "A randomized trial in adults with type 2 diabetes." },
    { url: "https://www.nature.com/articles/s41591-time-restricted", title: "Meal timing and glucose regulation", description: "A review of circadian effects on metabolism." },
    { url: "https://www.niddk.nih.gov/health-information/diabetes/overview/diet-eating-physical-activity", title: "Diabetes diet, eating and physical activity", description: "General guidance from the NIDDK." },
  ],
  takes: [
    [
      p(
        ["Some trials show modest improvements. Eating within an early window, such as 8am to 2pm, improved insulin sensitivity even without weight loss", 2],
        ". ",
        ["In people with type 2 diabetes, a six month trial saw HbA1c fall slightly more than with calorie counting alone", 1],
        ".",
      ),
      p(["The effect seems to depend on timing, so a late eating window may not bring the same benefit", 4], "."),
    ],
  ],
  related: [],
}

const BUN_NODE: ResearchScript = {
  id: "bun-node",
  keywords: /bun|node|deno|runtime|javascript|typescript|api/i,
  queries: ["bun vs node production http benchmark 2026", "bun node compatibility npm packages", "bun in production case study"],
  sources: [
    { url: "https://bun.sh/docs/runtime/nodejs-apis", title: "Node.js compatibility", description: "Which Node APIs Bun implements and which are partial." },
    { url: "https://nodejs.org/en/blog/release/v24.0.0", title: "Node.js 24.0.0 release notes", description: "New features and the LTS schedule." },
    { url: "https://github.com/oven-sh/bun/issues", title: "oven-sh/bun issues", description: "Open compatibility and stability reports." },
    { url: "https://web-frameworks-benchmark.netlify.app/result", title: "Web frameworks benchmark", description: "Requests per second across runtimes and frameworks." },
    { url: "https://bun.sh/blog/bun-v1.3", title: "Bun 1.3", description: "Release notes with performance and API changes." },
    { url: "https://nodejs.org/en/about/previous-releases", title: "Node.js releases", description: "Long term support dates for each major line." },
    { url: "https://vercel.com/docs/functions/runtimes/bun", title: "Bun runtime on Vercel", description: "Running functions on Bun in production." },
    { url: "https://blog.cloudflare.com/nodejs-compat", title: "Node compatibility on Workers", description: "How edge runtimes approach Node APIs." },
  ],
  takes: [
    [
      p(
        ["Both are reasonable choices. Bun is usually faster to start and to install dependencies, and serves simple HTTP workloads with higher throughput in benchmarks", 4],
        ". ",
        ["Node has the longer track record, a published LTS schedule and the widest package compatibility", 6],
        ".",
      ),
      h("When to pick Bun"),
      p(
        ["Pick Bun if fast cold starts, built in TypeScript and a single tool for testing and bundling matter to your team", 5],
        ". ",
        ["Major hosts now run it in production", 7],
        ".",
      ),
      h("When to stay on Node"),
      p(
        ["Stay on Node if you rely on native addons or less common Node APIs, which Bun still implements only partly", 1],
        ". ",
        ["Check its open issues for the libraries you depend on before switching", 3],
        ".",
      ),
    ],
    [
      p(
        ["Use Bun for speed and simpler tooling", 5],
        ", and ",
        ["Node when you need maximum compatibility and a long support window", 6],
        ". ",
        ["Test your native dependencies on Bun first", 1],
        ".",
      ),
    ],
  ],
  related: ["How does Bun handle Node compatibility?"],
}

const BUN_COMPAT: ResearchScript = {
  id: "bun-compat",
  keywords: /compat/i,
  queries: ["bun node api compatibility status"],
  sources: [
    { url: "https://bun.sh/docs/runtime/nodejs-apis", title: "Node.js compatibility", description: "Which Node APIs Bun implements and which are partial." },
    { url: "https://github.com/oven-sh/bun/issues", title: "oven-sh/bun issues", description: "Open compatibility and stability reports." },
    { url: "https://bun.sh/blog/bun-v1.3", title: "Bun 1.3", description: "Release notes with performance and API changes." },
    { url: "https://nodejs.org/api/n-api.html", title: "Node-API", description: "The stable ABI for native addons." },
  ],
  takes: [
    [
      p(
        ["Bun implements most Node built in modules, including fs, http, crypto and streams, and runs the large majority of npm packages unchanged", 1],
        ". ",
        ["Native addons work through Node-API", 4],
        ", ",
        ["but a few modules such as parts of vm and inspector are still partial", 2],
        ".",
      ),
    ],
  ],
  related: [],
}

const FALLBACK: ResearchScript = {
  id: "how-it-works",
  keywords: /.*/,
  queries: ["how answer engines cite sources", "retrieval augmented generation explained"],
  sources: [
    { url: "https://arxiv.org/abs/2005.11401", title: "Retrieval augmented generation for knowledge intensive NLP", description: "The paper that named the approach." },
    { url: "https://developer.mozilla.org/en-US/docs/Web/API/Streams_API", title: "Streams API", description: "How a browser reads a response as it arrives." },
    { url: "https://www.anthropic.com/news/contextual-retrieval", title: "Contextual retrieval", description: "Improving the chunks a model reads before answering." },
    { url: "https://www.pinecone.io/learn/retrieval-augmented-generation", title: "What is retrieval augmented generation?", description: "A practical introduction." },
    { url: "https://huggingface.co/docs/transformers/model_doc/rag", title: "RAG in Transformers", description: "Reference implementation and usage." },
  ],
  takes: [
    [
      p(
        "This page answers from a local script, so here is how a real research answer like this one is built. ",
        ["The engine searches, reads the best pages, then writes an answer grounded in what it read", 1],
        ".",
      ),
      p(
        ["Each claim carries a numbered citation that points back to the page it came from", 4],
        ", ",
        ["and the text streams in as it is written instead of arriving all at once", 2],
        ". Try one of the suggested questions to see a full answer.",
      ),
    ],
  ],
  related: ["How do heat pumps work in cold climates?", "Is intermittent fasting better than calorie counting?", "Should I use Bun or Node for a production API?"],
}

// Order matters: the follow-up topics come before their broader parents so "heat pump cost" finds the cost answer.
const SCRIPTS = [HEAT_PUMP_COST, BLOOD_SUGAR, BUN_COMPAT, HEAT_PUMPS, FASTING, BUN_NODE]

function pickScript(question: string) {
  return SCRIPTS.find((script) => script.keywords.test(question)) ?? FALLBACK
}

const SUGGESTIONS = ["How do heat pumps work in cold climates?", "Is intermittent fasting better than calorie counting?", "Should I use Bun or Node for a production API?"]

export { pickScript, SUGGESTIONS }
export type { FocusMode, Part, Block, ResearchScript }
