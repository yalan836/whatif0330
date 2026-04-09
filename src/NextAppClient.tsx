"use client";

import { StrictMode } from "react";
import App from "./App";
import { LoggingBootstrap } from "./components/LoggingBootstrap";

export function NextAppClient() {
  return (
    <StrictMode>
      <LoggingBootstrap />
      <App />
    </StrictMode>
  );
}
