import "./index.css";

export default function Footer() {
  return (
    <footer className="app-footer">
      <p className="app-footer-text">
        Every interaction on this page is a client-side simulation. No real tokens, no real database.
      </p>
      <div className="app-footer-links">
        <a href="https://github.com/banujafar/auth-architecture-explorer" target="_blank" rel="noopener">
          repository →
        </a>
        <a href="https://dev.to/banujafar/building-an-auth-backend-jwt-refresh-tokens-rate-limiting-and-timing-attacks-explained-3mom" target="_blank" rel="noopener">
          dev.to article →
        </a>
      </div>
    </footer>
  );
}