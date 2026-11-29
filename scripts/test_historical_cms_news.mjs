import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The retired public News routes no longer provide fixture pages. Exercise
// the original publishing, offline journal, and cross-section navigation
// contracts with the final pre-retirement code and content, never live data.
// Run the current News retirement, FAQ/LP, and synthetic batch safety tests
// separately against the actual checkout.
const baseline = '5be30949c7908d4c84adf0d216cf30e28871d4e7';
const root = fileURLToPath(new URL('../', import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), 'historical-cms-news-'));
const tree = join(scratch, 'repository');
const env = {
  ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_'))),
  GIT_ALLOW_PROTOCOL: 'file',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_TERMINAL_PROMPT: '0',
  CMS_GIT_INTEGRATION: '0',
};

try {
  // Full checkout history is a required CI input. A missing pin (or oldest
  // fixture blob needed by the archived suite) fails rather than falling
  // back to HEAD or attempting a network fetch.
  const revision = execFileSync('git', ['rev-parse', '--verify', baseline + '^{commit}'], {
    cwd: root, env, encoding: 'utf8',
  }).trim();
  if (revision !== baseline) throw new Error('Historical CMS baseline did not resolve exactly.');
  execFileSync('git', ['clone', '--quiet', '--no-checkout', '--no-hardlinks', '--shared', '--template=', '--', root, tree], {
    env, stdio: 'inherit',
  });
  execFileSync('git', ['checkout', '--quiet', '--detach', '--no-recurse-submodules', baseline], {
    cwd: tree, env, stdio: 'inherit',
  });
  execFileSync(process.execPath, ['--test',
    'scripts/test_cms_news_workflow.mjs',
    'scripts/test_cms_news_batch_workflow.mjs',
    'scripts/test_cms_news_batch_ui.mjs',
    'scripts/test_cms_navigation.mjs',
  ], { cwd: tree, env, stdio: 'inherit' });
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
