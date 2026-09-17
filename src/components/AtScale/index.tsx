import Sheet from "../Sheet";
import type { SheetContent } from "../Sheet/ISheet";
import "./index.css";
import { WarningIcon } from "../Sheet/icons";

const sheetContent: SheetContent = {
  title: "SECTION 06",
  subTitle: "LIMITS",
  header: "What I'd do differently at scale",
  description:
    "None of this is exotic. A few of these choices are simplifications made on purpose — worth naming honestly.",
  buttonText: "",
};

const LIMITATIONS = [
  {
    key: "ip-limiter",
    text:
      "The IP rate limiter is in-memory — it wouldn't stay in sync across multiple server instances; a shared store (Redis, or the same Postgres pattern keyed by IP) would fix that.",
  },
  {
    key: "no-rotation",
    text:
      "The refresh token doesn't rotate — there's no automatic reuse detection if a copy leaks; only a manual logout revokes it early.",
  },
  {
    key: "logout-gap",
    text:
      "The access token is never cross-checked against the database — for a short window after logout (its remaining lifetime), an already-issued access token still works. A TTL-bounded deny-list would close this gap at the cost of a per-request lookup.",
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