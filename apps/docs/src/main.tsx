import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Root } from "./root.tsx"
import { installRouter } from "./router.ts"
import "./styles.css"

installRouter()
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
