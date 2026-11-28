import { describe, expect, it } from "vitest";
import { splitCode } from "./title";

describe("splitCode", () => {
    it("keeps a plain title as one run", () => {
        expect(splitCode("buy milk")).toEqual([{ text: "buy milk", code: false }]);
    });

    it("splits out one code span", () => {
        expect(splitCode("fix `adam` build")).toEqual([
            { text: "fix ", code: false },
            { text: "adam", code: true },
            { text: " build", code: false },
        ]);
    });

    it("splits out several code spans", () => {
        expect(splitCode("`a` and `b`")).toEqual([
            { text: "a", code: true },
            { text: " and ", code: false },
            { text: "b", code: true },
        ]);
    });

    it("leaves an unpaired backtick in the plain text", () => {
        expect(splitCode("`a` and `b")).toEqual([
            { text: "a", code: true },
            { text: " and `b", code: false },
        ]);
        expect(splitCode("it`s")).toEqual([{ text: "it`s", code: false }]);
    });

    it("drops an empty code span", () => {
        expect(splitCode("a `` b")).toEqual([
            { text: "a ", code: false },
            { text: " b", code: false },
        ]);
    });
});
