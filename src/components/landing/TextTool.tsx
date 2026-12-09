"use client";

import { useMemo, useState } from "react";
import { copyText } from "@/lib/convert";

type Mode = "encode" | "decode";

/* ------------------------------------------------------------------ *
 * Base64 for text.
 *
 * The image tools already own the file path; this is the string path.
 * It reuses the same card/text area/code box classes so the two
 * families of pages look and behave identically, but the maths is
 * separate: UTF-8 in both directions, URL-safe input accepted on
 * decode, and a real explanation when the bytes are not text.
 * ------------------------------------------------------------------ */

function normalizeBase64(raw: string): string {
  let s = raw.trim();
  const comma = s.indexOf(",");
  if (/^data:/i.test(s) && comma !== -1) s = s.slice(comma + 1);
  s = s.replace(/\s+/g, "");

  if (!s) return "";
  if (!/^[A-Za-z0-9+/_-]+={0,2}$/.test(s)) {
    throw new Error(
      "That string contains characters outside the base64 alphabet. Check for quotes, line numbers or Markdown backticks that came along with the copy."
    );
  }
  if (s.replace(/=+$/, "").length % 4 === 1) {
    throw new Error(
      "The string is truncated: its length cannot be a valid base64 value. Copy the full value from the source; a copy that stopped at a line break is the usual cause."
    );
  }

  s = s.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  while (s.length % 4 !== 0) s += "=";
  return s;
}

function encodeText(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function decodeText(input: string): string {
  const normalized = normalizeBase64(input);
  if (!normalized) return "";
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error(
      "The bytes decoded, but they are not valid UTF-8 text. They are probably binary data (an image or a compressed blob) or text in another encoding. For an image, use the base64 to image decoder."
    );
  }
}

export function TextTool({ mode: initialMode }: { mode: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" };
    try {
      return {
        output: mode === "encode" ? encodeText(input) : decodeText(input),
        error: "",
      };
    } catch (err) {
      return { output: "", error: err instanceof Error ? err.message : "Conversion failed." };
    }
  }, [input, mode]);

  const grow = mode === "encode" ? 4 / 3 : 3 / 4;

  async function onCopy() {
    if (!result.output) return;
    const outcome = await copyText(result.output);
    if (outcome === "copied") {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    setCopied(false);
  }

  return (
    <main className="workspace" id="tool">
      <div className="container workspace__grid">
        <div className="col">
          <section className="card" aria-labelledby="text-tool-title">
            <div className="card__head">
              {/* A UI label, kept out of the heading outline — the
                  article's own H2s are the page's structure. The id
                  still backs the section's aria-labelledby. */}
              <div className="card__title" id="text-tool-title">
                {mode === "encode" ? "Text to base64" : "Base64 to text"}
              </div>
              <span className="card__meta">{input.length.toLocaleString()} characters</span>
            </div>

            <div className="tabs" role="tablist" aria-label="Conversion direction">
              <button
                type="button"
                className="tab"
                role="tab"
                aria-selected={mode === "encode"}
                onClick={() => switchMode("encode")}
              >
                Encode
              </button>
              <button
                type="button"
                className="tab"
                role="tab"
                aria-selected={mode === "decode"}
                onClick={() => switchMode("decode")}
              >
                Decode
              </button>
              <span className="tabs__spacer" />
              <button
                type="button"
                className="tab"
                onClick={() => {
                  setInput(mode === "encode" ? "Hello, 世界 👋" : "SGVsbG8sIOS4lueVjCDwn5GL");
                  setCopied(false);
                }}
              >
                Try an example
              </button>
            </div>

            <label className="field-label" htmlFor="text-input">
              {mode === "encode" ? "Text (UTF-8)" : "Base64 string"}
            </label>
            <textarea
              id="text-input"
              className="textarea"
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              placeholder={
                mode === "encode"
                  ? "Type or paste the text you want to encode…"
                  : "Paste a base64 string — with or without a data URI prefix…"
              }
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(false);
              }}
            />

            {result.error && (
              <div className="alert alert--error" role="alert" style={{ marginTop: 14 }}>
                <span className="alert__icon" aria-hidden="true">
                  !
                </span>
                <div className="alert__body">
                  <div className="alert__title">Could not {mode === "encode" ? "encode" : "decode"} this input</div>
                  <div className="alert__desc">{result.error}</div>
                </div>
              </div>
            )}
          </section>

          <section className="card" aria-labelledby="text-result-title">
            <div className="card__head">
              <div className="card__title card__title--sm" id="text-result-title">
                {mode === "encode" ? "Base64 output" : "Decoded text"}
              </div>
              <span className={`badge ${result.output ? "badge--ok" : "badge--busy"}`}>
                {result.output ? "Ready" : "Waiting for input"}
              </span>
            </div>

            <div className={`codebox${result.output ? "" : " codebox--empty"}`} role="status" aria-live="polite">
              <pre>{result.output || (mode === "encode" ? "The base64 string appears here." : "The decoded text appears here.")}</pre>
            </div>

            <div className="result__actions">
              <button
                type="button"
                className="btn btn--primary"
                disabled={!result.output || copied}
                onClick={onCopy}
              >
                {copied ? "Copied" : mode === "encode" ? "Copy base64" : "Copy text"}
              </button>
              <button
                type="button"
                className="btn"
                disabled={!input}
                onClick={() => {
                  setInput("");
                  setCopied(false);
                }}
              >
                Clear
              </button>
              <span className="result__note">
                {result.output
                  ? `${result.output.length.toLocaleString()} characters · about ${Math.round(grow * 100)}% of the source`
                  : "Runs locally in this tab"}
              </span>
            </div>
          </section>
        </div>

        <aside className="col">
          <section className="card">
            <div className="card__head">
              <div className="card__title card__title--sm">How this tool runs</div>
            </div>
            <div className="prose">
              <ul>
                <li>
                  <b>Nothing is uploaded.</b> The string is converted by JavaScript in your tab; the
                  browser&rsquo;s network panel shows no request when you type.
                </li>
                <li>
                  <b>UTF-8 in both directions.</b> Text becomes UTF-8 bytes before encoding, and
                  decoded bytes are checked as UTF-8 before anything is shown.
                </li>
                <li>
                  <b>Forgiving input.</b> Line breaks, surrounding whitespace, a{" "}
                  <code>data:</code> prefix and the URL-safe alphabet are normalised before decoding.
                </li>
              </ul>
            </div>
            <div className="alert alert--info" style={{ marginTop: 14 }}>
              <div className="alert__body">
                <div className="alert__title">Encoding is not encryption</div>
                <div className="alert__desc">
                  Anyone can decode a base64 string. Use it to move bytes through a text channel, not
                  to protect them.
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
