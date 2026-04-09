import { runConcurrency } from "./runConcurrency";

const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";

runConcurrency(baseUrl)
  .then(() => {
    console.log("Concurrency test completed.");
  })
  .catch((error) => {
    console.error("Concurrency test failed:", error);
    process.exit(1);
  });
