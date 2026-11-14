import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";
import Layout from "./components/Layout";
import Account from "./pages/Account";
import Home from "./pages/Home";
import HomeOne from "./pages/HomeOne";
import HomeTwo from "./pages/HomeTwo";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Register from "./pages/Register";
import Users from "./pages/Users";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* every page shares the banner, the content area and the footer */}
          <Route element={<Layout />}>
            {/* public routes */}
            <Route index element={<Home />} />
            <Route path="home-one" element={<HomeOne />} />
            <Route path="home-two" element={<HomeTwo />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />

            {/* private routes: only after login */}
            <Route element={<ProtectedRoute />}>
              <Route path="account" element={<Account />} />
              <Route path="users" element={<Users />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
