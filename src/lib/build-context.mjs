// Which kind of build this is (ADR 0012). Only a production build may read the program platform (ADR 0009), and only
// a production build must describe the real day:
//   - Cloudflare Pages: CF_PAGES=1 and CF_PAGES_BRANCH=main, the production branch (ADR 0011). Pages sets both
//     itself, so a pull request can't turn its preview into a production build.
//   - The tests: KCD_TEST_PRODUCTION=1, a production build on this machine, so they can build one against local
//     stand-ins for the platform (tests/program-adapter.mjs). It counts for nothing on Pages and in GitHub Actions,
//     where the local stand-ins are refused too (src/lib/program-source/remote.mjs).
// Everything else is not: Pages previews, local builds and the other tests.
//
// scripts/build.sh asks through scripts/build-context.mjs; src/lib/program-source/platform.mjs and
// scripts/check-dist.mjs import it.

/** The production branch on Cloudflare Pages. */
export const PRODUCTION_BRANCH = 'main';

/**
 * True for a production build: Pages building `main`, or a test's production build on this machine.
 * @param {Record<string, string | undefined>} env
 */
export function isProductionBuild(env) {
  if (env.CF_PAGES) return env.CF_PAGES === '1' && env.CF_PAGES_BRANCH === PRODUCTION_BRANCH;
  return env.KCD_TEST_PRODUCTION === '1' && !env.GITHUB_ACTIONS;
}

/**
 * The build's kind in a word, for messages: "production", "preview" (Pages' other builds) or "local".
 * @param {Record<string, string | undefined>} env
 */
export function buildKind(env) {
  if (isProductionBuild(env)) return 'production';
  return env.CF_PAGES ? 'preview' : 'local';
}
