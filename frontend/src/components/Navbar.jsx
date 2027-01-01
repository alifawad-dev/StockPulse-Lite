import { Menu, CalendarDays } from "lucide-react";
import { useLocation } from "react-router-dom";

const titles = {
  "/": {
    title: "Sales Overview",
    subtitle: "Retail performance across all markets",
  },

  "/products": {
    title: "Product Analytics",
    subtitle: "Explore product performance and sales volume",
  },

  "/customers": {
    title: "Customer Analytics",
    subtitle: "Understand customer purchasing behavior",
  },

  "/countries": {
    title: "Market Intelligence",
    subtitle: "Explore geographical sales performance",
  },

  "/transactions": {
    title: "Transactions",
    subtitle: "Search and explore retail transactions",
  },

  "/prediction": {
    title: "AI Predictions",
    subtitle: "Estimate future product revenue",
  },

  "/chatbot": {
    title: "AI Assistant",
    subtitle: "Your intelligent retail assistant",
  },
};

function Navbar({ onMenuClick }) {

  const location = useLocation();

  const page = titles[location.pathname] || titles["/"];

  return (
    <header className="flex items-center
      justify-between px-5 md:px-8 pt-7 pb-2">

      <div className="flex items-center gap-4">

        <button
          onClick={onMenuClick}
          className="lg:hidden text-white"
          aria-label="Open menu"
        >
          <Menu size={25} />
        </button>

        <div>

          <h1 className="text-2xl md:text-4xl
            font-extrabold text-white tracking-tight">

            {page.title}

          </h1>

          <p className="text-sm text-slate-400 mt-2">
            {page.subtitle}
          </p>

        </div>

      </div>

      <div className="hidden md:flex items-center gap-3
        border border-blue-500/40 px-5 py-3
        bg-blue-950/20 rounded-xl">

        <CalendarDays
          size={19}
          className="text-cyan-400"
        />

        <span className="text-sm text-slate-200">
          Historical Analytics
        </span>

      </div>

    </header>
  );
}

export default Navbar;