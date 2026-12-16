import React from "react";
import ReactDOM from "react-dom/client";
import { MotionConfig } from "framer-motion";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono";
import "./index.css";
import App from "./App";
import { ProfileProvider } from "./store/profile";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {/* reducedMotion="user": respeta la preferencia del sistema de reducir animaciones */}
    <MotionConfig reducedMotion="user">
      <ProfileProvider>
        <App />
      </ProfileProvider>
    </MotionConfig>
  </React.StrictMode>,
);
