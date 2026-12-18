// What the home page needs from the cv collection (src/content.config.ts).
import { getEntry } from "astro:content";
import { CvFrontMatterSchema, type CvFrontMatter } from "@repo/contracts";

/** The CV, its roles newest first, or `undefined` when there is no cv.md. */
export const theCv = async (): Promise<CvFrontMatter | undefined> => {
  const item = await getEntry("cv", "cv");
  return item === undefined ? undefined : CvFrontMatterSchema.parse(item.data);
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** A YYYY-MM month written out, such as "Jan 2025". */
export const shownMonth = (month: string): string => {
  const [year = "", number = ""] = month.split("-");
  return `${MONTHS[Number(number) - 1] ?? number} ${year}`;
};
