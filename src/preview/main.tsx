import { createRoot } from "react-dom/client";
import App from "./App";
import RenderPage from "./RenderPage";
import RenderSourcePage from "./RenderSourcePage";

const renderMatch = location.pathname.match(/^\/render\/([\w-]+)/);
const renderSrcMatch = location.pathname.match(/^\/render-src\/([\w-]+)/);

const root = createRoot(document.getElementById("root")!);
root.render(
  renderMatch ? (
    <RenderPage id={renderMatch[1]} />
  ) : renderSrcMatch ? (
    <RenderSourcePage id={renderSrcMatch[1]} />
  ) : (
    <App />
  ),
);
