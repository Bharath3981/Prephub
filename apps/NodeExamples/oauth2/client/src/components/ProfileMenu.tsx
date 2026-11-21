import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

// The profile icon at the end of the banner. Click it to open a small menu.
// Logged in: the name, Account and Logout. Not logged in: Log in.
// The button shows the person's picture when the login provider sent one (Google does), and the plain icon otherwise.
export default function ProfileMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // The address of a picture that could not be loaded (blocked, deleted, offline): then we show the icon instead of a broken
  // image. Remembering the ADDRESS, not "failed": a different picture at the next login gets its own chance.
  const [failedPicture, setFailedPicture] = useState<string | null>(null);
  const picture = user?.picture && user.picture !== failedPicture ? user.picture : null;

  // Close the menu when the user clicks anywhere else, or presses Escape.
  useEffect(() => {
    if (!open) return;
    const onMouseDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    // Go to a public page FIRST. If we logged out first while on a private page, ProtectedRoute would notice "no user" and
    // send us to /login before we could navigate home.
    navigate("/");
    await logout();
  };

  return (
    <div className="profile" ref={containerRef}>
      <button type="button" className="profile-button" aria-label="Profile menu" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {picture ? (
          // The address comes from the login provider: it is used ONLY as the source of this image (never as HTML).
          // no-referrer: the image server is not told which page of ours is being viewed. The button already has a label,
          // so the picture itself needs no text (alt="").
          <img className="profile-picture" src={picture} alt="" referrerPolicy="no-referrer" onError={() => setFailedPicture(picture)} />
        ) : (
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
          </svg>
        )}
      </button>

      {open && (
        <div className="dropdown" role="menu">
          {user ? (
            <>
              <div className="dropdown-user">{user.name}</div>
              <Link role="menuitem" to="/account" onClick={() => setOpen(false)}>
                Account
              </Link>
              <button role="menuitem" type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <Link role="menuitem" to="/login" onClick={() => setOpen(false)}>
              Log in
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
