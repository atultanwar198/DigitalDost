"use client";

import { Plus } from "lucide-react";
import { type ShelfBook } from "./types";
import { BrassReadingLamp } from "./ShelfProps";
import styles from "./Shelves.module.css";

export type BooksShelfProps = {
  books: ShelfBook[];
  lampOn: boolean;
  onToggleLamp: () => void;
  onAddBook: () => void;
  onSelectBook: (book: ShelfBook) => void;
};

const SPINE_HEIGHTS = [118, 128, 112, 134, 122, 116, 130, 120];
const SPINE_WIDTHS = [34, 38, 30, 40, 32, 36, 33, 37];

export default function BooksShelf({
  books,
  lampOn,
  onToggleLamp,
  onAddBook,
  onSelectBook,
}: BooksShelfProps) {
  const totalPages = books.reduce((sum, b) => sum + (Number(b.pages) || 0), 0);

  return (
    <section
      className={`${styles["shelf-tier"]} ${lampOn ? styles["shelf-lit"] : ""}`}
      aria-labelledby="books-shelf-heading"
    >
      <div className={styles["shelf-header-row"]}>
        <h2 id="books-shelf-heading" className={styles["shelf-plaque"]}>
          <span aria-hidden="true">📖</span> BOOKS &amp; LITERATURE <span aria-hidden="true">📚</span>
        </h2>
        <button
          type="button"
          className={styles["shelf-add-btn"]}
          onClick={onAddBook}
        >
          <Plus size={14} /> Add Book
        </button>
      </div>

      <div className={styles["shelf-stage"]}>
        {/* Interactive brass reading lamp */}
        <BrassReadingLamp on={lampOn} onToggle={onToggleLamp} />

        {/* Books standing left-to-right */}
        <div className={styles["books-row"]}>
          {/* Decorative starter bookend stack (pure shelf ambiance) */}
          <div className={styles["bookend-deco"]} aria-hidden="true">
            <span style={{ height: 108, width: 18, background: "#7c5e42" }} />
            <span style={{ height: 96, width: 16, background: "#4d675b" }} />
          </div>

          {books.length === 0 ? (
            <button
              type="button"
              className={styles["empty-spine-slot"]}
              onClick={onAddBook}
            >
              <Plus size={16} />
              <span>Add your first book</span>
            </button>
          ) : (
            books.map((book, idx) => {
              const height = SPINE_HEIGHTS[idx % SPINE_HEIGHTS.length];
              const width = SPINE_WIDTHS[idx % SPINE_WIDTHS.length];
              return (
                <button
                  key={book.id}
                  type="button"
                  className={styles["book-spine"]}
                  style={{
                    height: `${height}px`,
                    width: `${width}px`,
                    backgroundColor: book.spine_color || "#48665a",
                  }}
                  onClick={() => onSelectBook(book)}
                  title={`${book.title} (${book.pages} pages)`}
                  aria-label={`Open book ${book.title}, ${book.pages} pages`}
                >
                  <span className={styles["spine-gold-band"]} aria-hidden="true" />
                  <span className={styles["spine-title"]}>{book.title}</span>
                  <span className={styles["spine-gold-band"]} aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>

        {/* Tiny wooden counter plaque */}
        <div className={styles["shelf-counter"]}>
          {books.length} {books.length === 1 ? "Book" : "Books"} · {totalPages.toLocaleString()} pages
        </div>
      </div>

      <div className={styles["shelf-plank"]} aria-hidden="true" />
    </section>
  );
}
