import { describe, expect, it } from "vitest";
import { compareQuerySides } from "./compare-query";

describe("compareQuerySides", () => {
  it.each(["花 #compare 花火", "花#compare花火", "  花  #COMPARE  花火  "])(
    "reads %j as the sides 花 and 花火",
    (input) => {
      expect(compareQuerySides(input)).toEqual(["花", "花火"]);
    },
  );

  it("accepts two words and two kanji alike", () => {
    expect(compareQuerySides("neko #compare inu")).toEqual(["neko", "inu"]);
    expect(compareQuerySides("猫 #compare 犬")).toEqual(["猫", "犬"]);
  });

  it("is null when a side is missing or the query is ordinary", () => {
    expect(compareQuerySides("花 #compare")).toBeNull();
    expect(compareQuerySides("#compare 花")).toBeNull();
    expect(compareQuerySides("花")).toBeNull();
    expect(compareQuerySides("花 #kanji")).toBeNull();
  });
});
