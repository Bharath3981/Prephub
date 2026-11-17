import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Account from "./pages/Account";
import Home from "./pages/Home";
import HomeOne from "./pages/HomeOne";
import HomeTwo from "./pages/HomeTwo";
import NotFound from "./pages/NotFound";
import Users from "./pages/Users";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* every page shares the banner, the content area and the footer */}
        <Route element={<Layout />}>
          {/* public pages */}
          <Route index element={<Home />} />
          <Route path="home-one" element={<HomeOne />} />
          <Route path="home-two" element={<HomeTwo />} />

          {/* these two will be protected once login exists; for now they are open */}
          <Route path="account" element={<Account />} />
          <Route path="users" element={<Users />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
