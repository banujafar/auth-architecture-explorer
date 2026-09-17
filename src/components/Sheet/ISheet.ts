import type { ReactNode } from "react";

export type StageCategory = "PARSING" | "SECURITY" | "LOGGING" | "ROUTING";

export interface SheetContent {
  title: string;
  subTitle: string;
  header: string;
  description: string;
  buttonText: string;
  footNote?: string;
}

export interface SheetProps extends SheetContent {
  onClick?: () => void;
  buttonSideTabs?: ReactNode;
  children?: ReactNode;
  classname?: string;
  eyebrowIcon?: ReactNode;
  id?: string;
}