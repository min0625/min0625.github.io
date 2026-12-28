import process from "node:process";
import { file, Glob, serve } from "bun";

const root = process.argv[2];
if (!root) {
	console.error("Usage: bun ./scripts/serve.js <dir>");
	process.exit(1);
}

// Only files present at startup get a route, so nothing outside `root` is
// reachable.
const routes = {};
for (const path of new Glob("**/*").scanSync(root)) {
	routes[`/${path}`] = file(`${root}/${path}`);
}
if (!routes["/index.html"]) {
	console.error("Expected index.html in directory:", root);
	process.exit(1);
}
routes["/"] = routes["/index.html"];

const server = serve({
	port: 3000,
	routes,
	fetch: () => new Response("Not found", { status: 404 }),
});
console.log(`Serving ${root} on ${server.url}`);
