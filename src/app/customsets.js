// Kopplar egna set till lagringen och till listan över serier.
import { useCustomSets } from "../content/library.js";
import { deleteSet, saveSet } from "../engine/customsets.js";
import { syncSets } from "../engine/state.js";
import { loadSets, storeSets } from "../ui/setstorage.js";

// Anropas innan sparningen läses, så att egna serier redan finns.
export function createCustomSets() {
  let sets = loadSets();
  useCustomSets(sets);

  // Ger felorsaken, eller en tom text om det gick bra.
  function apply(state, result) {
    if (!result.ok) return result.reason;
    sets = result.events[0].sets;
    useCustomSets(sets);
    syncSets(state);
    return "";
  }

  return {
    list: () => sets,
    save: (state, draft) => apply(state, saveSet(state, sets, draft, { store: storeSets })),
    remove: (state, id) => apply(state, deleteSet(state, sets, id, { store: storeSets }))
  };
}
