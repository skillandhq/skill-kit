import { chmodSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

function loadEsbuild() {
  const require = createRequire(import.meta.url);
  const searchPaths = [
    root,
    resolve(root, "../../node_modules/.pnpm/esbuild@0.28.2/node_modules"),
    resolve(root, "../../node_modules/.pnpm/esbuild@0.25.12/node_modules"),
  ];
  for (const dir of searchPaths) {
    try {
      return require(require.resolve("esbuild", { paths: [dir] }));
    } catch {
      // try next path
    }
  }
  throw new Error("Could not resolve esbuild. Run `npm install` first.");
}

const esbuild = loadEsbuild();
const yamlSearch = [
  root,
  resolve(root, "../../packages/core"),
  resolve(root, "../../node_modules/.pnpm/yaml@2.9.1/node_modules"),
];
const require = createRequire(import.meta.url);
const yamlPkgPath = require.resolve("yaml/package.json", { paths: yamlSearch });
const yamlEntry = join(dirname(yamlPkgPath), "browser", "dist", "index.js");

const aliasPlugin = {
  name: "resolve-yaml",
  setup(build) {
    build.onResolve({ filter: /^yaml$/ }, () => ({ path: yamlEntry }));
  },
};

mkdirSync(join(root, "dist"), { recursive: true });

const common = {
  bundle: true,
  platform: "node",
  target: "node20",
  format: "esm",
  sourcemap: false,
  minify: false,
  plugins: [aliasPlugin],
  define: {
    __SKILL_KIT_VERSION__: JSON.stringify(pkg.version),
  },
};

await esbuild.build({
  ...common,
  entryPoints: [join(root, "src/cli.ts")],
  outfile: join(root, "dist/cli.mjs"),
  banner: {
    js: "#!/usr/bin/env node\n",
  },
});

await esbuild.build({
  ...common,
  entryPoints: [join(root, "src/action.ts")],
  outfile: join(root, "dist/action.mjs"),
});

await esbuild.build({
  ...common,
  entryPoints: [join(root, "src/index.ts")],
  outfile: join(root, "dist/index.mjs"),
  external: ["yaml"],
});

try {
  chmodSync(join(root, "dist/cli.mjs"), 0o755);
} catch {
  // Windows ignores POSIX mode bits.
}

console.log(`Built dist/cli.mjs, dist/action.mjs, and dist/index.mjs (v${pkg.version}).`);
