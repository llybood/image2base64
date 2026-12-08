import { Section } from "../../sections/Section";

/* ============================================================
   Developer guides.

   These carry code rather than a tool. Each section is a complete,
   runnable answer to one query, and the page ends with a link to the
   no-code converter for readers who did not actually want to write
   the code themselves.
   ============================================================ */

export function JavaScriptGuideContent() {
  return (
    <>
      <Section id="approaches">
        <h2>Image to base64 in JavaScript: the three approaches</h2>
        <p className="section__lede">
          The right API depends on where the image is: a File, an element already on the page, or a
          URL. Each has a different failure mode.
        </p>

        <div className="prose prose--wide">
          <table className="spec">
            <caption>Which API to reach for</caption>
            <thead>
              <tr>
                <th scope="col">Source</th>
                <th scope="col">API</th>
                <th scope="col">Output</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">File input or drag-and-drop</th>
                <td>
                  <code>FileReader.readAsDataURL</code>
                </td>
                <td>A data URI, original bytes preserved.</td>
              </tr>
              <tr>
                <th scope="row">Remote URL</th>
                <td>
                  <code>fetch</code> + <code>arrayBuffer</code>, or canvas
                </td>
                <td>
                  A data URI or raw base64; the fetch path preserves bytes.
                </td>
              </tr>
              <tr>
                <th scope="row">Canvas or generated image</th>
                <td>
                  <code>canvas.toDataURL</code>
                </td>
                <td>A data URI of the re-encoded pixels.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="note" style={{ marginTop: 28 }}>
          <p>
            <b>The one rule that matters.</b> Preserve bytes when you can. <code>FileReader</code>{" "}
            and <code>fetch</code> copy the file exactly; canvas re-encodes it, which changes the
            bytes and the file size. Choose deliberately.
          </p>
        </div>
      </Section>

      <Section id="filereader" alt>
        <h2>JavaScript image to base64 with FileReader</h2>
        <p className="section__lede">
          The standard route for a file the user picked. One API call, one event, no manual base64
          step.
        </p>

        <div className="prose">
          <p>
            A <code>File</code> is a <code>Blob</code>, and <code>readAsDataURL</code> already returns
            a base64 data URI. You do not need <code>btoa</code> here — adding it is a common
            mistake that double-encodes the value.
          </p>
        </div>

        <figure className="codeblock">
          <figcaption>Read a picked file as a data URI</figcaption>
          <code>{`const input = document.querySelector('input[type=file]');

input.addEventListener('change', () => {
  const file = input.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const dataUri = reader.result;          // "data:image/png;base64,..."
    const raw = String(dataUri).split(',')[1]; // payload only
    console.log({ dataUri, raw });
  };
  reader.onerror = () => console.error(reader.error);
  reader.readAsDataURL(file);
});`}</code>
        </figure>

        <div className="prose">
          <p>
            For raw base64 only, split on the first comma. The prefix is everything before it and
            always ends in <code>base64</code> for this call. If you need the MIME type, read it from{" "}
            <code>file.type</code> — do not parse it back out of the URI unless you have no better
            option.
          </p>
        </div>
      </Section>

      <Section id="url">
        <h2>Convert image to base64 JavaScript from a URL</h2>
        <p className="section__lede">
          Fetch the bytes and encode them yourself. This is the only path that gives you a measured
          original size instead of a re-encoded approximation.
        </p>

        <figure className="codeblock">
          <figcaption>Fetch remote bytes and encode them</figcaption>
          <code>{`async function urlToBase64(url) {
  const res = await fetch(url, { credentials: 'omit' });
  if (!res.ok) throw new Error('HTTP ' + res.status);

  const buf = new Uint8Array(await res.arrayBuffer());
  let binary = '';
  const chunk = 0x8000; // avoid call-stack limits on large images
  for (let i = 0; i < buf.length; i += chunk) {
    binary += String.fromCharCode.apply(null, buf.subarray(i, i + chunk));
  }
  const raw = btoa(binary);
  const type = res.headers.get('content-type') || 'application/octet-stream';
  return 'data:' + type + ';base64,' + raw;
}`}</code>
        </figure>

        <div className="prose">
          <p>
            Two details are load-bearing. Chunking keeps <code>String.fromCharCode</code> from
            overflowing the call stack on a large image, and{" "}
            <code>credentials: 'omit'</code> avoids sending cookies to a third-party host. The
            browser will still refuse the read if the host does not allow CORS — there is no
            client-side workaround, which is why the converter explains that case instead of retrying
            forever.
          </p>
          <p>
            If you would rather not maintain the encoding loop, the{" "}
            <a href="/">image to base64 converter</a> performs the same fetch, reports the measured
            byte count, and copies either the data URI or the raw payload.
          </p>
        </div>
      </Section>

      <Section id="filebytes" alt>
        <h2>File to base64 JavaScript: reading bytes</h2>
        <p className="section__lede">
          When you want the payload without the data URI header, read the file as an ArrayBuffer.
        </p>

        <figure className="codeblock">
          <figcaption>Raw base64 from a File</figcaption>
          <code>{`async function fileToRawBase64(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}`}</code>
        </figure>

        <div className="prose">
          <p>
            In Node.js the same job is shorter: <code>Buffer.from(bytes).toString('base64')</code>.
            The browser has no Buffer, so this loop is the equivalent. For text — rather than a file
            — encode with <code>TextEncoder</code> first, because <code>btoa</code> throws on
            characters outside Latin-1.
          </p>
        </div>

        <figure className="codeblock">
          <figcaption>Text, not a file: UTF-8 first</figcaption>
          <code>{`function textToBase64(text) {
  const bytes = new TextEncoder().encode(text); // UTF-8
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}`}</code>
        </figure>
      </Section>

      <Section id="canvas">
        <h2>Canvas to base64 JavaScript for generated images</h2>
        <p className="section__lede">
          Canvas is the right tool when the image does not exist as a file yet — a crop, a
          screenshot, a chart.
        </p>

        <figure className="codeblock">
          <figcaption>Export a canvas as a data URI</figcaption>
          <code>{`const canvas = document.createElement('canvas');
canvas.width = 256;
canvas.height = 256;
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#0066cc';
ctx.fillRect(0, 0, 256, 256);

const dataUri = canvas.toDataURL('image/png'); // base64 payload
const jpeg = canvas.toDataURL('image/jpeg', 0.92); // quality 0–1`}</code>
        </figure>

        <div className="prose">
          <p>
            Canvas re-encodes, so the output is a new PNG or JPEG rather than the original bytes.
            That is fine for generated content and wrong for “encode this existing file”. Also note
            that <code>toDataURL</code> on a canvas tainted by a cross-origin image throws a security
            error — the same CORS boundary, seen from a different API.
          </p>
        </div>
      </Section>
    </>
  );
}

export function PythonGuideContent() {
  return (
    <>
      <Section id="b64encode">
        <h2>Image to base64 in Python with b64encode</h2>
        <p className="section__lede">
          The standard library is enough. Read bytes, encode, decode the ASCII result — three lines.
        </p>

        <figure className="codeblock">
          <figcaption>Encode a file from disk</figcaption>
          <code>{`import base64

with open('logo.png', 'rb') as f:      # binary mode is required
    raw = base64.b64encode(f.read())    # -> bytes
    text = raw.decode('ascii')          # -> str
print(text[:60] + '...')`}</code>
        </figure>

        <div className="prose">
          <p>
            Two mistakes are worth naming. Opening the file in text mode corrupts binary data before
            it is encoded, so <code>'rb'</code> is mandatory. And <code>b64encode</code> returns{" "}
            <code>bytes</code>, not <code>str</code>; forgetting the <code>.decode('ascii')</code>{" "}
            is why JSON serialisation fails with “Object of type bytes is not JSON serializable”.
          </p>
        </div>
      </Section>

      <Section id="data-uri" alt>
        <h2>Python image to base64 with a data URI</h2>
        <p className="section__lede">
          Add a MIME header and the payload becomes something a browser can render directly.
        </p>

        <figure className="codeblock">
          <figcaption>Build a complete data URI</figcaption>
          <code>{`import base64, mimetypes

path = 'logo.png'
mime, _ = mimetypes.guess_type(path)          # 'image/png'
with open(path, 'rb') as f:
    payload = base64.b64encode(f.read()).decode('ascii')

data_uri = f'data:{mime};base64,{payload}'`}</code>
        </figure>

        <div className="prose">
          <p>
            Avoid hard-coding the MIME type when the path is dynamic.{" "}
            <code>mimetypes.guess_type</code> gets the common image types right from the extension,
            and pairing it with the actual bytes is what stops a mislabelled data URI. If the
            extension is unreliable, read the first bytes and match the format signature instead.
          </p>
          <p>
            Before committing the string to a template, it is worth comparing it with the{" "}
            <a href="/">image to base64 converter</a>: paste the same file there and check that the
            prefix and payload match what your script produced.
          </p>
        </div>
      </Section>

      <Section id="api">
        <h2>Convert image to base64 Python for JSON APIs</h2>
        <p className="section__lede">
          Most APIs want the payload alone, one unbroken line, inside a JSON string.
        </p>

        <figure className="codeblock">
          <figcaption>A JSON-ready request body</figcaption>
          <code>{`import base64, json, requests

with open('photo.jpg', 'rb') as f:
    payload = base64.b64encode(f.read()).decode('ascii')

body = json.dumps({
    'name': 'photo.jpg',
    'content_type': 'image/jpeg',
    'data': payload,
})

requests.post(API_URL, data=body, headers={'Content-Type': 'application/json'})`}</code>
        </figure>

        <div className="prose">
          <p>
            <code>b64encode</code> never inserts line breaks, so the string is already safe for JSON.
            If you are reading a base64 value produced by something else, strip whitespace with{" "}
            <code>base64.b64decode(value, validate=True)</code> and handle the exception — a
            truncated value should fail loudly, not decode to a corrupt file.
          </p>
        </div>
      </Section>

      <Section id="url" alt>
        <h2>Python base64 encode image from a URL</h2>
        <p className="section__lede">
          Fetch first, encode second. Decoding the response into text is the usual bug.
        </p>

        <figure className="codeblock">
          <figcaption>Fetch and encode without touching the filesystem</figcaption>
          <code>{`import base64, requests

res = requests.get(IMAGE_URL, timeout=10)
res.raise_for_status()
if not res.headers.get('content-type', '').startswith('image/'):
    raise ValueError('not an image')

payload = base64.b64encode(res.content).decode('ascii')  # .content, not .text`}</code>
        </figure>

        <div className="prose">
          <p>
            <code>res.text</code> is the decoded character stream; using it for binary data can
            silently replace bytes. <code>res.content</code> is the raw body and is what you want.
            Checking the content type before encoding turns an HTML error page into a clear exception
            instead of a base64 string that decodes to markup.
          </p>
        </div>
      </Section>

      <Section id="pil">
        <h2>PIL image to base64 with Pillow</h2>
        <p className="section__lede">
          When the image is already in memory as a Pillow object, save it to a buffer — do not try to
          encode the object itself.
        </p>

        <figure className="codeblock">
          <figcaption>Pillow image to a data URI</figcaption>
          <code>{`import base64, io
from PIL import Image

img = Image.open('photo.jpg')
img.thumbnail((512, 512))               # optional resize

buf = io.BytesIO()
img.save(buf, format='JPEG', quality=85)  # choose the output format here
payload = base64.b64encode(buf.getvalue()).decode('ascii')
data_uri = 'data:image/jpeg;base64,' + payload`}</code>
        </figure>

        <div className="prose">
          <p>
            The <code>format</code> passed to <code>save</code> is the format of the bytes you get,
            and it is not always inferred from the original file. Saving a PNG with transparency as
            JPEG will fail or flatten it, so pick the format deliberately. Everything after{" "}
            <code>getvalue()</code> is identical to the file-based examples.
          </p>
        </div>
      </Section>
    </>
  );
}

export function HtmlGuideContent() {
  return (
    <>
      <Section id="how">
        <h2>How image to base64 HTML embedding works</h2>
        <p className="section__lede">
          A data URI is an image URL made of text. The browser decodes it the same way it decodes a
          file, minus the request.
        </p>

        <div className="prose">
          <p>
            Image to base64 HTML embedding is a three-part value: the <code>data:</code> scheme, the
            MIME type, and the base64 payload after a comma. Put it in an <code>img</code>{" "}
            <code>src</code> or a CSS <code>url()</code> and the browser renders it. There is no
            special element and no JavaScript involved — the markup is ordinary HTML.
          </p>
        </div>

        <figure className="codeblock">
          <figcaption>The anatomy of the URI</figcaption>
          <code>{`data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...
└──┬──┘└───┬───┘└──┬──┘└──────────┬──────────┘
 scheme  MIME    encoding       payload`}</code>
        </figure>

        <div className="prose">
          <p>
            The payload is the entire image file encoded as text. It is about a third larger than the
            file, and it is part of the document — which is the whole trade-off discussed below.
          </p>
        </div>
      </Section>

      <Section id="syntax" alt>
        <h2>Base64 image HTML syntax</h2>
        <p className="section__lede">
          One attribute carries the whole image. The mistakes are almost always in the separator or
          the MIME type.
        </p>

        <figure className="codeblock">
          <figcaption>An img with an inline PNG</figcaption>
          <code>{`<img
  src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
  alt="Company logo"
  width="96"
  height="96"
/>`}</code>
        </figure>

        <div className="prose">
          <p>
            Keep the string on one line. Browsers tolerate whitespace inside the payload, but some
            templating engines, email clients and minifiers do not, and a line break is the usual
            reason an inline image “works locally” and fails in production. Also keep the MIME type
            honest: a JPEG payload labelled <code>image/png</code> renders in most browsers but
            confuses tools that trust the header.
          </p>
          <p>
            If you are assembling the string by hand, generating it with the{" "}
            <a href="/">image to base64 converter</a> removes both failure modes: the prefix comes
            from the file&rsquo;s actual bytes and the payload is copied unbroken.
          </p>
        </div>

        <div className="prose prose--wide">
          <table className="spec">
            <caption>Common causes of a broken inline image</caption>
            <thead>
              <tr>
                <th scope="col">Symptom</th>
                <th scope="col">Cause</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Broken-image icon</th>
                <td>A missing comma, a missing <code>;base64</code>, or the prefix was truncated.</td>
              </tr>
              <tr>
                <th scope="row">Renders in one browser only</th>
                <td>Line breaks or unescaped characters introduced by the template engine.</td>
              </tr>
              <tr>
                <th scope="row">Renders but looks wrong</th>
                <td>The MIME type and the bytes disagree, or the payload was re-encoded lossily.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="css">
        <h2>Data URI image HTML in CSS and email</h2>
        <p className="section__lede">
          The same string works as a CSS background. Email is where support gets uneven.
        </p>

        <figure className="codeblock">
          <figcaption>CSS background from a data URI</figcaption>
          <code>{`.badge {
  background-image: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0i...");
  background-repeat: no-repeat;
  background-size: contain;
}`}</code>
        </figure>

        <div className="prose">
          <p>
            In CSS the URI travels with the stylesheet, so a self-contained theme or a single-file
            widget can ship without image assets. In HTML email, support is split: many desktop
            clients render data URIs, several webmail clients strip them for security. If the email
            must render everywhere, a hosted image or a CID attachment remains the safer choice.
          </p>
        </div>
      </Section>

      <Section id="img-src" alt>
        <h2>img src base64: the exact markup</h2>
        <p className="section__lede">
          A complete, copy-ready example — including the part people forget, the alt text.
        </p>

        <figure className="codeblock">
          <figcaption>A minimal inline SVG icon</figcaption>
          <code>{`<img
  src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTEyIDJMMiAyMmg yMHoiLz48L3N2Zz4="
  alt="Warning icon"
  width="24"
  height="24"
/>`}</code>
        </figure>

        <div className="prose">
          <p>
            Give the image a width and height where you know them. Browser layout has no file
            metadata to read from a data URI, so intrinsic dimensions only appear after the payload is
            decoded; explicit attributes prevent layout shift. Keep <code>alt</code> meaningful for
            the same reason as any other image — inline does not make it decorative.
          </p>
        </div>
      </Section>

      <Section id="when">
        <h2>Embed image in HTML base64: when it pays</h2>
        <p className="section__lede">
          Inlining removes a request and adds bytes to the document. The threshold is smaller than
          most people assume.
        </p>

        <div className="prose prose--wide">
          <table className="spec">
            <caption>Decision guide</caption>
            <thead>
              <tr>
                <th scope="col">Situation</th>
                <th scope="col">Verdict</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Icon under 10 KB, used once</th>
                <td>Inline it. One request saved, document stays self-contained.</td>
              </tr>
              <tr>
                <th scope="row">Same icon on every page</th>
                <td>Keep it as a file so it can be cached across pages.</td>
              </tr>
              <tr>
                <th scope="row">Hero photograph</th>
                <td>Never inline it. The 33% overhead is paid on every page load.</td>
              </tr>
              <tr>
                <th scope="row">Single-file report or export</th>
                <td>Inline everything that must travel with the document.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="prose">
          <p>
            If you would rather not build the string by hand, the{" "}
            <a href="/">image to base64 converter</a> produces a data URI from a file, a paste or a
            URL, and copies it in the exact form these examples use.
          </p>
        </div>
      </Section>
    </>
  );
}
