import { NavLink, useLocation } from "react-router-dom";
import { Activity } from "lucide-react";

const pages = [
  ["/", "Sales", "Monthly performance"],
  ["/products", "Products", "Product analytics"],
  ["/customers", "Customers", "Customer analytics"],
  ["/countries", "Countries", "Market intelligence"],
  ["/transactions", "Transactions", "Transactions"],
  ["/prediction", "Forecast", "Revenue forecast"],
  ["/chatbot", "AI Assistant", "AI assistant"],
];

export default function Navbar() {
  const { pathname } = useLocation();
  const title = pages.find(([path]) => path === pathname)?.[2];
  return (
    <>
      <header className="topbar">
        <NavLink to="/" className="brand"><Activity />StockPulse</NavLink>
        <nav aria-label="Main">
          {pages.map(([path, name]) => (
            <NavLink key={path} to={path} end>{name}</NavLink>
          ))}
        </nav>
      </header>
      {pathname !== "/" && <h1 className="page-title">{title}</h1>}
    </>
  );
}
