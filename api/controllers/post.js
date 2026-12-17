import { db } from "../db.js";

export const getPosts = (req, res) => {
  const { cat } = req.query;
  const q = `SELECT * FROM posts${cat ? " WHERE cat=?" : ""} ORDER BY \`date\` DESC, id DESC`;

  db.query(q, cat ? [cat] : [], (err, data) => {
    if (err) return res.status(500).json("Could not load posts.");
    return res.status(200).json(data);
  });
};

export const getPost = (req, res) => {
  const q =
    "SELECT p.id, p.uid, `username`, `title`, `desc`, p.img, u.img AS userImg, `cat`,`date` FROM `user` u JOIN posts p ON u.id = p.uid WHERE p.id = ?";

  db.query(q, [req.params.id], (err, data) => {
    if (err) return res.status(500).json("Could not load the post.");
    if (!data.length) return res.status(404).json("Post not found.");
    return res.status(200).json(data[0]);
  });
};

// All write routes run requireUser before these handlers.
export const addPost = (req, res) => {
  const q =
    "INSERT INTO posts(`title`, `desc`, `img`, `cat`, `date`, `uid`) VALUES (?, ?, ?, ?, ?, ?)";
  const { title, desc, img, cat, date } = req.body;

  db.query(q, [title, desc, img ?? "", cat, date, req.userId], (err) => {
    if (err) return res.status(500).json("Could not create the post.");
    return res.json("Post has been created.");
  });
};

export const deletePost = (req, res) => {
  const q = "DELETE FROM posts WHERE `id` = ? AND `uid` = ?";

  db.query(q, [req.params.id, req.userId], (err, result) => {
    if (err) return res.status(500).json("Could not delete the post.");
    if (!result.affectedRows) return res.status(403).json("You can only delete your own posts.");
    return res.json("Post has been deleted!");
  });
};

export const updatePost = (req, res) => {
  const q =
    "UPDATE posts SET `title`=?,`desc`=?,`img`=?,`cat`=? WHERE `id` = ? AND `uid` = ?";
  const { title, desc, img, cat } = req.body;

  db.query(q, [title, desc, img, cat, req.params.id, req.userId], (err, result) => {
    if (err) return res.status(500).json("Could not update the post.");
    if (!result.affectedRows) return res.status(403).json("You can only edit your own posts.");
    return res.json("Post has been updated.");
  });
};
