import { useEffect, useState } from "react";
import Explorer from "../components/Explorer";
import {
  RotateCcw,
  TrendingUp,
  ChartColumn,
  SlidersHorizontal,
} from "lucide-react";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import api from "../services/api";


const emptyFilters = {
  start_date: "",
  end_date: "",
  country: "",
  stock_code: "",
};


function currency(value) {

  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(value);

}

function Dashboard() {
  const [query, setQuery] = useState("");

  const [data, setData] = useState(null);
  const [options, setOptions] = useState(null);
  const [filters, setFilters] = useState(emptyFilters);
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {

    api.get("/filters")
      .then((response) => setOptions(response.data))
      .catch(() => setOptions(null));

  }, []);


  useEffect(() => {

    const controller = new AbortController();

    async function fetchDashboard() {

      setLoading(true);
      setError("");

      const params = Object.fromEntries(
        Object.entries(appliedFilters).filter(
          ([, value]) => value !== ""
        )
      );

      try {

        const response = await api.get("/dashboard", {
          params,
          signal: controller.signal,
        });

        setData(response.data);

      } catch (err) {

        if (!controller.signal.aborted) {

          setError(
            typeof err.response?.data?.detail === "string"
              ? err.response.data.detail
              : "Unable to connect to backend."
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    }

    fetchDashboard();

    return () => controller.abort();

  }, [appliedFilters]);


  function updateFilter(event) {

    setFilters({
      ...filters,
      [event.target.name]: event.target.value,
    });

  }


  function resetFilters() {

    setQuery("");
    setFilters(emptyFilters);
    setAppliedFilters({ ...emptyFilters });

  }


  const inputStyle =
    "w-full rounded-xl px-3 py-3 text-sm";

  const tooltipStyle = {
    backgroundColor: "#171e2b",
    border: "1px solid #313b4c",
    borderRadius: "12px",
    color: "#ffffff",
    boxShadow: "0 0 20px #ffac6320",
  };


  return (
    <div className="space-y-6">


      <div className="explorer-head">
        <div>
          <h1>Monthly performance</h1>
          <p>Sort by column or select a row to inspect a month.</p>
        </div>
        <input type="search" placeholder="Find month, e.g. Nov" aria-label="Find month"
          value={query} onChange={e => setQuery(e.target.value)} />
      </div>
      <details className="filters">
        <summary><SlidersHorizontal size={16} /> Filters
          {Object.values(appliedFilters).some(Boolean) && " • Active"}
        </summary>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setAppliedFilters({ ...filters });
        }}
        className="glass-card p-5"
      >



        <div className="grid grid-cols-1 sm:grid-cols-2
          xl:grid-cols-6 gap-3 items-end">

          <label className="text-xs text-slate-400">

            Start Date

            <input
              type="date"
              name="start_date"
              value={filters.start_date}
              min={options?.min_date}
              max={options?.max_date}
              onChange={updateFilter}
              className={`${inputStyle} mt-2`}
            />

          </label>

          <label className="text-xs text-slate-400">

            End Date

            <input
              type="date"
              name="end_date"
              value={filters.end_date}
              min={options?.min_date}
              max={options?.max_date}
              onChange={updateFilter}
              className={`${inputStyle} mt-2`}
            />

          </label>

          <div>

            <select
              name="country"
              aria-label="Country"
              value={filters.country}
              onChange={updateFilter}
              className={inputStyle}
            >

              <option value="">All Countries</option>

              {options?.countries?.map((country) => (

                <option key={country} value={country}>
                  {country}
                </option>

              ))}

            </select>

          </div>

          <input
            type="text"
            name="stock_code"
            aria-label="Product code"
            placeholder="Product Code"
            value={filters.stock_code}
            onChange={updateFilter}
            className={inputStyle}
          />

          <button
            type="submit"
            className="neon-button py-3 text-sm"
          >
            Apply Filters
          </button>

          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center justify-center
              gap-2 border border-blue-500/50
              text-white rounded-xl py-3 text-sm
              hover:bg-blue-500/20 transition"
          >

            <RotateCcw size={16} />
            Reset

          </button>

        </div>

      </form>
      </details>


      {/* LOADING */}

      {loading && (

        <div className="grid md:grid-cols-3 gap-5">

          {Array.from({ length: 6 }, (_, i) => (

            <div
              key={i}
              className="glass-card h-40 animate-pulse"
            />

          ))}

        </div>

      )}


      {/* ERROR */}

      {error && (

        <div className="bg-red-500/10
          border border-red-500/30
          text-red-300 p-5 rounded-xl">

          {error}

        </div>

      )}


      {!loading && !error && data && (

        <>

          <Explorer data={data} query={query} />
          <dl className="totals">
            {[
              ["Gross revenue", currency(data.total_revenue)],
              ["Orders", data.total_orders],
              ["Customers", data.total_customers],
              ["Average order", currency(data.average_order_value)],
              ["Stock codes", data.total_products],
              ["Units sold", data.total_quantity],
              ["Months", data.monthly_data.length],
            ].map(([name, value]) => (
              <div key={name}><dt>{name}</dt><dd>{value.toLocaleString("en-GB")}</dd></div>
            ))}
          </dl>

          {data.monthly_data.length === 0 ? (

            <div className="glass-card p-10
              text-center text-slate-400">

              No records found.

            </div>

          ) : (

            <div className="grid grid-cols-1
              xl:grid-cols-2 gap-5">

              {/* REVENUE CHART */}

              <div className="glass-card p-6 min-w-0">

                <div className="flex items-center gap-3 mb-6">

                  <TrendingUp
                    size={23}
                    className="text-cyan-400"
                  />

                  <h2 className="text-lg font-bold text-white">
                    Monthly Revenue
                  </h2>

                </div>

                <ResponsiveContainer
                  width="100%"
                  height={310}
                >

                  <AreaChart data={data.monthly_data}>

                    <defs>

                      <linearGradient
                        id="revenueGlow"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >

                        <stop
                          offset="0%"
                          stopColor="#ffac63"
                          stopOpacity={0.5}
                        />

                        <stop
                          offset="65%"
                          stopColor="#79d8cc"
                          stopOpacity={0.2}
                        />

                        <stop
                          offset="100%"
                          stopColor="#79d8cc"
                          stopOpacity={0}
                        />

                      </linearGradient>

                    </defs>

                    <CartesianGrid
                      stroke="#313b4c"
                      strokeDasharray="4 4"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="month"
                      tick={{ fill: "#91a7c8", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={30}
                    />

                    <YAxis
                      width={65}
                      tick={{ fill: "#91a7c8", fontSize: 11 }}
                      tickFormatter={(value) =>
                        "£" + Intl.NumberFormat("en-GB", {
                          notation: "compact",
                        }).format(value)
                      }
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      labelStyle={{ color: "#ffffff" }}
                      formatter={(value) => [
                        currency(value),
                        "Revenue",
                      ]}
                    />

                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#ffac63"
                      strokeWidth={3}
                      fill="url(#revenueGlow)"
                      dot={data.monthly_data.length === 1}
                      activeDot={{
                        r: 6,
                        fill: "#ffac63",
                      }}
                      animationDuration={1500}
                      style={{
                        filter:
                          "drop-shadow(0 0 5px #ffac6380)",
                      }}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </div>


              {/* ORDERS CHART */}

              <div className="glass-card p-6 min-w-0">

                <div className="flex items-center gap-3 mb-6">

                  <ChartColumn
                    size={23}
                    className="text-cyan-400"
                  />

                  <h2 className="text-lg font-bold text-white">
                    Monthly Orders
                  </h2>

                </div>

                <ResponsiveContainer
                  width="100%"
                  height={310}
                >

                  <BarChart data={data.monthly_data}>

                    <defs>

                      <linearGradient
                        id="ordersGlow"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >

                        <stop
                          offset="0%"
                          stopColor="#79d8cc"
                        />

                        <stop
                          offset="100%"
                          stopColor="#38897e"
                        />

                      </linearGradient>

                    </defs>

                    <CartesianGrid
                      stroke="#313b4c"
                      strokeDasharray="4 4"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="month"
                      tick={{ fill: "#91a7c8", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={30}
                    />

                    <YAxis
                      tick={{ fill: "#91a7c8", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      labelStyle={{ color: "#ffffff" }}
                      itemStyle={{ color: "#ffac63" }}
                      cursor={{ fill: "#ffffff08" }}
                    />

                    <Bar
                      dataKey="orders"
                      name="Orders"
                      fill="url(#ordersGlow)"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={45}
                      animationDuration={1500}
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>

            </div>

          )}

          <p className="text-xs text-slate-400">
            Historical retail data · December 2011 contains
            incomplete monthly records.
          </p>

        </>

      )}

    </div>
  );
}

export default Dashboard;
