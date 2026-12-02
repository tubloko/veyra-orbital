const maximumCauseDepth = 5;

function describeError(error: unknown, depth = 0): unknown {
  if (!(error instanceof Error)) {
    return error;
  }
  return {
    name: error.name,
    message: error.message,
    code: 'code' in error ? error.code : undefined,
    stack: error.stack,
    cause: depth < maximumCauseDepth ? describeError(error.cause, depth + 1) : undefined,
  };
}

export function logServerError(context: string, error: unknown): void {
  // eslint-disable-next-line no-console -- server errors must reach the server log; this is the only place that writes it
  console.error(context, describeError(error));
}
