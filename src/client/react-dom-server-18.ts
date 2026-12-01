/**
 * The react-dom-server 18 renderer, isolated so that `./react-dom-server` can decide at runtime
 * whether to evaluate it at all.
 *
 * Two rules keep this file honest:
 *
 * - Nothing may import it statically. The renderer reads
 *   `React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED` while its module body runs, so a
 *   static import from the client entry restores the React 19 load failure this indirection
 *   exists to avoid. `./react-dom-server` is the only caller and requires it lazily.
 * - The specifier is `#react-dom-server-18`, not `react-dom/server`: the bundler only inlines a
 *   bare `require()` here when `scripts/build.ts` has redirected it to the renderer's absolute
 *   path — `scripts/build.ts` also redirects `react-dom/server` itself, which would be a
 *   self-import.
 */
const server = require("#react-dom-server-18") as { renderToString: (node: unknown) => string }

export const renderToString = server.renderToString
