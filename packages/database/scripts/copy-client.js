const fs = require("fs");
const path = require("path");

// `prisma generate` writes the client next to wherever npm installed @prisma/client. When npm
// hoists everything to the repository root, the API already resolves that copy and nothing is
// copied. When the API ends up with its own @prisma/client, the generated client is copied there.
function generatedClient(fromDir) {
  const pkg = require.resolve("@prisma/client/package.json", { paths: [fromDir] });
  return path.join(path.dirname(pkg), "..", "..", ".prisma");
}

const source = generatedClient(path.join(__dirname, ".."));
const target = generatedClient(path.join(__dirname, "..", "..", "..", "apps", "api"));

if (!fs.existsSync(source)) {
  console.error("Prisma client has not been generated yet.");
  process.exit(1);
}

if (path.resolve(source) === path.resolve(target)) {
  console.log("Prisma client is shared with the API workspace.");
} else {
  fs.mkdirSync(target, { recursive: true });
  fs.cpSync(source, target, { recursive: true, force: true });
  console.log("Copied Prisma client to the API workspace.");
}
