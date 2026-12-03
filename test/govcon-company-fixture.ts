import type { GovconCompany } from "@/lib/govcon-company";

/** An obviously fake, complete config for tests and the screenshot run only. Never the real facts. */
export const FILLED: GovconCompany = {
  legalName: "REALTYLT LLC",
  uei: "TESTTESTTEST",
  cage: "TEST0",
  naics: ["561720", "561730"],
  smallUnder: ["561720"],
  samActiveUntil: "2099-01-31",
  pointOfContact: { name: "Test Person", title: "Test Title" },
  email: "test@example.com",
  phone: "(000) 000-0000",
  address: { street: "1 Test Street", locality: "Testville", region: "NY", postalCode: "00000" },
  subPaymentTerms: null,
};
