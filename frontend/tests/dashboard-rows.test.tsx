import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CategoryRow } from "@/components/dashboard/CategoryRow";
import { GiftRow } from "@/components/dashboard/GiftRow";
import type { OwnerGift } from "@/lib/types";

const gift: OwnerGift = {
  id: 7,
  category_id: 1,
  name: "Moniteur AOC 27 pouces 280 Hz",
  description: null,
  image_url: "https://cdn.example/monitor.jpg",
  price: "249.90",
  old_price: null,
  currency: "EUR",
  purchase_url: null,
  position: 0,
  is_visible: true,
  created_at: "2026-11-01T10:00:00Z",
  updated_at: "2026-11-01T10:00:00Z",
};

const noop = () => {};

describe("compact dashboard rows", () => {
  it("renders a category on one line with its handle, index, name, count and menu", () => {
    const html = renderToStaticMarkup(
      <CategoryRow
        category={{ id: 1, name: "Maison et cuisine", position: 0 }}
        index={0}
        count={3}
        busy={false}
        onRename={async () => true}
        onConfirmDelete={noop}
      />,
    );
    expect(html).toContain('aria-label="Réordonner Maison et cuisine"');
    expect(html).toContain('class="index-tag w-7 shrink-0 text-[14px]">#01<');
    expect(html).toContain('truncate text-[16px] md:text-lead">Maison et cuisine<');
    expect(html).toContain(">3 cadeaux<");
    expect(html).toContain('aria-label="Actions pour Maison et cuisine"');
    expect(html).not.toContain(">Renommer<");
    expect(html).not.toContain("hold");
  });

  it("renders a gift with a 40 px safe thumbnail, one-line title, price · category and toggle", () => {
    const html = renderToStaticMarkup(
      <GiftRow
        gift={gift}
        categoryName="Bureau"
        busy={false}
        onEdit={noop}
        onToggleVisibility={noop}
        onConfirmDelete={noop}
      />,
    );
    expect(html).toContain('class="thumb thumb-sm"');
    expect(html).toContain('src="https://cdn.example/monitor.jpg"');
    expect(html).toContain('truncate text-[16px] md:text-lead">Moniteur AOC 27 pouces 280 Hz<');
    expect(html).toMatch(/249,90\s?€ · Bureau</);
    expect(html).toContain('role="switch"');
    expect(html).toContain('aria-label="Actions pour Moniteur AOC 27 pouces 280 Hz"');
    expect(html).not.toContain(">Modifier<");
  });

  it("drops an unsafe image URL", () => {
    const html = renderToStaticMarkup(
      <GiftRow
        gift={{ ...gift, image_url: "javascript:alert(1)" }}
        categoryName="Bureau"
        busy={false}
        onEdit={noop}
        onToggleVisibility={noop}
        onConfirmDelete={noop}
      />,
    );
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("<img");
  });
});
