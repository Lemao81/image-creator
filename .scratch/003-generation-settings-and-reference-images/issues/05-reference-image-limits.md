# 05: Reference image limits and removing single images

**What to build:** Each attached Reference image gets a remove icon button, and the rest are renumbered. Picked files the image API would refuse are left out: anything but PNG, JPEG and WebP, files of 50 MB or more, and files beyond the 16th. The files that fit are attached, and a hint names every file left out and why. See the spec's Reference images stories (21, 22, 24–28) and the Rules for picked files and Hint for left-out files decisions.

**Blocked by:** 04 Generate with Reference images

**Status:** ready-for-agent

- [ ] Each Reference image has a remove button that names its file; removing one keeps the order of the others, renumbers them, and the next Generation sends only those.
- [ ] A file whose extension is not `.png`, `.jpg`, `.jpeg` or `.webp`, compared without regard to case, is left out as an unsupported type.
- [ ] A file of 50,000,000 bytes or more is left out as too large.
- [ ] Files beyond the 16th Reference image are left out because the limit is reached.
- [ ] Files that fit are attached in the order picked, also when others in the same pick are left out.
- [ ] A duplicate is skipped without a hint and does not count towards the limit.
- [ ] The hint names every file left out with its reason, survives a visit to the settings view, and disappears with the next pick or when the Reference images are cleared.
- [ ] Vitest unit tests cover each extension in upper and lower case, an unsupported type, sizes just below and exactly at the limit, reaching and passing 16, duplicates at the limit, order, and several reasons in one pick.
- [ ] End-to-end tests cover removing one with renumbering, and the hint appearing and disappearing.

## Steps

1. Remove a single Reference image from the list, with end-to-end tests.
2. Decide which picked files to attach by type, size and count, with unit tests.
3. Leave out picked files that break the limits and name them in a hint, with end-to-end tests.
