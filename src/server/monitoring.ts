import "server-only";

export function reportServerEvent(event: string, component: string, error?: unknown) {
  console.error(JSON.stringify({ level: "error", event, component, errorType: error instanceof Error ? error.name : "UnknownError", timestamp: new Date().toISOString() }));
}
