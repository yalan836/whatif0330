import { runRegression } from "./runRegression";

const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";

runRegression(baseUrl)
  .then(() => {
    console.log("Regression test completed.");
  })
  .catch((error) => {
    console.error("Regression test failed:", error);
    process.exit(1);
  });
