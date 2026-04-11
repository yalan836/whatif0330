import { runDriftBenchmark } from "./runDriftBenchmark";

const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";

runDriftBenchmark(baseUrl)
  .then(() => {
    console.log("Drift benchmark completed.");
  })
  .catch((error) => {
    console.error("Drift benchmark failed:", error);
    process.exit(1);
  });
