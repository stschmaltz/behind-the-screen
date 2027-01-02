import assert from 'node:assert/strict';

// Exercise both Pages Router entry points without credentials or database writes.
const origin = new URL(process.argv[2]).origin;
const id = '000000000000000000000001';
async function read(path) {
  const response = await fetch(new URL(path, origin), {
    signal: AbortSignal.timeout(15000),
    redirect: 'error',
  });
  assert.equal(response.status, 200, `${path} returned ${response.status}`);
  return response;
}

const html = await (await read(`/encounters/${id}`)).text();
const payload = html.match(
  /<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/,
);
assert.ok(payload, 'Missing Next page data');
const { buildId, props } = JSON.parse(payload[1]);
assert.equal(props.pageProps.initialEncounterId, id);
assert.match(buildId, /^[\w-]+$/);
const data = await read(`/_next/data/${buildId}/encounters/${id}.json`);
assert.equal((await data.json()).pageProps.initialEncounterId, id);
console.log(
  `Encounter HTML and navigation data passed on ${origin} (${buildId})`,
);
