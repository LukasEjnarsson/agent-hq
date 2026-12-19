export type AgentDef = {
  id: string;
  name: string;
  crew: "Kod" | "Produkt & marknad" | "Styrning";
  role: string;
  schedule: string;
  dispatchable: boolean;
};

export const AGENTS: AgentDef[] = [
  { id: "chief-of-staff", name: "Stabschef", crew: "Styrning", role: "Morgonbrief och prioritering", schedule: "Vardagar 06:30", dispatchable: true },
  { id: "implementer", name: "Implementer", crew: "Styrning", role: "Bygger godkända features", schedule: "Vid 'Godkänn & bygg'", dispatchable: false },
  { id: "code-reviewer", name: "Kodgranskare", crew: "Kod", role: "Granskar alla PR:er", schedule: "Vid varje PR", dispatchable: false },
  { id: "bug-hunter", name: "Bugg-jägare", crew: "Kod", role: "Hittar och fixar buggar", schedule: "Varje natt", dispatchable: true },
  { id: "security-auditor", name: "Säkerhet", crew: "Kod", role: "Beroenden, hemligheter, OWASP", schedule: "Varje natt", dispatchable: true },
  { id: "test-writer", name: "Testskrivare", crew: "Kod", role: "Tester där risken är störst", schedule: "Varje natt", dispatchable: true },
  { id: "code-analyst", name: "Kodanalytiker", crew: "Kod", role: "Arkitektur och teknisk skuld", schedule: "Söndagar", dispatchable: true },
  { id: "ux-auditor", name: "UX/SEO/prestanda", crew: "Produkt & marknad", role: "Lighthouse, a11y, köpflöde", schedule: "Söndagar", dispatchable: true },
  { id: "market-analyst", name: "Marknadsanalytiker", crew: "Produkt & marknad", role: "Marknad, segment, trender", schedule: "Söndagar", dispatchable: true },
  { id: "competitor-analyst", name: "Konkurrentanalytiker", crew: "Produkt & marknad", role: "Var står vi mot konkurrenterna", schedule: "Söndagar", dispatchable: true },
  { id: "strategist", name: "Strateg", crew: "Produkt & marknad", role: "Plan för att gå om konkurrenterna", schedule: "Söndagar (efter analyser)", dispatchable: true },
  { id: "feature-ideator", name: "Feature-idéer", crew: "Produkt & marknad", role: "Nya features, prioriterade", schedule: "Söndagar (efter strategi)", dispatchable: true },
  { id: "designer", name: "Designer", crew: "Produkt & marknad", role: "Designriktningar och tokens", schedule: "På begäran", dispatchable: true },
];

export const CREWS: AgentDef["crew"][] = ["Styrning", "Kod", "Produkt & marknad"];

export const TYPE_STYLE: Record<string, { label: string; cls: string }> = {
  feature: { label: "Feature", cls: "bg-cyan-400/10 text-cyan-300 ring-cyan-400/30" },
  bug: { label: "Bugg", cls: "bg-red-400/10 text-red-300 ring-red-400/30" },
  security: { label: "Säkerhet", cls: "bg-rose-500/15 text-rose-300 ring-rose-500/40" },
  tests: { label: "Tester", cls: "bg-sky-400/10 text-sky-300 ring-sky-400/30" },
  refactor: { label: "Refaktor", cls: "bg-yellow-400/10 text-yellow-200 ring-yellow-400/30" },
  design: { label: "Design", cls: "bg-pink-400/10 text-pink-300 ring-pink-400/30" },
  strategy: { label: "Strategi", cls: "bg-violet-400/10 text-violet-300 ring-violet-400/30" },
  report: { label: "Rapport", cls: "bg-slate-400/10 text-slate-300 ring-slate-400/30" },
  brief: { label: "Brief", cls: "bg-amber-300/10 text-amber-200 ring-amber-300/30" },
  review: { label: "Review", cls: "bg-teal-400/10 text-teal-300 ring-teal-400/30" },
};

export function agentName(id: string) {
  return AGENTS.find((a) => a.id === id)?.name ?? id;
}
