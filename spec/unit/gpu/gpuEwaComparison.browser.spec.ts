import { getBrowserTestGpu } from "../../helper/browserTestGpu";
import { describeGpuEwaComparison } from "../../helper/gpuEwaComparison";

// SwiftShader is slow: a subset of the Node.js cases.
describeGpuEwaComparison("browser", await getBrowserTestGpu(), true);
