const iconProps = {
    width: 12,
    height: 12,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "var(--text-muted)",
    strokeWidth: 1.3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
};

export function FlowIcon() {
    return (
        <svg {...iconProps}>
            <circle cx="2.5" cy="3" r="1.4" />
            <circle cx="2.5" cy="13" r="1.4" />
            <circle cx="13.5" cy="8" r="1.4" />
            <path d="M3.8 3.6 L10 7.3 M3.8 12.4 L10 8.7" />
        </svg>
    );
}

export function KeyIcon() {
    return (
        <svg {...iconProps}>
            <circle cx="5" cy="5" r="3" />
            <path d="M7.1 7.1 L14 14 M11.5 10.5 L13.3 12.3 M9.3 12.7 L11 14.4" />
        </svg>
    );
}

export function DatabaseIcon() {
    return (
        <svg {...iconProps}>
            <ellipse cx="8" cy="3.2" rx="5" ry="1.8" />
            <path d="M3 3.2 V12.8 C3 13.79 5.24 14.6 8 14.6 C10.76 14.6 13 13.79 13 12.8 V3.2" />
            <path d="M3 8 C3 8.99 5.24 9.8 8 9.8 C10.76 9.8 13 8.99 13 8" />
        </svg>
    );
}

export function ClockIcon() {
    return (
        <svg {...iconProps}>
            <circle cx="8" cy="8" r="5.5" />
            <path d="M8 5 V8 L10.2 9.5" />
        </svg>
    );
}

export function WarningIcon() {
    return (
        <svg {...iconProps}>
            <path d="M8 2.6 L14.4 13.4 H1.6 Z" />
            <path d="M8 6.6 V9.6" />
            <circle cx="8" cy="11.8" r="0.15" fill="var(--text-muted)" />
        </svg>
    );
}

export function LockIcon() {
    return (
        <svg {...iconProps}>
            <rect x="3" y="7" width="10" height="7.4" rx="1.4" />
            <path d="M5.2 7 V5 C5.2 3.45 6.45 2.2 8 2.2 C9.55 2.2 10.8 3.45 10.8 5 V7" />
        </svg>
    );
}

export function ShieldIcon() {
    return (
        <svg {...iconProps}>
            <path d="M8 1.8 L13.4 3.8 V7.6 C13.4 10.9 11.1 13.4 8 14.4 C4.9 13.4 2.6 10.9 2.6 7.6 V3.8 Z" />
            <path d="M5.6 8 L7.3 9.7 L10.6 6.3" />
        </svg>
    );
}

export function RotateIcon() {
    return (
        <svg {...iconProps}>
            <path d="M13.2 6.4 A5.4 5.4 0 0 0 3.3 5.2" />
            <path d="M2.8 9.6 A5.4 5.4 0 0 0 12.7 10.8" />
            <path d="M3.1 2.6 V5.4 H5.9 M12.9 13.4 V10.6 H10.1" />
        </svg>
    );
}
