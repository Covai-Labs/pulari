import { mkdirSync, writeFileSync } from "node:fs";
import { docPages, type DocPage } from "../src/docs";

function esc(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderPage(page: DocPage): string {
  const nav = docPages
    .map((p) => {
      const current = p.slug === page.slug ? ' aria-current="page"' : "";
      return `<a href="../${p.slug}/"${current}>${esc(p.navLabel)}</a>`;
    })
    .join("\n        ");

  const body = page.sections
    .map((s) => {
      const paragraphs = (s.paragraphs ?? [])
        .map((p) => `<p>${esc(p)}</p>`)
        .join("\n      ");
      const list = s.list?.length
        ? `<ul>\n        ${s.list.map((i) => `<li>${esc(i)}</li>`).join("\n        ")}\n      </ul>`
        : "";
      const links = s.links?.length
        ? `<ul class="links">\n        ${s.links
            .map(
              (l) =>
                `<li><a href="${esc(l.href.startsWith("./") ? "." + l.href : l.href)}">${esc(l.label)}</a>${l.note ? ` <span>— ${esc(l.note)}</span>` : ""}</li>`,
            )
            .join("\n        ")}\n      </ul>`
        : "";
      return `<section>\n      <h2>${esc(s.heading)}</h2>\n      ${paragraphs}${list ? "\n      " + list : ""}${links ? "\n      " + links : ""}\n    </section>`;
    })
    .join("\n    ");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(page.title)} · Pulari</title>
    <meta name="description" content="${esc(page.summary)}" />
    <link rel="icon" href="../sun.svg" type="image/svg+xml" />
    <style>
      :root {
        color-scheme: light dark;
        --bg: #f7f6f1;
        --surface: #ffffff;
        --ink: #182c49;
        --muted: #53647c;
        --line: #dfe3ea;
        --link: #22548e;
        --accent: #2b65a5;
      }
      @media (prefers-color-scheme: dark) {
        :root {
          --bg: #101620;
          --surface: #18212f;
          --ink: #e7edf5;
          --muted: #9eb0c7;
          --line: #2a3648;
          --link: #8cb7ef;
          --accent: #8cb7ef;
        }
      }
      body {
        margin: 0;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: var(--bg);
        color: var(--ink);
        line-height: 1.65;
      }
      .wrap {
        max-width: 720px;
        margin: 0 auto;
        padding: 28px 20px 64px;
      }
      header {
        display: flex;
        flex-wrap: wrap;
        gap: 12px 20px;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 16px;
        border-bottom: 1px solid var(--line);
        margin-bottom: 28px;
      }
      .brand {
        font-weight: 700;
        color: inherit;
        text-decoration: none;
        font-size: 16px;
      }
      nav {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        font-size: 14px;
      }
      nav a {
        color: var(--muted);
        text-decoration: none;
        padding-bottom: 2px;
      }
      nav a[aria-current="page"] {
        color: var(--ink);
        font-weight: 600;
        border-bottom: 2px solid var(--accent);
      }
      nav a:hover { color: var(--ink); }
      h1 {
        font-size: 28px;
        line-height: 1.25;
        margin: 0 0 10px;
      }
      .summary {
        font-size: 16px;
        color: var(--muted);
        margin: 0 0 6px;
      }
      .meta {
        font-size: 12px;
        color: var(--muted);
        margin: 0 0 28px;
      }
      section {
        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: 12px;
        padding: 20px 22px;
        margin-bottom: 16px;
      }
      h2 {
        font-size: 17px;
        margin: 0 0 10px;
      }
      p {
        margin: 0 0 12px;
        font-size: 15px;
      }
      p:last-child { margin-bottom: 0; }
      ul {
        margin: 8px 0 0;
        padding-left: 20px;
        font-size: 15px;
      }
      li { margin-bottom: 6px; }
      li:last-child { margin-bottom: 0; }
      a { color: var(--link); }
      .links span { color: var(--muted); font-size: 14px; }
      footer {
        margin-top: 28px;
        font-size: 13px;
        color: var(--muted);
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        justify-content: space-between;
      }
    </style>
  </head>
  <body>
    <div class="wrap">
      <header>
        <a class="brand" href="../">புலரி · Pulari</a>
        <nav aria-label="Documentation">
        ${nav}
        </nav>
      </header>
      <main>
        <h1>${esc(page.title)}</h1>
        <p class="summary">${esc(page.summary)}</p>
        <p class="meta">Updated ${esc(page.updated)}</p>
    ${body}
      </main>
      <footer>
        <a href="../">← Back to calendar</a>
        <span><a href="https://github.com/Covai-Labs/pulari">GitHub</a> · AGPL-3.0-only</span>
      </footer>
    </div>
  </body>
</html>
`;
}

for (const page of docPages) {
  const dir = `dist/${page.slug}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, renderPage(page));
}
