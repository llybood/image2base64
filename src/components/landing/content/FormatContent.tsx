import { Section } from "../../sections/Section";

/* ============================================================
   Long-form copy for the four format pages.

   Each H2 carries a target query and the body is what actually earns
   the ranking. The prose is specific to the format — a PNG page that
   talks about transparency and a JPG page that talks about photographs
   are not the same page with the noun swapped.
   ============================================================ */

export function PngToBase64Content() {
  return (
    <>
      <Section id="convert">
        <h2>How to convert PNG to base64 in your browser</h2>
        <p className="section__lede">
          Four ways in, one result: a data URI and a raw base64 string, measured from the bytes you
          actually supplied.
        </p>

        <div className="prose">
          <p>
            To convert PNG to base64 here, you can pick a file, drag one onto the drop zone, paste an
            image from the clipboard, or paste a PNG URL. Every path runs the same encoder, so the
            size figures in the result panel are comparable no matter how the image arrived. There
            is no upload step: the PNG is read with the browser&rsquo;s FileReader API and encoded in
            page memory.
          </p>
          <p>
            The result is offered in two forms. The <b>Data URI</b> tab prepends{" "}
            <code>data:image/png;base64,</code> so the string can go straight into HTML or CSS. The{" "}
            <b>Raw Base64</b> tab gives the payload alone, which is what most APIs and JSON fields
            expect.
          </p>
          <p>
            For the reverse step, <a href="/base64-to-png/">base64 to PNG</a> decodes the string back
            into a file. The general <a href="/">image to base64 converter</a> accepts every
            supported format, and <a href="/jpg-to-base64/">JPG to base64</a> covers photographs,
            where the size trade-off is less forgiving.
          </p>
        </div>

        <div className="cards3" style={{ marginTop: 28 }}>
          <div className="mini">
            <span className="mini__k">Option 1</span>
            <h3>Pick or drop a PNG</h3>
            <p>
              The file dialog is filtered to images, and a drop anywhere on the page works too.
              Several files can be added at once; each keeps its own result.
            </p>
          </div>
          <div className="mini">
            <span className="mini__k">Option 2</span>
            <h3>Paste from the clipboard</h3>
            <p>
              Press Ctrl+V (Cmd+V on macOS) to encode a screenshot that was never saved to disk. The
              converter reads it as a PNG file from the clipboard.
            </p>
          </div>
          <div className="mini">
            <span className="mini__k">Option 3</span>
            <h3>Load a PNG URL</h3>
            <p>
              Paste an image address and press Load. The tool fetches the exact bytes, so the
              original size is measured rather than estimated.
            </p>
          </div>
        </div>

        <div className="note" style={{ marginTop: 32 }}>
          <p>
            <b>No re-encoding, no quality loss.</b> The PNG is not drawn to a canvas and re-saved.
            Its bytes are copied into base64 exactly as they are, which is why the round trip returns
            a file identical to the original — alpha channel included.
          </p>
        </div>
      </Section>

      <Section id="data-uri" alt>
        <h2>From PNG to data URI in one step</h2>
        <p className="section__lede">
          A data URI is the base64 payload with a MIME header in front. The header is what tells the
          browser which decoder to use.
        </p>

        <div className="prose">
          <p>
            The PNG to data URI form looks like this: <code>data:image/png;base64,</code> followed by
            the payload. That prefix is 22 characters and is included when you copy from the Data URI
            tab. Nothing else changes — the payload after the comma is the same string the Raw Base64
            tab shows.
          </p>

          <figure className="codeblock">
            <figcaption>Use the data URI directly</figcaption>
            <code>{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" />

.logo {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</code>
          </figure>

          <p>
            Two details matter in practice. First, the MIME type must match the bytes — an image
            encoded from a PNG but labelled <code>image/jpeg</code> may still render, but some tools
            will refuse it. The encoder derives the label from the file signature, so it cannot drift
            from the payload. Second, the string must not be wrapped by hand: base64 ignores
            whitespace when decoded by a browser, but some JSON consumers and CSS parsers do not.
          </p>
        </div>

        <div className="prose prose--wide">
          <table className="spec">
            <caption>What the PNG data URI header contains</caption>
            <thead>
              <tr>
                <th scope="col">Part</th>
                <th scope="col">Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">data:</th>
                <td>Marks the URI as inline data rather than a network address.</td>
              </tr>
              <tr>
                <th scope="row">image/png</th>
                <td>The MIME type the browser uses to choose a decoder.</td>
              </tr>
              <tr>
                <th scope="row">;base64</th>
                <td>
                  Declares the payload encoding. A comma follows; everything after it is the PNG
                  base64 encoding of the file.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="encoding">
        <h2>PNG base64 encoding: size, cache and when to use it</h2>
        <p className="section__lede">
          The conversion is lossless and predictable. The overhead is not free, and the caching
          trade-off is the part people underestimate.
        </p>

        <div className="prose">
          <p>
            PNG base64 encoding adds about 33% to the file size, because every 3 bytes become 4 ASCII
            characters. A 96 KB PNG therefore becomes roughly 128 KB of text, plus the data URI
            header. On the wire that number is often lower: text compresses well under gzip or
            brotli, so the transfer cost of an inlined PNG is frequently closer to the original file
            than the raw ratio suggests.
          </p>
          <p>
            The real cost is caching. A separate PNG is cached by the browser and reused across
            pages. An inlined PNG is part of the document or stylesheet that carries it, so it is
            re-sent whenever that document is. For an icon used on every page, that is a bad trade;
            for a one-page illustration or an email signature, it is a good one.
          </p>
        </div>

        <div className="cards2" style={{ marginTop: 28 }}>
          <div className="mini">
            <span className="mini__k">Good fit</span>
            <h3>Small, stable, and part of the page</h3>
            <p>
              Icons, logos, tiny textures and anything that must travel as one self-contained file.
              Below roughly 10 KB per asset, the saved request usually beats the added bytes.
            </p>
          </div>
          <div className="mini">
            <span className="mini__k">Poor fit</span>
            <h3>Large artwork and shared images</h3>
            <p>
              Photographs, hero images and assets reused across pages. They lose independent caching,
              delay first paint and gain nothing from being textual.
            </p>
          </div>
        </div>
      </Section>

      <Section id="transparency" alt>
        <h2>What base64 does — and does not — do to a PNG</h2>
        <p className="section__lede">
          Encoding is a transport change, not an image operation. Every pixel and every chunk
          survives.
        </p>

        <div className="prose">
          <p>
            When you convert a PNG to base64, the encoder does not inspect the image, resample it or
            touch its colour profile. It copies the file&rsquo;s bytes and rewrites them in a
            text-safe alphabet. Decoding reverses that exactly. That is why transparency, colour
            depth, animation chunks and text metadata all come back unchanged.
          </p>
          <p>
            The practical upshot: the base64 string and the PNG file are the same artefact in two
            representations. If a downstream tool rejects the image, the problem is almost always the
            MIME label or a mangled copy of the string — not the encoding itself.
          </p>
        </div>

        <div className="prose prose--wide">
          <table className="spec">
            <caption>PNG properties after a base64 round trip</caption>
            <thead>
              <tr>
                <th scope="col">Property</th>
                <th scope="col">What happens</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Pixels</th>
                <td>Unchanged. No re-encode, no resample, no quality setting involved.</td>
              </tr>
              <tr>
                <th scope="row">Transparency</th>
                <td>Preserved, including partial alpha, because the alpha channel is just bytes.</td>
              </tr>
              <tr>
                <th scope="row">Colour profile</th>
                <td>Preserved as chunks inside the file; the encoder does not strip metadata.</td>
              </tr>
              <tr>
                <th scope="row">File name and timestamps</th>
                <td>
                  Not part of the file content. They live in the filesystem, so they do not survive a
                  decode into a new file.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="limits">
        <h2>PNG to base64 limits and common failures</h2>
        <p className="section__lede">
          The conversion is local, so the failures come from the browser&rsquo;s security model and
          from the size of the string — not from a server queue.
        </p>

        <div className="prose">
          <p>
            The converter accepts PNG files up to 10 MB each. Larger files are refused with their
            actual size shown rather than silently skipped. URL loading can fail for a second reason:
            if the host does not send CORS headers, the browser will not hand the bytes to the page,
            and no client-side workaround exists. The tool detects that case and tells you to
            download the image and use local upload.
          </p>
          <p>
            A third failure looks like success: a URL that returns an HTML error page. The tool
            checks the response content type before encoding, so you get a clear error instead of a
            base64 string that decodes to markup.
          </p>
        </div>

        <div className="prose">
          <h3>Boundaries at a glance</h3>
          <ul>
            <li>
              <b>10 MB per PNG</b>, enforced before the file is read into memory.
            </li>
            <li>
              <b>20 files per batch</b>, with the latest 30 results kept in the list.
            </li>
            <li>
              <b>CORS applies to URLs</b>; local files have no origin boundary to cross.
            </li>
            <li>
              <b>Nothing is uploaded</b> — verify it in the network panel.
            </li>
          </ul>
        </div>
      </Section>
    </>
  );
}

export function JpgToBase64Content() {
  return (
    <>
      <Section id="convert">
        <h2>How to convert JPG to base64</h2>
        <p className="section__lede">
          Photographs are the most common thing people inline — and the format where the size
          trade-off matters most.
        </p>

        <div className="prose">
          <p>
            To convert JPG to base64, choose the file, drop it on the page, paste it from the
            clipboard, or paste a JPEG URL. The encoder copies the file&rsquo;s bytes and returns the
            data URI and raw string. It never decodes the photograph, so there is no re-compression
            and no quality loss.
          </p>
          <p>
            The format is detected from the file&rsquo;s <code>FF D8</code> marker, not from the
            extension. Renaming a JPEG to <code>.png</code> does not change what is encoded, and the
            result panel will still report JPEG — which is the honest answer and prevents a
            mislabelled data URI later.
          </p>
          <p>
            Photographs rarely need transparency, but screenshots do —{" "}
            <a href="/png-to-base64/">PNG to base64</a> covers that side. The general{" "}
            <a href="/">image to base64 converter</a> accepts any image, and{" "}
            <a href="/base64-to-png/">base64 to PNG</a> is the decode direction.
          </p>
        </div>

        <div className="cards3" style={{ marginTop: 28 }}>
          <div className="mini">
            <span className="mini__k">Input</span>
            <h3>File, drop or paste</h3>
            <p>
              All three produce identical output. Pasting is the fastest route for a screenshot or a
              photo copied from another application.
            </p>
          </div>
          <div className="mini">
            <span className="mini__k">Input</span>
            <h3>JPEG URL</h3>
            <p>
              Pasting an address fetches the exact bytes and measures the original size. The host
              must allow cross-origin reads.
            </p>
          </div>
          <div className="mini">
            <span className="mini__k">Output</span>
            <h3>Data URI or raw</h3>
            <p>
              Copy the prefixed form for HTML and CSS, or the bare payload for JSON and APIs. Both
              describe the same bytes.
            </p>
          </div>
        </div>
      </Section>

      <Section id="jpeg" alt>
        <h2>JPEG to base64 works the same way</h2>
        <p className="section__lede">
          JPG and JPEG are one format with two spellings. The encoder treats them identically.
        </p>

        <div className="prose">
          <p>
            A file named <code>photo.jpeg</code> and one named <code>photo.jpg</code> are both JPEG
            data. The converter does not branch on the extension: it reads the signature, and both
            produce <code>data:image/jpeg;base64,</code>. That prefix is the canonical MIME type even
            when the file is named .jpg, which is why the tool emits it rather than inventing an
            image/jpg type.
          </p>
          <p>
            The same logic covers progressive JPEGs, CMYK JPEGs and EXIF-rotated images. Encoding does
            not apply EXIF rotation or colour conversion; it preserves the bytes. If a viewer shows
            the image sideways, that is how the file is stored, and it will be stored the same way
            after a round trip.
          </p>
        </div>

        <div className="note">
          <p>
            <b>One caveat for the canvas path.</b> When a remote JPEG cannot be fetched directly and
            the tool falls back to drawing it on a canvas, the canvas exports PNG. The result is
            still a valid image, but it is no longer byte-identical to the source. The direct fetch
            path has no such caveat and is tried first.
          </p>
        </div>
      </Section>

      <Section id="data-uri">
        <h2>JPG to data URI for CSS and email</h2>
        <p className="section__lede">
          Inlining is convenient, but a JPEG is usually the worst candidate for it. Know the threshold
          before you commit.
        </p>

        <div className="prose">
          <p>
            A JPG to data URI is built the same way as any other:{" "}
            <code>data:image/jpeg;base64,</code> plus the payload. It works in an <code>img</code>{" "}
            <code>src</code>, a CSS <code>background-image</code>, and in many email clients. The
            syntax is not the problem; the size is.
          </p>
          <p>
            A photograph is already compressed, so base64 adds its 33% on top of an asset that may be
            hundreds of kilobytes. The inlined version then cannot be cached separately, and the
            document carrying it becomes that much slower on every visit. For a 40 KB thumbnail the
            trade may still be worth it; for a 400 KB hero image it almost never is.
          </p>
        </div>

        <div className="prose prose--wide">
          <table className="spec">
            <caption>Rules of thumb for inlining a JPEG</caption>
            <thead>
              <tr>
                <th scope="col">Asset</th>
                <th scope="col">Better choice</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Thumbnail under 10 KB</th>
                <td>Inline it — one less request, and the document stays self-contained.</td>
              </tr>
              <tr>
                <th scope="row">10–50 KB</th>
                <td>Measure: inline only if the image appears once and the page is otherwise light.</td>
              </tr>
              <tr>
                <th scope="row">Above 50 KB</th>
                <td>Keep it as a file. Independent caching and progressive decoding win.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="size" alt>
        <h2>JPG to base64: size, quality and caching</h2>
        <p className="section__lede">
          The encoded string is larger; the photograph inside it is untouched. Those two facts are
          easy to confuse.
        </p>

        <div className="prose">
          <p>
            Base64 does not alter JPEG quality. The compression happened when the photograph was
            saved; encoding only changes how the resulting bytes are represented as text. If you
            decode the string, you get the same JPEG back, with the same artefacts and the same
            metadata.
          </p>
          <p>
            What does change is delivery. The text is about a third larger, it is inseparable from
            its document, and it must be fully received before the image can be decoded. That last
            point is why large inlined JPEGs feel slower than their file size suggests: there is no
            progressive render while the rest arrives.
          </p>
        </div>

        <div className="prose">
          <h3>Where inlining a JPEG pays off</h3>
          <ul>
            <li>
              <b>Email templates</b> that must survive without external hosting, where clients that
              support data URIs render them inline.
            </li>
            <li>
              <b>Single-file reports and exports</b> that travel as one HTML document.
            </li>
            <li>
              <b>Placeholder thumbnails</b> small enough that the request saved outweighs the bytes
              added.
            </li>
          </ul>
        </div>
      </Section>

      <Section id="limits">
        <h2>JPG to base64 converter limits</h2>
        <p className="section__lede">
          Local conversion has no quota. It does have a memory ceiling and a browser security
          boundary.
        </p>

        <div className="prose">
          <p>
            Files up to 10 MB are accepted. The limit exists because the encoded string is held in
            page memory and is about a third larger than the file; refusing an oversized file with a
            message is kinder than letting the tab stall. URL loading additionally depends on the
            host&rsquo;s CORS policy, and a non-image response is rejected before encoding.
          </p>
          <p>
            None of this touches a server. If you need to confirm it, open the network panel and
            convert a photo: no request carries the image, because the conversion never leaves the
            page.
          </p>
        </div>
      </Section>
    </>
  );
}

export function SvgToBase64Content() {
  return (
    <>
      <Section id="convert">
        <h2>How to convert SVG to base64</h2>
        <p className="section__lede">
          SVG is text already, so the conversion is a text-to-text operation. That is the property
          that keeps the result exact.
        </p>

        <div className="prose">
          <p>
            To convert SVG to base64, upload the .svg file, paste it from the clipboard, or paste its
            URL. The encoder reads the file as text and encodes those bytes. It does not render the
            vector, so paths, gradients, clip paths and embedded styles are all preserved — there is
            no rasterisation step to throw them away.
          </p>
          <p>
            The output is a <code>data:image/svg+xml;base64,</code> URI. That form is safe to use as
            an <code>img</code> <code>src</code> or a CSS background: the browser decodes it as an
            image, in an image context, so any <code>script</code> element inside the SVG does not
            execute. Inlining raw SVG markup, by contrast, does put it in the document.
          </p>
          <p>
            For raster images, <a href="/png-to-base64/">PNG to base64</a> is the equivalent page,
            and the general <a href="/">image to base64 converter</a> handles every supported
            format. To go back from a string to a file, use{" "}
            <a href="/base64-to-image/">base64 to image</a>.
          </p>
        </div>

        <div className="cards3" style={{ marginTop: 28 }}>
          <div className="mini">
            <span className="mini__k">Input</span>
            <h3>Upload the .svg file</h3>
            <p>
              The file is read as UTF-8 text. A BOM at the start is handled; the payload is the
              markup as written.
            </p>
          </div>
          <div className="mini">
            <span className="mini__k">Input</span>
            <h3>Paste the markup</h3>
            <p>
              Copied SVG source can be pasted directly from an editor. It is encoded as the text you
              supplied, not fetched from anywhere.
            </p>
          </div>
          <div className="mini">
            <span className="mini__k">Output</span>
            <h3>Data URI or raw</h3>
            <p>
              Copy the prefixed URI for CSS, or the raw payload for a JSON field or an API that
              expects bare base64.
            </p>
          </div>
        </div>
      </Section>

      <Section id="data-uri" alt>
        <h2>SVG to data URI: text in, text out</h2>
        <p className="section__lede">
          The URI contains the markup, not a picture of it. That distinction decides how it behaves.
        </p>

        <div className="prose">
          <p>
            An SVG to data URI conversion produces{" "}
            <code>data:image/svg+xml;base64,</code> followed by the encoded markup. Because the
            payload is the document itself, the image stays resolution-independent: it scales to any
            size without a second file, and its file size does not change with the rendered
            dimensions.
          </p>

          <figure className="codeblock">
            <figcaption>An SVG data URI in CSS</figcaption>
            <code>{`.icon {
  background-image: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0i...");
  background-size: contain;
  background-repeat: no-repeat;
}`}</code>
          </figure>

          <p>
            There is an older, unencoded form that uses percent-encoding instead of base64. It is
            more readable and slightly shorter for small SVGs, but it requires escaping{" "}
            <code>#</code>, <code>&lt;</code> and quotes correctly. Base64 avoids that escaping
            entirely, which is why it is the safer default for a generated URI.
          </p>
        </div>
      </Section>

      <Section id="inline">
        <h2>Base64 SVG versus inline markup</h2>
        <p className="section__lede">
          Both keep the vector, but only one is part of the page. Choose based on what you need to do
          with it.
        </p>

        <div className="prose prose--wide">
          <table className="spec">
            <caption>Two ways to put an SVG on a page</caption>
            <thead>
              <tr>
                <th scope="col">Concern</th>
                <th scope="col">Base64 data URI</th>
                <th scope="col">Inline &lt;svg&gt;</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">CSS control</th>
                <td>Limited — it behaves as an image.</td>
                <td>Full — internal elements can be selected and styled.</td>
              </tr>
              <tr>
                <th scope="row">Scripting</th>
                <td>None; scripts in an image context do not run.</td>
                <td>Possible, which is also the security risk to manage.</td>
              </tr>
              <tr>
                <th scope="row">Caching</th>
                <td>Caches with the CSS or HTML that carries it.</td>
                <td>Caches only as part of the document.</td>
              </tr>
              <tr>
                <th scope="row">Reuse</th>
                <td>One string, usable in CSS, HTML and email.</td>
                <td>Must be repeated or referenced with &lt;use&gt;.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="note" style={{ marginTop: 28 }}>
          <p>
            <b>Security note.</b> Prefer a base64 SVG when the file comes from somewhere you do not
            fully control. It is loaded as an image, so script inside it does not execute. Inline
            markup from an untrusted source is a script-injection vector.
          </p>
        </div>
      </Section>

      <Section id="fonts" alt>
        <h2>SVG to base64: fonts, filters and external references</h2>
        <p className="section__lede">
          Encoding keeps what is inside the file. It cannot keep what the file points at.
        </p>

        <div className="prose">
          <p>
            An SVG that references an external font, an external raster image or a remote stylesheet
            still references it after encoding. The data URI packages the markup, not its
            dependencies. If the SVG must render identically in an environment with no network
            access — an email client, a sandbox, a PDF pipeline — convert text to paths and embed any
            raster assets as data URIs before encoding the whole thing.
          </p>
          <p>
            Filters and clip paths defined inside the file travel with it. Browser support for
            specific filter primitives still varies, so a filter-heavy SVG may look different across
            renderers even though the payload is identical. That is a renderer limitation, not an
            encoding problem.
          </p>
        </div>
      </Section>

      <Section id="limits">
        <h2>SVG to base64 converter limits</h2>
        <p className="section__lede">
          SVG files are usually small, but the same 10 MB ceiling and the same local-only processing
          apply.
        </p>

        <div className="prose">
          <p>
            The converter accepts SVG files and pasted markup up to 10 MB. Larger files are refused
            with a message. URL loading requires the host to allow cross-origin reads; if it does
            not, download the SVG and upload it locally. Because SVG is text, the encoded result is
            usually compact — a typical icon becomes a few kilobytes of base64 rather than the tens
            of kilobytes a PNG of the same icon would need.
          </p>
        </div>
      </Section>
    </>
  );
}

export function Base64ToPngContent() {
  return (
    <>
      <Section id="convert">
        <h2>How to convert base64 to PNG</h2>
        <p className="section__lede">
          Paste the string, read the preview, download the file. The decoder does the validation and
          the format detection for you.
        </p>

        <div className="prose">
          <p>
            To convert base64 to PNG, paste the payload into the field above — with or without a{" "}
            <code>data:</code> prefix. The decoder strips whitespace, translates URL-safe characters,
            restores missing padding, and decodes the bytes. If those bytes are a PNG, you get a
            preview and a download button.
          </p>
          <p>
            The download is the original binary PNG, not a screenshot of the preview. That matters
            when the string came from an API: the file you save is byte-for-byte what the server
            encoded, so it can be compared, hashed or re-uploaded without a re-encode.
          </p>
          <p>
            For the encode direction, <a href="/png-to-base64/">PNG to base64</a> is the pair page.
            The general <a href="/">image to base64 converter</a> handles other formats, and{" "}
            <a href="/base64-to-image/">base64 to image</a> decodes PNG, JPG, WebP, GIF or SVG.
          </p>
        </div>

        <div className="cards3" style={{ marginTop: 28 }}>
          <div className="mini">
            <span className="mini__k">Input</span>
            <h3>Raw base64 or data URI</h3>
            <p>
              Both work. A prefix is treated as a hint; the format is confirmed from the decoded
              bytes.
            </p>
          </div>
          <div className="mini">
            <span className="mini__k">Input</span>
            <h3>Strings from code or logs</h3>
            <p>
              Quotes, line numbers and wrapped lines are normalised away, so a copy-paste out of
              source code usually just works.
            </p>
          </div>
          <div className="mini">
            <span className="mini__k">Output</span>
            <h3>Preview and download</h3>
            <p>
              The preview confirms the image before you save it; the download writes the original
              bytes with the correct extension.
            </p>
          </div>
        </div>
      </Section>

      <Section id="prefix" alt>
        <h2>Decode base64 to PNG without a prefix</h2>
        <p className="section__lede">
          A raw base64 string contains no type information. Something has to look at the bytes.
        </p>

        <div className="prose">
          <p>
            When you decode base64 to PNG from a bare payload, there is no MIME type to trust. The
            decoder therefore matches the first bytes against the known PNG signature —{" "}
            <code>89 50 4E 47 0D 0A 1A 0A</code> — and against the signatures of the other formats it
            supports. If PNG matches, the preview and download use PNG, regardless of what the string
            was labelled.
          </p>
          <p>
            A prefix is still useful when it is correct: it lets the tool confirm the claim instead of
            guessing. When it is wrong — a JPEG payload labelled <code>data:image/png</code>, a
            common result of renaming files — the page reports the mismatch and saves the file as
            what the bytes actually are.
          </p>
        </div>

        <div className="note">
          <p>
            <b>Why the bytes win.</b> A prefix is written by whatever produced the string and is
            frequently copied from a template. The bytes are the image. Trusting the label over the
            data is how decoders end up saving a JPEG with a .png extension.
          </p>
        </div>
      </Section>

      <Section id="checks">
        <h2>What a base64 PNG decoder checks</h2>
        <p className="section__lede">
          Most failures are diagnosable before a single pixel is shown. Naming the failure is more
          useful than a generic error.
        </p>

        <div className="prose prose--wide">
          <table className="spec">
            <caption>The validation order</caption>
            <thead>
              <tr>
                <th scope="col">Check</th>
                <th scope="col">What it catches</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Alphabet</th>
                <td>
                  Characters outside the base64 set — usually a quote or a line number copied along
                  with the string.
                </td>
              </tr>
              <tr>
                <th scope="row">Length</th>
                <td>
                  A length of 4n + 1 cannot be valid base64, so it is reported as truncation rather
                  than as a decoding error.
                </td>
              </tr>
              <tr>
                <th scope="row">Size ceiling</th>
                <td>Oversized payloads are refused before decoding, not after allocating memory.</td>
              </tr>
              <tr>
                <th scope="row">Signature</th>
                <td>
                  The decoded bytes must match a known image format. Valid base64 that is not an
                  image is named as such.
                </td>
              </tr>
              <tr>
                <th scope="row">Prefix agreement</th>
                <td>A data URI label that contradicts the signature is surfaced, and the bytes win.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="size" alt>
        <h2>Base64 to PNG: size and saving</h2>
        <p className="section__lede">
          The decoded file is always smaller than the string that carried it — about three quarters
          of its length.
        </p>

        <div className="prose">
          <p>
            Base64 spends 4 characters per 3 bytes, so the decoded PNG is roughly 75% of the payload
            length. The result panel reports the exact decoded size in bytes, which is the size of the
            file you will save. It also reports the pixel dimensions read from the decoded image.
          </p>
          <p>
            Save the file under the extension the decoder detected. If you need a different container
            — a JPEG rather than a PNG, for example — decode first and convert the image afterwards.
            Changing the extension of the decoded file does not change its format, and the result
            panel is the quickest way to see what you actually have.
          </p>
        </div>
      </Section>

      <Section id="limits">
        <h2>Base64 to PNG converter limits</h2>
        <p className="section__lede">
          One string at a time, up to 10 MB of decoded data, and nothing leaves the page.
        </p>

        <div className="prose">
          <p>
            The decoder accepts payloads that decode to 10 MB or less. The limit is applied to the
            string length before decoding, so an oversized paste is refused instead of stalling the
            tab. A string that decodes to something without a recognised image signature is reported
            rather than saved as a file that will not open.
          </p>
          <p>
            Decoding happens in browser memory; the string is never uploaded. That is worth knowing
            for image payloads from internal systems, which are exactly the kind of content people
            are least willing to paste into a server-side converter.
          </p>
        </div>
      </Section>
    </>
  );
}
