import { useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Countries from "./pages/Countries";
import Transactions from "./pages/Transactions";
import Prediction from "./pages/Prediction";
import Chatbot from "./pages/Chatbot";


function App() {

  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (

    <BrowserRouter>

      <div className="min-h-screen">

        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="lg:ml-64">

          <Navbar
            onMenuClick={() => setSidebarOpen(true)}
          />

          <main className="p-4 md:p-8">

            <Routes>

              <Route
                path="/"
                element={<Dashboard />}
              />

              <Route
                path="/products"
                element={<Products />}
              />

              <Route
                path="/customers"
                element={<Customers />}
              />

              <Route
                path="/countries"
                element={<Countries />}
              />

              <Route
                path="/transactions"
                element={<Transactions />}
              />

              <Route
                path="/prediction"
                element={<Prediction />}
              />

              <Route
                path="/chatbot"
                element={<Chatbot />}
              />

              <Route
                path="*"
                element={<Navigate to="/" replace />}
              />

            </Routes>

          </main>

        </div>

      </div>

    </BrowserRouter>

  );
}

export default App;