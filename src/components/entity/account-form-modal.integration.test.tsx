import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AccountFormModal } from "@/components/entity/account-form-modal";

describe("account form modal", () => {
  it("renders edit defaults and keeps institution add option available", () => {
    const html = renderToStaticMarkup(
      <AccountFormModal
        createInstitutionAction={async () => ({ id: "inst_2", name: "Credit Union" })}
        entityCurrency="USD"
        initialValues={{
          name: "Primary Checking",
          currency: "USD",
          purpose: "income",
          institutionId: "inst_1",
        }}
        institutions={[{ id: "inst_1", name: "Bank" }]}
        onClose={() => {}}
        onInstitutionCreated={() => {}}
        open
        submitAction={async () => {}}
        submitLabel="Save Changes"
        title="Edit Account"
      />,
    );

    expect(html).toContain("Edit Account");
    expect(html).toContain("Primary Checking");
    expect(html).toContain("Account Purpose");
    expect(html).toContain("Income account");
    expect(html).toContain("Add Institution");
    expect(html).not.toContain('aria-label="Add institution"');
  });
});
