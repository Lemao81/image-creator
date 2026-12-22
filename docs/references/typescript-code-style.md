# TypeScript Code Style

- Name every folder in kebab-case (`api-client/`); folders that define routes under file-based routing follow the router's conventions (`(tabs)/`).
- Name a React component's file in PascalCase (`UserAvatar.tsx`) and every other file in kebab-case (`courses-functions.ts`). A dot marks only a suffix a tool reads: `.server` (TanStack Start), `.test`, `.db.test`, `.config`.
- End a duration's name with its unit's abbreviation (`retryDelayMs`); React state and functions spell it out (`elapsedSeconds`).
- Shorten an inline callback's parameter to the first letter of the last word in its name when the body is a single expression on one line. Keep the full name when the body spans multiple lines, when two parameters would collide on the same letter, when that letter is already bound in scope, or when the parameter is used as a JSX namespace.
- Name a callback's unused parameters `_`, then `__` for the second, `___` for the third, in order of position (`(_, __, entry) =>`).
- When a returned promise is deliberately not awaited because it cannot reject, prefix the call with `void` (`void preloadCache()`) instead of leaving it bare or adding an empty `.catch`. A promise that can reject must be awaited or have its rejection handled.
- Assign an awaited result to a named variable on its own line before passing it to another call: `const result = await testConnection()`, then `setConnection(result)`. Exception: `expect(await readTitle())` stays inline.
- Pass a value narrowed by a guard (`if (settings === null) return null`) into a nested function declaration as a parameter: declarations are hoisted, so TypeScript drops the narrowing inside them. Write `function toggle(current: Settings)` and call it as `() => toggle(settings)`.
- Name the type a React context holds after the context plus a `Value` suffix: `LessonMoveContext` holds a `LessonMoveContextValue`.
- Give each React component one block of UI. When its JSX holds a nested block with a job of its own (a list built with `.map`, one branch of a conditional such as an empty-state placeholder, a self-contained group such as a label/value list), move that block into its own component named for what it shows (`ChapterViewList`, `CourseThumbnailPlaceholder`).
- Put a pure function with the other helpers of its domain, not in the component that first uses it. When another module needs the shape of our own function's input or output, export a named type for it; derive a type with `Parameters<typeof …>` or `ReturnType<typeof …>` only when a library leaves it unexported.
- Name a helpers module after its domain (`video-helpers.ts`), not after one operation in it. When you create it, move that domain's existing helpers out of a catch-all module such as `helpers.ts`.
- Order the functions in a file private first, exported last: every unexported function stands above the first exported one.
- Replace an inline object type that appears more than once with a named type: `FailureResult` for a repeated `{ ok: false; message: string }`.
- Export a type only when another file uses it, and put every exported type in a shared types folder: the client-side one for every type client code uses, including those server code shares, and the server-side one, inside the server code's folder, for types only server code uses. Generated files keep their own types.
- Put each property of an object literal with three or more on its own line, breaking right after the object's own `{`; Biome then keeps it expanded.
- Title each Vitest `test()` as a short action→result sentence of a few words (`'shutdown date drops the model'`).
