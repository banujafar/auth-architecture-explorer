export type NaiveStep = "idle" | "select" | "increment" | "update" | "done";

export type FixedPhase =
  | "idle"
  | "a-active"
  | "a-updating"
  | "a-committed"
  | "b-active"
  | "b-reading"
  | "done";
