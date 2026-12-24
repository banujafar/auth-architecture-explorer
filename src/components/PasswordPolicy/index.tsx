import { useEffect, useState } from "react";
import clsx from "clsx";
import Sheet from "../Sheet";
import type { SheetContent } from "../Sheet/ISheet";
import { LockIcon } from "../Sheet/icons";
import "../Sheet/demo.css";
import "./index.css";

const sheetContent: SheetContent = {
  title: "SECTION 02",
  subTitle: "SIGNUP",
  header: "A password check that never sends the password",
  description:
    "No uppercase-number-symbol rules. Length, plus one question: has this exact password already leaked somewhere? The server asks that without ever telling anyone the password.",
  buttonText: "",
  footNote:
    "Why 10 and not 15? NIST says 15 without MFA. 10 plus the breach check plus login rate limits is a deliberate trade-off. Why a max of 64, checked in Zod before bcrypt? bcrypt silently ignores everything past 72 bytes, so a longer 'password' only looks stronger, and rejecting oversized input early keeps it away from the slow path. If the breach API is down or slow (3 s timeout), signup fails open: a third-party outage shouldn't block every new user.",
};

const MIN = 10;
const MAX = 64;

// Stand-in for the real breach list, so the demo works offline.
const DEMO_LEAKED = new Set(["password123", "1234567890", "qwertyuiop", "iloveyou12", "password1234", "letmein123"]);

async function sha1Hex(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

type CheckState = "idle" | "pass" | "fail";

function Check({ state, label, detail }: { state: CheckState; label: string; detail: string }) {
  return (
    <div className={clsx("pp-check", state)}>
      <span className="pp-check-mark">{state === "pass" ? "✓" : state === "fail" ? "✕" : "·"}</span>
      <span className="pp-check-text">
        <span className="pp-check-label">{label}</span>
        <span className="pp-check-detail">{detail}</span>
      </span>
    </div>
  );
}

export default function PasswordPolicy() {
  const [password, setPassword] = useState("");
  const [hashed, setHashed] = useState({ input: "", hash: "" });

  useEffect(() => {
    if (!password) return;
    let cancelled = false;
    sha1Hex(password).then((hash) => {
      if (!cancelled) setHashed({ input: password, hash });
    });
    return () => {
      cancelled = true;
    };
  }, [password]);

  // only show a hash that belongs to what's typed now
  const hash = password && hashed.input === password ? hashed.hash : "";

  const empty = password.length === 0;
  const tooShort = password.length < MIN;
  const tooLong = password.length > MAX;
  const lengthOk = !tooShort && !tooLong;
  const leaked = DEMO_LEAKED.has(password.toLowerCase());
  const accepted = !empty && lengthOk && !leaked;

  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);

  return (
    <Sheet {...sheetContent} eyebrowIcon={<LockIcon />}>
      <label className="pp-label" htmlFor="pp-input">
        Try a password
      </label>
      <input
        id="pp-input"
        className="pp-input"
        type="text"
        autoComplete="off"
        spellCheck={false}
        placeholder="e.g. password123"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <p className="demo-note">Demo breach list: password123, 1234567890, qwertyuiop… The real check asks Have I Been Pwned.</p>

      <div className="pp-checks">
        <Check
          state={empty ? "idle" : tooShort ? "fail" : "pass"}
          label={`at least ${MIN} characters`}
          detail={empty ? "Zod, before anything else" : `${password.length} characters`}
        />
        <Check
          state={empty ? "idle" : tooLong ? "fail" : "pass"}
          label={`at most ${MAX} characters`}
          detail="checked before bcrypt ever runs"
        />
        <Check
          state={empty || !lengthOk ? "idle" : leaked ? "fail" : "pass"}
          label="not in a known breach"
          detail={
            empty || !lengthOk
              ? "only asked once the length is fine"
              : leaked
                ? "found in breach data, so rejected"
                : "not found"
          }
        />
      </div>

      <div className="pp-kanon">
        <div className="pp-kanon-title">What leaves the server (k-anonymity)</div>
        <div className="pp-hash">
          <span className="pp-hash-label">SHA-1</span>
          {hash ? (
            <code>
              <span className="pp-prefix">{prefix}</span>
              <span className="pp-suffix">{suffix}</span>
            </code>
          ) : (
            <code className="pp-hash-empty">type something above</code>
          )}
        </div>
        <ol className="pp-steps">
          <li>
            Send only the first 5 characters: <code className="pp-prefix">{prefix || "·····"}</code>
          </li>
          <li>The API answers with every leaked hash that starts with them (hundreds), plus padding.</li>
          <li>The server looks for the other 35 characters in that list itself.</li>
        </ol>
        <p className="pp-kanon-note">The API never sees the password or even its full hash. It can't tell which of the hundreds you meant.</p>
      </div>

      {!empty && (
        <div className={clsx("demo-verdict", accepted ? "ok" : "bad")}>
          {accepted
            ? "Accepted → bcrypt.hash(password, cost) → only the hash is stored."
            : tooShort
              ? "Rejected by Zod (400). bcrypt never ran."
              : tooLong
                ? "Rejected by Zod (400) before bcrypt: oversized input never reaches the slow path."
                : "Rejected: this password is in breach data, so attackers try it first."}
        </div>
      )}
    </Sheet>
  );
}
