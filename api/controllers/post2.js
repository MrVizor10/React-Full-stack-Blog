import { db } from "../db.js";

export const getPosts = (req, res) => {
  const q = req.query.cat
    ? "SELECT * FROM posts WHERE cat=?"
    : "SELECT * FROM posts";

  db.query(q, [req.query.cat], (err, data) => {
    if (err) {
      console.error("Could not load posts", err.code);
      return res.status(500).json("Could not load posts.");
    }

    return res.status(200).json(data);
  });
};

export const getPost = (req, res) => {
  const q =
    "SELECT p.*, u.username, u.img AS userImg FROM posts p LEFT JOIN `user` u ON u.id = p.uid WHERE p.id = ?";

  db.query(q, [req.params.id], (err, data) => {
    if (err) {
      console.error("Could not load post", err.code);
      return res.status(500).json("Could not load the post.");
    }

    if (!data.length) return res.status(404).json("Post not found.");

    return res.status(200).json(data[0]);
  });
};

export const addPost = (req, res) => {
  res.json("from controller");
};

export const deletePost = (req, res) => {
  db.execute("DELETE FROM posts WHERE id = ? AND uid = ?", [req.params.id, req.userId], (err, result) => {
    if (err) {
      console.error("Could not delete post", err.code);
      return res.status(500).json("Could not delete the post.");
    }

    if (!result.affectedRows) return res.status(403).json("You can only delete your own posts.");

    return res.sendStatus(204);
  });
};

export const updatePost = (req, res) => {
  const { title, desc, cat } = req.body ?? {};
  if (typeof title !== "string" || !title.trim() || title.length > 255) {
    return res.status(400).json("Enter a title of 1 to 255 characters.");
  }
  if (typeof desc !== "string" || desc.length > 1000) {
    return res.status(400).json("The post body must be 1,000 characters or fewer.");
  }
  if (cat !== null && (typeof cat !== "string" || cat.length > 45)) {
    return res.status(400).json("Invalid category.");
  }

  const q = "UPDATE posts SET title = ?, `desc` = ?, cat = ? WHERE id = ? AND uid = ?";
  db.execute(q, [title, desc, cat, req.params.id, req.userId], (err, result) => {
    if (err) {
      console.error("Could not update post", err.code);
      return res.status(500).json("Could not update the post.");
    }

    if (!result.affectedRows) return res.status(403).json("You can only edit your own posts.");

    return res.sendStatus(204);
  });
};
