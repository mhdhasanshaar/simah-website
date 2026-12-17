# React Bits in Simah

The [registry configuration](../components.json) follows the [React Bits MCP guide](https://reactbits.dev/get-started/mcp). It uses the existing root alias `@/`, TypeScript, Tailwind CSS and `src/index.css`. The registry adds no browser scripts.

## Read-only check

1. Open the repository root in a client with [shadcn MCP](https://ui.shadcn.com/docs/mcp) enabled.
2. Run `get_project_registries` and check for `@react-bits`.
3. Use `search_items_in_registries` with the registry `@react-bits` and query `SpotlightCard`.
4. Inspect `@react-bits/SpotlightCard-TS-CSS` with `view_items_in_registries`. Use `get_item_examples_from_registries` for example code.

## Integration review

Compare the TypeScript CSS and Tailwind variants before adding a component. Check imports, dependencies, global styles and file destinations. The configured utils alias does not create a utility module. Avoid running project initialization over the existing setup.

For Arabic headings, preserve whole words and diacritics. Check RTL ordering, keyboard navigation, touch input and reduced motion. Compare rendering performance with the Three.js scene active. Avoid duplicate scroll triggers, global pointer listeners and continuous animation on hidden content.
