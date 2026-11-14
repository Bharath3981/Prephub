import { NavLink, Outlet } from "react-router-dom";
import ProfileMenu from "./ProfileMenu";

interface MenuLink {
  to: string;
  label: string;
  end?: boolean; // "/" must match exactly, or it would be active on every page
}

const links: MenuLink[] = [
  { to: "/", label: "Home", end: true },
  { to: "/home-one", label: "Home One" },
  { to: "/home-two", label: "Home Two" },
  { to: "/users", label: "Users" },
];

export default function Layout() {
  return (
    <div className="shell">
      <header className="banner">
        <div className="banner-inner">
          <span className="brand">JWT Demo</span>
          <nav className="menu">
            {links.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "active" : undefined)}>
                {label}
              </NavLink>
            ))}
          </nav>
          <ProfileMenu />
        </div>
      </header>

      <main className="content">
        <Outlet />
      </main>

      <footer className="footer">JWT login example (Postgres users and sessions)</footer>
    </div>
  );
}
