import { getBrowserTestGpu } from "../../helper/browserTestGpu";
import { describeGpuRunLifetime } from "../../helper/gpuRunLifetime";

describeGpuRunLifetime("browser", await getBrowserTestGpu());
