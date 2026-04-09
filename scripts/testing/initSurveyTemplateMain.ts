import { initSurveyTemplate } from "./initSurveyTemplate";

try {
  const count = initSurveyTemplate();
  console.log(`Survey template initialized with ${count} rows.`);
} catch (error) {
  console.error("Survey template init failed:", error);
  process.exit(1);
}
