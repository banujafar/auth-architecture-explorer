import { useState } from "react";
import clsx from "clsx";
import Sheet from "../Sheet";
import type { SheetContent } from "../Sheet/ISheet";
import { RotateIcon } from "../Sheet/icons";
import "../Sheet/demo.css";
import "./index.css";

const sheetContent: SheetContent = {
  title: "SECTION 06",
  subTitle: "ROTATION",
  header: "The refresh token that catches its own thief",
  description:
    "Every refresh revokes the token it was given and hands back a new one. So a token is meant to be used exactly once. If an already-used token ever comes back, two parties had a copy, and the server can't tell which one is the thief.",
  buttonText: "",
  footNote:
    "The catch is on the frontend: two refreshes from the real user at the same moment (two tabs, React StrictMode, several 401s at once) look exactly like theft, and log the user out. So the client shares one in-flight refresh promise instead of firing one per failed request. And if the real user is inactive, nothing triggers the trap: a stolen token works until it expires, which is why the refresh lifetime is 7 days, not 30.",
};

type Holder = "user" | "attacker";
type Tone = "ok" | "bad" | "warn" | "muted";

interface Token {
  id: number;
  revoked: boolean;
}

interface LogLine {
  id: number;
  tone: Tone;
  text: string;
}

interface State {
  tokens: Token[];
  user: number | null; // the token in the user's cookie
  attacker: number | null; // the attacker's stolen copy
  log: LogLine[];
  verdict: { tone: Tone; text: string } | null;
  reuseCount: number;
}

const INITIAL: State = {
  tokens: [{ id: 1, revoked: false }],
  user: 1,
  attacker: null,
  log: [],
  verdict: null,
  reuseCount: 0,
};

const name = (id: number) => `rt_${id}`;
let lineId = 1;

function addLog(s: State, tone: Tone, text: string): LogLine[] {
  return [{ id: lineId++, tone, text }, ...s.log].slice(0, 6);
}

// Same order of checks as rotateRefreshToken(): unknown → revoked (reuse!) → revoke this one → issue a new one.
function refresh(s: State, who: Holder): State {
  const tokenId = who === "user" ? s.user : s.attacker;
  if (tokenId === null) return s;
  const token = s.tokens.find((t) => t.id === tokenId);
  if (!token) return s;

  if (token.revoked) {
    const reuseCount = s.reuseCount + 1;
    const tokens = s.tokens.map((t) => ({ ...t, revoked: true }));
    const next: State = {
      ...s,
      tokens,
      // the real user's browser obeys clearCookie; the attacker keeps their copy
      user: who === "user" ? null : s.user,
      reuseCount,
      log: addLog(s, "bad", `${who} sends ${name(tokenId)} → already revoked → REUSE → revoke all of this user's tokens → 401`),
      verdict: null,
    };
    next.verdict =
      who === "attacker" && reuseCount > 1
        ? {
            tone: "bad",
            text: "The attacker's old copy triggered revoke-all again, after the user had already logged back in. Reuse detection here revokes every token the user has, not only the tokens from one login. A 'token family' per login would scope it, so an old stolen token couldn't keep logging the user out.",
          }
        : {
            tone: "ok",
            text: "Caught. A revoked token came back, so two parties had it. The server doesn't guess who: it revokes everything. The attacker is out for good; the real user just logs in again. That re-login is the price.",
          };
    return next;
  }

  const newId = s.tokens.length + 1;
  const tokens = [...s.tokens.map((t) => (t.id === tokenId ? { ...t, revoked: true } : t)), { id: newId, revoked: false }];
  const next: State = {
    ...s,
    tokens,
    user: who === "user" ? newId : s.user,
    attacker: who === "attacker" ? newId : s.attacker,
    log: addLog(s, who === "attacker" ? "warn" : "ok", `${who} sends ${name(tokenId)} → revoke it → issue ${name(newId)} (+ a new access token)`),
    verdict: null,
  };

  if (who === "attacker") {
    next.verdict = {
      tone: "warn",
      text: `The attacker refreshed first and now holds a valid ${name(newId)}. But the real user's cookie still has ${name(tokenId)}, which is now revoked. The trap closes at the user's next refresh.`,
    };
  } else if (s.attacker === tokenId) {
    next.verdict = {
      tone: "warn",
      text: `The user refreshed first, so the stolen ${name(tokenId)} is already revoked. The moment the attacker tries it, the trap closes.`,
    };
  }
  return next;
}

export default function RefreshRotation() {
  const [s, setS] = useState<State>(INITIAL);

  const userLoggedOut = s.user === null;

  const userAction = () =>
    setS((prev) => {
      if (prev.user === null) {
        const newId = prev.tokens.length + 1;
        return {
          ...prev,
          tokens: [...prev.tokens, { id: newId, revoked: false }],
          user: newId,
          log: addLog(prev, "ok", `user logs in with email + password → new ${name(newId)}`),
          verdict: null,
        };
      }
      return refresh(prev, "user");
    });

  const steal = () =>
    setS((prev) =>
      prev.user === null
        ? prev
        : {
            ...prev,
            attacker: prev.user,
            log: addLog(prev, "warn", `attacker copies ${name(prev.user)} from the user's device (malware, a stolen laptop…)`),
            verdict: null,
          }
    );

  const attackerRefresh = () => setS((prev) => refresh(prev, "attacker"));
  const reset = () => setS(INITIAL);

  return (
    <Sheet {...sheetContent} eyebrowIcon={<RotateIcon />}>
      <div className="rr-chain" aria-label="refresh_tokens rows for this user">
        <div className="rr-chain-title">refresh_tokens · rows for this user</div>
        <div className="rr-chips">
          {s.tokens.map((t) => (
            <div key={t.id} className={clsx("rr-chip", t.revoked ? "revoked" : "active")}>
              <span className="rr-chip-name">{name(t.id)}</span>
              <span className="rr-chip-state">{t.revoked ? "revoked_at: set" : "revoked_at: null"}</span>
              <span className="rr-chip-holders">
                {s.user === t.id && <span className="rr-tag user">user</span>}
                {s.attacker === t.id && <span className="rr-tag attacker">attacker</span>}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="demo-btns">
        <button className="demo-btn demo-btn-green" onClick={userAction}>
          {userLoggedOut ? "User logs in again" : "User refreshes"}
        </button>
        <button className="demo-btn demo-btn-amber" onClick={steal} disabled={userLoggedOut || s.attacker === s.user}>
          Attacker steals the cookie
        </button>
        <button className="demo-btn demo-btn-red" onClick={attackerRefresh} disabled={s.attacker === null}>
          Attacker refreshes
        </button>
        <button className="demo-btn demo-btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>

      <div className="demo-log">
        <div className="demo-log-title">POST /auth/refresh · newest first</div>
        {s.log.length === 0 ? (
          <span className="demo-log-empty">Try: steal → attacker refreshes → user refreshes. Or: steal → user refreshes → attacker refreshes.</span>
        ) : (
          <ol>
            {s.log.map((l) => (
              <li key={l.id} className={l.tone === "muted" ? undefined : l.tone}>
                {l.text}
              </li>
            ))}
          </ol>
        )}
      </div>

      {s.verdict && <div className={clsx("demo-verdict", s.verdict.tone)}>{s.verdict.text}</div>}

      <div className="demo-code">
        <pre>{`UPDATE refresh_tokens
SET revoked_at = now()
WHERE id = $id AND revoked_at IS NULL
RETURNING id`}</pre>
        <p>
          What if the same token arrives twice in the same millisecond? Both requests could read "not revoked" before
          either writes. This update only succeeds for whoever gets there first: the second one gets zero rows back,
          and zero rows is treated exactly like reuse. Same lesson as the rate-limit counter: put the check inside the
          write.
        </p>
      </div>
    </Sheet>
  );
}
