import { describeGpuCpuComparison } from "../../helper/gpuCpuComparison";
import { getNodeTestGpu } from "../../helper/nodeTestGpu";

describeGpuCpuComparison("Node.js, Dawn", await getNodeTestGpu());
