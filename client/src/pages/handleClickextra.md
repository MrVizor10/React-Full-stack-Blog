 const handleClick = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setSaveError("");
    setIsSaving(true);

    try {
      if (state) {
        await axios.put(`/api/posts/${state.id}`, { title, desc: value, cat: cat || null });
        navigate(`/post/${state.id}`);
      } else {
        const post = {
          title,
          desc: value,
          cat,
          date: new Date().toLocaleString("sv-SE"),
        };
        if (file) {
          const formData = new FormData();
          for (const [name, field] of Object.entries(post)) formData.append(name, field);
          formData.append("file", file);
          await axios.post("/api/posts", formData);
        } else {
          await axios.post("/api/posts", post);
        }
        navigate("/");
      }
    } catch (err) {
      const message = err.response?.data;
      setSaveError(typeof message === "string" ? message : "Could not save the post.");
    } finally {
      setIsSaving(false);
    }
  };