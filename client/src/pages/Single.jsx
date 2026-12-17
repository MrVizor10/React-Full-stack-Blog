import React, { useContext, useEffect, useState } from "react";
import Edit from "../img/edit.png";
import Delete from "../img/delete.png";
import { Link, useNavigate, useParams } from "react-router-dom";
import Menu from "../components/Menu";
import axios from "axios";
import { AuthContext } from "../context/authContext";
import DOMPurify from "dompurify";
import { getPostImageUrl } from "../postImageUrl";


const Single = () => {
  const [post, setPost] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const { id: postId } = useParams();
  const navigate = useNavigate();

  const { currentUser } = useContext(AuthContext);

  useEffect(() => {
    const controller = new AbortController();
    setLoadError("");
    setDeleteError("");

    const fetchData = async () => {
      try {
        const res = await axios.get(`/api/posts/${postId}`, { signal: controller.signal });
        setPost(res.data);
      } catch (err) {
        if (controller.signal.aborted) return;
        setLoadError(err.response?.status === 404 ? "Post not found." : "Could not load the post.");
      }
    };
    fetchData();
    return () => controller.abort();
  }, [postId]);

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError("");
    try {
      await axios.delete(`/api/posts/${postId}`);
      navigate("/");
    } catch {
      setDeleteError("Could not delete the post.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (loadError) return <p role="alert">{loadError}</p>;
  if (!post || String(post.id) !== postId) return <p>Loading post…</p>;

  const isAuthor = currentUser?.id != null && currentUser.id === post.uid;

  return (
    <div className="single">
      <div className="content">
        {post.img && <img src={getPostImageUrl(post.img)} alt="" />}
        <div className="user">
          {post.userImg ? (
            <img src={post.userImg} alt="" />
          ) : post.username && (
            <span className="avatar-placeholder" aria-hidden="true">{post.username[0].toUpperCase()}</span>
          )}
          <div className="info">
            <span>{post.username}</span>
            {post.date && <p>Posted {new Date(post.date).toLocaleDateString()}</p>}
          </div>
          {isAuthor && (
            <div className="edit">
              <Link to={`/write?edit=${post.id}`} state={post}>
                <img src={Edit} alt="Edit post" />
              </Link>
              <button type="button" onClick={handleDelete} disabled={isDeleting}>
                <img src={Delete} alt="Delete post" />
              </button>
            </div>
          )}
        </div>
        {deleteError && <p role="alert">{deleteError}</p>}
        <h1>{post.title}</h1>
        <p
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(post.desc),
          }}
        ></p>      </div>
      <Menu cat={post.cat} currentPostId={post.id}/>
    </div>
  );
};

export default Single;
