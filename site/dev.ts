import { watch } from "node:fs";

function build() {
  // Run each build in a fresh process so imported palettes are read again.
  return Bun.spawnSync([process.execPath, "site/build.ts", "--dev"], {
    stdout: "inherit",
    stderr: "inherit",
  }).success;
}

if (!build()) process.exit(1);

const reload = `<script>
  new WebSocket("ws://" + location.host + "/reload").onmessage = () => location.reload();
</script>`;

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: process.env.PORT ?? 3000,
  async fetch(request, server) {
    const { pathname } = new URL(request.url);
    if (pathname === "/reload" && server.upgrade(request)) return;
    if (pathname === "/" || pathname === "/index.html") {
      const html = await Bun.file("build/site/index.html").text();
      return new Response(html.replace("</body>", `${reload}</body>`), {
        headers: { "Content-Type": "text/html" },
      });
    }
    if (pathname.startsWith("/assets/") || pathname === "/style.css" || pathname === "/theme.js") {
      const file = Bun.file(
        pathname.startsWith("/assets/") ? `site${pathname}` : `build/site${pathname}`,
      );
      if (await file.exists()) return new Response(file);
    }
    return new Response("Not found", { status: 404 });
  },
  websocket: {
    open(socket) {
      socket.subscribe("reload");
    },
    message() {},
  },
});
console.log(`Showcase: ${server.url}`);

const buildScripts = new Set(["themes.ts", "colors.ts", "mappings.ts"]);
let timer: ReturnType<typeof setTimeout>;
for (const directory of ["site", "palettes", "scripts"]) {
  watch(directory, { recursive: true }, (_, file) => {
    if (directory === "scripts" && file && !buildScripts.has(file)) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (build()) server.publish("reload", "reload");
    }, 80);
  });
}
