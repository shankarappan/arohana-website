import { readFile, rm, writeFile } from "node:fs/promises";
import { renderHome } from "../dist-prerender/render-home.js";

const index = new URL("../dist/client/index.html", import.meta.url);
const html = await readFile(index, "utf8");
const mount = '<div id="root"></div>';

if (!html.includes(mount)) throw new Error("Homepage mount element is missing");

const markup = renderHome();
await writeFile(index, html.replace(mount, () => '<div id="root" data-prerendered="true">' + markup + '</div>'));
await rm(new URL("../dist-prerender/", import.meta.url), { recursive: true });
