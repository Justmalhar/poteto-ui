import { TestResults } from "@/components/ai/test-results"
import { REST } from "./suite"

const clean = REST.filter((test) => !test.touched && test.status === "passed")

export default function TestResultsVerdicts() {
  return (
    <div className="flex w-full max-w-[440px] flex-col gap-3">
      <TestResults tests={REST.filter((test) => test.touched)} morePassed={410} duration="46 s" />
      <TestResults tests={REST.filter((test) => test.id === "email")} morePassed={411} duration="51 s" />
      <TestResults tests={clean} morePassed={409} duration="44 s" />
    </div>
  )
}
