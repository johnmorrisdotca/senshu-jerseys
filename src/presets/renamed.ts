// A preset renamed after it was released keeps its old id: `presetOf`, `presetOptions` and the element's `preset` give the preset it became.

/**
 * The presets that were renamed, each old id with the id it became. An id is never removed: an old id keeps working in `presetOf`, `presetOptions` and the `preset` of the element, which all give the preset
 * under its new id. Empty until a preset is renamed.
 *
 * @example
 * ```ts
 * import { RENAMED_IDS } from "@johnmorrisdotca/senshu-jerseys/presets";
 *
 * const saved = "an-id-you-stored";
 * console.log(RENAMED_IDS[saved] ?? saved);
 * ```
 */
export const RENAMED_IDS: Readonly<Record<string, string>> = {};

/** The id a preset has now: an id that was renamed gives the id it became, and any other id is returned as it is. */
export const currentId = (id: string): string => (Object.hasOwn(RENAMED_IDS, id) ? (RENAMED_IDS[id] as string) : id);
