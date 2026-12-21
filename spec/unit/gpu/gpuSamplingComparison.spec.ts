import { describeGpuSamplingComparison } from "../../helper/gpuCpuComparison";
import { getNodeTestGpu } from "../../helper/nodeTestGpu";

describeGpuSamplingComparison("Node.js, Dawn", await getNodeTestGpu());
