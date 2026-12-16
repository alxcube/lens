import { relative } from "node:path";
import { rootDir } from "./lib/paths";
import { resetReport, writeReport } from "./lib/report";

/**
 * Clears the report before the run and writes report/index.html after it.
 */
export default function setup(): () => void {
  resetReport();
  return () => {
    const written = writeReport();
    if (written) {
      console.log(
        `\nCompare report: ${relative(rootDir, written.html)} (metrics table: ${relative(rootDir, written.markdown)})`
      );
    }
  };
}
