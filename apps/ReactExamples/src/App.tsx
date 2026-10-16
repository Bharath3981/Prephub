import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Dashboard } from "./Dashboard";
import { ExamplePage } from "./ExamplePage";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/examples/:id" element={<ExamplePage />} />
        <Route path="*" element={<ExamplePage />} />
      </Routes>
    </BrowserRouter>
  );
}
