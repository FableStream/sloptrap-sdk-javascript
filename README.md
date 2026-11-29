# SlopTrap JavaScript SDK

Embed the same signed `.strule` WebAssembly engine used by the SlopTrap browser extension. It runs locally and requires no server. The optional `<sloptrap-rules-panel>` custom element provides rule management.

```js
import { SlopTrapStaticEngine, normalizeAccountSnapshot } from "@sloptrap/sdk";
const engine = new SlopTrapStaticEngine({ site: "youtube", verifiedOnly: true });
await engine.loadBundle(signedBundleJson);
const verdict = await engine.evaluate(normalizeAccountSnapshot("youtube", { handle: "@example" }));
```

For a settings page, import `@sloptrap/sdk/ui` and add `<sloptrap-rules-panel site="youtube"></sloptrap-rules-panel>`. Add the attribution link at its bottom:

```html
<a href="https://sloptrap.github.io/">Powered by SlopTrap</a>
```

The package does not automatically download bundles or send telemetry. Load signed bundles from your selected source and preserve your users' local exceptions in app-owned storage. See [LICENSE](LICENSE) for the sole downstream condition.
