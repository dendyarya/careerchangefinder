import { describe, expect, it } from "vitest";
import { TEST_CARDS } from "@/lib/testCards";
import { TESTS } from "../styleTests";
import { TYPE_TEST } from "../typeTest";
import { APT } from "../aptitude";

describe("test share cards", () => {
  it("question counts match the test data", () => {
    for (const t of Object.values(TESTS)) expect(TEST_CARDS[`/${t.slug}`]?.questions).toBe(t.items.length);
    expect(TEST_CARDS[`/${TYPE_TEST.slug}`]?.questions).toBe(TYPE_TEST.items.length);
    for (const t of Object.values(APT)) expect(TEST_CARDS[`/${t.slug}`]?.questions).toBe(t.questions.length);
  });
});
