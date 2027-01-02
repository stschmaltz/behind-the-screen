// Check the emitted page with the same CommonJS restriction as the host.
// Next can export an async module, so wait for it before checking the page.
const path = require('node:path');

const page = path.resolve(
  process.env.NEXT_DIST_DIR || '.next',
  'server/pages/encounters/[id].js',
);
Promise.resolve(require(page)).then((entry) => {
  if (typeof entry.getServerSideProps !== 'function') {
    throw new Error('The encounter page did not load its server-side handler');
  }
});
