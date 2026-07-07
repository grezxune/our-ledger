import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { CurrencyInputField } from "@/components/ui/currency-input-field";

describe("currency input field integration", () => {
  it("renders formatted currency defaults and placeholders", () => {
    const html = renderToStaticMarkup(
      <CurrencyInputField defaultValue="1234.5" label="Amount" name="amount" placeholder="0.00" required />,
    );

    expect(html).toContain("name=\"amount\"");
    expect(html).toContain("$1,234.50");
    expect(html).toContain("$0.00");
  });
});
