import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import {
  Users,
  UserCheck,
  UserPlus,
  ChartPie,
  TrendingUp,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import KpiCard from "../components/KpiCard";
import api from "../services/api";


function Customers() {

  const [data, setData] = useState(null);
  const [error, setError] = useState(false);


  useEffect(() => {

    api.get("/customers")
      .then((response) => setData(response.data))
      .catch(() => setError(true));

  }, []);


  if (error) {
    return (
      <div className="glass-card p-6 text-red-400">
        Unable to load customer data.
      </div>
    );
  }


  if (!data) {
    return (
      <div className="glass-card h-96 animate-pulse" />
    );
  }


  const chartData = [
    {
      name: "Repeat Customers",
      value: data.repeat,
      fill: "#ffac63",
    },
    {
      name: "One-Time Customers",
      value: data.one_time,
      fill: "#79d8cc",
    },
  ];


  return (

    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >

      {/* KPI CARDS */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        <KpiCard
          title="Identified Customers"
          value={data.total_customers}
          icon={Users}
        />

        <KpiCard
          title="Repeat Customers"
          value={data.repeat}
          icon={UserCheck}
        />

        <KpiCard
          title="One-Time Customers"
          value={data.one_time}
          icon={UserPlus}
        />

      </div>


      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* DONUT CHART */}

        <div className="glass-card p-6 min-w-0">

          <div className="flex items-center gap-3">

            <ChartPie
              size={24}
              className="text-cyan-400"
            />

            <h2 className="text-lg font-bold">
              Customer Distribution
            </h2>

          </div>


          <div className="relative">

            <ResponsiveContainer width="100%" height={350}>

              <PieChart>

                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="65%"
                  outerRadius="85%"
                  paddingAngle={5}
                  cornerRadius={8}
                  stroke="none"
                  animationDuration={1500}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#171e2b",
                    border: "1px solid #313b4c",
                    borderRadius: "12px",
                  }}
                  itemStyle={{ color: "#ffffff" }}
                />

              </PieChart>

            </ResponsiveContainer>


            <div className="absolute inset-0 flex
              flex-col items-center justify-center
              pointer-events-none">

              <h2 className="text-3xl font-extrabold
                text-cyan-400">

                {data.repeat_percentage}%

              </h2>

              <p className="text-xs text-slate-400 mt-2">
                Repeat Customers
              </p>

            </div>

          </div>


          <div className="flex flex-wrap justify-center gap-6">

            {chartData.map((item) => (

              <div
                key={item.name}
                className="flex items-center gap-2"
              >

                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.fill }}
                />

                <span className="text-sm text-slate-300">
                  {item.name}
                </span>

              </div>

            ))}

          </div>

        </div>


        {/* CUSTOMER BEHAVIOR */}

        <div className="glass-card p-6">

          <div className="flex items-center gap-3 mb-10">

            <TrendingUp
              size={24}
              className="text-cyan-400"
            />

            <h2 className="text-lg font-bold">
              Purchase Behavior
            </h2>

          </div>


          <div className="space-y-10">

            <div>

              <div className="flex justify-between mb-3">

                <p className="text-slate-300">
                  Repeat Customers
                </p>

                <p className="font-bold text-cyan-400">
                  {data.repeat_percentage}%
                </p>

              </div>

              <div className="h-3 bg-slate-800 rounded-full">

                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${data.repeat_percentage}%`,
                  }}
                  transition={{ duration: 1.5 }}
                  className="h-full rounded-full
                    bg-gradient-to-r from-blue-600
                    to-cyan-400 shadow-[0_0_12px_#ffac6360]"
                />

              </div>

            </div>


            <div>

              <div className="flex justify-between mb-3">

                <p className="text-slate-300">
                  One-Time Customers
                </p>

                <p className="font-bold text-purple-400">
                  {data.one_time_percentage}%
                </p>

              </div>

              <div className="h-3 bg-slate-800 rounded-full">

                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${data.one_time_percentage}%`,
                  }}
                  transition={{ duration: 1.5 }}
                  className="h-full rounded-full
                    bg-gradient-to-r from-indigo-600
                    to-purple-400 shadow-[0_0_12px_#79d8cc60]"
                />

              </div>

            </div>

          </div>


          <div className="mt-12 p-5 rounded-2xl
            bg-cyan-500/5 border border-cyan-500/20">

            <h3 className="font-semibold text-cyan-400 mb-3">
              Customer Insights
            </h3>

            <p className="text-sm text-slate-300 leading-7">

              Out of {data.total_customers.toLocaleString()}
              {" "}identified customers,{" "}
              {data.repeat.toLocaleString()} placed multiple
              orders during the observed period.

            </p>

            <p className="text-sm text-slate-300
              leading-7 mt-2">

              The remaining {data.one_time.toLocaleString()}
              {" "}customers placed a single order.

            </p>

          </div>

        </div>

      </div>


      <p className="text-xs text-slate-400">

        Transactions with missing customer IDs are excluded
        from customer-specific analysis.

      </p>

    </motion.div>

  );
}

export default Customers;