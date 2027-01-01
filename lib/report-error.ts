import posthog from 'posthog-js';

const reportedErrors = new WeakSet<Error>();

export const reportError = (
  error: unknown,
  properties?: Record<string, unknown>,
): void => {
  if (!(error instanceof Error) || reportedErrors.has(error)) return;
  reportedErrors.add(error);
  posthog.captureException(error, properties);
};
