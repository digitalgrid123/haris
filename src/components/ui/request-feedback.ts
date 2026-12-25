export async function responseMessage(response: Response, fallback: string) {
  try {
    const result: unknown = await response.json();
    if (result && typeof result === "object" && "message" in result && typeof result.message === "string" && result.message.trim()) {
      return result.message;
    }
  } catch {}
  return fallback;
}

export function connectionMessage(error: unknown, action: string) {
  return error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")
    ? `${action} took too long. Check the current status before trying again.`
    : "Could not reach the server. Check your connection and try again.";
}
