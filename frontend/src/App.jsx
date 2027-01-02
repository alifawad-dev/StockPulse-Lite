import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Countries from "./pages/Countries";
import Transactions from "./pages/Transactions";
import Prediction from "./pages/Prediction";
import Chatbot from "./pages/Chatbot";


function App() {

  return (
    <BrowserRouter>
      <Navbar />
      <main className="workspace">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/countries" element={<Countries />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/prediction" element={<Prediction />} />
          <Route path="/chatbot" element={<Chatbot />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
