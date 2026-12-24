import { useRef } from "react";
import Sheet from "../Sheet";
import type { SheetContent } from "../Sheet/ISheet";
import "./index.css";
import { DatabaseIcon } from "../Sheet/icons";

const sheetContent: SheetContent = {
  title: "SECTION 08",
  subTitle: "DRIZZLE SCHEMA",
  header: "The schema at a glance",
  description: "Three tables. Everything hangs off the user (deleting the user cascades), and every entries query is filtered by user_id, so another user's entry is simply a 404.",
  buttonText: "",
};

interface TableDef {
  key: string;
  name: string;
  fields: string[];
}

const TABLES: TableDef[] = [
  {
    key: "users",
    name: "users",
    fields: ["id pk", "email unique", "fullname", "password — bcrypt hash only", "created_at"],
  },
  {
    key: "refresh_tokens",
    name: "refresh_tokens",
    fields: ["user_id — indexed", "token_hash — SHA-256 only, unique", "expires_at — 7 days", "revoked_at — null = valid; kept for reuse detection"],
  },
  {
    key: "entries",
    name: "entries",
    fields: ["user_id", "text", "visibility — private | public", "created_at — indexed with user_id"],
  },
];

export default function SchemaOverview() {
  const [usersTable, ...childTables] = TABLES;
  const layoutRef = useRef<HTMLDivElement>(null);
  const usersRef = useRef<HTMLDivElement>(null);
  const childRefs = useRef<Record<string, HTMLDivElement | null>>({});

  return (
    <Sheet {...sheetContent} eyebrowIcon={<DatabaseIcon />}>
      <div className="so-layout" ref={layoutRef}>

        <div className="so-table so-users" ref={usersRef}>
          <h4>{usersTable.name}</h4>
          <ul>
            {usersTable.fields.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>

        <div className="so-children">
          {childTables.map((t) => (
            <div
              className="so-table"
              key={t.key}
              ref={(el) => {
                childRefs.current[t.key] = el;
              }}
            >
              <span className="so-relation">1:n</span>
              <h4>{t.name}</h4>
              <ul>
                {t.fields.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
