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
                        Six pieces of a real Express backend — the middleware onion, two tokens with two jobs, an atomic rate limiter, and a login that always takes the same time — taken apart and animated.</p>

                    <div className="general-contents">
                        <span>8 middleware stages</span>
                        <span>2 token types</span>
                        <span>3 tables</span>
                    </div>
                </div>

                <button className="hero-button" onClick={scrollToSectionOne}>Begin at Section 01 ↓</button>
            </section>
        </div>
    )
}