export interface TokenField {
  title: string;
  key: string;
  text: string;
}

export interface TokenData {
  title: string;
  key: string;
  stamp: string;
  status: string;
  fields: TokenField[];
}

export type SessionState = "no_issued" | "valid" | "expired"