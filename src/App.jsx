import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "hackathon.notes.v1";

const nowIso = () => new Date().toISOString();

const makeId = () => {
  // Prefer crypto.randomUUID if available
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `n_${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

function App() {
  // Notes App (single file)
  // - Grid of note cards on homepage
  // - Add: Text Note or Checkbox List
  // - Each note has: title, text content OR checkbox items, createdAt, modifiedAt
  // - Edit & delete per card
  // - Search, filter by type, sort by created/modified
  // - Persist to localStorage

  const styles = {
    page: {
      minHeight: "100vh",
      background: "linear-gradient(180deg, #f4f9ff 0%, #ffffff 60%)",
      padding: 20,
      display: "flex",
      justifyContent: "center",
    },
    container: {
      width: "100%",
      maxWidth: 1120,
    },
    header: {
      display: "flex",
      alignItems: "center",
      gap: 14,
      justifyContent: "space-between",
      marginBottom: 18,
      flexWrap: "wrap",
    },
    titleBlock: {
      display: "flex",
      flexDirection: "column",
      gap: 4,
    },
    appTitle: {
      fontSize: 26,
      fontWeight: 800,
      color: "#0b3b8a",
      letterSpacing: -0.2,
    },
    subtitle: {
      fontSize: 13,
      color: "#486581",
    },
    toolbar: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      flexWrap: "wrap",
    },
    input: {
      height: 38,
      borderRadius: 10,
      border: "1px solid #d7e7ff",
      padding: "0 12px",
      outline: "none",
      background: "#fff",
      color: "#0f172a",
      boxShadow: "0 1px 0 rgba(10, 60, 130, 0.03)",
    },
    select: {
      height: 38,
      borderRadius: 10,
      border: "1px solid #d7e7ff",
      padding: "0 10px",
      outline: "none",
      background: "#fff",
      color: "#0f172a",
      boxShadow: "0 1px 0 rgba(10, 60, 130, 0.03)",
    },
    primaryBtn: {
      height: 38,
      borderRadius: 10,
      border: "1px solid rgba(11, 59, 138, 0.2)",
      padding: "0 14px",
      background: "#2563eb",
      color: "#fff",
      fontWeight: 700,
      cursor: "pointer",
      boxShadow: "0 10px 22px rgba(37, 99, 235, 0.18)",
    },
    ghostBtn: {
      height: 34,
      borderRadius: 10,
      border: "1px solid #d7e7ff",
      padding: "0 12px",
      background: "#fff",
      color: "#1d4ed8",
      fontWeight: 700,
      cursor: "pointer",
    },
    dangerBtn: {
      height: 34,
      borderRadius: 10,
      border: "1px solid #fecaca",
      padding: "0 12px",
      background: "#fff",
      color: "#b91c1c",
      fontWeight: 700,
      cursor: "pointer",
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
      gap: 16,
      marginTop: 10,
    },
    card: {
      background: "#fff",
      borderRadius: 16,
      padding: 14,
      border: "1px solid #e7f1ff",
      boxShadow: "0 8px 20px rgba(11, 59, 138, 0.06)",
      display: "flex",
      flexDirection: "column",
      minHeight: 220,
    },
    badgeRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 8,
    },
    badge: {
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "6px 10px",
      borderRadius: 999,
      border: "1px solid #d7e7ff",
      color: "#1d4ed8",
      fontWeight: 700,
      fontSize: 12,
      background: "rgba(37, 99, 235, 0.06)",
      whiteSpace: "nowrap",
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: 850,
      color: "#0f172a",
      letterSpacing: -0.1,
      marginBottom: 8,
      overflow: "hidden",
      display: "-webkit-box",
      WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical",
    },
    cardContent: {
      color: "#334155",
      fontSize: 13,
      lineHeight: 1.45,
      marginBottom: 12,
      flexGrow: 1,
    },
    previewText: {
      maxHeight: 180,
      overflowY: "auto",
      whiteSpace: "pre-wrap",
    },
    checkboxList: {
      display: "flex",
      flexDirection: "column",
      gap: 8,
      maxHeight: 180,
      overflowY: "auto",
    },
    checkboxItem: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      color: "#0f172a",
      fontSize: 13,
      userSelect: "none",
    },
    metaRow: {
      display: "flex",
      flexDirection: "column",
      gap: 4,
      marginBottom: 12,
    },
    meta: {
      fontSize: 12,
      color: "#64748b",
    },
    cardActions: {
      display: "flex",
      gap: 10,
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: "auto",
    },
    modalOverlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(2, 6, 23, 0.45)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 999,
      padding: 18,
    },
    modal: {
      width: "100%",
      maxWidth: 560,
      background: "#fff",
      borderRadius: 18,
      border: "1px solid #e7f1ff",
      boxShadow: "0 30px 70px rgba(2, 6, 23, 0.35)",
      padding: 16,
    },
    modalHeader: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 10,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: 900,
      color: "#0b3b8a",
    },
    closeBtn: {
      height: 34,
      width: 34,
      borderRadius: 10,
      border: "1px solid #d7e7ff",
      background: "#fff",
      color: "#0f172a",
      fontWeight: 900,
      cursor: "pointer",
    },
    formGrid: {
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: 10,
    },
    label: {
      fontSize: 12,
      color: "#334155",
      fontWeight: 800,
      marginBottom: 6,
      display: "block",
    },
    textarea: {
      minHeight: 110,
      borderRadius: 12,
      border: "1px solid #d7e7ff",
      padding: "10px 12px",
      outline: "none",
      background: "#fff",
      color: "#0f172a",
      resize: "vertical",
    },
    itemRow: {
      display: "grid",
      gridTemplateColumns: "28px 1fr auto",
      gap: 10,
      alignItems: "center",
    },
    itemInput: {
      height: 38,
      borderRadius: 12,
      border: "1px solid #d7e7ff",
      padding: "0 12px",
      outline: "none",
      background: "#fff",
      color: "#0f172a",
    },
    smallBtn: {
      height: 34,
      borderRadius: 10,
      border: "1px solid #d7e7ff",
      padding: "0 10px",
      background: "#fff",
      color: "#1d4ed8",
      fontWeight: 800,
      cursor: "pointer",
    },
    footerRow: {
      display: "flex",
      gap: 10,
      justifyContent: "flex-end",
      marginTop: 12,
      flexWrap: "wrap",
    },
    emptyState: {
      marginTop: 18,
      textAlign: "center",
      padding: 26,
      borderRadius: 16,
      border: "1px dashed #d7e7ff",
      color: "#486581",
      background: "rgba(37, 99, 235, 0.03)",
    },
    hint: {
      marginTop: 8,
      fontSize: 13,
      color: "#64748b",
    },
  };

  const [notes, setNotes] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      // Ignore corrupted localStorage; start fresh
      return [];
    }
  });
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all"); // all | text | checkbox
  const [sortKey, setSortKey] = useState("created_desc"); // created_desc | created_asc | modified_desc | modified_asc

  const [addStep, setAddStep] = useState("chooseType"); // chooseType | form
  const [addType, setAddType] = useState(null); // 'text' | 'checkbox'
  const [showAddModal, setShowAddModal] = useState(false);

  const [editId, setEditId] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const [draftTitle, setDraftTitle] = useState("");
  const [draftText, setDraftText] = useState("");
  const [draftItems, setDraftItems] = useState([]); // {id, text, checked}

  const formatDateTime = (iso) => {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const normalize = (s) => (s ?? "").toString().toLowerCase().trim();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // If quota exceeded, fail silently
    }
  }, [notes]);

  const resetDraft = () => {
    setDraftTitle("");
    setDraftText("");
    setDraftItems([]);
  };

  const openAddModal = () => {
    resetDraft();
    setAddType(null);
    setAddStep("chooseType");
    setShowAddModal(true);
  };

  const startAddForm = (type) => {
    resetDraft();
    setAddType(type);
    setAddStep("form");

    // Seed checkbox list with 2 items for a better UX
    if (type === "checkbox") {
      setDraftItems([
        { id: makeId(), text: "Item 1", checked: false },
        { id: makeId(), text: "Item 2", checked: false },
      ]);
    }
  };

  const closeAddModal = () => {
    setShowAddModal(false);
    setAddStep("chooseType");
    setAddType(null);
    resetDraft();
  };

  const openEditModal = (noteId) => {
    const n = notes.find((x) => x.id === noteId);
    if (!n) return;
    setEditId(noteId);
    setShowEditModal(true);

    setDraftTitle(n.title ?? "");
    if (n.type === "text") {
      setDraftText(n.text ?? "");
      setDraftItems([]);
    } else {
      setDraftText("");
      const items = Array.isArray(n.items) ? n.items : [];
      setDraftItems(
        items.map((it) => ({
          id: it.id ?? makeId(),
          text: it.text ?? "",
          checked: !!it.checked,
        }))
      );
    }
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditId(null);
    resetDraft();
  };

  const validateDraft = () => {
    const title = normalize(draftTitle);
    if (!title) return { ok: false, message: "Title is required." };
    if (addType === "text") {
      // Text Note requires some text, but keep it lenient
      return { ok: true };
    }
    if (addType === "checkbox" || (editId && notes.find((n) => n.id === editId)?.type === "checkbox")) {
      // Checkbox list must have at least one item
      const hasAny = (draftItems ?? []).some((x) => normalize(x.text).length > 0);
      if (!hasAny) return { ok: false, message: "Add at least one checkbox item." };
    }
    return { ok: true };
  };

  const saveNewNote = () => {
    if (!addType) return;
    const v = validateDraft();
    if (!v.ok) {
      alert(v.message);
      return;
    }

    const createdAt = nowIso();
    const note =
      addType === "text"
        ? {
            id: makeId(),
            type: "text",
            title: draftTitle.trim(),
            text: draftText,
            createdAt,
            modifiedAt: createdAt,
          }
        : {
            id: makeId(),
            type: "checkbox",
            title: draftTitle.trim(),
            items: (draftItems ?? [])
              .filter((x) => normalize(x.text).length > 0)
              .map((x) => ({
                id: x.id ?? makeId(),
                text: x.text,
                checked: !!x.checked,
              })),
            createdAt,
            modifiedAt: createdAt,
          };

    setNotes((prev) => [note, ...prev]);
    closeAddModal();
  };

  const saveEditNote = () => {
    if (!editId) return;
    const target = notes.find((n) => n.id === editId);
    if (!target) return;

    const v = (() => {
      // Validate based on target note type
      if (!normalize(draftTitle)) return { ok: false, message: "Title is required." };
      if (target.type === "checkbox") {
        const hasAny = (draftItems ?? []).some((x) => normalize(x.text).length > 0);
        if (!hasAny) return { ok: false, message: "Add at least one checkbox item." };
      }
      return { ok: true };
    })();

    if (!v.ok) {
      alert(v.message);
      return;
    }

    const modifiedAt = nowIso();
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== editId) return n;
        if (target.type === "text") {
          return {
            ...n,
            title: draftTitle.trim(),
            text: draftText,
            modifiedAt,
          };
        }
        return {
          ...n,
          title: draftTitle.trim(),
          items: (draftItems ?? [])
            .filter((x) => normalize(x.text).length > 0)
            .map((x) => ({
              id: x.id ?? makeId(),
              text: x.text,
              checked: !!x.checked,
            })),
          modifiedAt,
        };
      })
    );

    closeEditModal();
  };

  const deleteNote = (noteId) => {
    const ok = confirm("Delete this note?");
    if (!ok) return;
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  };

  const updateDraftItemText = (itemId, nextText) => {
    setDraftItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, text: nextText } : it)));
  };

  const updateDraftItemChecked = (itemId, checked) => {
    setDraftItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, checked } : it)));
  };

  const addDraftItem = () => {
    setDraftItems((prev) => [...prev, { id: makeId(), text: "", checked: false }]);
  };

  const removeDraftItem = (itemId) => {
    setDraftItems((prev) => prev.filter((it) => it.id !== itemId));
  };

  const toggleCheckboxItem = (noteId, itemId, checked) => {
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== noteId || n.type !== "checkbox") return n;

        const items = Array.isArray(n.items) ? n.items : [];
        const updatedItems = items.map((it) => (it.id === itemId ? { ...it, checked: !!checked } : it));

        return {
          ...n,
          items: updatedItems,
          modifiedAt: nowIso(),
        };
      })
    );
  };

  const searchedFilteredSortedNotes = useMemo(() => {
    const q = normalize(search);
    const filtered = notes.filter((n) => {
      const typeOk = filterType === "all" ? true : n.type === filterType;
      if (!typeOk) return false;
      if (!q) return true;

      const titleOk = normalize(n.title).includes(q);
      if (titleOk) return true;

      if (n.type === "text") {
        return normalize(n.text).includes(q);
      }

      // checkbox list
      const items = Array.isArray(n.items) ? n.items : [];
      return items.some((it) => normalize(it.text).includes(q));
    });

    const sorted = [...filtered].sort((a, b) => {
      const dir = sortKey.endsWith("_desc") ? -1 : 1;
      const field = sortKey.startsWith("created") ? "createdAt" : "modifiedAt";
      const av = new Date(a[field]).getTime();
      const bv = new Date(b[field]).getTime();
      return (av - bv) * dir;
    });

    return sorted;
  }, [notes, search, filterType, sortKey]);

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div style={styles.titleBlock}>
            <div style={styles.appTitle}>Notes</div>
            <div style={styles.subtitle}>Text notes and checkbox lists (saved automatically).</div>
          </div>

          <div style={styles.toolbar}>
            <input
              style={{ ...styles.input, width: 320 }}
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select style={styles.select} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option value="all">All types</option>
              <option value="text">Text Note</option>
              <option value="checkbox">Checkbox List</option>
            </select>

            <select style={styles.select} value={sortKey} onChange={(e) => setSortKey(e.target.value)}>
              <option value="created_desc">Created (newest)</option>
              <option value="created_asc">Created (oldest)</option>
              <option value="modified_desc">Modified (newest)</option>
              <option value="modified_asc">Modified (oldest)</option>
            </select>

            <button type="button" style={styles.primaryBtn} onClick={openAddModal}>
              Add Note
            </button>
          </div>
        </div>

        {searchedFilteredSortedNotes.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={{ fontWeight: 900, color: "#0b3b8a" }}>No notes found</div>
            <div style={styles.hint}>
              Try clearing the search or adding a new note.
            </div>
          </div>
        ) : null}

        <div style={styles.grid}>
          {searchedFilteredSortedNotes.map((n) => (
            <div key={n.id} style={styles.card}>
              <div style={styles.badgeRow}>
                <div style={styles.badge}>{n.type === "text" ? "Text Note" : "Checkbox List"}</div>
              </div>

              <div style={styles.cardTitle}>{n.title}</div>

              <div style={styles.cardContent}>
                {n.type === "text" ? (
                  <div style={styles.previewText}>{n.text}</div>
                ) : (
                  <div style={styles.checkboxList}>
                    {(n.items ?? []).map((it) => (
                      <div key={it.id} style={styles.checkboxItem}>
                        <input
                          type="checkbox"
                          checked={!!it.checked}
                          onChange={(e) => toggleCheckboxItem(n.id, it.id, e.target.checked)}
                        />
                        <span style={{ textDecoration: it.checked ? "line-through" : "none", opacity: it.checked ? 0.65 : 1 }}>
                          {it.text}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={styles.metaRow}>
                <div style={styles.meta}>Created: {formatDateTime(n.createdAt)}</div>
                <div style={styles.meta}>Modified: {formatDateTime(n.modifiedAt)}</div>
              </div>

              <div style={styles.cardActions}>
                <button type="button" style={styles.ghostBtn} onClick={() => openEditModal(n.id)}>
                  Edit
                </button>
                <button type="button" style={styles.dangerBtn} onClick={() => deleteNote(n.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showAddModal ? (
        <div
          style={styles.modalOverlay}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeAddModal();
          }}
        >
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <div style={styles.modalTitle}>
                {addStep === "chooseType" ? "Create a note" : addType === "text" ? "Text Note" : "Checkbox List"}
              </div>
              <button type="button" style={styles.closeBtn} onClick={closeAddModal} aria-label="Close">
                ×
              </button>
            </div>

            {addStep === "chooseType" ? (
              <div style={styles.formGrid}>
                <div style={{ color: "#334155", fontSize: 14, fontWeight: 700 }}>Choose note type:</div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button type="button" style={styles.primaryBtn} onClick={() => startAddForm("text")}>
                    Text Note
                  </button>
                  <button type="button" style={styles.primaryBtn} onClick={() => startAddForm("checkbox")}>
                    Checkbox List
                  </button>
                </div>
                <div style={styles.hint}>
                  You can search and sort notes on the homepage. Changes are saved to localStorage automatically.
                </div>
              </div>
            ) : (
              <div style={styles.formGrid}>
                <div>
                  <label style={styles.label}>Title</label>
                  <input
                    style={{ ...styles.input, width: "100%" }}
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="e.g. Project ideas"
                  />
                </div>

                {addType === "text" ? (
                  <div>
                    <label style={styles.label}>Text content</label>
                    <textarea
                      style={styles.textarea}
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      placeholder="Write your note..."
                    />
                  </div>
                ) : (
                  <div>
                    <label style={styles.label}>Checkbox items</label>

                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {(draftItems ?? []).map((it) => (
                        <div key={it.id} style={styles.itemRow}>
                          <input
                            type="checkbox"
                            checked={!!it.checked}
                            onChange={(e) => updateDraftItemChecked(it.id, e.target.checked)}
                            aria-label="Checked"
                          />
                          <input
                            style={styles.itemInput}
                            value={it.text}
                            onChange={(e) => updateDraftItemText(it.id, e.target.value)}
                            placeholder="Item text"
                          />
                          <button type="button" style={styles.smallBtn} onClick={() => removeDraftItem(it.id)}>
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>

                    <div style={styles.footerRow}>
                      <button type="button" style={styles.smallBtn} onClick={addDraftItem}>
                        + Add item
                      </button>
                    </div>
                  </div>
                )}

                <div style={styles.footerRow}>
                  <button type="button" style={{ ...styles.ghostBtn, height: 40 }} onClick={closeAddModal}>
                    Cancel
                  </button>
                  <button type="button" style={styles.primaryBtn} onClick={saveNewNote}>
                    Save
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {showEditModal ? (
        <div
          style={styles.modalOverlay}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeEditModal();
          }}
        >
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <div style={styles.modalTitle}>Edit note</div>
              <button type="button" style={styles.closeBtn} onClick={closeEditModal} aria-label="Close">
                ×
              </button>
            </div>

            {(() => {
              const target = notes.find((x) => x.id === editId);
              if (!target) return <div style={{ color: "#334155" }}>Note not found.</div>;

              return (
                <div style={styles.formGrid}>
                  <div>
                    <label style={styles.label}>Title</label>
                    <input
                      style={{ ...styles.input, width: "100%" }}
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder="Note title"
                    />
                  </div>

                  {target.type === "text" ? (
                    <div>
                      <label style={styles.label}>Text content</label>
                      <textarea
                        style={styles.textarea}
                        value={draftText}
                        onChange={(e) => setDraftText(e.target.value)}
                        placeholder="Write your note..."
                      />
                    </div>
                  ) : (
                    <div>
                      <label style={styles.label}>Checkbox items</label>
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {(draftItems ?? []).map((it) => (
                          <div key={it.id} style={styles.itemRow}>
                            <input
                              type="checkbox"
                              checked={!!it.checked}
                              onChange={(e) => updateDraftItemChecked(it.id, e.target.checked)}
                            />
                            <input
                              style={styles.itemInput}
                              value={it.text}
                              onChange={(e) => updateDraftItemText(it.id, e.target.value)}
                              placeholder="Item text"
                            />
                            <button type="button" style={styles.smallBtn} onClick={() => removeDraftItem(it.id)}>
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                      <div style={styles.footerRow}>
                        <button type="button" style={styles.smallBtn} onClick={addDraftItem}>
                          + Add item
                        </button>
                      </div>
                    </div>
                  )}

                  <div style={styles.footerRow}>
                    <button type="button" style={{ ...styles.ghostBtn, height: 40 }} onClick={closeEditModal}>
                      Cancel
                    </button>
                    <button type="button" style={styles.primaryBtn} onClick={saveEditNote}>
                      Save changes
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default App