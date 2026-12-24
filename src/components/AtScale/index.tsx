import Sheet from "../Sheet";
import type { SheetContent } from "../Sheet/ISheet";
import "./index.css";
import { WarningIcon } from "../Sheet/icons";

const sheetContent: SheetContent = {
  title: "SECTION 09",
  subTitle: "LIMITS",
  header: "What I'd do differently at scale",
  description:
    "None of this is exotic. Some of these are simplifications made on purpose, some are the next fix. Worth naming honestly.",
  buttonText: "",
};

const LIMITATIONS = [
  {
    key: "memory-limiters",
    text:
      "Every rate limiter keeps its counters in memory: they reset on restart and wouldn't be shared across several server instances. Fine on one instance; Redis before a second one.",
  },
  {
    key: "fixed-window",
    text:
      "The login limiters are fixed windows, so tries can be bunched right before and right after a reset. Exponential backoff (1 s, 2 s, 4 s, then a long block) would spread them out.",
  },
  {
    key: "lockout-dos",
    text:
      "The loose per-email limiter can still be filled by an attacker with many IPs, locking the real user out for one window. Device cookies would fix it: a browser that has logged in before gets a signed cookie and skips the per-email lock.",
  },
  {
    key: "token-family",
    text:
      "Reuse detection revokes all of the user's tokens, not one login's chain. So an attacker holding any old stolen token can keep logging the user out. A token family per login would scope the revoke.",
  },
  {
    key: "logout-gap",
    text:
      "The access token is never cross-checked against the database — for a short window after logout (its remaining lifetime), an already-issued access token still works. A TTL-bounded deny-list would close this gap at the cost of a per-request lookup.",
  },
  {
    key: "sessions",
    text:
      "Logout revokes this device's refresh token only; there's no \"log out everywhere\" yet. And every rotation starts a fresh 7 days, so an active user is never logged out (a sliding session). That's a choice: an absolute limit, like 30 days from the original login, is the alternative.",
  },
];

export default function AtScale() {
  return (
    <Sheet {...sheetContent} eyebrowIcon={<WarningIcon />}>
      <div className="as-list">
        {LIMITATIONS.map((l, i) => (
          <div className="as-row" key={l.key}>
            <span className="as-num">{String(i + 1).padStart(2, "0")}</span>
            <p className="as-text">{l.text}</p>
          </div>
        ))}
      </div>
    </Sheet>
  );
}