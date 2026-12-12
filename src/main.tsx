import { createRoot } from "react-dom/client";
import { App } from "./App";
import type { Simulate } from "./contract";
import "./ui/style.css";

const engines = import.meta.glob<{ simulate: Simulate }>("./engine/index.ts", {
  eager: true,
});
createRoot(document.getElementById("root")!).render(
  <App engine={engines["./engine/index.ts"]?.simulate} />,
);
