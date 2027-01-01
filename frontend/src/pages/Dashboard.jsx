import { useEffect, useState } from "react";
import { motion, animate } from "framer-motion";

import {
  Database,
  ShoppingCart,
  Users,
  Package,
  Boxes,
  Wallet,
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

import KpiCard from "../components/KpiCard";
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


function RevenueCard({ value }) {

  const [count, setCount] = useState(0);

  useEffect(() => {

    const controls = animate(0, value, {
      duration: 1.8,
      ease: "easeOut",
      onUpdate: setCount,
    });

    return () => controls.stop();

  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative overflow-hidden
        min-h-[280px] rounded-3xl
        border border-cyan-500/60
        bg-gradient-to-br from-[#073669]
        via-[#06152f] to-[#160b39]
        shadow-[0_0_30px_#0099ff20]"
    >

      <div className="relative z-10 p-7">

        <Database
          size={38}
          className="text-cyan-400
            drop-shadow-[0_0_10px_#00eaff]"
        />

        <p className="mt-5 text-lg font-semibold
          text-slate-200">
          Gross Revenue
        </p>

        <h2 className="mt-2 text-[clamp(1.5rem,2.5vw,2.6rem)]
          font-extrabold tracking-tight text-white">

          {currency(count)}

        </h2>

      </div>

      <div className="absolute inset-0 pointer-events-none">

        <svg
          viewBox="0 0 500 300"
          preserveAspectRatio="none"
          className="w-full h-full"
        >

          <defs>

            <linearGradient id="heroWaveGradient">

              <stop offset="0%" stopColor="#00d9ff" />
              <stop offset="45%" stopColor="#009dff" />
              <stop offset="75%" stopColor="#6355ff" />
              <stop offset="100%" stopColor="#d64dff" />

            </linearGradient>

          </defs>

          {Array.from({ length: 55 }, (_, i) => (

            <path
              key={i}
              fill="none"
              stroke="url(#heroWaveGradient)"
              strokeWidth="0.9"
              opacity={0.15 + i * 0.012}
              d={`
                M -20 ${240 + i}
                C 150 ${130 + i * 2},
                250 ${400 - i},
                360 ${170 + i}
                S 480 ${20 + i * 2},
                530 ${20 + i * 3}
              `}
            >

              <animate
                attributeName="d"
                dur={`${7 + i * 0.04}s`}
                repeatCount="indefinite"
                values={`
                  M -20 ${240 + i}
                  C 150 ${130 + i * 2},
                  250 ${400 - i},
                  360 ${170 + i}
                  S 480 ${20 + i * 2},
                  530 ${20 + i * 3};

                  M -20 ${210 + i}
                  C 150 ${200 + i},
                  250 ${310 - i},
                  360 ${150 + i}
                  S 480 ${80 + i},
                  530 ${50 + i * 2};

                  M -20 ${240 + i}
                  C 150 ${130 + i * 2},
                  250 ${400 - i},
                  360 ${170 + i}
                  S 480 ${20 + i * 2},
                  530 ${20 + i * 3}
                `}
              />

            </path>

          ))}

        </svg>

      </div>

    </motion.div>
  );
}


function Dashboard() {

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

    setFilters(emptyFilters);
    setAppliedFilters({ ...emptyFilters });

  }


  const inputStyle =
    "w-full rounded-xl px-3 py-3 text-sm";

  const tooltipStyle = {
    backgroundColor: "#07162e",
    border: "1px solid #24518b",
    borderRadius: "12px",
    color: "#ffffff",
    boxShadow: "0 0 20px #008cff20",
  };


  return (
    <div className="space-y-6">

      {/* FILTERS */}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setAppliedFilters({ ...filters });
        }}
        className="glass-card p-5"
      >

        <div className="flex items-center gap-2 mb-4">

          <SlidersHorizontal
            size={18}
            className="text-cyan-400"
          />

          <h2 className="font-semibold text-white">
            Filters
          </h2>

        </div>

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

          {/* KPI SECTION */}

          <div className="grid grid-cols-1
            xl:grid-cols-3 gap-5">

            <RevenueCard value={data.total_revenue} />

            <div className="xl:col-span-2 grid
              grid-cols-1 sm:grid-cols-2
              2xl:grid-cols-3 gap-4">

              <KpiCard
                title="Total Orders"
                value={data.total_orders}
                icon={ShoppingCart}
              />

              <KpiCard
                title="Identified Customers"
                value={data.total_customers}
                icon={Users}
              />

              <KpiCard
                title="Average Order Value"
                value={data.average_order_value}
                icon={Wallet}
                money={true}
              />

              <KpiCard
                title="Unique Stock Codes"
                value={data.total_products}
                icon={Package}
              />

              <KpiCard
                title="Gross Units Sold"
                value={data.total_quantity}
                icon={Boxes}
              />

              <KpiCard
                title="Reporting Months"
                value={data.monthly_data.length}
                icon={ChartColumn}
              />

            </div>

          </div>


          {/* CHARTS */}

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
                          stopColor="#008cff"
                          stopOpacity={0.5}
                        />

                        <stop
                          offset="65%"
                          stopColor="#5145ff"
                          stopOpacity={0.2}
                        />

                        <stop
                          offset="100%"
                          stopColor="#5145ff"
                          stopOpacity={0}
                        />

                      </linearGradient>

                    </defs>

                    <CartesianGrid
                      stroke="#183052"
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
                      stroke="#00cfff"
                      strokeWidth={3}
                      fill="url(#revenueGlow)"
                      dot={data.monthly_data.length === 1}
                      activeDot={{
                        r: 6,
                        fill: "#00eeff",
                      }}
                      animationDuration={1500}
                      style={{
                        filter:
                          "drop-shadow(0 0 5px #008cff80)",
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
                          stopColor="#00f5ff"
                        />

                        <stop
                          offset="100%"
                          stopColor="#0755b5"
                        />

                      </linearGradient>

                    </defs>

                    <CartesianGrid
                      stroke="#183052"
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
                      itemStyle={{ color: "#00e5ff" }}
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