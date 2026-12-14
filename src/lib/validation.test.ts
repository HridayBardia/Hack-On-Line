import { describe, expect, it } from "vitest";
import { splitPhone } from "./countries";
import { profileSchema } from "./validation";

const form = {
  fullName: "Asha Rao",
  phoneCode: "+91",
  phone: "98765 43210",
  college: "Example College",
  branch: "Computer Science",
  status: "student",
  studyYear: "2",
  gradYear: "2028",
  github: "",
};

const errors = (changes: Partial<typeof form>) => {
  const result = profileSchema.safeParse({ ...form, ...changes });
  return result.success ? [] : result.error.issues.map((i) => i.path[0]);
};

describe("registration details", () => {
  it("stores the country code and number together", () => {
    expect(profileSchema.parse(form).phone).toBe("+919876543210");
    expect(profileSchema.parse({ ...form, phoneCode: "+44", phone: "7911 123456" }).phone).toBe("+447911123456");
    expect(profileSchema.parse({ ...form, phone: "09876543210" }).phone).toBe("+919876543210");
  });

  it("uses a number typed with its own code as it is", () => {
    expect(profileSchema.parse({ ...form, phone: "+1 (415) 555-0100" }).phone).toBe("+14155550100");
  });

  it("rejects a wrong number", () => {
    expect(errors({ phone: "12345" })).toEqual(["phone"]);
    expect(errors({ phone: "98765abcde" })).toEqual(["phone"]);
  });

  it("requires college, branch and year", () => {
    expect(errors({ college: " " })).toEqual(["college"]);
    expect(errors({ branch: "" })).toEqual(["branch"]);
    expect(errors({ studyYear: "" })).toEqual(["studyYear"]);
  });

  it("splits a stored number back into the two fields", () => {
    expect(splitPhone("+919876543210")).toEqual({ code: "+91", number: "9876543210" });
    expect(splitPhone("+8801712345678")).toEqual({ code: "+880", number: "1712345678" });
    expect(splitPhone("919876543210")).toEqual({ code: "+91", number: "9876543210" });
    expect(splitPhone("9876543210")).toEqual({ code: "+91", number: "9876543210" });
  });
});
