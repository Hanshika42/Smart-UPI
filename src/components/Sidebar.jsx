import { NavLink } from "react-router-dom";
import {
  Home, Wallet, Users, Globe,
  Target, PiggyBank, History, Settings
} from "lucide-react";

const links = [
  { name: "Home", path: "/", icon: Home },
  { name: "Payments", path: "/payments", icon: Wallet },
  { name: "Split Bills", path: "/split-bills", icon: Users },
  { name: "International", path: "/international", icon: Globe },
  { name: "Savings", path: "/savings", icon: Target },
  { name: "Emergency Fund", path: "/emergency-fund", icon: PiggyBank },
  { name: "History", path: "/history", icon: History },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <h2>Smart<span>UPI</span></h2>

      <nav>
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            <Icon size={18} />
            {name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
