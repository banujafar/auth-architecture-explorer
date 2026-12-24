import { useState } from "react";
import clsx from "clsx";
import Sheet from "../Sheet";
import type { SheetContent } from "../Sheet/ISheet";
import type { NaiveStep, FixedPhase } from "./IRaceCondition";
import "./index.css";
import { DatabaseIcon } from "../Sheet/icons";

const sheetContent: SheetContent = {
  title: "SECTION 07",
  subTitle: "LESSON",
  header: "The limiter I built, then deleted",
  description:
    "My first per-user rate limiter kept its counters in Postgres. Two requests from the same user can land in the same millisecond, and whether the counter survives that depends entirely on where the increment happens. That bug taught me the atomic upsert. Then I removed the whole thing.",
  buttonText: "",
  footNote:
    "Why delete working code? It wrote to the database on every request, so the protection was loading the very thing it protected, and it needed a cleanup job for old rows. With one server instance, in-memory counters do the same job for free. The lesson stayed: put the check inside the write. It came back in section 06, where the same idea stops a refresh token from being used twice.",
};

const SQL_SNIPPET = `INSERT INTO rate_limits (user_id, count, window_start)
VALUES ($user, 1, now())
ON CONFLICT (user_id) DO UPDATE SET
  count = CASE WHEN window_start < now() - windowSeconds
          THEN 1 ELSE count + 1 END,
  window_start = CASE WHEN window_start < now() - windowSeconds
          THEN now() ELSE window_start END`;

const NAIVE_REQ_LABEL: Record<NaiveStep, string> = {
  idle: "idle",
  select: "SELECT count → 99",
  increment: "count + 1 = 100",
  update: "UPDATE → 100",
  done: "done",
};

function NaivePanel({ step, busy, onRun }: { step: NaiveStep; busy: boolean; onRun: () => void }) {
  const value = step === "idle" || step === "select" ? 99 : 100;
  const glow = step === "increment" || step === "update" || step === "done";

  return (
    <div className="rc-panel rc-naive">
      <h4>Part A — the naive version breaks</h4>
      <p className="rc-panel-sub">SELECT count → count + 1 → UPDATE</p>

      <div className="rc-requests">
        <div className="rc-req">
          <span className="rc-req-label">req A</span>
          <span className="rc-req-state">{NAIVE_REQ_LABEL[step]}</span>
        </div>
        <div className="rc-req">
          <span className="rc-req-label">req B</span>
          <span className="rc-req-state">{NAIVE_REQ_LABEL[step]}</span>
        </div>
      </div>

      <div className="rc-counter">
        <span className="rc-counter-label">
          rate_limits
          <br />
          count
        </span>
        <span className={clsx("rc-counter-value rc-counter-red", { "rc-glow-red": glow })}>{value}</span>
      </div>

      {step === "done" && (
        <p className="rc-verdict">
          Lost update — the count that should be 101 silently stayed at 100. One request got a free pass.
        </p>
      )}

      <button className="rc-run-btn rc-run-btn-red" onClick={onRun} disabled={busy}>
        Run both requests
      </button>
    </div>
  );
}

const FIXED_REQ_A_LABEL: Record<FixedPhase, string> = {
  idle: "idle",
  "a-active": "holds row lock",
  "a-updating": "count → 100",
  "a-committed": "committed 100",
  "b-active": "committed 100",
  "b-reading": "committed 100",
  done: "committed 100",
};

const FIXED_REQ_B_LABEL: Record<FixedPhase, string> = {
  idle: "idle",
  "a-active": "waiting on row lock",
  "a-updating": "waiting on row lock",
  "a-committed": "waiting on row lock",
  "b-active": "INSERT … ON CONFLICT",
  "b-reading": "reads 100 → 101",
  done: "done",
};

const A_HOLDS_LOCK: FixedPhase[] = ["a-active", "a-updating", "a-committed"];
const B_HOLDS_LOCK: FixedPhase[] = ["b-active", "b-reading"];

function FixedPanel({ phase, busy, onRun }: { phase: FixedPhase; busy: boolean; onRun: () => void }) {
  const value = phase === "idle" || phase === "a-active" ? 99 : phase === "b-reading" || phase === "done" ? 101 : 100;
  const aActive = A_HOLDS_LOCK.includes(phase);
  const bActive = B_HOLDS_LOCK.includes(phase);
  const glow = phase === "a-updating" || phase === "b-reading";

  return (
    <div className="rc-panel rc-fixed">
      <h4>Part B — the fix</h4>
      <p className="rc-panel-sub">INSERT … ON CONFLICT DO UPDATE</p>

      <div className="rc-requests">
        <div className={clsx("rc-req", { "rc-req-active": aActive })}>
          <span className="rc-req-label">req A</span>
          <span className="rc-req-state">{FIXED_REQ_A_LABEL[phase]}</span>
        </div>
        <div className={clsx("rc-req", { "rc-req-active": bActive, "rc-req-disabled": aActive })}>
          <span className="rc-req-label">req B</span>
          <span className="rc-req-state">{FIXED_REQ_B_LABEL[phase]}</span>
        </div>
      </div>

      <div className="rc-counter">
        <span className="rc-counter-label">
          row lock
          <br />
          user_id
        </span>
        <span className={clsx("rc-counter-value rc-counter-green", { "rc-glow-green": glow })}>{value}</span>
      </div>

      {phase === "done" && (
        <p className="rc-verdict rc-verdict-green">
          Postgres serializes them at the row level. B waits a beat, reads 100, and correctly becomes 101.
        </p>
      )}

      <button className="rc-run-btn rc-run-btn-green" onClick={onRun} disabled={busy}>
        Run both requests
      </button>
    </div>
  );
}

const IDLE_PAUSE = 350;

function runSequence<T>(steps: Array<{ value: T; delay: number }>, setValue: (v: T) => void, onFinish?: () => void) {
  let elapsed = 0;
  steps.forEach((step, i) => {
    elapsed += step.delay;
    setTimeout(() => {
      setValue(step.value);
      if (i === steps.length - 1) onFinish?.();
    }, elapsed);
  });
}

export default function RaceCondition() {
  const [naiveStep, setNaiveStep] = useState<NaiveStep>("idle");
  const [naiveBusy, setNaiveBusy] = useState(false);
  const [fixedPhase, setFixedPhase] = useState<FixedPhase>("idle");
  const [fixedBusy, setFixedBusy] = useState(false);

  const runNaive = () => {
    setNaiveBusy(true);
    setNaiveStep("idle");
    runSequence<NaiveStep>(
      [
        { value: "select", delay: IDLE_PAUSE },
        { value: "increment", delay: 650 },
        { value: "update", delay: 650 },
        { value: "done", delay: 650 },
      ],
      setNaiveStep,
      () => setNaiveBusy(false)
    );
  };

  const runFixed = () => {
    setFixedBusy(true);
    setFixedPhase("idle");
    runSequence<FixedPhase>(
      [
        { value: "a-active", delay: IDLE_PAUSE },
        { value: "a-updating", delay: 800 },
        { value: "a-committed", delay: 800 },
        { value: "b-active", delay: 900 },
        { value: "b-reading", delay: 800 },
        { value: "done", delay: 800 },
      ],
      setFixedPhase,
      () => setFixedBusy(false)
    );
  };

  return (
    <Sheet {...sheetContent} eyebrowIcon={<DatabaseIcon />}>
      <div className="rc-grid">
        <NaivePanel step={naiveStep} busy={naiveBusy} onRun={runNaive} />
        <FixedPanel phase={fixedPhase} busy={fixedBusy} onRun={runFixed} />
      </div>

      <div className="rc-sql-block">
        <pre>{SQL_SNIPPET}</pre>
        <p className="rc-sql-caption">
          A CASE per column: if the window is older than windowSeconds, reset — otherwise increment and
          leave the window where it is.
        </p>
        <div className="rc-sql-divider" />
        <p className="rc-measured">Measured: 99 requests lost out of 100 without the fix</p>
      </div>

      <div className="rc-layers">
        <div className="rc-layers-left">
          <div className="rc-layer">
            <h4>Today · every route</h4>
            <p>global limiter, per IP: a coarse volume cap.</p>
          </div>
          <div className="rc-layer">
            <h4>Today · per route</h4>
            <p>signup per IP · login per email|IP and per email · /entries per user.</p>
          </div>
        </div>
        <div className="rc-layers-note">
          <p>
            All of them are express-rate-limit with in-memory counters now; the rate_limits table was dropped in a
            migration. Memory resets on restart and isn't shared between instances, so the next step is Redis,
            before a second instance.
          </p>
        </div>
      </div>
    </Sheet>
  );
}
