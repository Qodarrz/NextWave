import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "swiper/swiper-bundle.css";   // dari template
import "flatpickr/dist/flatpickr.css"; // dari template
import App from "./App.tsx";

// Context & Provider
import { ThemeProvider } from "./component/AdminLayout/context/ThemeContext.tsx";
import { HelmetProvider } from "react-helmet-async";
import { AppWrapper } from "./component/AdminLayout/components/common/PageMeta.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <HelmetProvider>
        <AppWrapper>
          <App />
        </AppWrapper>
      </HelmetProvider>
    </ThemeProvider>
  </StrictMode>
);
