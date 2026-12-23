import React, { useContext, useEffect, useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import moment from "moment";
import { AuthContext } from "../context/authContext";
import { deleteDraft, loadDraft, saveDraft } from "../drafts";

const Write = () => {
  const state = useLocation().state;
  const { currentUser } = useContext(AuthContext);
  const draftKey = `${currentUser?.id ?? "guest"}:${state?.id ?? "new"}`;
  return <Editor key={draftKey} draftKey={draftKey} state={state} />;
};

const Editor = ({ draftKey, state }) => {
  const [value, setValue] = useState(state?.desc || "");
  const [title, setTitle] = useState(state?.title || "");
  const [file, setFile] = useState(null);
  const [cat, setCat] = useState(state?.cat || "");
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [loadingDraft, setLoadingDraft] = useState(true);
  const [draft, setDraft] = useState(null);

  const navigate = useNavigate();

  const fillEditor = (post) => {
    setTitle(post?.title ?? "");
    setValue(post?.desc ?? "");
    setCat(post?.cat ?? "");
    setFile(post?.file ?? null);
  };

  useEffect(() => {
    let active = true;
    loadDraft(draftKey).then((draft) => {
      if (active && draft) {
        fillEditor(draft);
        setDraft({ ...draft, restored: true });
      }
    }).catch(() => {
      if (active) setSaveError("Could not load the draft from this browser.");
    }).finally(() => {
      if (active) setLoadingDraft(false);
    });
    return () => { active = false; };
  }, [draftKey]);

  const handleSaveDraft = async () => {
    setIsSaving(true);
    setSaveError("");
    try {
      const snapshot = { title, desc: value, cat, file };
      await saveDraft(draftKey, snapshot);
      setDraft(snapshot);
    } catch {
      setSaveError("Could not save the draft in this browser.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = async () => {
    if (!window.confirm("Discard this draft and any unsaved changes?")) return;
    setIsSaving(true);
    setSaveError("");
    try {
      await deleteDraft(draftKey);
      fillEditor(state);
      setDraft(null);
    } catch {
      setSaveError("Could not discard the draft.");
    } finally {
      setIsSaving(false);
    }
  };

  const upload = async () => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await axios.post("/upload", formData);
    return res.data;
  };

  const handlePublish = async () => {
    if (isSaving) return;
    setSaveError("");
    setIsSaving(true);

    try {
      const post = { title, desc: value, cat };
      if (state) {
        await axios.put(`/api/posts/${state.id}`, { ...post, img: state.img ?? "" });
      } else {
        const img = file ? await upload() : "";
        await axios.post("/api/posts/", {
          ...post,
          img,
          date: moment().format("YYYY-MM-DD HH:mm:ss"),
        });
      }
      if (draft) {
        await deleteDraft(draftKey).catch(() => {
          window.alert("Post saved, but the local draft could not be removed.");
        });
      }
      navigate("/");
    } catch (err) {
      console.error(err);
      const message = err.response?.data;
      setSaveError(typeof message === "string" && [400, 401, 413].includes(err.response.status)
        ? message
        : "Could not save the post. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };


  if (loadingDraft) return <p role="status">Loading draft…</p>;

  const hasChanges = draft && (
    draft.title !== title || draft.desc !== value || draft.cat !== cat || draft.file !== file
  );

  return (
    <div className="add">
      <div className="content">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="editorContainer">
          <ReactQuill
            className="editor"
            theme="snow"
            value={value}
            onChange={setValue}
          />
        </div>
      </div>
      <div className="menu">
        <div className="item">
          <h1>Publish</h1>
          <span>
            <b>Status: </b> {state ? "Published" : "Draft"}
          </span>
          <span>
            <b>Visibility: </b> {state ? "Public" : "Public when published"}
          </span>
          {!state && (
            <>
              <input
                style={{ display: "none" }}
                type="file"
                id="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={(e) => {
                  setFile(e.target.files[0] ?? null);
                  e.target.value = "";
                }}
              />
              <label className="file" htmlFor="file">
                {file ? `Image: ${file.name}` : "Upload Image"}
              </label>
            </>
          )}
          {draft && (
            <div>
              <p role="status">
                {hasChanges ? "Unsaved changes." : draft.restored
                  ? "Draft restored from this browser."
                  : "Draft saved in this browser."}
              </p>
              <button type="button" onClick={handleDiscard} disabled={isSaving}>Discard draft</button>
            </div>
          )}
          {saveError && <p role="alert">{saveError}</p>}
          <div className="buttons">
            <button type="button" onClick={handleSaveDraft} disabled={isSaving}>Save as a draft</button>
            <button type="button" onClick={handlePublish} disabled={isSaving}>{state ? "Save changes" : "Publish"}</button>
          </div>
        </div>
        <div className="item">
          <h1>Category</h1>
          <div className="cat">
            <input
              type="radio"
              checked={cat === "art"}
              name="cat"
              value="art"
              id="art"
              onChange={(e) => setCat(e.target.value)}
            />
            <label htmlFor="art">Art</label>
          </div>
          <div className="cat">
            <input
              type="radio"
              checked={cat === "science"}
              name="cat"
              value="science"
              id="science"
              onChange={(e) => setCat(e.target.value)}
            />
            <label htmlFor="science">Science</label>
          </div>
          <div className="cat">
            <input
              type="radio"
              checked={cat === "technology"}
              name="cat"
              value="technology"
              id="technology"
              onChange={(e) => setCat(e.target.value)}
            />
            <label htmlFor="technology">Technology</label>
          </div>
          <div className="cat">
            <input
              type="radio"
              checked={cat === "cinema"}
              name="cat"
              value="cinema"
              id="cinema"
              onChange={(e) => setCat(e.target.value)}
            />
            <label htmlFor="cinema">Cinema</label>
          </div>
          <div className="cat">
            <input
              type="radio"
              checked={cat === "design"}
              name="cat"
              value="design"
              id="design"
              onChange={(e) => setCat(e.target.value)}
            />
            <label htmlFor="design">Design</label>
          </div>
          <div className="cat">
            <input
              type="radio"
              checked={cat === "food"}
              name="cat"
              value="food"
              id="food"
              onChange={(e) => setCat(e.target.value)}
            />
            <label htmlFor="food">Food</label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Write;
