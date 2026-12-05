import React from "react";
import type { BookRecord } from "../../audio/types";
import { useI18n } from "../../i18n/I18nContext";

interface BookshelfHeroProps {
  books: readonly BookRecord[];
  activeBookId: string;
  onSelectBook: (bookId: string) => void;
  children: React.ReactNode;
}

export const BookshelfHero: React.FC<BookshelfHeroProps> = ({
  books,
  activeBookId,
  onSelectBook,
  children,
}) => {
  const { t } = useI18n();
  const splitPoint = Math.ceil(books.length / 2);
  const leftShelf = books.slice(0, splitPoint);
  const rightShelf = books.slice(splitPoint);

  const renderSpine = (book: BookRecord, idx: number) => {
    const active = book.id === activeBookId;
    const heightPx = 290 + ((idx * 17) % 44);
    return (
      <button
        key={book.id}
        type="button"
        onClick={() => onSelectBook(book.id)}
        aria-pressed={active}
        aria-label={`Open ${book.title} by ${book.author}`}
        title={`${book.title} — ${book.author}`}
        style={{
          width: "46px",
          height: `${heightPx}px`,
          borderRadius: "6px 6px 2px 2px",
          border: active ? "2px solid var(--accent-gold)" : "1px solid rgba(255,255,255,0.16)",
          background: `linear-gradient(90deg, rgba(0,0,0,0.28) 0%, ${book.spineColor} 18%, ${book.spineColor} 82%, rgba(0,0,0,0.38) 100%)`,
          color: book.spineAccent,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 4px",
          transform: active ? "translateY(-12px)" : "translateY(0)",
          boxShadow: active
            ? "0 14px 30px rgba(255, 214, 111, 0.25)"
            : "0 12px 20px rgba(0, 0, 0, 0.42)",
          transition: "transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease",
          flexShrink: 0,
        }}
      >
        <span
          style={{
            width: "26px",
            height: "3px",
            background: book.spineAccent,
            opacity: 0.75,
            borderRadius: "2px",
          }}
        />
        <span
          style={{
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
            fontFamily: "var(--font-display)",
            fontSize: "0.78rem",
            fontWeight: 600,
            letterSpacing: "0.03em",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxHeight: `${heightPx - 64}px`,
          }}
        >
          {book.title}
        </span>
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.62rem",
            opacity: 0.75,
          }}
        >
          {book.year}
        </span>
      </button>
    );
  };

  return (
    <section
      className="stage-backdrop"
      style={{
        margin: "20px auto 0",
        maxWidth: "1320px",
        borderRadius: "24px",
        padding: "48px 20px 36px",
        color: "var(--ink-inverse)",
        overflow: "hidden",
        boxShadow: "0 20px 54px rgba(9, 19, 32, 0.24)",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: "920px", margin: "0 auto 38px" }}>
        <p
          style={{
            margin: "0 0 8px",
            fontSize: "0.86rem",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--ink-inverse-muted)",
            fontWeight: 600,
          }}
        >
          {t.heroEyebrow}
        </p>
        <h1
          style={{
            margin: "0 0 12px",
            fontFamily: "var(--font-display)",
            fontSize: "clamp(2.2rem, 4.5vw, 3.6rem)",
            fontWeight: 500,
            lineHeight: 1.08,
            letterSpacing: "-0.02em",
          }}
        >
          {t.heroTitle}
        </h1>
        <p
          style={{
            margin: "0 auto 10px",
            color: "rgba(249, 246, 239, 0.84)",
            fontSize: "1.02rem",
            fontFamily: "var(--font-sans)",
            maxWidth: "62ch",
          }}
        >
          {t.heroSubtitle}
        </p>
        <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--accent-gold)" }}>
          {t.heroPickBookHint}
        </p>
      </div>

      {/* Bookshelf flanking the Open-Book Spread */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: "16px",
        }}
      >
        <div
          className="bookshelf-wing"
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "6px",
          }}
        >
          {leftShelf.map((book, idx) => renderSpine(book, idx))}
        </div>

        <div style={{ flex: "1 1 720px", maxWidth: "820px", minWidth: "300px" }}>{children}</div>

        <div
          className="bookshelf-wing"
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "6px",
          }}
        >
          {rightShelf.map((book, idx) => renderSpine(book, idx + splitPoint))}
        </div>
      </div>

      {/* Mobile spine selector bar */}
      <div className="bookshelf-pills">
        {books.map((book) => {
          const active = book.id === activeBookId;
          return (
            <button
              key={book.id}
              type="button"
              onClick={() => onSelectBook(book.id)}
              style={{
                padding: "5px 12px",
                borderRadius: "999px",
                border: active
                  ? "1px solid var(--accent-gold)"
                  : "1px solid rgba(255,255,255,0.18)",
                background: active ? "rgba(255,214,111,0.16)" : "rgba(255,255,255,0.06)",
                color: active ? "var(--accent-gold)" : "var(--ink-inverse-muted)",
                fontSize: "0.78rem",
                fontWeight: active ? 600 : 500,
              }}
            >
              {book.title}
            </button>
          );
        })}
      </div>
    </section>
  );
};
