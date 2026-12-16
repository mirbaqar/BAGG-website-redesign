import coyote from "@/assets/course-coyote.png.asset.json";
import delMonte from "@/assets/course-del-monte.png.asset.json";
import poppyHills from "@/assets/course-poppy-hills.png.asset.json";
import poppyRidge from "@/assets/course-poppy-ridge.png.asset.json";
import presidio from "@/assets/course-presidio.png.asset.json";
import sanJuanOaks from "@/assets/course-san-juan-oaks.png.asset.json";
import silverado from "@/assets/course-silverado.png.asset.json";
import villages from "@/assets/course-the-villages.png.asset.json";
import wente from "@/assets/course-wente.png.asset.json";
import yochaDehe from "@/assets/course-yocha-dehe.png.asset.json";

/** Words that identify a course in the name organizers type, and that course's logo. */
const COURSE_LOGOS: readonly { match: string; url: string }[] = [
  { match: "san juan oaks", url: sanJuanOaks.url },
  { match: "silverado", url: silverado.url },
  { match: "villages", url: villages.url },
  { match: "presidio", url: presidio.url },
  { match: "poppy hills", url: poppyHills.url },
  { match: "poppy ridge", url: poppyRidge.url },
  { match: "coyote", url: coyote.url },
  { match: "del monte", url: delMonte.url },
  { match: "wente", url: wente.url },
  { match: "yocha", url: yochaDehe.url },
];

/** The logo for a course name such as "Poppy Hills GC", or null when we have none. */
export function courseLogo(course: string): string | null {
  const name = course.toLowerCase().replace(/[^a-z]+/g, " ");
  const compact = name.replace(/ /g, "");
  return COURSE_LOGOS.find((c) => name.includes(c.match) || compact.includes(c.match.replace(/ /g, "")))?.url ?? null;
}
