# ImageCreator

A desktop app that turns a text description into an image file by calling a configurable image-generation API, letting the user iterate on the description until they accept a result.

## Language

### Creating images

**Prompt**:
The text description of the desired image, entered by the user.
_Avoid_: Query, description, input

**Reference image**:
An image file the user attaches to a **Generation** for the **Prompt** to refer to.
_Avoid_: Input image, attachment, source image

**Generation**:
One request to the image API for a **Prompt** and any **Reference images**, yielding exactly one **Candidate**.
_Avoid_: Run, job, render

**Generation quality**:
How much rendering effort the image API is asked to spend on a **Generation**; it says nothing about the **Compression quality** of the **Output file**.
_Avoid_: Image quality, detail level

**Candidate**:
An image returned by a Generation that has not been saved; it remembers the Prompt it came from.
_Avoid_: Draft, preview, result

**Candidate history**:
The ordered Candidates of the current app session, browsable one at a time; held in memory only and lost when the app closes.
_Avoid_: Gallery, history, slider

**Cost estimate**:
The approximate US-dollar cost of one Generation, worked out from the token usage the image API reports and the Model prices; shown with the Candidate it produced.
_Avoid_: Price, cost, bill, charge

### Saving images

**Accept**:
The act of choosing a Candidate and turning it into an Output file.
_Avoid_: Export, save, confirm

**Output file**:
The image file written to disk on Accept, having exactly the Output size and Output format.
_Avoid_: Export, result file

**Output size**:
The width and height in pixels the user requests for the Output file; independent of the size the API generates at.
_Avoid_: Resolution, dimensions, generation size

**Output format**:
The file type of the Output file: PNG, JPEG, WebP or ICO.
_Avoid_: Image type, extension

**Compression quality**:
How much detail a JPEG **Output file**, or a WebP one written without **Lossless**, keeps when it is compressed; set by the app, not by the user.
_Avoid_: Quality, encoder quality, output quality

**Lossless**:
The user's choice to write a WebP **Output file** with exactly the pixels of the cropped and resized **Candidate**, transparency included; ignored for every other **Output format**.
_Avoid_: Exact, uncompressed, maximum quality

### Configuration

**Provider settings**:
The persisted connection details for the image API: base URL, API key and model.
_Avoid_: API config, credentials, connection

**Model list**:
The user's own list of model names, each with an optional note, that the model choice offers; kept apart from the Provider settings and never changes which model is chosen.
_Avoid_: Presets, model catalogue, model options

**Latest model**:
An image model the image API currently offers that is not a dated snapshot, has no announced shutdown, and belongs to the newest version on offer; only Latest models are added when fetching into the Model list.
_Avoid_: Current model, recommended model, newest model

**Model prices**:
The per-token prices of a model built into the app, with the date they were last checked, for text input, image input and image output.
_Avoid_: Pricing, rates, price list

**Fake Provider**:
A stand-in for the image API, switched on at app start for manual testing: every Generation whose Reference images can be read succeeds with a stock image, whatever the Prompt and Provider settings.
_Avoid_: Demo mode, mock mode, offline mode
