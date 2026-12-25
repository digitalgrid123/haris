import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = (error, _request, context) => {
  console.error(JSON.stringify({ event: "request_error", route: context.routePath, routeType: context.routeType, errorType: error instanceof Error ? error.name : "UnknownError", timestamp: new Date().toISOString() }));
};
