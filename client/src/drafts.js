// IndexedDB keeps the selected File with the draft without uploading it.
async function withDrafts(mode, operation) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open("react-blog-drafts", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("drafts");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction("drafts", mode);
      const request = operation(transaction.objectStore("drafts"));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export const loadDraft = (key) => withDrafts("readonly", store => store.get(key));
export const saveDraft = (key, draft) => withDrafts("readwrite", store => store.put(draft, key));
export const deleteDraft = (key) => withDrafts("readwrite", store => store.delete(key));
