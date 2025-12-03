const server = Bun.serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);

    // Serve index.html for root
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return new Response(
        `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React Stress Test</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/app.js"></script>
  </body>
</html>`,
        { headers: { "Content-Type": "text/html" } }
      );
    }

    // Bundle and serve the app
    if (url.pathname === "/app.js") {
      const result = await Bun.build({
        entrypoints: ["./src/main.tsx"],
        external: [],
      });

      if (!result.success) {
        console.error("Build failed:", result.logs);
        return new Response("Build failed", { status: 500 });
      }

      const output = await result.outputs[0].text();
      return new Response(output, {
        headers: { "Content-Type": "application/javascript" },
      });
    }

    // Serve CSS
    if (url.pathname === "/styles.css") {
      const indexCss = await Bun.file("./src/index.css").text();
      const appCss = await Bun.file("./src/App.css").text();
      return new Response(indexCss + "\n" + appCss, {
        headers: { "Content-Type": "text/css" },
      });
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Server running at http://localhost:${server.port}`);
