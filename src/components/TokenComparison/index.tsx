import { useEffect, useRef, useState } from "react";
import Sheet from "../Sheet";
import type { SheetContent } from "../Sheet/ISheet";
import type { SessionState, TokenData } from "./ITokenComparison";
import "./index.css";
import clsx from "clsx";
import { KeyIcon } from "../Sheet/icons";

const sheetContent: SheetContent = {
    title: "SECTION 02",
    subTitle: "TOKENS",
    header: "Two tokens, two different jobs",
    description:
        "One is a signed claim you can verify without touching the database. The other is a random secret the database has to remember.",
    buttonText: "Log in",
    footNote:
        "Why not put the access token in a cookie too? Keeping it in memory means the client has to attach it to every request by hand — but it also means page JavaScript never has an httpOnly cookie automatically riding along, which matters less here since the access token is short-lived either way.",
};

const SESSION_STATE = {
    NO_ISSUED: "no_issued",
    VALID: "valid",
    EXPIRED: "expired",
} as const satisfies Record<string, SessionState>;

function ButtonSideTabs({ onReset }: { onReset: () => void }) {
    return (
        <div className="button-side-tabs">
            <button id="reset-btn" onClick={onReset}>Reset</button>
            <span className="no-session">no session</span>
        </div>
    );
}

const tokens: TokenData[] = [
    {
        title: "Access token",
        key: "access_token",
        stamp: "short-lived",
        status: "not issued",
        fields: [
            { title: "Format", text: "JWT (HS256)", key: "access_token_format" },
            { title: "Lifetime", text: "short (JWT_EXPIRES_IN)", key: "access_token_lifetime" },
            { title: "Transport", text: "JSON response body → kept in JS memory", key: "access_token_transport" },
            { title: "Sent as", text: "Authorization: Bearer", key: "access_token_sent" },
            { title: "Validated", text: "signature + expiry only, no DB lookup", key: "access_token_validated" },
        ],
    },
    {
        title: "Refresh token",
        key: "refresh_token",
        stamp: "DB-backed",
        status: "no rows",
        fields: [
            { title: "Format", text: "64 random bytes, opaque", key: "refresh_token_format" },
            { title: "Lifetime", text: "long (7 days, tracked in DB)", key: "refresh_token_lifetime" },
            { title: "Transport", text: "httpOnly cookie", key: "refresh_token_transport" },
            { title: "Sent as", text: "cookie, only to /auth/refresh and /auth/logout", key: "refresh_token_sent" },
            { title: "Validated", text: "SHA-256 hash looked up in refresh_tokens", key: "refresh_token_validated" },
        ],
    },
];

function TokenBlocks({ sessionState, percent }: { sessionState: SessionState, percent: number }) {
    return (
        <div className="token-blocks">
            {tokens.map((token) => (
                <div className="token-block" key={token.key}>
                    <div className="token-header">
                        <h4>{token.title}</h4>
                        <span className="token-stamp" data-stamp={token.stamp}>{token.stamp}</span>
                    </div>
                    <span className={clsx("divider", {
                        active: sessionState !== SESSION_STATE.NO_ISSUED,
                        "refresh-token": token.key === "refresh_token"
                    })} style={{ "--fill": `${percent}%` } as React.CSSProperties}></span>

                    <span className="token-status">
                        {
                            sessionState === SESSION_STATE.VALID ?
                                token.key === "access_token" ? `valid - ${percent}% of JWT_EXPIRES_IN left` : "row in refresh_tokens — revoked_at: null"
                                : sessionState === SESSION_STATE.EXPIRED ? token.key === "access_token" ? "expired" : "row in refresh_tokens — revoked_at: null" :
                                token.status
                        }
                    </span>

                    <div className="token-fields">
                        {token.fields.map((field) => (
                            <div className="token-field" key={field.key}>
                                <span className="field-title">{field.title}</span>
                                <span className="field-text">{field.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function TokenComparison() {
    const [sessionState, setSessionState] = useState<SessionState>(SESSION_STATE.NO_ISSUED)
    const [percent, setPercent] = useState(100)
    const [packetActive, setPacketActive] = useState(false)
    const timeoutRef = useRef<number | null>(null)
    const packetTimeoutRef = useRef<number | null>(null)

    const handleLogin = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
        }
        if (packetTimeoutRef.current) {
            clearTimeout(packetTimeoutRef.current)
        }
        setPercent(100)
        const timeoutId = setTimeout(() => {
            setSessionState(SESSION_STATE.EXPIRED)
        }, 5100)
        timeoutRef.current = timeoutId
        setSessionState(SESSION_STATE.VALID)

        setPacketActive(false)
        requestAnimationFrame(() => {
            setPacketActive(true)
            packetTimeoutRef.current = setTimeout(() => setPacketActive(false), 650)
        })
    }

    useEffect(() => {
        if (sessionState === SESSION_STATE.EXPIRED || percent === 0 || sessionState === SESSION_STATE.NO_ISSUED) return;
        const id = setInterval(() => {
            setPercent(prev => Math.max(0, prev - 1));
        }, 50);
        return () => clearInterval(id);
    }, [sessionState]);

    const handleReset = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
        }
        setPercent(100)
        setSessionState(SESSION_STATE.NO_ISSUED);
    }

    return (
        <Sheet {...sheetContent}
            onClick={handleLogin}
            buttonSideTabs={<ButtonSideTabs onReset={handleReset} />}
            eyebrowIcon={<KeyIcon />}>
            <div className="token-blocks-wrap">
                <TokenBlocks sessionState={sessionState} percent={percent} />
                <span className={clsx("token-packet", { active: packetActive })}></span>
            </div>
        </Sheet>
    );
}