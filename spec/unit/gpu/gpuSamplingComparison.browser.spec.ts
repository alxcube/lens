import { getBrowserTestGpu } from "../../helper/browserTestGpu";
import { describeGpuSamplingComparison } from "../../helper/gpuCpuComparison";

// A subset: SwiftShader is slow.
describeGpuSamplingComparison("browser", await getBrowserTestGpu(), true);
