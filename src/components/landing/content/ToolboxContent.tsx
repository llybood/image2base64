import { Section } from "../../sections/Section";

/* ============================================================
   Copy for the two text directions of the toolbox.

   These pages are not image pages with different wording. Text
   base64 has its own failure modes — the UTF-8 step, URL-safe
   alphabets, padding — and the prose is about those.
   ============================================================ */

export function Base64DecoderContent() {
  return (
    <>
      <Section id="decoder">
        <h2>What a base64 decoder should do</h2>
        <p className="section__lede">
          Decoding is one function call. Normalising the input is the part that decides whether a
          real string from a real system decodes.
        </p>

        <div className="prose">
          <p>
            A base64 decoder takes a string of the 64-character alphabet and turns every four
            characters back into three bytes. That is the whole operation. The difficulty is that
            strings arrive wrapped, quoted, URL-safe, unpadded and occasionally cut short, and a
            decoder that only handles the textbook case is not much use.
          </p>
          <p>
            This one normalises before it decodes: spaces and line breaks are removed,{" "}
            <code>-</code> and <code>_</code> are translated to <code>+</code> and <code>/</code>,
            and missing <code>=</code> padding is restored. Only characters that cannot be base64
            survive to be reported as an error.
          </p>
        </div>

        <div className="cards2" style={{ marginTop: 28 }}>
          <div className="mini">
            <span className="mini__k">Step 1</span>
            <h3>Normalise the input</h3>
            <p>
              Whitespace, quotes, URL-safe characters and padding are handled first, so the string
              you paste is the string the decoder sees — not one you had to clean by hand.
            </p>
          </div>
          <div className="mini">
            <span className="mini__k">Step 2</span>
            <h3>Decode to bytes, then text</h3>
            <p>
              The bytes are decoded first and interpreted as UTF-8 second. That order is what lets
              the tool tell you when the payload is not text at all.
            </p>
          </div>
        </div>
      </Section>

      <Section id="steps" alt>
        <h2>Decode base64 string step by step</h2>
        <p className="section__lede">
          What happens between pasting and reading the result — and where a string usually goes
          wrong.
        </p>

        <div className="prose prose--wide">
          <table className="spec">
            <caption>The path a string takes</caption>
            <thead>
              <tr>
                <th scope="col">Step</th>
                <th scope="col">What is checked</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Strip</th>
                <td>
                  Whitespace, line breaks, surrounding quotes and a <code>data:</code> prefix are
                  removed from the working copy.
                </td>
              </tr>
              <tr>
                <th scope="row">Translate</th>
                <td>
                  The URL-safe alphabet is mapped back to standard base64, and missing padding is
                  added.
                </td>
              </tr>
              <tr>
                <th scope="row">Validate</th>
                <td>
                  A length of 4n + 1 is impossible and reported as truncation; illegal characters are
                  named.
                </td>
              </tr>
              <tr>
                <th scope="row">Decode</th>
                <td>Every four characters become three bytes.</td>
              </tr>
              <tr>
                <th scope="row">Interpret</th>
                <td>
                  The bytes are decoded as UTF-8. If they are not valid UTF-8, the page says so
                  instead of printing replacement characters.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="note" style={{ marginTop: 28 }}>
          <p>
            <b>Decode base64 and read the text live.</b> The output updates as you type, which makes
            the field useful for repairing a paste: trim a truncated string until it turns back into
            readable text and the boundary is visible.
          </p>
        </div>
      </Section>

      <Section id="text">
        <h2>Base64 to text: UTF-8 is the missing half</h2>
        <p className="section__lede">
          Base64 records bytes, not characters. A decoder that stops at bytes hands you mojibake
          whenever the original text was not ASCII.
        </p>

        <div className="prose">
          <p>
            The string <code>5L2g5aW9</code> does not decode to <code>ä½ å¥½</code>. It decodes to
            bytes that mean 你好 when read as UTF-8. The difference is the character set, and base64
            says nothing about it. This decoder assumes UTF-8, which is the right default for the
            web, JSON and most modern APIs.
          </p>
          <p>
            If the bytes are not valid UTF-8, the tool reports that rather than showing replacement
            characters. That is a useful signal: it usually means the payload is binary (an image, a
            compressed blob, an encrypted token) or text in a legacy encoding such as Latin-1. For
            an image payload, the image decoder is the right tool; for legacy text, the source system
            has to tell you its encoding.
          </p>
        </div>
      </Section>

      <Section id="online" alt>
        <h2>Base64 decode online without sending your data</h2>
        <p className="section__lede">
          Most online decoders post the string to a server. That is a poor default for tokens,
          payloads and anything internal.
        </p>

        <div className="prose">
          <p>
            This base64 decode online tool runs entirely in page memory. The string is normalised,
            decoded and rendered by JavaScript in your own tab; there is no API call carrying it.
            That matters because base64 strings are frequently things you were trying not to put on
            the wire: an authorization payload, a field from an internal API response, a message
            somebody sent you in confidence.
          </p>
          <p>
            It is easy to verify. Open the browser&rsquo;s developer tools, switch to the Network
            tab, and paste a string. The only requests you will see are the ones that loaded the page
            itself.
          </p>
        </div>
      </Section>

      <Section id="errors">
        <h2>When a base64 string will not decode</h2>
        <p className="section__lede">
          Three causes account for almost everything, and each one has a distinct fix.
        </p>

        <div className="prose">
          <ul>
            <li>
              <b>Truncation.</b> The string is short by a character or two, often because a copy
              stopped at a line break. A length of 4n + 1 is the tell; the fix is to copy the full
              value from the source.
            </li>
            <li>
              <b>Illegal characters.</b> A quote, a line number or Markdown backticks came along with
              the copy. The tool names the characters it found.
            </li>
            <li>
              <b>Not base64 at all.</b> The string may be hex, a JWT segment with a different
              alphabet, or a value that was already decoded. Check the source before re-encoding it.
            </li>
          </ul>
        </div>
      </Section>

      <Section id="limits" alt>
        <h2>Decoder limits</h2>
        <p className="section__lede">
          Built for pasted text, processed locally, with the browser&rsquo;s memory as the real
          ceiling.
        </p>

        <div className="prose">
          <p>
            There is no server-side quota because there is no server-side step. Very large payloads
            are still bounded by what the tab can hold in memory, and a multi-megabyte string is
            better handled by a script than by a textarea. For the usual case — a token, a config
            value, a short payload — the field is immediate.
          </p>
        </div>
      </Section>
    </>
  );
}

export function Base64EncoderContent() {
  return (
    <>
      <Section id="encoder">
        <h2>What a base64 encoder does to your text</h2>
        <p className="section__lede">
          It converts characters to UTF-8 bytes, then bytes to a text-safe alphabet. Skipping the
          first step is the classic bug.
        </p>

        <div className="prose">
          <p>
            A base64 encoder maps every 3 bytes onto 4 characters from a 64-symbol alphabet. The
            result contains only letters, digits, <code>+</code>, <code>/</code> and the{" "}
            <code>=</code> padding character, so it can travel through JSON, URLs, email headers and
            form fields without escaping.
          </p>
          <p>
            Text is not bytes, though. JavaScript strings are UTF-16, and passing one straight to{" "}
            <code>btoa</code> throws on any character outside Latin-1. This encoder runs{" "}
            <code>TextEncoder</code> first, so accented letters, CJK and emoji are converted to their
            UTF-8 bytes before encoding — which is what every other system expects.
          </p>
        </div>

        <div className="cards2" style={{ marginTop: 28 }}>
          <div className="mini">
            <span className="mini__k">Input</span>
            <h3>Any UTF-8 text</h3>
            <p>
              Prose, JSON fragments, tokens, code. The field is a plain textarea; nothing is
              interpreted as markup.
            </p>
          </div>
          <div className="mini">
            <span className="mini__k">Output</span>
            <h3>Standard base64</h3>
            <p>
              The <code>+</code>/<code>/</code> alphabet with <code>=</code> padding, ready for a
              data URI, an API field or a config value.
            </p>
          </div>
        </div>
      </Section>

      <Section id="browser" alt>
        <h2>Encode base64 text in the browser</h2>
        <p className="section__lede">
          No build step, no script to install. Paste, read, copy.
        </p>

        <div className="prose">
          <p>
            To encode base64 in the browser, type or paste into the field and read the result panel.
            The output updates as you type, and the character count tells you how much larger the
            encoded form is. Copy takes the whole string in one click — useful when it is longer than
            the visible area.
          </p>
          <p>
            Encoding is deterministic: the same input always produces the same output. If two systems
            disagree about a base64 value, the difference is almost always in the input bytes —
            a trailing newline, a different character encoding, or a value that was already encoded
            once.
          </p>
        </div>
      </Section>

      <Section id="online">
        <h2>Base64 encode online without an upload</h2>
        <p className="section__lede">
          The conversion runs in your tab. Nothing is posted, logged or queued.
        </p>

        <div className="prose">
          <p>
            This base64 encode online tool uses the browser&rsquo;s own text APIs. Your input never
            leaves the page, which matters when the string is a secret, a customer identifier or an
            internal payload. The network panel confirms it: encoding a value produces no request.
          </p>
          <p>
            That also means there is no quota and no rate limit. Encoding speed is bounded by your
            machine, and the tool works offline once the page has loaded.
          </p>
        </div>
      </Section>

      <Section id="utf8" alt>
        <h2>Text to base64: the UTF-8 step</h2>
        <p className="section__lede">
          Roughly a third of the size increase comes from base64. The rest, for non-ASCII text, comes
          from UTF-8 — and it happens before encoding starts.
        </p>

        <div className="prose prose--wide">
          <table className="spec">
            <caption>Where the bytes come from</caption>
            <thead>
              <tr>
                <th scope="col">Input</th>
                <th scope="col">Bytes before base64</th>
                <th scope="col">Why</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Hello</th>
                <td>5</td>
                <td>ASCII is one byte per character.</td>
              </tr>
              <tr>
                <th scope="row">Grüße</th>
                <td>7</td>
                <td>ü and ß take two bytes each in UTF-8.</td>
              </tr>
              <tr>
                <th scope="row">你好</th>
                <td>6</td>
                <td>CJK characters take three bytes each.</td>
              </tr>
              <tr>
                <th scope="row">🙂</th>
                <td>4</td>
                <td>Emoji outside the BMP take four bytes.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="note" style={{ marginTop: 28 }}>
          <p>
            <b>What text to base64 does not do.</b> It does not encrypt, compress or sign. Anyone can
            decode it. Use it to make bytes survive a text channel, not to protect them.
          </p>
        </div>
      </Section>

      <Section id="safe">
        <h2>Base64 encode string: how to do it safely</h2>
        <p className="section__lede">
          Encoding is reversible by design — safety is about where the encoded value goes next.
        </p>

        <div className="prose">
          <ul>
            <li>
              <b>Do not treat it as a secret.</b> Base64 is an encoding, not encryption. A token in
              base64 is readable by anyone who intercepts it.
            </li>
            <li>
              <b>Watch the URL-safe variant.</b> Standard base64 contains <code>+</code> and{" "}
              <code>/</code>, which need escaping in a URL. JWTs and some APIs use the URL-safe
              alphabet instead; converting between the two is a character swap plus padding.
            </li>
            <li>
              <b>Keep line breaks out.</b> Some consumers ignore whitespace and some do not. Emit one
              unbroken string unless the protocol asks for MIME line lengths.
            </li>
            <li>
              <b>Encode the bytes you mean.</b> If the receiving system expects UTF-8, encode UTF-8.
              Mixing encodings is the most common cause of “it decodes but looks wrong”.
            </li>
          </ul>
        </div>
      </Section>

      <Section id="limits" alt>
        <h2>Encoder limits</h2>
        <p className="section__lede">
          A text field, local processing, and the browser&rsquo;s memory as the practical bound.
        </p>

        <div className="prose">
          <p>
            This encoder is designed for strings, not files. Images belong on the image to base64
            converter, which reads files byte-exactly and reports the size figures. For text, the
            limit is the tab&rsquo;s memory; pasting a multi-megabyte log into a textarea is possible
            but rarely the right tool for the job.
          </p>
        </div>
      </Section>
    </>
  );
}
