import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import {
  Globe,
  Trophy,
  TrendingUp,
  MapPin,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import api from "../services/api";


function Countries() {

  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);


  useEffect(() => {

    api.get("/countries")
      .then((response) => setCountries(response.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));

  }, []);


  function currency(value) {

    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
    }).format(value);

  }


  if (loading) {
    return (
      <div className="glass-card h-96 animate-pulse" />
    );
  }


  if (error || countries.length === 0) {
    return (
      <div className="glass-card p-6 text-red-400">
        Country data unavailable.
      </div>
    );
  }


  const topCountry = countries[0];

  const international = countries.filter(
    (item) => item.country !== "United Kingdom"
  );

  const topInternational = international[0];

  const totalRevenue = countries.reduce(
    (sum, item) => sum + item.net_revenue,
    0
  );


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
            Leading Market
          </p>

          <h2 className="text-2xl font-bold mt-2">
            {topCountry.country}
          </h2>

          <p className="text-cyan-400 mt-3 font-semibold">
            {currency(topCountry.net_revenue)}
          </p>

        </div>


        <div className="glass-card p-6">

          <Globe
            size={28}
            className="text-cyan-400 mb-4
              drop-shadow-[0_0_8px_#00cfff]"
          />

          <p className="text-sm text-slate-400">
            Top International Market
          </p>

          <h2 className="text-2xl font-bold mt-2">
            {topInternational?.country || "Unavailable"}
          </h2>

          <p className="text-cyan-400 mt-3 font-semibold">

            {topInternational &&
              currency(topInternational.net_revenue)}

          </p>

        </div>


        <div className="glass-card p-6">

          <TrendingUp
            size={28}
            className="text-purple-400 mb-4
              drop-shadow-[0_0_8px_#8b5cf6]"
          />

          <p className="text-sm text-slate-400">
            Top 10 Markets Revenue
          </p>

          <h2 className="text-2xl font-bold mt-2">

            {currency(totalRevenue)}

          </h2>

          <p className="text-purple-400 mt-3 text-sm">
            Combined net product revenue
          </p>

        </div>

      </div>


      {/* INTERNATIONAL MARKETS CHART */}

      <div className="glass-card p-6">

        <div className="flex items-center gap-3 mb-2">

          <Globe size={24} className="text-cyan-400" />

          <h2 className="text-lg font-bold">
            International Market Performance
          </h2>

        </div>

        <p className="text-xs text-slate-400 mb-8">
          International markets within the top 10 countries,
          excluding the United Kingdom.
        </p>


        <ResponsiveContainer width="100%" height={370}>

          <BarChart data={international}>

            <defs>

              <linearGradient
                id="countryGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >

                <stop offset="0%" stopColor="#00eeff" />

                <stop offset="55%" stopColor="#2563eb" />

                <stop offset="100%" stopColor="#6d28d9" />

              </linearGradient>

            </defs>


            <CartesianGrid
              stroke="#183052"
              strokeDasharray="4 4"
              vertical={false}
            />


            <XAxis
              dataKey="country"
              tick={{ fill: "#91a7c8", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              angle={-20}
              textAnchor="end"
              height={70}
              interval="preserveStartEnd"
            />


            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#91a7c8", fontSize: 11 }}
              tickFormatter={(value) =>
                `£${(value / 1000).toFixed(0)}k`
              }
            />


            <Tooltip
              contentStyle={{
                backgroundColor: "#07162e",
                border: "1px solid #24518b",
                borderRadius: "12px",
              }}
              itemStyle={{ color: "#00eaff" }}
              labelStyle={{ color: "#ffffff" }}
              cursor={{ fill: "#ffffff08" }}
              formatter={(value) => [
                currency(value),
                "Net Revenue",
              ]}
            />


            <Bar
              dataKey="net_revenue"
              fill="url(#countryGradient)"
              radius={[8, 8, 0, 0]}
              maxBarSize={65}
              animationDuration={1500}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>


      {/* COUNTRY RANKING */}

      <div className="glass-card p-6">

        <div className="flex items-center gap-3 mb-7">

          <MapPin size={24} className="text-cyan-400" />

          <h2 className="text-lg font-bold">
            Top 10 Country Rankings
          </h2>

        </div>


        <div className="space-y-6">

          {countries.map((item, index) => {

            const percentage =
              totalRevenue > 0
                ? (item.net_revenue / totalRevenue) * 100
                : 0;

            return (

              <div key={item.country}>

                <div className="flex flex-wrap
                  items-center justify-between gap-2 mb-3">

                  <div className="flex items-center gap-3">

                    <span className="text-cyan-400
                      font-semibold text-sm">

                      #{index + 1}

                    </span>

                    <span className="font-semibold text-sm">

                      {item.country}

                    </span>

                  </div>


                  <div className="flex items-center gap-4">

                    <span className="text-slate-200
                      text-sm font-semibold">

                      {currency(item.net_revenue)}

                    </span>

                    <span className="text-cyan-400
                      text-xs w-16 text-right">

                      {percentage.toFixed(2)}%

                    </span>

                  </div>

                </div>


                <div className="h-2.5 bg-slate-800
                  rounded-full overflow-hidden">

                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${percentage}%`,
                    }}
                    transition={{
                      duration: 1.3,
                      delay: index * 0.06,
                    }}
                    className="h-full rounded-full
                      bg-gradient-to-r from-indigo-600
                      via-blue-500 to-cyan-400"
                  />

                </div>

              </div>

            );

          })}

        </div>


        <p className="text-xs text-slate-400 mt-8">

          Percentages represent each country's share of
          combined net revenue across the top 10 markets.

        </p>

      </div>

    </motion.div>
  );
}

export default Countries;