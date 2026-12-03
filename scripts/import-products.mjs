import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const file = process.argv[2] || "data/products.json";
const raw = JSON.parse(readFileSync(resolve(file), "utf8"));
const products = Array.isArray(raw) ? raw : raw.products;

if (!Array.isArray(products) || products.length === 0) {
  console.error("Expected a non-empty array of products (or { products: [...] }).");
  process.exit(1);
}

const cli = resolve("node_modules/convex/bin/main.js");
const result = spawnSync(
  process.execPath,
  [
    cli,
    "run",
    "products:bulkImport",
    JSON.stringify({ products }),
    "--push",
  ],
  { encoding: "utf8", stdio: "inherit" },
);

process.exit(result.status ?? 1);
