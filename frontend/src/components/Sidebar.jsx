import { NavLink } from "react-router-dom";

import {
  House,
  Package,
  Users,
  Globe,
  Receipt,
  BrainCircuit,
  Sparkles,
  Activity,
  X,
} from "lucide-react";

import NeonWave from "./NeonWave";

const menu = [
  { name: "Overview", path: "/", icon: House },
  { name: "Products", path: "/products", icon: Package },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Countries", path: "/countries", icon: Globe },
  { name: "Transactions", path: "/transactions", icon: Receipt },
  { name: "AI Predictions", path: "/prediction", icon: BrainCircuit },
  { name: "AI Assistant", path: "/chatbot", icon: Sparkles },
];

function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60
          backdrop-blur-sm z-30 lg:hidden"
        />
      )}

      <aside
        className={`sidebar-dark fixed top-0 left-0
        h-screen w-64 z-40 overflow-hidden
        transition-transform duration-300
        lg:translate-x-0
        ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Logo */}

        <div className="relative z-10 px-6 pt-7 pb-6">

          <div className="flex items-center gap-2">

            <Activity
              size={35}
              className="text-cyan-400
              drop-shadow-[0_0_8px_#00cfff]"
            />

            <h1 className="text-xl font-extrabold text-white">
              StockPulse
            </h1>

            <span className="text-[10px] px-2 py-1
              rounded-lg border border-cyan-500/70
              text-cyan-400 font-bold">
              Lite
            </span>

            <button
              onClick={onClose}
              className="lg:hidden ml-auto text-white"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>

          </div>

          <p className="text-xs text-slate-400 mt-3">
            Retail Intelligence Platform
          </p>

        </div>

        <div className="mx-5 border-t border-blue-900/70" />

        {/* Navigation */}

        <nav className="relative z-10 mt-7 px-4
          space-y-2 max-h-[65vh] overflow-y-auto">

          {menu.map((item) => {

            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                onClick={onClose}
                className={({ isActive }) =>

                  `flex items-center gap-3 px-4 py-3.5
                  rounded-xl text-sm font-semibold
                  border transition-all duration-300
                  ${
                    isActive
                      ? "active-menu text-white"
                      : "border-transparent text-slate-300 hover:bg-blue-500/10 hover:text-cyan-300"
                  }`
                }
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            );

          })}

        </nav>

        {/* Animated Wave Background */}

        <div className="absolute bottom-0 left-0
          w-full h-56 opacity-70 pointer-events-none">

          <NeonWave />

        </div>

      </aside>
    </>
  );
}

export default Sidebar;