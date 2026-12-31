"use client";

import { BookOpen, Plus } from "lucide-react";
import {
  MediaProfileCard,
  MediaProfileGrid,
} from "@/components/ui/ShelfCards";
import { formatReadableDate, type ShelfBook } from "./types";
import styles from "./Shelves.module.css";
import workspaceStyles from "./ShelfWorkspace.module.css";

export type BooksShelfProps = {
  books: ShelfBook[];
  onAddBook: () => void;
  onSelectBook: (book: ShelfBook) => void;
};

export default function BooksShelf({
  books,
  onAddBook,
  onSelectBook,
}: BooksShelfProps) {
  const totalPages = books.reduce((sum, book) => sum + (Number(book.pages) || 0), 0);

  return (
    <section
      className={styles["shelf-tier"]}
      aria-labelledby="books-shelf-heading"
    >
      <div className={styles["shelf-header-row"]}>
        <h2 id="books-shelf-heading" className={styles["shelf-plaque"]}>
          Books &amp; literature
        </h2>
        <button
          type="button"
          className={styles["shelf-add-btn"]}
          onClick={onAddBook}
        >
          <Plus size={16} /> Add book
        </button>
      </div>

      {books.length === 0 ? (
        <button
          type="button"
          className={workspaceStyles["empty-state"]}
          onClick={onAddBook}
        >
          <span className={workspaceStyles["empty-icon"]}>
            <BookOpen size={22} />
          </span>
          <strong>Your reading shelf is ready</strong>
          <span className={workspaceStyles["empty-description"]}>
            Add a book to keep your reading notes and progress together.
          </span>
          <span className={workspaceStyles["empty-action"]}>
            <Plus size={15} /> Add your first book
          </span>
        </button>
      ) : (
        <MediaProfileGrid>
          {books.map((book) => (
            <MediaProfileCard
              key={book.id}
              category="book"
              visualLabel="BOOK"
              badge="IN LIBRARY"
              handle={`BOOK / LITERATURE · ${formatReadableDate(book.started_at)}`}
              title={book.title}
              bio={
                book.info?.trim() ||
                "A new chapter for your reading list. Add notes as you go."
              }
              icon={<BookOpen aria-hidden="true" size={28} />}
              stats={[
                { value: book.pages.toLocaleString(), label: "Pages" },
                { value: formatReadableDate(book.started_at), label: "Started" },
                { value: book.info?.trim() ? "SAVED" : "—", label: "Notes" },
              ]}
              actionLabel="OPEN BOOK NOTES"
              onOpen={() => onSelectBook(book)}
            />
          ))}
        </MediaProfileGrid>
      )}

      {books.length > 0 && (
        <p className={workspaceStyles["shelf-summary"]}>
          {books.length} {books.length === 1 ? "book" : "books"} in your library
          <span aria-hidden="true">·</span>
          {totalPages.toLocaleString()} pages catalogued
        </p>
      )}
    </section>
  );
}
