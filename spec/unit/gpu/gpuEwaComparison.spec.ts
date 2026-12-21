import { describeGpuEwaComparison } from "../../helper/gpuEwaComparison";
import { getNodeTestGpu } from "../../helper/nodeTestGpu";

describeGpuEwaComparison("Node.js, Dawn", await getNodeTestGpu());
