import { runAblation } from "./runAblation";

const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";

runAblation(baseUrl)
  .then(() => {
    console.log("Ablation test completed.");
  })
  .catch((error) => {
    console.error("Ablation test failed:", error);
    process.exit(1);
  });
