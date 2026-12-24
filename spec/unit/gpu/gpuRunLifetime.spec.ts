import { getNodeTestGpu } from "../../helper/nodeTestGpu";
import { describeGpuRunLifetime } from "../../helper/gpuRunLifetime";

describeGpuRunLifetime("Node.js, Dawn", await getNodeTestGpu());
