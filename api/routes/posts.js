import express from "express";
import { requireUser } from "../controllers/auth.js";
import {
  addPost,
  deletePost,
  getPost,
  getPosts,
  updatePost,
} from "../controllers/post.js";

const router = express.Router();
const readPostForm = express.raw({ type: "multipart/form-data", limit: "11mb" });

router.get("/", getPosts);
router.get("/:id", getPost);
router.post("/", requireUser, readPostForm, addPost, (err, _req, res, next) => {
  if (err.type === "entity.too.large") {
    return res.status(413).json("Choose an image that is 10 MB or smaller.");
  }
  return next(err);
});
router.delete("/:id", requireUser, deletePost);
router.put("/:id", requireUser, updatePost);

export default router;

