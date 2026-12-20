// Pure logic, unit-tested in test/unit. No DOM here.
const STATES = new Set(["operational", "degraded", "outage"]);

export function validate(status) {
  if (!status || !Array.isArray(status.services)) throw new Error("status.services must be an array");
  for (const s of status.services) {
    if (typeof s.name !== "string" || !s.name) throw new Error("every service needs a name");
    if (!STATES.has(s.state)) throw new Error(`unknown state for ${s.name}: ${s.state}`);
  }
  return status.services;
}

export function summarize(services) {
  const down = services.filter((s) => s.state !== "operational").length;
  return down === 0 ? "All systems operational" : `${down} of ${services.length} services need attention`;
}

export function formatUpdated(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Last updated: unknown";
  return `Last updated: ${d.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}
