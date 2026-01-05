import { Link, Outlet } from "react-router-dom";

export function Layout() {
  return (
    <div>
      <header style={{ padding: 16, display: "flex", gap: 12 }}>
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/members">Members</Link>
        <Link to="/projects">Projects</Link>
        <Link to="/admin">Admin</Link>
      </header>
      <main style={{ padding: 16 }}>
        <Outlet />
      </main>
    </div>
  );
}
