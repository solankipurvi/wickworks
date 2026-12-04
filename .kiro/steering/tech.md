# Technical steering

- Use standards-based HTML, CSS, and JavaScript modules; avoid dependencies unless a clear user need justifies them.
- Keep browser code and PWA assets in `frontend/`, server code in `backend/`, and catalog/safety/case modules shared by both sides in `shared/`.
- Treat all user-entered values as untrusted. Use DOM text APIs or properly escaped values.
- Keep logs local. Proxy optional Groq calls through the Node server; never expose credentials. Validate external URLs and use safe external-link attributes.
- Maintain keyboard usability, responsive layouts, visible focus, and reduced-motion support.
- Run `npm test` after changing model lookup or safety guidance.
- Do not claim a capability works offline if it depends on an external service or network-loaded library.

- The Render service serves only an explicit frontend/shared-file allowlist. Groq secrets remain in the server environment; never embed them in `frontend/runtime-config.js`.
