import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "../../App";
import { I18nProvider } from "../../i18n/I18nContext";

beforeEach(() => {
  window.localStorage.clear();
});

function renderApp() {
  return render(
    <I18nProvider>
      <App />
    </I18nProvider>,
  );
}

describe("Ebookcraft App", () => {
  it("switches active book when clicking a bookshelf spine and seeks when clicking a word", async () => {
    const user = userEvent.setup();
    renderApp();

    expect(
      screen.getByRole("heading", { name: "A Scandal in Bohemia" }),
    ).toBeInTheDocument();

    const treasureBtn = screen.getByRole("button", {
      name: /Open Treasure Island by Robert Louis Stevenson/i,
    });
    await user.click(treasureBtn);

    expect(
      screen.getByRole("heading", { name: "Treasure Island" }),
    ).toBeInTheDocument();

    const wordBtn = screen.getByRole("button", { name: "plodding" });
    await user.click(wordBtn);
    expect(screen.getByText("PLAYING NOW")).toBeInTheDocument();
  });

  it("supports i18n switching, catalog search, and Studio manuscript conversion", async () => {
    const user = userEvent.setup();
    renderApp();

    // Switch language to Portuguese (pt-BR)
    const langSelect = screen.getByLabelText("Language");
    await user.selectOptions(langSelect, "pt-BR");
    expect(screen.getByText("Audiolivros vivos em código aberto")).toBeInTheDocument();

    // Navigate to Catalog and filter
    await user.click(screen.getByRole("button", { name: "Ouvir" }));
    const searchInput = screen.getByLabelText("Buscar por título ou autor...");
    await user.type(searchInput, "Machado");
    expect(screen.getByText("Dom Casmurro")).toBeInTheDocument();
    expect(screen.queryByText("Frankenstein")).not.toBeInTheDocument();

    // Navigate to Studio, parse manuscript, and send back to Open-Book Reader
    await user.click(screen.getByRole("button", { name: "Estúdio" }));
    await user.click(screen.getByRole("button", { name: "Processar e Segmentar" }));
    expect(screen.getByRole("button", { name: /Exportar WebVTT/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Testar no Leitor Aberto" }));
    expect(
      screen.getByRole("heading", { name: "Midnight at the Observatory" }),
    ).toBeInTheDocument();
  });
});
