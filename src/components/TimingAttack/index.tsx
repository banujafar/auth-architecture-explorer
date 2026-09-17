import { useState } from "react";
import clsx from "clsx";
import Sheet from "../Sheet";
import type { SheetContent } from "../Sheet/ISheet";
import "./index.css";
import { ClockIcon } from "../Sheet/icons";

const sheetContent: SheetContent = {
  title: "SECTION 04",
  subTitle: "LOGIN",
  header: "The timing-attack defense",
  description:
    "Both logins return the same error message. Without care, they don't take the same time — and time is a message too.",
  buttonText: "",
  footNote:
    "Why a dummy hash, not a fixed artificial delay? A fixed delay drifts out of sync if BCRYPT_SALT_ROUNDS ever changes — a dummy hash automatically costs the same as a real one, because it runs through the same function.",
};

type Mode = "quick_exit" | "always_compare";

export default function TimingAttack() {
  const [mode, setMode] = useState<Mode>("quick_exit");

  const nonexistentMs = mode === "quick_exit" ? 5 : 250;
  const nonexistentPct = mode === "quick_exit" ? 2 : 100;

  return (
    <Sheet {...sheetContent} eyebrowIcon={<ClockIcon />}>
      <div className="ta-toggle">
        <button
          className={mode === "quick_exit" ? "active" : ""}
          onClick={() => setMode("quick_exit")}
        >
          Quick exit
        </button>
        <button
          className={mode === "always_compare" ? "active" : ""}
          onClick={() => setMode("always_compare")}
        >
          Always compare
        </button>
      </div>

      <div className="ta-bar-row">
        <div className="ta-bar-label">
          <span>login · real email</span>
          <span className="ta-ms">~250ms</span>
        </div>
        <div className="ta-bar-track">
          <div className={clsx("ta-bar-fill ta-real", { "ta-bar-glow": 100 >= nonexistentPct })} style={{ width: "100%" }} />
        </div>
        <p className="ta-caption">bcrypt.compare against the stored hash</p>
      </div>

      <div className="ta-bar-row">
        <div className="ta-bar-label">
          <span>login · nonexistent email</span>
          <span className="ta-ms">~{nonexistentMs}ms</span>
        </div>
        <div className="ta-bar-track">
          <div
            className={clsx("ta-bar-fill ta-fake", { "ta-bar-glow": nonexistentPct >= 100 })}
            style={{ width: `${nonexistentPct}%`, transition: "width 400ms ease" }}
          />
        </div>
        <p className="ta-caption">
          {mode === "quick_exit"
            ? "no user found — returns immediately, before any hashing"
            : "compares against a dummy hash — same cost, every time"}
        </p>
      </div>

      <div className="ta-callout">
        <p>
          The error message is identical, but the response time is not. An attacker times a few thousand
          logins and learns exactly which emails exist.
        </p>
      </div>
    </Sheet>
  );
}
