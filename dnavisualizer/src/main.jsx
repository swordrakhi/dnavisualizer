import { createRoot } from "react-dom/client"
import './index.css'
import Index from "./Index"
import { StrictMode } from "react"
const root = createRoot(document.getElementById("root"))
root.render(<StrictMode>
<Index /></StrictMode>)