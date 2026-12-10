// Checks done by our own code, never by the AI: committed secrets, environment files and
// repository structure. Pure functions, so they are tested without the network.

export type TreeFile = { path: string; size: number };

export type SecretFinding = { path: string; line: number; kind: string; preview: string };
export type EnvFile = { path: string; keys: string[]; filled: number };

/** Directories that are installed or built, never written by the team */
const GENERATED_DIRS = /(^|\/)(node_modules|bower_components|\.next|\.nuxt|\.svelte-kit|dist|build|out|coverage|target|vendor|venv|\.venv|env|__pycache__|\.gradle|Pods|\.git)(\/|$)/;
const BINARY = /\.(png|jpe?g|gif|webp|avif|ico|bmp|tiff?|svg|mp[34]|mov|webm|wav|ogg|woff2?|ttf|otf|eot|zip|gz|tgz|rar|7z|pdf|docx?|xlsx?|pptx?|exe|dll|so|dylib|bin|jar|class|pyc|wasm|db|sqlite3?|onnx|pt|pth|h5|pkl|npy|parquet)$/i;
const LOCKFILES = /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|poetry\.lock|Pipfile\.lock|Cargo\.lock|composer\.lock|Gemfile\.lock|go\.sum)$/;

/** .env, .env.local, .env.production, config/.env ... but not .env.example and friends */
export const isEnvFile = (path: string) => {
  const name = path.split("/").pop() ?? "";
  return /^\.env(\..+)?$/i.test(name) && !/\.(example|sample|template|dist|defaults?)$/i.test(name);
};

/** Files that hold credentials by their nature */
export const isKeyFile = (path: string) => {
  const name = path.split("/").pop() ?? "";
  return (
    /\.(pem|key|p12|pfx|jks|keystore)$/i.test(name) ||
    /^id_(rsa|dsa|ecdsa|ed25519)$/i.test(name) ||
    /^(credentials|service[-_]?account.*|firebase-adminsdk.*|client_secret.*)\.json$/i.test(name) ||
    /^\.(npmrc|pypirc|netrc|htpasswd)$/i.test(name)
  );
};

export const isGenerated = (path: string) => GENERATED_DIRS.test(path);
export const isBinary = (path: string) => BINARY.test(path);
export const isLockfile = (path: string) => LOCKFILES.test(path);

const SECRET_PATTERNS: { kind: string; pattern: RegExp }[] = [
  { kind: "Private key", pattern: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { kind: "AWS access key", pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { kind: "GitHub token", pattern: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b|\bgithub_pat_[A-Za-z0-9_]{50,}\b/ },
  { kind: "OpenRouter key", pattern: /\bsk-or-v1-[a-f0-9]{40,}\b/ },
  { kind: "Anthropic key", pattern: /\bsk-ant-[A-Za-z0-9_-]{30,}\b/ },
  { kind: "OpenAI key", pattern: /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/ },
  { kind: "Google API key", pattern: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { kind: "Stripe secret key", pattern: /\b(?:sk|rk)_live_[0-9A-Za-z]{20,}\b/ },
  { kind: "Slack token", pattern: /\bxox[abprs]-[0-9A-Za-z-]{10,}\b/ },
  { kind: "Database URL with password", pattern: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|rediss):\/\/[^\s:@/'"]+:[^\s@/'"]{3,}@[^\s'"]+/ },
  {
    kind: "Hard-coded secret",
    pattern: /\b[A-Za-z_]*(?:secret|password|passwd|api[_-]?key|access[_-]?token|auth[_-]?token|private[_-]?key)[A-Za-z_]*\s*[:=]\s*["'`][^"'`\s]{12,}["'`]/i,
  },
];

/** Shows that something is there without revealing it: first 4 characters, then stars */
export const mask = (value: string) => `${value.slice(0, 4)}${"*".repeat(Math.min(12, Math.max(4, value.length - 4)))}`;

/** Finds secret-looking values, one finding per line, with a masked preview only. */
export function findSecrets(path: string, content: string): SecretFinding[] {
  const findings: SecretFinding[] = [];
  content.split("\n").forEach((text, i) => {
    for (const { kind, pattern } of SECRET_PATTERNS) {
      const match = text.match(pattern);
      if (match) {
        findings.push({ path, line: i + 1, kind, preview: mask(match[0].trim()) });
        break;
      }
    }
  });
  return findings;
}

/** Replaces every secret-looking value before text leaves our server. */
export function redactSecrets(content: string): string {
  let out = content;
  for (const { pattern } of SECRET_PATTERNS) {
    out = out.replace(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`), "[REDACTED]");
  }
  return out;
}

/** Key names and how many have a value. Values themselves are never kept. */
export function readEnvFile(path: string, content: string): EnvFile {
  const keys: string[] = [];
  let filled = 0;
  for (const raw of content.split("\n")) {
    const line = raw.trim();
    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_.-]*)\s*=\s*(.*)$/);
    if (!match) continue;
    keys.push(match[1]);
    const value = match[2].replace(/\s+#.*$/, "").replace(/^["']|["']$/g, "").trim();
    if (value) filled++;
  }
  return { path, keys, filled };
}

/** Whether a .gitignore keeps .env files out of the repository */
export const gitignoreCoversEnv = (gitignore: string | null) =>
  gitignore !== null &&
  gitignore.split("\n").some((line) => /^\/?(\*\*\/)?\.env(\*|\.\*|\.local|$)/.test(line.trim()) || /^\*\.env$/.test(line.trim()));

const LANGUAGES: Record<string, string> = {
  ts: "TypeScript", tsx: "TypeScript", js: "JavaScript", jsx: "JavaScript", mjs: "JavaScript", cjs: "JavaScript",
  py: "Python", ipynb: "Jupyter", java: "Java", kt: "Kotlin", go: "Go", rs: "Rust", rb: "Ruby", php: "PHP",
  cs: "C#", cpp: "C++", cc: "C++", c: "C", h: "C/C++ header", swift: "Swift", dart: "Dart", scala: "Scala",
  vue: "Vue", svelte: "Svelte", html: "HTML", css: "CSS", scss: "SCSS", sql: "SQL", sol: "Solidity", r: "R",
  sh: "Shell", md: "Markdown", json: "JSON", yml: "YAML", yaml: "YAML", toml: "TOML",
};

export type Structure = {
  files: number;
  sourceFiles: number;
  languages: { name: string; files: number }[];
  topLevel: string[];
  hasTests: boolean;
  hasCi: boolean;
  hasDocker: boolean;
  hasLinter: boolean;
  hasGitignore: boolean;
  generatedCommitted: string[];
};

/** A summary of what is in the repository, from the file list alone. */
export function describeStructure(tree: TreeFile[]): Structure {
  const counts = new Map<string, number>();
  let sourceFiles = 0;
  const generated = new Set<string>();
  for (const file of tree) {
    const match = file.path.match(GENERATED_DIRS);
    if (match) {
      generated.add(match[2]);
      continue;
    }
    const ext = file.path.split(".").pop()?.toLowerCase() ?? "";
    const language = LANGUAGES[ext];
    if (!language) continue;
    counts.set(language, (counts.get(language) ?? 0) + 1);
    if (!["Markdown", "JSON", "YAML", "TOML"].includes(language)) sourceFiles++;
  }
  const paths = tree.map((f) => f.path);
  return {
    files: tree.length,
    sourceFiles,
    languages: [...counts].map(([name, files]) => ({ name, files })).sort((a, b) => b.files - a.files).slice(0, 8),
    topLevel: [...new Set(paths.map((p) => (p.includes("/") ? `${p.split("/")[0]}/` : p)))].sort().slice(0, 40),
    hasTests: paths.some((p) => /(^|\/)(tests?|__tests__|spec)\//i.test(p) || /\.(test|spec)\.[a-z]+$/i.test(p) || /(^|\/)test_[^/]+\.py$/.test(p)),
    hasCi: paths.some((p) => p.startsWith(".github/workflows/") || /^\.gitlab-ci\.yml$|^\.circleci\//.test(p)),
    hasDocker: paths.some((p) => /(^|\/)(Dockerfile|docker-compose\.ya?ml|compose\.ya?ml)$/.test(p)),
    hasLinter: paths.some((p) => /(^|\/)(\.eslintrc[^/]*|eslint\.config\.[a-z]+|\.prettierrc[^/]*|biome\.json|ruff\.toml|\.flake8|\.pylintrc)$/.test(p)),
    hasGitignore: paths.includes(".gitignore"),
    generatedCommitted: [...generated].filter((dir) => dir !== ".git").sort(),
  };
}

const MANIFEST = /(^|\/)(package\.json|requirements\.txt|pyproject\.toml|go\.mod|Cargo\.toml|pom\.xml|build\.gradle(\.kts)?|composer\.json|Gemfile|Dockerfile|docker-compose\.ya?ml|vercel\.json|netlify\.toml|next\.config\.[a-z]+|vite\.config\.[a-z]+|tsconfig\.json|manage\.py|app\.json|pubspec\.yaml)$/;
const ENTRY = /(^|\/)(main|index|app|server|api|routes?|page|layout|models?|schema|views?|controllers?|handlers?|services?)\.[a-z]+$/i;

/**
 * Which files the AI reads, most telling first: manifests, then entry points and
 * other source files. Generated, binary, lock and secret files are never chosen.
 */
export function pickFiles(tree: TreeFile[], limit = 40): TreeFile[] {
  const candidates = tree.filter(
    (f) => !isGenerated(f.path) && !isBinary(f.path) && !isLockfile(f.path) && !isEnvFile(f.path) && !isKeyFile(f.path) && f.size > 0 && f.size < 400_000,
  );
  const rank = (f: TreeFile) => {
    if (MANIFEST.test(f.path)) return 0;
    const ext = f.path.split(".").pop()?.toLowerCase() ?? "";
    const source = LANGUAGES[ext] && !["Markdown", "JSON", "YAML", "TOML"].includes(LANGUAGES[ext]);
    if (!source) return 3;
    return ENTRY.test(f.path) ? 1 : 2;
  };
  // Within a rank, shallow paths first (closer to the heart of the project), then mid-sized files
  return candidates
    .sort((a, b) => rank(a) - rank(b) || a.path.split("/").length - b.path.split("/").length || Math.abs(a.size - 6000) - Math.abs(b.size - 6000))
    .slice(0, limit);
}
