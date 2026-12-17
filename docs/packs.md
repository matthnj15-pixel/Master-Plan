# Authoring starter packs (MP-083)

Copy `packs/01-main-street.json` to a new JSON file in `packs/`. Files appear in filename order. Recipes and activities keep their array order. A pack needs a name, an ID, and at least one recipe. Give each recipe a title, description, ID, and 1 to 24 components.

- Use unique pack IDs and globally unique recipe IDs. Start with a lowercase letter and use lowercase letters, digits, and single hyphens between words. Limit IDs to 48 characters.
- Use plain text for names, titles, and activity labels (120 characters each) and descriptions (4,000 characters). Avoid angle brackets and control characters.
- Each component specifies `capability`, `label`, `quantity`, and `area`. Check the engine's units and limits with `node -p "require('./src/engine.js').capabilities().map(({id,unit,quantity,area,capacityPerArea}) => ({id,unit,quantity,area,capacityPerArea}))"`.
- Areas add up in plots. For example, a shop allows four storefronts per plot, so one storefront needs at least 0.25 plot. A first recipe using 0.5 plot leaves room for another compact starter.
- Labels describe the theme. A cooperage uses workplace capacity, and players choose where to put creekside homes. The engine controls cost, effects, and site rules. The editor assigns fresh component IDs when mixing recipes.

Run `node --test tests/packs.test.mjs` to check the catalog and sample previews. Rebuild with `npm run build -- --channel dev` to try the pack.
