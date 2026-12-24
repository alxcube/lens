import { describeGpuGrid } from "../../helper/gpuGrid";
import { getNodeTestGpu } from "../../helper/nodeTestGpu";

describeGpuGrid("Node.js", await getNodeTestGpu());
