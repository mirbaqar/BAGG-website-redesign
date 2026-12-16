import { describe, expect, it } from "vitest";

import { courseLogo } from "@/lib/courses";

describe("course logos", () => {
  it("finds a logo however the course name is written", () => {
    expect(courseLogo("Poppy Hills GC")).toContain("course-poppy-hills");
    expect(courseLogo("PoppyRidge")).toContain("course-poppy-ridge");
    expect(courseLogo("Coyote Creek GC (Tournament)")).toContain("course-coyote");
    expect(courseLogo("Silverado Resort – North")).toContain("course-silverado");
    expect(courseLogo("Del Monte GC")).toContain("course-del-monte");
    expect(courseLogo("DelMonte Golf Course")).toContain("course-del-monte");
  });

  it("has no logo for a course we have not collected or an empty name", () => {
    expect(courseLogo("Unknown Golf Course")).toBeNull();
    expect(courseLogo("")).toBeNull();
  });
});
