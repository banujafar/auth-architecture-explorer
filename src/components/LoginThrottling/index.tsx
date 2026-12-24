import { useState } from "react";
import clsx from "clsx";
import Sheet from "../Sheet";
import type { SheetContent } from "../Sheet/ISheet";
import { ShieldIcon } from "../Sheet/icons";
import "../Sheet/demo.css";
import "./index.css";

const sheetContent: SheetContent = {
  title: "SECTION 04",
  subTitle: "LOGIN THROTTLING",
  header: "Two counters, because one is always wrong",
  description:
    "Count failures per IP, and an attacker with many IPs walks around it. Count them strictly per account, and anyone can lock a real user out by failing on purpose. So the login route has two limiters, and only failed attempts count.",
  buttonText: "",
  footNote:
    "Both are fixed windows: the counter resets all at once when the time span ends. That's simple and built into express-rate-limit, with one known weakness: tries can be bunched right before and after the reset. Exponential backoff (1 s, 2 s, 4 s, then a long block) would spread them out; it's a possible later upgrade. The 429 text is generic on purpose, like the login error.",
};

// Demo numbers, small so the effect shows in a few clicks. The real limits are higher.
const STRICT_LIMIT = 3;
const LOOSE_LIMIT = 8;

const VICTIM = "ali@mail.com";

type Tone = "ok" | "bad" | "warn" | "muted";
interface LogLine {
  id: number;
  tone: Tone;
  text: string;
}

interface State {
  strict: Record<string, number>; // key: IP (email is fixed in this demo)
  loose: number;
  attackerIp: number;
  realUserIp: number;
  log: LogLine[];
  realUserBlocked: boolean;
}

const INITIAL: State = {
  strict: {},
  loose: 0,
  attackerIp: 1,
  realUserIp: 0,
  log: [],
  realUserBlocked: false,
};

const attackerIpLabel = (n: number) => `203.0.113.${n}`;
const REAL_USER_IP = "198.51.100.7";

let nextId = 1;

// Mirrors the route: loginEmailIpLimiter runs first, then loginEmailLimiter.
// express-rate-limit counts the request before deciding; a request the first limiter
// rejects never reaches the second. skipSuccessfulRequests takes a success back off.
function attempt(s: State, ip: string, correctPassword: boolean): { next: State; line: LogLine; blockedBy: "strict" | "loose" | null } {
  const strict = { ...s.strict, [ip]: (s.strict[ip] ?? 0) + 1 };
  const who = correctPassword ? "real user" : "attacker";

  if (strict[ip] > STRICT_LIMIT) {
    return {
      next: { ...s, strict },
      line: { id: nextId++, tone: "bad", text: `${who} @ ${ip} → 429 · strict counter (email|IP) is full` },
      blockedBy: "strict",
    };
  }

  const loose = s.loose + 1;
  if (loose > LOOSE_LIMIT) {
    return {
      next: { ...s, strict, loose },
      line: { id: nextId++, tone: "bad", text: `${who} @ ${ip} → 429 · loose counter (email, any IP) is full` },
      blockedBy: "loose",
    };
  }

  if (correctPassword) {
    // success: both counters give the attempt back
    return {
      next: { ...s, strict: { ...strict, [ip]: strict[ip] - 1 }, loose: loose - 1 },
      line: { id: nextId++, tone: "ok", text: `${who} @ ${ip} → 200 · logged in (success isn't counted)` },
      blockedBy: null,
    };
  }

  return {
    next: { ...s, strict, loose },
    line: { id: nextId++, tone: "muted", text: `${who} @ ${ip} → 401 · wrong password` },
    blockedBy: null,
  };
}

function Meter({ label, sub, value, limit }: { label: string; sub: string; value: number; limit: number }) {
  const shown = Math.min(value, limit);
  const full = value >= limit;
  return (
    <div className={clsx("lt-meter", { full })}>
      <div className="lt-meter-head">
        <span className="lt-meter-label">{label}</span>
        <span className="lt-meter-count">
          {shown}/{limit}
        </span>
      </div>
      <span className="lt-meter-sub">{sub}</span>
      <div className="lt-meter-cells">
        {Array.from({ length: limit }, (_, i) => (
          <span key={i} className={clsx("lt-cell", { on: i < shown })} />
        ))}
      </div>
    </div>
  );
}

export default function LoginThrottling() {
  const [s, setS] = useState<State>(INITIAL);

  const run = (ip: string, correct: boolean, after?: (st: State) => State) => {
    setS((prev) => {
      const { next, line, blockedBy } = attempt(prev, ip, correct);
      const withLog: State = {
        ...next,
        log: [line, ...prev.log].slice(0, 6),
        realUserBlocked: correct ? blockedBy !== null : prev.realUserBlocked,
      };
      return after ? after(withLog) : withLog;
    });
  };

  const attackerSameIp = () => run(attackerIpLabel(s.attackerIp), false);
  const attackerNewIp = () => {
    const ip = s.attackerIp + 1;
    run(attackerIpLabel(ip), false, (st) => ({ ...st, attackerIp: ip }));
  };
  const realUser = () => run(REAL_USER_IP, true);
  const reset = () => setS(INITIAL);

  const currentIp = attackerIpLabel(s.attackerIp);
  const strictNow = s.strict[currentIp] ?? 0;
  const strictFull = strictNow >= STRICT_LIMIT;
  const looseFull = s.loose >= LOOSE_LIMIT;

  let verdict: { tone: Tone; text: string } | null = null;
  if (s.realUserBlocked) {
    verdict = {
      tone: "warn",
      text: "The cost: the real user, on an IP the attacker never touched, is blocked too until the loose window ends. That's the lockout-DoS trade-off. The loose limit is set high so it takes many IPs to get here; the planned fix is device cookies, which let a browser that has logged in before skip the per-email lock.",
    };
  } else if (looseFull) {
    verdict = {
      tone: "ok",
      text: "Spreading the attack over new IPs dodged the strict counter every time (each IP starts at 0), but the loose per-email counter caught it. Now try the real user.",
    };
  } else if (strictFull) {
    verdict = {
      tone: "ok",
      text: `The strict counter stopped ${currentIp}. Only that email|IP pair is blocked: the real user on their own IP still logs in. Now try switching IPs.`,
    };
  }

  return (
    <Sheet {...sheetContent} eyebrowIcon={<ShieldIcon />}>
      <div className="lt-target">
        target account: <code>{VICTIM}</code> · attacker at <code>{currentIp}</code> · real user at <code>{REAL_USER_IP}</code>
      </div>

      <div className="lt-meters">
        <Meter label="strict · email|IP" sub={`attacker's current IP · low limit, short window`} value={strictNow} limit={STRICT_LIMIT} />
        <Meter label="loose · email" sub="all IPs together · high limit, long window" value={s.loose} limit={LOOSE_LIMIT} />
      </div>
      <p className="demo-note">Demo limits ({STRICT_LIMIT} and {LOOSE_LIMIT}) are tiny so you can see it in a few clicks.</p>

      <div className="demo-btns">
        <button className="demo-btn demo-btn-red" onClick={attackerSameIp}>
          Wrong password · same IP
        </button>
        <button className="demo-btn demo-btn-amber" onClick={attackerNewIp}>
          Wrong password · new IP
        </button>
        <button className="demo-btn demo-btn-green" onClick={realUser}>
          Real user logs in
        </button>
        <button className="demo-btn demo-btn-ghost" onClick={reset}>
          Window ends (reset)
        </button>
      </div>

      <div className="demo-log">
        <div className="demo-log-title">POST /auth/login · newest first</div>
        {s.log.length === 0 ? (
          <span className="demo-log-empty">no attempts yet</span>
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

      {verdict && <div className={clsx("demo-verdict", verdict.tone)}>{verdict.text}</div>}
    </Sheet>
  );
}
