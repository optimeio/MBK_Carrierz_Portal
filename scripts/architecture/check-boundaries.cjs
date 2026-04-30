const fs = require("fs");
const path = require("path");

const repoRoot = path.resolve(__dirname, "..", "..");

const FRONTEND_APP_DIR = path.join(repoRoot, "M-client", "app");
const BACKEND_MODULES_DIR = path.join(repoRoot, "M-server", "modules");

const FRONTEND_APP_EXEMPT_FILES = new Set([
  "Providers.jsx",
  "HeavyProviders.jsx",
  "QueryProvider.jsx",
  "AntdProviders.jsx",
  "StripInjectedAttrs.jsx",
  "AppToaster.jsx",
  "PageTransition.jsx",
  "layout.jsx",
  "loading.jsx",
]);

const FRONTEND_FORBIDDEN_IMPORT_PATTERNS = [
  "@/services/",
  "@/modules/",
];

const FRONTEND_ALLOWED_MODULE_IMPORT_SEGMENTS = [
  "/hooks/",
  "/components/",
  "/utils/",
  "/schemas/",
  "/types/",
  "/index",
];

const violations = [];

const walkFiles = (dirPath, matcher) => {
  if (!fs.existsSync(dirPath)) return [];
  const results = [];

  const walk = (currentPath) => {
    const entries = fs.readdirSync(currentPath, { withFileTypes: true });
    entries.forEach((entry) => {
      const absolutePath = path.join(currentPath, entry.name);
      if (entry.isDirectory()) {
        walk(absolutePath);
        return;
      }
      if (!matcher || matcher(absolutePath)) {
        results.push(absolutePath);
      }
    });
  };

  walk(dirPath);
  return results;
};

const readFile = (filePath) => fs.readFileSync(filePath, "utf8");

const getImportTargets = (source) => {
  const targets = [];
  const importRegex = /import\s+[^'"]*['"]([^'"]+)['"]/g;
  let match = importRegex.exec(source);
  while (match) {
    targets.push(match[1]);
    match = importRegex.exec(source);
  }
  return targets;
};

const checkFrontendAppBoundary = () => {
  const appFiles = walkFiles(
    FRONTEND_APP_DIR,
    (filePath) => /\.(js|jsx)$/.test(filePath),
  );

  appFiles.forEach((filePath) => {
    const baseName = path.basename(filePath);
    if (FRONTEND_APP_EXEMPT_FILES.has(baseName)) {
      return;
    }

    const source = readFile(filePath);
    const importTargets = getImportTargets(source);

    importTargets.forEach((target) => {
      if (target.startsWith("@/services/")) {
        violations.push(
          `[frontend/app] ${path.relative(repoRoot, filePath)} imports service layer directly (${target}).`,
        );
        return;
      }

      if (target.startsWith("@/modules/")) {
        const isAllowed = FRONTEND_ALLOWED_MODULE_IMPORT_SEGMENTS.some((segment) =>
          target.includes(segment),
        );

        if (!isAllowed) {
          violations.push(
            `[frontend/app] ${path.relative(repoRoot, filePath)} imports non-UI module entry (${target}). Route layer should consume module hooks/components, not deep module internals.`,
          );
        }
      }

      FRONTEND_FORBIDDEN_IMPORT_PATTERNS.forEach((pattern) => {
        if (pattern === "@/modules/" || pattern === "@/services/") return;
        if (target.startsWith(pattern)) {
          violations.push(
            `[frontend/app] ${path.relative(repoRoot, filePath)} uses forbidden import pattern (${target}).`,
          );
        }
      });
    });
  });
};

const checkBackendRouteBoundary = () => {
  const routeFiles = walkFiles(
    BACKEND_MODULES_DIR,
    (filePath) => filePath.endsWith(".routes.js"),
  );

  routeFiles.forEach((filePath) => {
    const source = readFile(filePath);
    const importTargets = getImportTargets(source);

    importTargets.forEach((target) => {
      if (target.includes("models")) {
        violations.push(
          `[backend/routes] ${path.relative(repoRoot, filePath)} imports model layer (${target}). Move DB logic to repository.`,
        );
      }
    });
  });
};

const checkBackendServiceRepositoryIsolation = () => {
  const serviceFiles = walkFiles(
    BACKEND_MODULES_DIR,
    (filePath) => filePath.endsWith(".service.js"),
  );

  serviceFiles.forEach((filePath) => {
    const source = readFile(filePath);
    const relative = path.relative(BACKEND_MODULES_DIR, filePath);
    const currentDomain = relative.split(path.sep)[0];

    const requireRegex = /require\(['"]\.\.\/([^/'"]+)\/([^'"]+)['"]\)/g;
    let match = requireRegex.exec(source);
    while (match) {
      const importedDomain = match[1];
      const importedFile = match[2];
      if (
        importedDomain !== currentDomain
        && importedFile.includes(".repository")
      ) {
        violations.push(
          `[backend/service] ${path.relative(repoRoot, filePath)} imports repository from another module (${importedDomain}/${importedFile}). Use service interface instead.`,
        );
      }
      match = requireRegex.exec(source);
    }
  });
};

const checkBackendModuleFileSet = () => {
  const moduleDirs = fs
    .readdirSync(BACKEND_MODULES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  moduleDirs.forEach((domain) => {
    const expectedFiles = [
      `${domain}.routes.js`,
      `${domain}.controller.js`,
      `${domain}.service.js`,
      `${domain}.repository.js`,
      `${domain}.schema.js`,
      `${domain}.types.js`,
    ];

    expectedFiles.forEach((expectedFile) => {
      const absolutePath = path.join(BACKEND_MODULES_DIR, domain, expectedFile);
      if (!fs.existsSync(absolutePath)) {
        violations.push(
          `[backend/module] M-server/modules/${domain} missing ${expectedFile}.`,
        );
      }
    });
  });
};

const main = () => {
  checkFrontendAppBoundary();
  checkBackendRouteBoundary();
  checkBackendServiceRepositoryIsolation();
  checkBackendModuleFileSet();

  if (violations.length > 0) {
    // eslint-disable-next-line no-console
    console.error("Architecture boundary check failed:");
    violations.forEach((item) => {
      // eslint-disable-next-line no-console
      console.error(`- ${item}`);
    });
    process.exit(1);
  }

  // eslint-disable-next-line no-console
  console.log("Architecture boundary check passed.");
};

main();

