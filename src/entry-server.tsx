// Entrada SSR (fase 2 SEO/IA): postbuild llama render() e inyecta el markup en #root.
// renderToString NO ejecuta useEffect → el HTML es exactamente lo que hydrateRoot espera.
import { renderToString } from "react-dom/server";
import App from "./App";

export function render(): string {
  return renderToString(<App />);
}
