import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SignInForm } from "@/app/signin/signin-form";

describe("sign in form", () => {
  it("renders industry-standard Google sign-in CTA and developer fallback", () => {
    const html = renderToStaticMarkup(<SignInForm />);

    expect(html).toContain("Continue with Google");
    expect(html).toContain('aria-label="Continue with Google sign in"');
    // Google brand mark must render alongside the CTA label.
    expect(html).toContain("#4285F4");
    expect(html).toContain("Developer access");
    expect(html).toContain("Dev Passphrase");
  });
});
