# 01: Model list

**What to build:** The settings view gets a Model list: the user's own list of model names, each with an optional note, that the Model field offers instead of the built-in presets. A fresh or upgraded install starts with `gpt-image-2.6-flare` (fast iteration) and `gpt-image-2.6-sunburst` (detailed work). The user adds entries with an optional note and removes them; every change is saved right away, without the settings form's Save button, and never changes the chosen model. See the spec's Model list stories (1–17) and the Model list storage, starting entries and rules decisions.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] A fresh install, and an install whose settings file has no Model list, shows the two starting entries with their notes, Flare first.
- [x] The Model field offers the Model list's entries as "name (note)", or the name alone without a note; choosing one fills in and saves the bare name; typed names not in the list still work.
- [x] Adding a trimmed name with an optional trimmed note appends it to the end of the list; an empty note is left out.
- [x] Adding a name already in the list is refused with a hint and changes nothing.
- [x] Removing an entry takes it out of the list and the Model field, and leaves the model in the Model field and the saved Provider settings unchanged.
- [x] Every add and remove is saved immediately and the list, including an emptied one, is restored after a relaunch; removed starting entries stay removed.
- [x] End-to-end tests cover the starting entries, add with and without a note, duplicate rejection, remove, the Model field offering the entries, and persistence across a relaunch.

## Steps

1. Store the Model list with its starting entries and offer it in the Model field and the settings view, with end-to-end tests.
2. Add and remove Model list entries in the settings view, saved right away, with end-to-end tests.
3. Name the locators the Model list end-to-end tests hand to a helper, and take their incidental settings from a shared constant.
