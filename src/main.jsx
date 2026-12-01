import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/ui.css";
import "./styles/brand.css";
import "./styles/landing.css";
import "./styles/auth.css";
import "./styles/store.css";
import "./styles/onboarding.css";
import "./styles/panel.css";
import "./styles/preview.css";
import "./styles/charts.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
