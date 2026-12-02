import { DrizzleQueryError } from 'drizzle-orm/errors';

const maximumCauseDepth = 5;

// Drizzle puts query parameters into its messages and PostgreSQL quotes row values in its messages
// and details, so these errors are described by fields that never carry guest input.
const databaseDiagnosticFields = [
  'severity',
  'code',
  'schema',
  'table',
  'column',
  'dataType',
  'constraint',
  'routine',
];

function isDatabaseError(error: Error): boolean {
  return error instanceof DrizzleQueryError || typeof Reflect.get(error, 'severity') === 'string';
}

function readStringField(error: Error, field: string): string | undefined {
  const value: unknown = Reflect.get(error, field);
  return typeof value === 'string' ? value : undefined;
}

function readStackFrames(error: Error): string | undefined {
  const header = error.message === '' ? error.name : `${error.name}: ${error.message}`;
  return error.stack?.startsWith(header) ? error.stack.slice(header.length) : undefined;
}

function describeCause(error: Error, depth: number): unknown {
  return depth < maximumCauseDepth ? describeError(error.cause, depth + 1) : undefined;
}

function describeDatabaseError(error: Error, depth: number): unknown {
  const diagnostics = databaseDiagnosticFields.flatMap((field) => {
    const value = readStringField(error, field);
    return value === undefined ? [] : [[field, value]];
  });
  return {
    name: error.name,
    ...Object.fromEntries(diagnostics),
    ...(error instanceof DrizzleQueryError && { query: error.query }),
    stack: readStackFrames(error),
    cause: describeCause(error, depth),
  };
}

function describeError(error: unknown, depth = 0): unknown {
  if (!(error instanceof Error)) {
    return error === undefined ? undefined : { thrownValueType: typeof error };
  }
  if (isDatabaseError(error)) {
    return describeDatabaseError(error, depth);
  }
  return {
    name: error.name,
    message: error.message,
    code: 'code' in error ? error.code : undefined,
    stack: error.stack,
    cause: describeCause(error, depth),
  };
}

export function logServerError(context: string, error: unknown): void {
  // eslint-disable-next-line no-console -- server errors must reach the server log; this is the only place that writes it
  console.error(context, describeError(error));
}
