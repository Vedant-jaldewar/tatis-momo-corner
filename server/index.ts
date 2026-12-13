import express from "express";
import fs from "node:fs";
import path from "node:path";
import { adminRouter } from "./adminRoutes";
import { initAuth } from "./auth";
import { getDb, UPLOAD_DIR } from "./db";
import { loadEnv } from "./env";
import { publicRouter } from "./publicRoutes";

loadEnv();
getDb();
initAuth();

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.use(express.json({ limit: "6mb" }));

app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "1d" }));
app.use("/api/admin", adminRouter);
app.use("/api", publicRouter);
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));

// Production: serve the built website (npm run build creates dist/).
const dist = path.resolve(process.cwd(), "dist");
if (fs.existsSync(path.join(dist, "index.html"))) {
  app.use(express.static(dist, { maxAge: "1h", index: false }));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const tooBig = (err as Error & { type?: string }).type === "entity.too.large";
  if (!tooBig) console.error(err);
  res.status(tooBig ? 413 : 400).json({ error: tooBig ? "That file is too large." : "Bad request." });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Tati's Momo Corner server running → http://localhost:${port}`);
  if (!fs.existsSync(path.join(dist, "index.html"))) console.log("(Website not built yet – use npm run dev, or run npm run build first.)");
});
