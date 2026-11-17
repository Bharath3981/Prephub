import { NavLink, Outlet } from "react-router-dom";
import ProfileMenu from "./ProfileMenu";

// The frame of every page: a banner with the menu on top, the page in the middle, a small footer at the bottom.
export default function Layout() {
  return (
    <div className="shell">
      <header className="banner">
        <div className="banner-inner">
          <span className="brand">OAuth 2.0 Demo</span>
          <nav className="menu">
            {/* `end` makes "/" active only on the home page itself, not on every page */}
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/home-one">Home One</NavLink>
            <NavLink to="/home-two">Home Two</NavLink>
            <NavLink to="/users">Users</NavLink>
          </nav>
          <ProfileMenu />
        </div>
      </header>

      <main className="content">
        <Outlet />
      </main>

      <footer className="footer">OAuth 2.0 example</footer>
    </div>
  );
}
