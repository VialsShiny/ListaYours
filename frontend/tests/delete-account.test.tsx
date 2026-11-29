import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DeleteAccountField } from "@/components/account/DeleteAccountDialog";

const noop = () => {};

describe("DeleteAccountField", () => {
  it("asks for the current password, required and capped like the API", () => {
    const html = renderToStaticMarkup(
      <DeleteAccountField password="" error={null} onChange={noop} />,
    );
    expect(html).toContain('type="password"');
    expect(html).toContain('autoComplete="current-password"');
    expect(html).toMatch(/<input[^>]*required/);
    expect(html).toContain('maxLength="72"');
    expect(html).not.toContain("aria-invalid");
  });

  it("ties the error to the field", () => {
    const html = renderToStaticMarkup(
      <DeleteAccountField password="x" error="Mot de passe actuel incorrect." onChange={noop} />,
    );
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="delete-password-error"');
    expect(html).toContain('role="alert"');
    expect(html).toContain("Mot de passe actuel incorrect.");
  });
});
