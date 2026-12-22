import { QuickstartSection, QUICKSTART_LANGUAGES } from "@/components/sections/quickstart-section"

export default function QuickstartSectionNarrow() {
  return (
    <div className="mx-auto w-full max-w-[480px]">
      <QuickstartSection
        eyebrow={null}
        title="Two languages, one column."
        description={null}
        languages={QUICKSTART_LANGUAGES.filter((language) => language.id !== "curl")}
        secondaryAction={null}
      />
    </div>
  )
}
