import { getBrowserTestGpu } from "../../helper/browserTestGpu";
import { describeGpuGrid } from "../../helper/gpuGrid";

describeGpuGrid("browser", await getBrowserTestGpu());
