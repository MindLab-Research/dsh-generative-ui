/**
 * The bundle's stand-in for `react-dom/server`.
 *
 * `scripts/platform.ts` lists the shell's frozen module table, and `react-dom/server` is
 * not on it — so the renderer has to come from this bundle. The one we can bundle is
 * react-dom-server 18 (the repo's devDependency), and it is not portable: its module scope
 * reads `React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED`, which a React 19 shell
 * no longer carries. Loading it eagerly made the whole client half fail at
 * materialisation — "Cannot read properties of undefined (reading 'ReactCurrentDispatcher')"
 * — on dsh 0.2.3-alpha.3, before a single card could render, and React 19 elements are not
 * something the 18 renderer can walk anyway.
 *
 * partial-react's preflight is the only caller: `canRenderComponent()` renders once on the
 * server to find components that cannot be streamed (portals, a missing getServerSnapshot).
 * So the renderer is required lazily and only when the shell really is React 18; on a 19
 * shell the preflight has nothing compatible to run and reports "nothing to check" instead
 * of failing the card. `require` here stays a module initialiser in the built client.js
 * (verified in the artefact, see the guard in build.ts), so a React 19 shell never
 * evaluates react-dom-server 18 at all.
 */
import * as React from "react"

type ServerRenderer = { renderToString: (node: React.ReactNode) => string }

const react18Internals = (): unknown =>
  (React as unknown as Record<string, unknown>).__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED

let renderer: ServerRenderer | null | undefined

export function renderToString(node: React.ReactNode): string {
  if (typeof react18Internals() !== "object") return ""
  if (renderer === undefined) {
    try {
      // A relative module, so the bundler links it into this bundle as a lazy initialiser —
      // a bare `react-dom/server` specifier is redirected to this very file by
      // `scripts/build.ts` (a self-import), and any specifier the bundler cannot resolve is
      // left as a runtime `require` the shell's module table does not answer.
      renderer = require("./react-dom-server-18") as ServerRenderer
    } catch {
      renderer = null
    }
  }
  return renderer === null ? "" : renderer.renderToString(node)
}
