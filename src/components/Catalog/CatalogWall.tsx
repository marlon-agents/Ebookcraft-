import React, { useMemo, useState } from "react";
import { BookOpen, PenTool, Search } from "lucide-react";
import type { BookRecord } from "../../audio/types";
import { useI18n } from "../../i18n/I18nContext";
import { CoverArtwork } from "../CoverArtwork";

interface CatalogWallProps {
  books: readonly BookRecord[];
  onOpenInReader: (bookId: string) => void;
  onOpenInStudio: (book: BookRecord) => void;
}

export const CatalogWall: React.FC<CatalogWallProps> = ({
  books,
  onOpenInReader,
  onOpenInStudio,
}) => {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [genreFilter, setGenreFilter] = useState("all");
  const [langFilter, setLangFilter] = useState("all");

  const genres = useMemo(
    () => Array.from(new Set(books.map((b) => b.genre))),
    [books],
  );
  const languages = useMemo(
    () => Array.from(new Set(books.map((b) => b.language))),
    [books],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((book) => {
      if (genreFilter !== "all" && book.genre !== genreFilter) return false;
      if (langFilter !== "all" && book.language !== langFilter) return false;
      if (
        q &&
        !book.title.toLowerCase().includes(q) &&
        !book.author.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [books, query, genreFilter, langFilter]);

  return (
    <section className="container" style={{ paddingTop: "36px" }}>
      <div style={{ marginBottom: "24px" }}>
        <p
          style={{
            margin: "0 0 6px",
            fontFamily: "var(--font-mono)",
            fontSize: "0.78rem",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: "var(--accent-amber)",
            fontWeight: 600,
          }}
        >
          {t.catalogBannerEyebrow}
        </p>
        <h1
          style={{
            margin: 0,
            fontFamily: "var(--font-display)",
            fontSize: "2.2rem",
            fontWeight: 500,
          }}
        >
          {t.catalogBannerTitle}
        </h1>
      </div>

      {/* Filters */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "24px",
        }}
      >
        <label
          style={{
            flex: "1 1 260px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 14px",
            borderRadius: "999px",
            border: "1px solid var(--border-paper)",
            background: "#FFFFFF",
          }}
        >
          <Search size={16} color="var(--ink-muted)" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.catalogSearchPlaceholder}
            aria-label={t.catalogSearchPlaceholder}
            style={{
              border: "none",
              outline: "none",
              width: "100%",
              background: "transparent",
            }}
          />
        </label>

        <select
          aria-label="Filter by genre"
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value)}
          className="pill-btn"
        >
          <option value="all">{t.catalogAllGenres}</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by language"
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          className="pill-btn"
        >
          <option value="all">{t.catalogAllLanguages}</option>
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: "20px",
        }}
      >
        {filtered.map((book) => (
          <article
            key={book.id}
            className="paper-surface"
            style={{
              borderRadius: "16px",
              border: "1px solid var(--border-paper)",
              padding: "16px",
              boxShadow: "var(--shadow-card)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "12px",
            }}
          >
            <div>
              <CoverArtwork
                title={book.title}
                author={book.author}
                year={book.year}
                chapterLabel={book.chapters[0]?.title}
                palette={book.coverPalette}
              />
              <div
                style={{
                  marginTop: "12px",
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  color: "var(--ink-muted)",
                }}
              >
                <span>{book.genre}</span>
                <span>{book.language.toUpperCase()}</span>
              </div>
              <h2
                style={{
                  margin: "6px 0 2px",
                  fontFamily: "var(--font-display)",
                  fontSize: "1.22rem",
                }}
              >
                {book.title}
              </h2>
              <p style={{ margin: "0 0 8px", fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
                {book.author} ({book.year})
              </p>
              <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
                {book.synopsis}
              </p>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                className="pill-btn pill-btn--primary"
                onClick={() => onOpenInReader(book.id)}
                style={{ flex: 1, justifyContent: "center", fontSize: "0.82rem", padding: "7px 10px" }}
              >
                <BookOpen size={14} />
                <span>{t.catalogOpenReader}</span>
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() => onOpenInStudio(book)}
                style={{ fontSize: "0.82rem", padding: "7px 10px" }}
                title={t.catalogOpenStudio}
              >
                <PenTool size={14} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
