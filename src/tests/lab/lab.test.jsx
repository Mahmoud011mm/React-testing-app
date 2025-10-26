import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import HeroesFromAPI from "./Heroes.jsx";
import { formatPrice } from "./formatPrice.js";
import server from "../../mocks/server.js";
import { http, HttpResponse } from "msw";

beforeAll(() => server.listen());
afterAll(() => server.close());

// ----------- HeroesFromAPI--------------
describe("HeroesFromAPI component", () => {
  it('should render "No heroes available" when API returns empty list', async () => {
    render(<HeroesFromAPI />);
    waitFor(() => {
      expect(screen.getByText(/no heroes available/i)).toBeInTheDocument();
    });
  });

  it("should render heroes fetched from API", async () => {
    server.use(
      http.get("http://localhost:3000/heroes", () => {
        return HttpResponse.json([
          { id: 1, name: "Superman", strength: 90 },
          { id: 2, name: "Batman", strength: 85 },
        ]);
      })
    );

    render(<HeroesFromAPI />);

    await waitFor(() => {
      expect(
        screen.queryByText(/no heroes available/i)
      ).not.toBeInTheDocument();
      const listItems = screen.getAllByRole("listitem");
      expect(listItems).toHaveLength(2);
      expect(listItems[0].textContent).toMatch(/Superman/);
    });
  });
});

// ----------- formatPrice---------------
describe("formatPrice function", () => {
  it("should return formatted number with default currency and 2 decimals", () => {
    const result = formatPrice(1234.5);
    expect(result).toEqual("$1,234.50");
  });

  it("should return formatted number with custom currency symbol and decimals", () => {
    const result = formatPrice(1234.5678, "€", 3);
    expect(result).toEqual("€1,234.568");
  });

  it("should return empty string for invalid input", () => {
    expect(formatPrice("abc")).toEqual("");
    expect(formatPrice(NaN)).toEqual("");
  });
});
