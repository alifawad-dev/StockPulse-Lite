import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  TrendingUp,
  TrendingDown,
  Search,
  Trophy,
  PoundSterling,
  Package,
} from "lucide-react";

import api from "../services/api";


function Products() {

  const [topProducts, setTopProducts] = useState([]);
  const [lowProducts, setLowProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {

    async function fetchProducts() {

      try {

        const [top, low] = await Promise.all([
          api.get("/top-products"),
          api.get("/low-products"),
        ]);

        setTopProducts(top.data);
        setLowProducts(low.data);

      } catch {

        setError("Unable to load product analytics.");

      } finally {

        setLoading(false);

      }
    }

    fetchProducts();

  }, []);


  function currency(value) {

    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
    }).format(value);

  }


  const highestProduct = topProducts[0];

  const totalRevenue = topProducts.reduce(
    (sum, product) => sum + product.net_revenue,
    0
  );


  const filteredProducts = topProducts.filter(
    (product) =>
      product.description.toLowerCase().includes(
        search.toLowerCase()
      ) ||
      product.stock_code.toLowerCase().includes(
        search.toLowerCase()
      )
  );


  const tooltipStyle = {
    backgroundColor: "#07162e",
    border: "1px solid #24518b",
    borderRadius: "12px",
    color: "#ffffff",
  };


  if (loading) {

    return (
      <div className="space-y-5">

        <div className="grid md:grid-cols-3 gap-5">

          {[1, 2, 3].map((item) => (

            <div
              key={item}
              className="glass-card h-40 animate-pulse"
            />

          ))}

        </div>

        <div className="glass-card h-96 animate-pulse" />

      </div>
    );

  }


  if (error) {

    return (
      <div className="bg-red-500/10 border
        border-red-500/30 text-red-300 p-5 rounded-xl">

        {error}

      </div>
    );

  }


  return (

    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1
        md:grid-cols-3 gap-5">

        <div className="glass-card p-6">

          <Trophy
            size={28}
            className="text-amber-400 mb-4
              drop-shadow-[0_0_8px_#f59e0b]"
          />

          <p className="text-sm text-slate-400">
            Highest Revenue Product
          </p>

          <h2 className="text-lg font-bold
            text-white mt-2">

            {highestProduct?.description || "No data"}

          </h2>

          <p className="text-amber-400 text-sm mt-2">

            {highestProduct &&
              currency(highestProduct.net_revenue)}

          </p>

        </div>


        <div className="glass-card p-6">

          <PoundSterling
            size={28}
            className="text-cyan-400 mb-4
              drop-shadow-[0_0_8px_#00cfff]"
          />

          <p className="text-sm text-slate-400">
            Top 10 Net Revenue
          </p>

          <h2 className="text-2xl font-extrabold
            text-white mt-2">

            {currency(totalRevenue)}

          </h2>

          <div className="mt-5 h-[2px]
            bg-gradient-to-r from-cyan-400
            via-blue-500 to-purple-500" />

        </div>


        <div className="glass-card p-6">

          <TrendingDown
            size={28}
            className="text-rose-400 mb-4
              drop-shadow-[0_0_8px_#f43f5e]"
          />

          <p className="text-sm text-slate-400">
            Slow-Moving Products Shown
          </p>

          <h2 className="text-2xl font-extrabold
            text-white mt-2">

            {lowProducts.length}

          </h2>

          <p className="text-xs text-rose-400 mt-3">
            Inventory review recommended
          </p>

        </div>

      </div>


      {/* PRODUCT REVENUE CHART */}

      <div className="glass-card p-6">

        <div className="flex items-center gap-3 mb-6">

          <TrendingUp
            size={24}
            className="text-cyan-400"
          />

          <div>

            <h2 className="text-lg font-bold text-white">
              Top 10 Products by Revenue
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              Net revenue after returns and cancellations
            </p>

          </div>

        </div>


        <ResponsiveContainer width="100%" height={420}>

          <BarChart
            data={topProducts}
            layout="vertical"
          >

            <defs>

              <linearGradient
                id="productGradient"
                x1="0"
                y1="0"
                x2="1"
                y2="0"
              >

                <stop
                  offset="0%"
                  stopColor="#4338ca"
                />

                <stop
                  offset="55%"
                  stopColor="#2563eb"
                />

                <stop
                  offset="100%"
                  stopColor="#00eaff"
                />

              </linearGradient>

            </defs>


            <CartesianGrid
              stroke="#183052"
              strokeDasharray="4 4"
              horizontal={false}
            />

            <XAxis
              type="number"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#91a7c8", fontSize: 11 }}
              tickFormatter={(value) =>
                `£${(value / 1000).toFixed(0)}k`
              }
            />

            <YAxis
              type="category"
              dataKey="stock_code"
              width={75}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#b6c8e2", fontSize: 12 }}
            />

            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: "#ffffff08" }}
              itemStyle={{ color: "#00eaff" }}
              labelStyle={{ color: "#ffffff" }}
              formatter={(value, name, item) => [
                currency(value),
                item.payload.description,
              ]}
            />

            <Bar
              dataKey="net_revenue"
              fill="url(#productGradient)"
              radius={[0, 8, 8, 0]}
              barSize={22}
              animationDuration={1500}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>


      {/* PRODUCT TABLE */}

      <div className="glass-card p-6">

        <div className="flex flex-col md:flex-row
          md:items-center justify-between gap-4 mb-6">

          <div className="flex items-center gap-3">

            <Package
              size={23}
              className="text-cyan-400"
            />

            <h2 className="text-lg font-bold">
              Product Performance
            </h2>

          </div>


          <div className="relative">

            <Search
              size={17}
              className="absolute left-3 top-3
                text-slate-400"
            />

            <input
              type="text"
              placeholder="Search top 10 products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl py-2.5 pl-10
                pr-4 text-sm w-full"
            />

          </div>

        </div>


        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-blue-500/10
              text-slate-400">

              <tr>

                <th className="p-4">Rank</th>
                <th className="p-4">Stock Code</th>
                <th className="p-4">Product Name</th>
                <th className="p-4 text-right">Net Revenue</th>

              </tr>

            </thead>


            <tbody>

              {filteredProducts.map((product) => {

                const rank =
                  topProducts.indexOf(product) + 1;

                return (

                  <tr
                    key={product.stock_code}
                    className="border-b border-blue-900/30
                      hover:bg-blue-500/10 transition"
                  >

                    <td className="p-4">

                      <span className={`font-bold ${
                        rank <= 3
                          ? "text-amber-400"
                          : "text-slate-400"
                      }`}>

                        #{rank}

                      </span>

                    </td>

                    <td className="p-4 text-cyan-400
                      font-semibold">

                      {product.stock_code}

                    </td>

                    <td className="p-4 text-slate-200">

                      {product.description}

                    </td>

                    <td className="p-4 text-right
                      font-bold text-emerald-400">

                      {currency(product.net_revenue)}

                    </td>

                  </tr>

                );

              })}

            </tbody>

          </table>

          {filteredProducts.length === 0 && (

            <p className="text-center py-10
              text-slate-400">

              No matching products found.

            </p>

          )}

        </div>

      </div>


      {/* SLOW MOVING PRODUCTS */}

      <div className="glass-card p-6">

        <div className="flex items-center gap-3 mb-6">

          <TrendingDown
            size={25}
            className="text-rose-400"
          />

          <div>

            <h2 className="text-lg font-bold text-white">
              Slow-Moving Products
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              January – November 2011
            </p>

          </div>

        </div>


        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-rose-500/10
              text-slate-400">

              <tr>

                <th className="p-4">Stock Code</th>
                <th className="p-4">Product Name</th>
                <th className="p-4">Net Units Sold</th>
                <th className="p-4">Status</th>

              </tr>

            </thead>


            <tbody>

              {lowProducts.map((product) => (

                <tr
                  key={product.stock_code}
                  className="border-b border-blue-900/30
                    hover:bg-rose-500/5 transition"
                >

                  <td className="p-4 text-cyan-400
                    font-semibold">

                    {product.stock_code}

                  </td>

                  <td className="p-4 text-slate-200">

                    {product.description}

                  </td>

                  <td className="p-4 font-bold text-white">

                    {product.quantity}

                  </td>

                  <td className="p-4">

                    <span className="inline-flex items-center
                      gap-2 bg-rose-500/10 border
                      border-rose-500/30 rounded-full
                      px-3 py-1.5 text-xs text-rose-400
                      whitespace-nowrap">

                      <span className="w-2 h-2 rounded-full
                        bg-rose-400
                        shadow-[0_0_8px_#fb7185]" />

                      Slow Moving

                    </span>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>


        <p className="text-xs text-slate-400 mt-5">

          Products with positive sales in at least six
          different months, ranked by lowest positive
          net sales volume.

        </p>

      </div>

    </motion.div>
  );
}

export default Products;