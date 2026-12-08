import type { Faq } from "./faq";
import type { LandingSlug } from "./landings";

/* ============================================================
   FAQ copy for the English-only pages.

   Kept separate from lib/faq.ts because that file is keyed by the
   localized (page × language) pair. These pages have no language
   dimension, and mixing the two shapes in one lookup would make a
   missing translation look like a valid one.

   Five or more entries per page, so every page can emit a substantive
   FAQPage payload — the verifier asserts the count.
   ============================================================ */

const pngToBase64: Faq[] = [
  {
    q: "How do I convert a PNG to base64?",
    a: "Drop the PNG onto the drop zone, click to choose a file, paste it with Ctrl+V, or paste its URL into the image URL field. The encoder reads the bytes in your browser and returns both a data URI and a raw base64 string.",
  },
  {
    q: "Does PNG to base64 keep transparency?",
    a: "Yes. Encoding does not touch the pixels at all — it only rewrites the same bytes as text. Decoding the result gives back the original PNG, including its alpha channel. Use the data URI in an img or CSS background and the transparent areas stay transparent.",
  },
  {
    q: "How much larger is a base64 PNG?",
    a: "About 33% larger, plus a short data URI prefix. The ratio is fixed by base64 itself: every 3 bytes become 4 ASCII characters. The result panel shows the measured original size, text size and increase for your specific file.",
  },
  {
    q: "Is a base64 PNG the same as a data URI?",
    a: "The base64 string is the payload; a data URI is that payload with a header such as data:image/png;base64, in front. This tool copies both forms — the Data URI tab for direct use in HTML or CSS, the Raw Base64 tab for APIs and JSON.",
  },
  {
    q: "Why does my PNG URL fail to load?",
    a: "The host either does not allow cross-origin reads (CORS) or the URL does not point at an image. The browser reports the failure and the tool explains which case it detected. Download the file and use local upload when the host blocks CORS.",
  },
  {
    q: "Are my PNG files uploaded anywhere?",
    a: "No. The conversion runs in browser memory and the bytes never leave the machine. You can confirm it in the browser's network panel — the only requests are the ones that loaded the page.",
  },
];

const jpgToBase64: Faq[] = [
  {
    q: "How do I convert a JPG to base64?",
    a: "Choose or drop the JPEG, paste it from the clipboard, or enter its URL. The converter returns a data URI and a raw base64 string immediately, with the measured original size and the size of the encoded text.",
  },
  {
    q: "Is JPEG to base64 different from JPG to base64?",
    a: "No. JPG and JPEG are two spellings of the same format, and the encoder detects it from the file's FF D8 marker rather than from the extension. A file named .jpg, .jpeg or even .png that actually contains JPEG data is encoded as JPEG.",
  },
  {
    q: "Should I inline a JPG or keep it as a file?",
    a: "For small icons and thumbnails, inlining saves a request. For photographs, keep the file: base64 adds about 33%, removes the browser's ability to cache the image separately, and delays first paint because the text must arrive before the image can be decoded.",
  },
  {
    q: "Can I convert a JPG URL to base64?",
    a: "Yes. Paste the address into the image URL field and press Load. The tool fetches the bytes and measures them exactly. If the host blocks cross-origin reads, the browser refuses and the tool tells you to download the image first.",
  },
  {
    q: "Does base64 encoding reduce JPEG quality?",
    a: "No. Encoding is lossless: the bytes are copied, not re-compressed. Quality only changes if something decodes and re-saves the image. The base64 text is larger than the file, but the file itself is unchanged.",
  },
  {
    q: "Is this JPG to base64 converter free?",
    a: "Yes. It needs no account, has no quota, and runs entirely in the browser on desktop and mobile. Nothing is uploaded and there is no server-side conversion queue.",
  },
];

const svgToBase64: Faq[] = [
  {
    q: "How do I convert an SVG to base64?",
    a: "Upload the .svg file, paste it with Ctrl+V, or paste a URL to it. SVG is read as text, so the encoded payload matches the original markup byte for byte — there is no rasterisation step to lose paths, fonts or filters.",
  },
  {
    q: "Why is SVG encoded as text instead of as an image?",
    a: "Because SVG is already text (XML). Sending it through a canvas would rasterise it and throw away the very thing that makes it useful at any size. Reading the file as UTF-8 text preserves the markup exactly.",
  },
  {
    q: "What does an SVG data URI look like?",
    a: "It starts with data:image/svg+xml;base64, followed by the base64 of the markup. The tool copies that full string from the Data URI tab, ready for a CSS background-image or an img src. Note that base64 SVG is not executable as a page script — it is loaded as an image.",
  },
  {
    q: "Should I base64 an SVG or inline the markup?",
    a: "Inline <svg> markup can be styled and scripted by the page but cannot be cached as a separate asset. A base64 data URI is a single opaque asset that caches with the CSS or HTML carrying it. Use base64 when you need one self-contained file; use inline markup when you need CSS control.",
  },
  {
    q: "Does base64 SVG keep its fonts and effects?",
    a: "Only if they are inside the file. External font references and external images will still need to resolve when the SVG is rendered. Embed fonts as data URIs or convert text to paths first if the SVG must be fully self-contained.",
  },
  {
    q: "Is my SVG uploaded to a server?",
    a: "No. It is read and encoded locally in the browser. The only network traffic is the page itself, which you can verify in the developer tools network panel.",
  },
];

const base64ToPng: Faq[] = [
  {
    q: "How do I convert base64 to PNG?",
    a: "Paste the base64 string or data URI into the field. The decoder validates it, reads the real format from the decoded bytes, renders a preview and enables a PNG download. A data: prefix is optional.",
  },
  {
    q: "What if the string says PNG but is actually a JPEG?",
    a: "The bytes win. The prefix is treated as a hint, and when it disagrees with the decoded signature the page warns you and saves the file with the extension the bytes actually match — so you never get a .png that will not open.",
  },
  {
    q: "Why is my base64 string rejected?",
    a: "Almost always one of three causes: the string was truncated while copying, it contains characters outside the base64 alphabet (a stray quote or line number), or it is valid base64 that decodes to something which is not an image. The tool names the cause it found.",
  },
  {
    q: "Does it accept URL-safe base64 and missing padding?",
    a: "Yes. The URL-safe alphabet (- and _) is translated to the standard one, missing = padding is restored, and line breaks or spaces are ignored. A string copied out of a JWT or an email is normalised before decoding.",
  },
  {
    q: "Can I download the decoded PNG?",
    a: "Yes. Download saves the original binary PNG bytes, not a screenshot or a re-encoded copy. The decoded size shown in the result panel is the exact size of that file.",
  },
  {
    q: "Is the base64 string uploaded anywhere?",
    a: "No. Decoding happens in browser memory and the string is never sent to a server. The network panel shows no request carrying it.",
  },
];

const base64Decoder: Faq[] = [
  {
    q: "How do I decode base64 to text?",
    a: "Paste the string into the field. The decoder normalises whitespace, URL-safe characters and missing padding, decodes the bytes, and reads them as UTF-8. The text appears in the result panel as you type.",
  },
  {
    q: "Why does my base64 decode to garbled text?",
    a: "The bytes are probably not UTF-8 — they may be binary, or text in another encoding. Base64 is only a transport; it does not record the character set. If the source says the encoding, decode with that instead of assuming UTF-8.",
  },
  {
    q: "Does it handle URL-safe base64?",
    a: "Yes. The - and _ characters are translated to + and / before decoding, and missing = padding is added. That covers tokens and URLs where the standard alphabet would need escaping.",
  },
  {
    q: "What is the difference between a base64 decoder and an image decoder?",
    a: "A text decoder returns the original string. An image decoder additionally recognises image signatures so it can offer a preview and a file download. This page is the text direction; use Base64 to PNG or Base64 to Image when the payload is an image.",
  },
  {
    q: "Is there a size limit?",
    a: "The tool is built for pasted text, which is usually small. Very large payloads are still processed locally, but the browser's memory is the practical ceiling — there is no server-side quota.",
  },
  {
    q: "Is my string sent anywhere?",
    a: "No. The decode runs in browser memory. Nothing is uploaded, logged or queued, which is why the tool is safe for tokens and internal payloads you would not paste into a server-side converter.",
  },
];

const base64Encoder: Faq[] = [
  {
    q: "How do I encode text to base64?",
    a: "Paste or type the text into the field. It is converted to UTF-8 bytes first, then encoded as standard base64, and the result updates as you type. Copy takes the whole string in one click.",
  },
  {
    q: "Does it support non-ASCII characters?",
    a: "Yes. TextEncoder converts the string to UTF-8 before encoding, so accented letters, CJK characters and emoji are preserved. Encoding the JavaScript UTF-16 string directly would corrupt them, which is the usual bug in hand-written base64 code.",
  },
  {
    q: "Why is the base64 string longer than my text?",
    a: "Base64 represents every 3 bytes as 4 characters, so the output is about 33% larger. Non-ASCII text grows further because UTF-8 already uses more than one byte per character before the base64 step.",
  },
  {
    q: "Is this the same base64 used in data URIs and JWTs?",
    a: "The alphabet is the same. Data URIs use standard base64 after a MIME prefix; JWTs use the URL-safe variant, where + and / become - and _. This page produces the standard form, which the decoder also accepts.",
  },
  {
    q: "Can I encode a file instead of text?",
    a: "Use the image to base64 converter for images, or read the file as bytes in your own code. This page is deliberately text-only: it shows exactly what happens to a string, including the UTF-8 step that trips people up.",
  },
  {
    q: "Is the text uploaded?",
    a: "No. Encoding happens in browser memory. Nothing is transmitted, so the tool is suitable for strings you would not hand to a third-party service.",
  },
];

const jsGuide: Faq[] = [
  {
    q: "How do I convert an image file to base64 in JavaScript?",
    a: "Read the File with FileReader.readAsDataURL. Its result is already a data URI, so no separate encoding step is needed. If you want the raw payload, split on the first comma.",
  },
  {
    q: "How do I convert an image URL to base64 in JavaScript?",
    a: "Fetch the URL, read the response as an ArrayBuffer, then convert the bytes to base64. A canvas can also work, but it re-encodes pixels and requires the host to allow cross-origin image reads.",
  },
  {
    q: "Why does btoa throw on some strings?",
    a: "btoa accepts only characters in the Latin-1 range. For text, convert to UTF-8 bytes with TextEncoder first. Binary image bytes from an ArrayBuffer are fine because each byte is already in range.",
  },
  {
    q: "Does canvas toDataURL produce base64?",
    a: "Yes. canvas.toDataURL('image/png') returns a full data URI with a base64 payload. It is convenient for generated images and screenshots, but it re-encodes the image rather than preserving the original bytes.",
  },
  {
    q: "Can I use this in Node.js?",
    a: "The browser APIs are FileReader, canvas and Blob. In Node, read the file with fs and call Buffer.from(bytes).toString('base64') instead. The output is the same alphabet.",
  },
  {
    q: "Is there a size limit?",
    a: "Base64 adds about a third to the byte count, and very large strings are expensive to hold in memory. Keep inlined images small, and use a file URL for photographs.",
  },
];

const pythonGuide: Faq[] = [
  {
    q: "How do I convert an image to base64 in Python?",
    a: "Open the file in binary mode, read its bytes, and pass them to base64.b64encode. Decode the result as ASCII to get a string. Add a data URI prefix if you need one for HTML or JSON.",
  },
  {
    q: "How do I build a data URI in Python?",
    a: "Encode the bytes, decode to ASCII, then prepend data:<mime>;base64,. For a PNG that is data:image/png;base64,. Use mimetypes.guess_type to avoid hard-coding the MIME type.",
  },
  {
    q: "How do I convert a Pillow image to base64?",
    a: "Save the image to an io.BytesIO buffer in the format you want, then encode the buffer's bytes. Saving explicitly matters: the format of the in-memory image does not always match the file format you intend to produce.",
  },
  {
    q: "Why does my base64 image fail to display?",
    a: "Usually the MIME prefix does not match the bytes, or the string was wrapped with newlines that the consumer does not strip. Check the first bytes of the decoded data and keep the payload on one line in JSON.",
  },
  {
    q: "Does base64 encoding change the image?",
    a: "No. It is a byte-for-byte transport encoding. The decoded file is identical to the original; only the size changes, by about 33%.",
  },
  {
    q: "Is there a size limit for base64 in Python?",
    a: "The library has none, but memory does. b64encode allocates an output buffer around 4/3 the input size, so very large files are better streamed or kept as files.",
  },
];

const htmlGuide: Faq[] = [
  {
    q: "How do I put an image in HTML as base64?",
    a: "Build a data URI with the form data:image/png;base64,<payload> and use it as the src of an img element. The browser decodes it like any other image URL; no extra markup or script is needed.",
  },
  {
    q: "What is the correct img src base64 syntax?",
    a: "src=\"data:image/png;base64,AAAA...\" — the MIME type, a semicolon, the word base64, a comma, then the payload. A missing comma or a wrong MIME type is the usual reason the image does not render.",
  },
  {
    q: "Can I use a data URI in CSS?",
    a: "Yes. background-image: url(\"data:image/svg+xml;base64,...\") works, and the asset travels with the stylesheet. This is most useful for small icons and textures; the same 33% overhead applies.",
  },
  {
    q: "Do base64 images work in HTML email?",
    a: "Support is inconsistent. Many desktop clients render data URIs, but several webmail clients strip them. For email, a hosted image or a CID attachment is usually more reliable.",
  },
  {
    q: "When should I embed an image in HTML base64?",
    a: "When the image is small, must arrive with the document, and would otherwise cost an extra request — an icon, a logo, a tiny pattern. Above roughly 10 KB per asset, a separate file is usually faster and cacheable.",
  },
  {
    q: "Do base64 images hurt page performance?",
    a: "They can. Inlining increases the HTML or CSS size, blocks paint until the document arrives, and cannot be cached separately. Small assets benefit; large photographs do not.",
  },
];

export const LANDING_FAQ: Record<LandingSlug, Faq[]> = {
  "png-to-base64": pngToBase64,
  "jpg-to-base64": jpgToBase64,
  "svg-to-base64": svgToBase64,
  "base64-to-png": base64ToPng,
  "base64-decoder": base64Decoder,
  "base64-encoder": base64Encoder,
  "image-to-base64-javascript": jsGuide,
  "image-to-base64-python": pythonGuide,
  "image-to-base64-html": htmlGuide,
};
