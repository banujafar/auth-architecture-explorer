import { useEffect, useState } from "react";
import clsx from "clsx";
import "./index.css"

export default function Hero() {
    const [inView, setInView] = useState(false);

    const scrollToSectionOne = () => {
        document.getElementById("section-01")?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const id = requestAnimationFrame(() => requestAnimationFrame(() => setInView(true)));
        return () => cancelAnimationFrame(id);
    }, []);

    return (
        <div className={clsx("hero", { "hero-in-view": inView })}>
            <section className="hero-description">
                <ul className="tech-stack">
                    <li>express</li>
                    <li>typescript</li>
                    <li>drizzle</li>
                    <li>postgres</li>
                </ul>

                <h1>How this auth boilerplate actually works</h1>

                <div className="hero-description">
                    <p>
                        Nine pieces of a real Express backend, in the order a user meets them: the middleware onion, a breach check that never sends the password, a login that always takes the same time, two rate limiters, two tokens, and a refresh token that catches its own thief. Taken apart and animated.</p>

                    <div className="general-contents">
                        <span>8 middleware stages</span>
                        <span>2 login limiters</span>
                        <span>2 token types</span>
                        <span>3 tables</span>
                    </div>
                </div>

                <button className="hero-button" onClick={scrollToSectionOne}>Begin at Section 01 ↓</button>
            </section>
        </div>
    )
}