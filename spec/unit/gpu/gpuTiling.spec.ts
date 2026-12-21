import { getNodeTestGpu } from "../../helper/nodeTestGpu";
import { describeGpuTiling } from "../../helper/gpuTiling";

describeGpuTiling("Node.js, Dawn", await getNodeTestGpu());
