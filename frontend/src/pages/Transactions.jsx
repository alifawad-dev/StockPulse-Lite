import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import {
  Search,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Database,
} from "lucide-react";

import api from "../services/api";


function Transactions() {

  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {

    const controller = new AbortController();

    async function fetchTransactions() {

      setLoading(true);
      setError("");

      try {

        const response = await api.get("/transactions", {

          params: {
            search: query,
            page: page,
            limit: limit,
          },

          signal: controller.signal,

        });

        setTransactions(response.data.transactions);
        setTotal(response.data.total_records);

      } catch {

        if (!controller.signal.aborted) {
          setError("Unable to load transactions.");
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    }

    fetchTransactions();

    return () => controller.abort();

  }, [page, limit, query]);


  function handleSearch(event) {

    event.preventDefault();

    setPage(1);
    setQuery(search.trim());

  }


  function resetSearch() {

    setSearch("");
    setQuery("");
    setPage(1);

  }


  function currency(value) {

    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
    }).format(value);

  }


  const totalPages = Math.ceil(total / limit);

  const start = total === 0
    ? 0
    : (page - 1) * limit + 1;

  const end = Math.min(page * limit, total);


  return (

    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >

      {/* SEARCH SECTION */}

      <div className="glass-card p-6">

        <div className="flex flex-wrap items-center
          justify-between gap-4 mb-6">

          <div className="flex items-center gap-3">

            <Receipt
              size={25}
              className="text-cyan-400"
            />

            <h2 className="text-lg font-bold">
              Transaction Records
            </h2>

          </div>


          <div className="flex items-center gap-2
            bg-cyan-500/10 border border-cyan-500/20
            text-cyan-400 rounded-xl px-4 py-2">

            <Database size={17} />

            <span className="text-sm font-semibold">
              {total.toLocaleString()} Records
            </span>

          </div>

        </div>


        <form
          onSubmit={handleSearch}
          className="flex flex-col md:flex-row gap-3"
        >

          <div className="relative flex-1">

            <Search
              size={19}
              className="absolute top-3.5 left-4
                text-slate-400"
            />

            <input
              type="text"
              placeholder="Search invoice, product or stock code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl py-3
                pl-12 pr-4 text-sm"
            />

          </div>


          <button
            type="submit"
            className="neon-button px-7 py-3 text-sm"
          >
            Search
          </button>


          <button
            type="button"
            onClick={resetSearch}
            className="border border-blue-500/40
              rounded-xl px-6 py-3 text-sm
              hover:bg-blue-500/10 transition"
          >
            Reset
          </button>


          <select
            value={limit}
            aria-label="Records per page"
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-xl px-4 py-3 text-sm"
          >

            <option value={10}>10 Rows</option>
            <option value={20}>20 Rows</option>
            <option value={50}>50 Rows</option>
            <option value={100}>100 Rows</option>

          </select>

        </form>

      </div>


      {/* TRANSACTION TABLE */}

      <div className="glass-card overflow-hidden">

        {loading ? (

          <div className="p-6 space-y-4">

            {Array.from({ length: 8 }, (_, i) => (

              <div
                key={i}
                className="h-10 rounded-lg
                  bg-blue-900/20 animate-pulse"
              />

            ))}

          </div>

        ) : error ? (

          <p className="p-8 text-center text-red-400">
            {error}
          </p>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-sm
              text-left whitespace-nowrap">

              <thead className="bg-blue-500/10
                text-slate-400">

                <tr>
                  <th className="p-5">Invoice</th>
                  <th className="p-5">Stock Code</th>
                  <th className="p-5">Product</th>
                  <th className="p-5">Date</th>
                  <th className="p-5">Country</th>
                  <th className="p-5">Quantity</th>
                  <th className="p-5">Unit Price</th>
                  <th className="p-5">Revenue</th>
                </tr>

              </thead>


              <tbody>

                {transactions.map((item, index) => (

                  <tr
                    key={`${item.invoice}-${index}`}
                    className="border-b border-blue-900/30
                      hover:bg-blue-500/10 transition"
                  >

                    <td className="p-5 text-cyan-400
                      font-semibold">
                      #{item.invoice}
                    </td>

                    <td className="p-5 text-purple-300">
                      {item.stock_code}
                    </td>

                    <td
                      className="p-5 text-slate-200
                        max-w-64 truncate"
                      title={item.description}
                    >
                      {item.description}
                    </td>

                    <td className="p-5 text-slate-400">
                      {item.invoice_date}
                    </td>

                    <td className="p-5">
                      {item.country}
                    </td>

                    <td className="p-5">

                      <span className="bg-blue-500/10
                        text-blue-300 px-3 py-1 rounded-lg">

                        {item.quantity}

                      </span>

                    </td>

                    <td className="p-5">
                      {currency(item.price)}
                    </td>

                    <td className="p-5 text-emerald-400
                      font-bold">

                      {currency(item.revenue)}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>


            {transactions.length === 0 && (

              <p className="text-center text-slate-400 py-12">
                No transactions found.
              </p>

            )}

          </div>

        )}


        {/* PAGINATION */}

        <div className="p-5 flex flex-wrap gap-4
          justify-between items-center
          border-t border-blue-900/40">

          <p className="text-sm text-slate-400">

            Showing {start.toLocaleString()} –
            {" "}{end.toLocaleString()} of
            {" "}{total.toLocaleString()} records

          </p>


          <div className="flex items-center gap-4">

            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1 || loading}
              className="p-2 rounded-lg border
                border-blue-500/40 hover:bg-blue-500/20
                disabled:opacity-30"
              aria-label="Previous page"
            >
              <ChevronLeft size={20} />
            </button>


            <span className="text-sm text-cyan-400">

              Page {totalPages ? page : 0} of
              {" "}{totalPages.toLocaleString()}

            </span>


            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages || loading}
              className="p-2 rounded-lg border
                border-blue-500/40 hover:bg-blue-500/20
                disabled:opacity-30"
              aria-label="Next page"
            >
              <ChevronRight size={20} />
            </button>

          </div>

        </div>

      </div>

    </motion.div>
  );
}

export default Transactions;