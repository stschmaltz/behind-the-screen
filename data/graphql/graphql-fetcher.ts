import { logger } from '../../lib/logger';
import { reportError } from '../../lib/report-error';

type ApiFailure = 'network' | 'http' | 'invalid_response' | 'graphql';

const getOperationName = (query: string): string =>
  /\b(?:query|mutation)\s+(\w+)/.exec(query)?.[1] ?? 'unknown';

const fetcher = (query: string, variables?: object) =>
  fetch('/api/graphql', {
    method: 'POST',
    headers: {
      'Content-type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  })
    .then((res) => res.json())
    .then((json) => json.data);

async function asyncFetch<T>(query: string, variables?: object) {
  const fetchUrl = process.env.AUTH0_BASE_URL
    ? `${process.env.AUTH0_BASE_URL}/api/graphql`
    : '/api/graphql';
  let failure: ApiFailure = 'network';
  let status: number | undefined;

  try {
    const res = await fetch(fetchUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables,
      }),
    });

    status = res.status;
    failure = 'invalid_response';
    const json = await res.json();
    if (json.errors) {
      failure = 'graphql';
      throw new Error('API request failed');
    }
    if (!res.ok) {
      failure = 'http';
      throw new Error('API request failed');
    }
    return json.data as T;
  } catch (error) {
    logger.error('Error fetching data', error);
    const operation = getOperationName(query);
    reportError(error, {
      api_operation: operation,
      api_failure: failure,
      api_status: status,
      $exception_fingerprint: `api:${operation}:${failure}`,
    });
    throw error;
  }
}

export { fetcher, asyncFetch };
