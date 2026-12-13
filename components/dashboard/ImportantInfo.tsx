"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  CalendarDays,
  FileText,
  Hash,
  Pencil,
  Plus,
  Search,
  Sparkles,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";
import {
  importantInfoCategories,
  importantInfoCategoryLabels,
  isImportantInfoCategory,
  type ImportantInfoCategory,
  type ImportantInfoRecord,
} from "@/lib/important-info";
import styles from "./ImportantInfo.module.css";

type InfoForm = {
  title: string;
  category: ImportantInfoCategory;
  details: string;
  importantDate: string;
};

const emptyForm: InfoForm = {
  title: "",
  category: "note",
  details: "",
  importantDate: "",
};

const categoryClasses: Record<ImportantInfoCategory, string> = {
  note: styles.noteCard,
  date: styles.dateCard,
  reference: styles.referenceCard,
  other: styles.otherCard,
};

const categoryIcons = {
  note: StickyNote,
  date: CalendarDays,
  reference: Hash,
  other: Sparkles,
};

function formatImportantDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export default function ImportantInfo() {
  const [records, setRecords] = useState<ImportantInfoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<InfoForm>(emptyForm);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | ImportantInfoCategory>("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRecords() {
      try {
        const response = await fetch("/api/info", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        if (active) setRecords(result.records);
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Couldn't load your saved information.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadRecords();
    return () => {
      active = false;
    };
  }, []);

  const visibleRecords = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase();
    return records.filter((record) => {
      const matchesCategory = filter === "all" || record.category === filter;
      const matchesSearch =
        !searchTerm ||
        record.title.toLocaleLowerCase().includes(searchTerm) ||
        record.details.toLocaleLowerCase().includes(searchTerm);
      return matchesCategory && matchesSearch;
    });
  }, [filter, query, records]);

  function openNewEntry() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setNotice("");
    setEditorOpen(true);
  }

  function openEditEntry(record: ImportantInfoRecord) {
    setEditingId(record.id);
    setForm({
      title: record.title,
      category: record.category,
      details: record.details,
      importantDate: record.important_date ?? "",
    });
    setError("");
    setNotice("");
    setEditorOpen(true);
  }

  async function saveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        editingId ? `/api/info/${editingId}` : "/api/info",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: form.title,
            category: form.category,
            details: form.details,
            importantDate: form.importantDate || null,
          }),
        },
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setRecords((current) => [
        result.record,
        ...current.filter((record) => record.id !== result.record.id),
      ]);
      setEditorOpen(false);
      setNotice(editingId ? "Changes saved." : "Information saved.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Couldn't save this information.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntry(record: ImportantInfoRecord) {
    if (!window.confirm(`Delete “${record.title}”?`)) return;
    setDeletingId(record.id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/info/${record.id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setRecords((current) =>
        current.filter((item) => item.id !== record.id),
      );
      setNotice("Entry deleted.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Couldn't delete this information.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className={styles.board} aria-labelledby="info-heading">
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>PERSONAL REFERENCE BOARD</p>
          <h2 id="info-heading">
            Keep the
            <br />
            <span>important stuff.</span>
          </h2>
          <p className={styles.intro}>
            Notes, key dates and useful reference IDs, together in one place.
          </p>
        </div>
        <div className={styles.heroAside}>
          <span className={styles.entryCount}>
            {records.length.toString().padStart(2, "0")}
          </span>
          <span className={styles.entryLabel}>SAVED ENTRIES</span>
          <button className={styles.addButton} onClick={openNewEntry} type="button">
            <Plus aria-hidden="true" size={17} />
            Add entry
          </button>
        </div>
        <span aria-hidden="true" className={styles.heroShape} />
      </header>

      <div className={styles.toolbar}>
        <label className={styles.search}>
          <Search aria-hidden="true" size={16} />
          <span className={styles.visuallyHidden}>Search saved info</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search your board"
            value={query}
          />
        </label>
        <div className={styles.filters} aria-label="Filter entries">
          <button
            aria-pressed={filter === "all"}
            className={filter === "all" ? styles.selectedFilter : ""}
            onClick={() => setFilter("all")}
            type="button"
          >
            All
          </button>
          {importantInfoCategories.map((category) => (
            <button
              aria-pressed={filter === category}
              className={filter === category ? styles.selectedFilter : ""}
              key={category}
              onClick={() => setFilter(category)}
              type="button"
            >
              {category === "reference"
                ? "IDs"
                : importantInfoCategoryLabels[category]}
            </button>
          ))}
        </div>
      </div>

      {editorOpen && (
        <form className={styles.editor} onSubmit={saveEntry}>
          <div className={styles.editorHeader}>
            <div>
              <p className={styles.kicker}>
                {editingId ? "UPDATE ENTRY" : "NEW ENTRY"}
              </p>
              <h3>{editingId ? "Make it current." : "Save it for later."}</h3>
            </div>
            <button
              aria-label="Close editor"
              className={styles.iconButton}
              onClick={() => setEditorOpen(false)}
              type="button"
            >
              <X size={18} />
            </button>
          </div>
          <div className={styles.formGrid}>
            <label>
              Title
              <input
                autoFocus
                maxLength={100}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                placeholder="e.g. Passport renewal"
                required
                value={form.title}
              />
            </label>
            <label>
              Type
              <select
                onChange={(event) =>
                  setForm((current) => {
                    const category = event.target.value;
                    return isImportantInfoCategory(category)
                      ? { ...current, category }
                      : current;
                  })
                }
                value={form.category}
              >
                {importantInfoCategories.map((category) => (
                  <option key={category} value={category}>
                    {importantInfoCategoryLabels[category]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Important date
              <input
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    importantDate: event.target.value,
                  }))
                }
                required={form.category === "date"}
                type="date"
                value={form.importantDate}
              />
            </label>
            <label className={styles.detailsField}>
              Details
              <textarea
                maxLength={2000}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    details: event.target.value,
                  }))
                }
                placeholder={
                  form.category === "reference"
                    ? "Non-sensitive ID or reference number"
                    : "Add a few helpful details…"
                }
                rows={3}
                value={form.details}
              />
            </label>
          </div>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <div className={styles.formActions}>
            <p>
              Keep this board to non-sensitive info—never passwords, OTPs, or
              government/financial IDs.
            </p>
            <button className={styles.saveButton} disabled={saving} type="submit">
              {saving ? "Saving…" : editingId ? "Save changes" : "Save entry"}
            </button>
          </div>
        </form>
      )}

      {error && !editorOpen && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}

      {loading ? (
        <div className={styles.emptyState}>Loading your board…</div>
      ) : visibleRecords.length === 0 ? (
        <div className={styles.emptyState}>
          <Sparkles aria-hidden="true" size={25} />
          <h3>{records.length ? "No matches this time." : "A little space for what matters."}</h3>
          <p>
            {records.length
              ? "Try another search or filter."
              : "Add a note, date, or reference ID to get started."}
          </p>
          {!records.length && (
            <button className={styles.emptyButton} onClick={openNewEntry} type="button">
              <Plus aria-hidden="true" size={16} />
              Create your first entry
            </button>
          )}
        </div>
      ) : (
        <div className={styles.grid}>
          {visibleRecords.map((record) => {
            const Icon = categoryIcons[record.category];
            return (
              <article
                className={`${styles.card} ${categoryClasses[record.category]}`}
                key={record.id}
              >
                <div className={styles.cardTop}>
                  <span className={styles.typeIcon}>
                    <Icon aria-hidden="true" size={18} />
                  </span>
                  <span className={styles.category}>
                    {importantInfoCategoryLabels[record.category]}
                  </span>
                  <div className={styles.cardActions}>
                    <button
                      aria-label={`Edit ${record.title}`}
                      className={styles.iconButton}
                      onClick={() => openEditEntry(record)}
                      type="button"
                    >
                      <Pencil aria-hidden="true" size={15} />
                    </button>
                    <button
                      aria-label={`Delete ${record.title}`}
                      className={styles.iconButton}
                      disabled={deletingId === record.id}
                      onClick={() => void deleteEntry(record)}
                      type="button"
                    >
                      <Trash2 aria-hidden="true" size={15} />
                    </button>
                  </div>
                </div>
                <h3>{record.title}</h3>
                {record.details && <p className={styles.details}>{record.details}</p>}
                {record.important_date && (
                  <div className={styles.dateLabel}>
                    <CalendarDays aria-hidden="true" size={15} />
                    {formatImportantDate(record.important_date)}
                  </div>
                )}
                <span className={styles.cardMark} aria-hidden="true">
                  {record.category === "reference" ? "#" : "✳"}
                </span>
              </article>
            );
          })}
        </div>
      )}

    </section>
  );
}
