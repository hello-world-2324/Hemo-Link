const DEFAULT_DB = "hemolink";

function encodeCredential(value) {
  return encodeURIComponent(String(value));
}

function isMongoUri(uri) {
  return /^mongodb(?:\+srv)?:\/\//i.test(String(uri).trim());
}

function withDbName(uri, dbName = DEFAULT_DB) {
  const trimmed = uri.trim();
  const match = trimmed.match(/^(mongodb(?:\+srv)?:\/\/[^/?#]+)(\/[^?]*)?(\?.*)?$/);
  if (!match) return trimmed;

  const [, base, path = "", query = ""] = match;
  if (path && path !== "/" && path.length > 1) return trimmed;
  return `${base}/${dbName}${query}`;
}

function buildFromParts() {
  const user = process.env.MONGODB_USER?.trim();
  const password = process.env.MONGODB_PASSWORD;
  const cluster = process.env.MONGODB_CLUSTER?.trim();
  const db = process.env.MONGODB_DB?.trim() || DEFAULT_DB;

  if (!user || password == null || !cluster) return null;

  const host = cluster.replace(/^mongodb(\+srv)?:\/\//, "").replace(/\/+$/, "");
  const useSrv = process.env.MONGODB_SRV !== "false" && !host.includes(":");

  if (useSrv) {
    return `mongodb+srv://${encodeCredential(user)}:${encodeCredential(password)}@${host}/${db}?retryWrites=true&w=majority`;
  }

  return `mongodb://${encodeCredential(user)}:${encodeCredential(password)}@${host}/${db}?retryWrites=true&w=majority`;
}

function fixLegacyAtlasUri(uri) {
  const trimmed = uri.trim();
  if (!isMongoUri(trimmed)) {
    throw new Error("MONGODB_URI must start with mongodb:// or mongodb+srv://");
  }
  return withDbName(trimmed);
}

export function getMongoUri() {
  const uri = process.env.MONGODB_URI?.trim();
  if (uri) return fixLegacyAtlasUri(uri);

  const fromParts = buildFromParts();
  if (fromParts) return fromParts;

  return `mongodb://127.0.0.1:27017/${DEFAULT_DB}`;
}
