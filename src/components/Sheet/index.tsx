import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import type { SheetProps } from "./ISheet";
import './index.css';

export default function Sheet({
    title,
    subTitle,
    header,
    footNote,
    description,
    buttonText,
    onClick,
    buttonSideTabs,
    classname,
    children,
    eyebrowIcon,
    id,
}: SheetProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const node = rootRef.current;
        if (!node) return;

        const reveal = () => {
            requestAnimationFrame(() => requestAnimationFrame(() => setInView(true)));
        };

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    reveal();
                    observer.disconnect();
                }
            },
            { threshold: 0, rootMargin: "0px 0px -10% 0px" }
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    return (
        <div id={id} className={clsx("sheet-shell", classname, { "sheet-in-view": inView })} ref={rootRef}>
            <section className="sheet-body">
                <span className="sheet-title">
                    {eyebrowIcon && <span className="sheet-title-icon">{eyebrowIcon}</span>}
                    <span className="sheet-title-label">{title}</span>
                    <span className="sheet-title-label">{subTitle}</span>
                </span>

                <h3>{header}</h3>
                <p>{description}</p>

                {buttonSideTabs && <div className="content-header">
                    <button onClick={onClick}>{buttonText}</button>
                    {buttonSideTabs}
                </div>}

                {children}

                <p className="content-footer">{footNote}</p>
            </section>
        </div>
    );
}