import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";
import { TourStoreProvider } from "./state/tour-store";

const root = document.getElementById("root");

if (root) {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <TourStoreProvider>
        <App />
      </TourStoreProvider>
    </React.StrictMode>
  );
}
