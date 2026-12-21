import { getBrowserTestGpu } from "../../helper/browserTestGpu";
import { describeGpuCpuComparison } from "../../helper/gpuCpuComparison";

describeGpuCpuComparison("browser", await getBrowserTestGpu());
