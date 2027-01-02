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
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";

import api from "../services/api";


function Products() {

  const [topProducts, setTopProducts] = useState([]);
  const [lowProducts, setLowProducts] = useState([]);
  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [sortBy, setSortBy] = useState("net_revenue");
  const [order, setOrder] = useState("desc");

  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(true);

  const [error, setError] = useState("");
  const [tableError, setTableError] = useState("");


  // Load Product Analytics

  useEffect(() => {

    async function fetchAnalytics() {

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

    fetchAnalytics();

  }, []);


  // Load Complete Product Catalog

  useEffect(() => {

    const controller = new AbortController();

    async function fetchProducts() {

      setTableLoading(true);
      setTableError("");

      try {

        const response = await api.get("/products", {

          params: {
            search: query,
            page: page,
            limit: limit,
            sort_by: sortBy,
            order: order,
          },

          signal: controller.signal,

        });

        setProducts(response.data.products);
        setTotal(response.data.total_products);
        setTotalPages(response.data.total_pages);

      } catch {

        if (!controller.signal.aborted) {
          setTableError("Unable to load product catalog.");
        }

      } finally {

        if (!controller.signal.aborted) {
          setTableLoading(false);
        }

      }
    }

    fetchProducts();

    return () => controller.abort();

  }, [query, page, limit, sortBy, order]);


  // Search Products

  function handleSearch(event) {

    event.preventDefault();

    setPage(1);
    setQuery(search.trim());

  }


  // Reset Filters

  function resetFilters() {

    setSearch("");
    setQuery("");
    setPage(1);
    setLimit(10);
    setSortBy("net_revenue");
    setOrder("desc");

  }


  // Currency Formatting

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
      <div className="glass-card p-6 text-red-400">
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        <div className="glass-card p-6">

          <Trophy
            size={28}
            className="text-amber-400 mb-4
            drop-shadow-[0_0_8px_#f59e0b]"
          />

          <p className="text-sm text-slate-400">
            Highest Revenue Product
          </p>

          <h2 className="text-lg font-bold mt-2">
            {highestProduct?.description || "No data"}
          </h2>

          <p className="text-amber-400 mt-3 font-semibold">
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

          <h2 className="text-2xl font-extrabold mt-2">

            {currency(totalRevenue)}

          </h2>

          <div className="mt-5 h-[2px]
            bg-gradient-to-r from-cyan-400
            via-blue-500 to-purple-500" />

        </div>


        <div className="glass-card p-6">

          <Package
            size={28}
            className="text-purple-400 mb-4
            drop-shadow-[0_0_8px_#9333ea]"
          />

          <p className="text-sm text-slate-400">
            {query ? "Matching Products" : "Catalog Products"}
          </p>

          <h2 className="text-2xl font-extrabold mt-2">
            {tableLoading || tableError
              ? "—"
              : total.toLocaleString()}
          </h2>

          <div className="mt-5 h-[2px]
            bg-gradient-to-r from-purple-500
            to-pink-500" />

        </div>

      </div>


      {/* TOP PRODUCTS CHART */}

      <div className="glass-card p-6">

        <div className="flex items-center gap-3 mb-6">

          <TrendingUp size={24} className="text-cyan-400" />

          <div>

            <h2 className="text-lg font-bold">
              Top 10 Products by Revenue
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              Net revenue after returns and cancellations
            </p>

          </div>

        </div>


        <ResponsiveContainer width="100%" height={400}>

          <BarChart data={topProducts} layout="vertical">

            <defs>

              <linearGradient
                id="productGradient"
                x1="0"
                y1="0"
                x2="1"
                y2="0"
              >

                <stop offset="0%" stopColor="#4338ca" />
                <stop offset="55%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#00eaff" />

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
              contentStyle={{
                backgroundColor: "#07162e",
                border: "1px solid #24518b",
                borderRadius: "12px",
              }}
              cursor={{ fill: "#ffffff08" }}
              itemStyle={{ color: "#00eaff" }}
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


      {/* COMPLETE PRODUCT CATALOG */}

      <div className="glass-card p-6">

        <div className="flex items-center gap-3 mb-6">

          <Package size={24} className="text-cyan-400" />

          <h2 className="text-lg font-bold">
            Product Catalog
          </h2>

        </div>


        {/* SEARCH AND SORTING */}

        <form
          onSubmit={handleSearch}
          className="flex flex-wrap items-center gap-3 mb-6"
        >

          <div className="relative flex-1 min-w-48">

            <Search
              size={18}
              className="absolute left-4 top-3.5
              text-slate-400"
            />

            <input
              type="text"
              placeholder="Search all products..."
              value={search}
              maxLength={150}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3
                text-sm rounded-xl"
            />

          </div>


          <button
            type="submit"
            className="neon-button px-6 py-3 text-sm"
          >
            Search
          </button>


          <select
            value={sortBy}
            aria-label="Sort products by"
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="px-4 py-3 rounded-xl text-sm"
          >

            <option value="net_revenue">Revenue</option>
            <option value="quantity">Quantity</option>
            <option value="description">Product Name</option>
            <option value="stock_code">Stock Code</option>

          </select>


          <select
            value={order}
            aria-label="Sorting order"
            onChange={(e) => {
              setOrder(e.target.value);
              setPage(1);
            }}
            className="px-4 py-3 rounded-xl text-sm"
          >

            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>

          </select>


          <select
            value={limit}
            aria-label="Products per page"
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            className="px-4 py-3 rounded-xl text-sm"
          >

            <option value={10}>10 Rows</option>
            <option value={20}>20 Rows</option>
            <option value={50}>50 Rows</option>
            <option value={100}>100 Rows</option>

          </select>


          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center gap-2
              px-4 py-3 border border-blue-500/40
              rounded-xl hover:bg-blue-500/10 text-sm"
          >

            <RotateCcw size={16} />
            Reset

          </button>

        </form>


        {/* PRODUCT TABLE */}

        {tableLoading ? (

          <div className="space-y-3">

            {Array.from({ length: 5 }, (_, i) => (

              <div
                key={i}
                className="h-12 rounded-xl
                  bg-blue-900/20 animate-pulse"
              />

            ))}

          </div>

        ) : tableError ? (

          <p className="text-red-400 py-8 text-center">
            {tableError}
          </p>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-blue-500/10
                text-slate-400">

                <tr>
                  <th className="p-4">No.</th>
                  <th className="p-4">Stock Code</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4 text-right">Net Units</th>
                  <th className="p-4 text-right">Net Revenue</th>
                </tr>

              </thead>


              <tbody>

                {products.map((product, index) => (

                  <tr
                    key={product.stock_code}
                    className="border-b border-blue-900/30
                      hover:bg-blue-500/10 transition"
                  >

                    <td className="p-4 text-slate-400">

                      {(page - 1) * limit + index + 1}

                    </td>

                    <td className="p-4 text-cyan-400
                      font-semibold">

                      {product.stock_code}

                    </td>

                    <td className="p-4 text-slate-200">

                      {product.description}

                    </td>

                    <td className="p-4 text-right
                      text-purple-300">

                      {product.quantity.toLocaleString()}

                    </td>

                    <td
                      className={`p-4 text-right font-bold ${
                        product.net_revenue < 0
                          ? "text-rose-400"
                          : "text-emerald-400"
                      }`}
                    >

                      {currency(product.net_revenue)}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

            {products.length === 0 && (

              <p className="text-center py-10 text-slate-400">
                No matching products found.
              </p>

            )}

          </div>

        )}


        {/* PAGINATION */}

        <div className="flex flex-wrap justify-between
          items-center gap-4 mt-6">

          <p className="text-sm text-slate-400">

            {total.toLocaleString()} products found

          </p>


          <div className="flex items-center gap-4">

            <button
              onClick={() => setPage(page - 1)}
              disabled={page <= 1 || tableLoading}
              aria-label="Previous page"
              className="p-2 border border-blue-500/40
                rounded-xl hover:bg-blue-500/20
                disabled:opacity-30"
            >

              <ChevronLeft size={20} />

            </button>


            <span className="text-sm text-cyan-400">

              Page {totalPages ? page : 0} of {totalPages}

            </span>


            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages || tableLoading}
              aria-label="Next page"
              className="p-2 border border-blue-500/40
                rounded-xl hover:bg-blue-500/20
                disabled:opacity-30"
            >

              <ChevronRight size={20} />

            </button>

          </div>

        </div>

      </div>


      {/* SLOW MOVING PRODUCTS */}

      <div className="glass-card p-6">

        <div className="flex items-center gap-3 mb-6">

          <TrendingDown
            size={24}
            className="text-rose-400"
          />

          <div>

            <h2 className="text-lg font-bold">
              Slow-Moving Products
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              January – November 2011
            </p>

          </div>

        </div>


        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-rose-500/10 text-slate-400">

              <tr>
                <th className="p-4">Stock Code</th>
                <th className="p-4">Product Name</th>
                <th className="p-4">Net Units</th>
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

                  <td className="p-4 text-cyan-400">
                    {product.stock_code}
                  </td>

                  <td className="p-4">
                    {product.description}
                  </td>

                  <td className="p-4 font-bold">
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