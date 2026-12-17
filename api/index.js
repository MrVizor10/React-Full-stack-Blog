import express from "express";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import postRoutes from "./routes/posts.js";
import cookieParser from "cookie-parser";
import multer from "multer";
import { fileURLToPath } from "node:url";
import { requireUser } from "./controllers/auth.js";
import { db } from "./db.js";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {
  db.query("SELECT 1", (err) => res.sendStatus(err ? 503 : 200));
});

const uploadDir = process.env.RAILWAY_VOLUME_MOUNT_PATH ||
  fileURLToPath(new URL("./api/uploads/", import.meta.url));
  
const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(jpeg|png|gif|webp)$/.test(file.mimetype)),
});

app.use("/upload", express.static(uploadDir));

app.post("/upload", requireUser, upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json("Choose a JPEG, PNG, GIF or WebP image.");
  return res.json(req.file.filename);
}, (err, _req, res, next) => {
  if (err.code === "LIMIT_FILE_SIZE") return res.status(413).json("Choose an image of 10 MB or less.");
  next(err);
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);

const clientDir = fileURLToPath(new URL("../client/dist/", import.meta.url));
app.use(express.static(clientDir));
app.get(["/", "/login", "/register", "/write", "/post/:id"], (_req, res) => {
  res.sendFile("index.html", { root: clientDir });
});

const port = Number(process.env.PORT || 8800);
app.listen(port, "0.0.0.0", () => {
  console.log(`Blog listening on port ${port}`);
});
