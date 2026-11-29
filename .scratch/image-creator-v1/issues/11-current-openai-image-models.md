# 11: Current OpenAI image models

**What to build:** The app works with `gpt-image-2.6-sunburst` and `gpt-image-2.6-flare`, the models OpenAI's image generation guide names "For new integrations". Every model in the current size table has been shut down by OpenAI or shuts down on Dec 1, 2026 (gpt-image-1, gpt-image-1-mini, dall-e-2, dall-e-3), so all real Generations currently fall back to 1024×1024. The two current models accept custom sizes, so the generation size is computed from their size rules to match the Output size's aspect ratio instead of being picked from a fixed list. The Model field in the settings view becomes a combo box that offers both models, each with a short note on when to use it.

**Blocked by:** 08 Output size.

**Status:** ready-for-agent

- [ ] For `gpt-image-2.6-sunburst` and `gpt-image-2.6-flare`, the generation size follows the Output size's aspect ratio within the models' size rules.
- [ ] Output sizes outside those rules are brought within them: the aspect ratio is clamped to 1:3–3:1, the pixel count to 655,360–8,294,400, and neither edge exceeds 3840; the preview crop and Accept still produce exactly the Output size.
- [ ] The shut-down models are gone from the size table; unknown models still fall back to 1024×1024.
- [ ] The Model field's placeholder names `gpt-image-2.6-flare`.
- [ ] The Model field still accepts any typed model name and offers `gpt-image-2.6-flare (fast iteration)` and `gpt-image-2.6-sunburst (detailed work)` as presets; choosing one fills in the model name alone.
- [ ] End-to-end tests check the generation size the fake API receives for both models across square, landscape, portrait, tiny, huge and extreme-ratio Output sizes, keep covering an image returned as `url`, and check the Model presets and that choosing one saves the bare model name.

## Steps

1. Compute the generation size for gpt-image-2.6 Sunburst and Flare from their size rules, with end-to-end tests.
2. Drop the shut-down models from the size table and move the tests and the Model placeholder to the current models.
3. Offer the current models as Model presets with their use in parentheses, with end-to-end tests.

## Size rules (OpenAI image generation guide)

Quoted from https://developers.openai.com/api/docs/guides/image-generation, which applies them to both models:

- "Sunburst and Flare also support custom dimensions as `WIDTHxHEIGHT` strings, such as `1536x864`."
- "Width and height must be multiples of 16, the aspect ratio must be between 1:3 and 3:1"
- "and neither edge may exceed 3840 pixels"
- "The total pixel count must be between 655,360 and 8,294,400 (4K)."
- Recommended sizes: `1024x1024`, `1536x1024`, `1024x1536`.
- Transparency: "For transparent backgrounds, set `background: "transparent"` and use `output_format: "png"` or `"webp"`." The app already sends `background` and leaves `output_format` at its default `png`, so the request needs no change.
- The Image API "returns base64-encoded image data", which the provider already reads from `b64_json`.
- Sunburst vs Flare: "GPT-Image-2.6 includes Sunburst for detailed visual work and Flare for fast iteration." The model pages add "Use it for detailed compositions and image editing workflows" (Sunburst) and "Use it for interactive image generation and editing workflows" (Flare). Both have the same token prices and quality settings.

## Decisions

- Only the two gpt-image-2.6 models get size rules. gpt-image-1, dall-e-2 and dall-e-3 are shut down and gpt-image-1-mini shuts down on Dec 1, 2026, so their table entries are removed. Other models, including gpt-image-2 and gpt-image-2.5, use the 1024×1024 fallback (user story 19).
- The placeholder suggests Flare, which the guide describes as "for fast iteration" and "interactive image generation", matching how the app iterates on a Prompt.
- The fake image API still returns `url` responses for some requests, because OpenAI-compatible gateways may answer that way. It no longer keys this on `dall-e` model names but on a switch like `serveTransparentImages()`.
- The generation size is the smallest size within the rules that covers the Output size, so small Outputs such as icons cost the fewest output tokens and nothing is upscaled when it can be avoided: a 16×16 icon is generated at 816×816, a 1024×1024 Output at 1024×1024, and a 4096×4096 Output at the 2880×2880 maximum.
- The Model field is a combo box like the Output size fields, not a closed dropdown: user story 5 has the user enter the model name, and unknown or gateway-specific models must stay usable (user story 19). The parentheses are only the preset's label; the stored and sent model is the bare ID.
- The preset notes follow the guide's wording: "fast iteration" for Flare and "detailed work" for Sunburst. Flare is listed first, matching the placeholder.
