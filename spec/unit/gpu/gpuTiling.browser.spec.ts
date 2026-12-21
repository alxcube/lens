import { getBrowserTestGpu } from "../../helper/browserTestGpu";
import { describeGpuTiling } from "../../helper/gpuTiling";

// SwiftShader is slow: a subset of the Node.js cases.
describeGpuTiling("browser", await getBrowserTestGpu(), true);
