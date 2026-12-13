import { mcpClient } from "@/lib/mcp";
import { DESTINATION_LANGUAGE_PRESETS } from "@/lib/mcp/mocks/languageTutor";
import { LanguageSimulator } from "@/components/language/language-simulator";

export default async function LanguagePage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const sp = await searchParams;
  const scenariosRes = await mcpClient.listLanguageScenarios();

  return (
    <LanguageSimulator
      scenarios={scenariosRes.data}
      destinationPresets={DESTINATION_LANGUAGE_PRESETS}
      initialLocalLang={sp.lang}
    />
  );
}
