import { useState } from "react";
import { motion } from "framer-motion";

import {
  BrainCircuit,
  Sparkles,
  RotateCcw,
  TrendingUp,
  LoaderCircle,
  FlaskConical,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

import api from "../services/api";


const initialForm = {
  month: "",
  year: "",
  lag_1: "",
  lag_2: "",
  lag_3: "",
  previous_quantity: "",
};


const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];


function Prediction() {

  const [form, setForm] = useState(initialForm);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  function handleChange(event) {

    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });

    setResult(null);
    setError("");

  }


  function loadSample() {

    setForm({
      month: 12,
      year: 2011,
      lag_1: 1500,
      lag_2: 1300,
      lag_3: 1100,
      previous_quantity: 120,
    });

    setResult(null);
    setError("");

  }


  function resetForm() {

    setForm(initialForm);
    setResult(null);
    setError("");

  }


  async function predictRevenue(event) {

    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {

      const payload = {
        month: Number(form.month),
        year: Number(form.year),
        lag_1: Number(form.lag_1),
        lag_2: Number(form.lag_2),
        lag_3: Number(form.lag_3),
        previous_quantity: Number(form.previous_quantity),
      };

      const response = await api.post(
        "/predict",
        payload
      );

      setResult({
        ...response.data,
        inputs: payload,
      });

    } catch {

      setError(
        "Prediction failed. Check your inputs and backend."
      );

    } finally {

      setLoading(false);

    }
  }


  function currency(value) {

    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
    }).format(value);

  }


  const chartData = result
    ? [
        {
          name: "3 Months Ago",
          revenue: result.inputs.lag_3,
        },
        {
          name: "2 Months Ago",
          revenue: result.inputs.lag_2,
        },
        {
          name: "Previous Month",
          revenue: result.inputs.lag_1,
        },
        {
          name: "Prediction",
          revenue: result.predicted_revenue,
        },
      ]
    : [];


  const fields = [
    {
      name: "lag_1",
      label: "Previous Month Revenue (£)",
    },
    {
      name: "lag_2",
      label: "Revenue 2 Months Ago (£)",
    },
    {
      name: "lag_3",
      label: "Revenue 3 Months Ago (£)",
    },
    {
      name: "previous_quantity",
      label: "Previous Month Net Quantity",
    },
  ];


  return (

    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >

      {/* AI BANNER */}

      <div className="relative overflow-hidden rounded-3xl
        border border-blue-500/40 p-7
        bg-gradient-to-r from-blue-950
        via-[#171e2b] to-purple-950">

        <div className="absolute -right-10 -top-20
          w-72 h-72 rounded-full bg-purple-500/20
          blur-3xl" />

        <div className="relative flex items-center gap-5">

          <div className="bg-cyan-400/10 p-4
            rounded-2xl border border-cyan-400/30">

            <BrainCircuit
              size={38}
              className="text-cyan-400
                drop-shadow-[0_0_10px_#ffac63]"
            />

          </div>

          <div>

            <h2 className="text-2xl font-extrabold">
              AI Revenue Forecasting
            </h2>

            <p className="text-sm text-slate-300 mt-2">
              Estimate monthly product revenue using
              historical sales patterns.
            </p>

            <span className="inline-block mt-3 text-xs
              text-cyan-400 bg-cyan-500/10
              px-3 py-1.5 rounded-full">

              Random Forest Regressor

            </span>

          </div>

        </div>

      </div>


      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* INPUT FORM */}

        <form
          onSubmit={predictRevenue}
          className="glass-card p-6"
        >

          <div className="flex flex-wrap items-center
            justify-between gap-3 mb-7">

            <h2 className="text-lg font-bold">
              Prediction Inputs
            </h2>

            <button
              type="button"
              onClick={loadSample}
              disabled={loading}
              className="flex items-center gap-2
                text-cyan-400 text-sm
                border border-cyan-500/30
                px-3 py-2 rounded-xl
                hover:bg-cyan-500/10"
            >

              <FlaskConical size={16} />
              Load Sample

            </button>

          </div>


          <fieldset
            disabled={loading}
            className="grid grid-cols-1 sm:grid-cols-2 gap-5"
          >

            <label className="text-sm text-slate-300">

              Prediction Month

              <select
                required
                name="month"
                value={form.month}
                onChange={handleChange}
                className="w-full p-3 rounded-xl mt-2"
              >

                <option value="">Select Month</option>

                {months.map((month, index) => (

                  <option key={month} value={index + 1}>
                    {month}
                  </option>

                ))}

              </select>

            </label>


            <label className="text-sm text-slate-300">

              Prediction Year

              <input
                type="number"
                name="year"
                min="2009"
                required
                placeholder="2011"
                value={form.year}
                onChange={handleChange}
                className="w-full p-3 rounded-xl mt-2"
              />

            </label>


            {fields.map((field) => (

              <label
                key={field.name}
                className="text-sm text-slate-300"
              >

                {field.label}

                <input
                  type="number"
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  step={
                    field.name === "previous_quantity"
                      ? "1"
                      : "0.01"
                  }
                  placeholder="Enter value"
                  required
                  className="w-full p-3 rounded-xl mt-2"
                />

              </label>

            ))}

          </fieldset>


          <div className="flex gap-3 mt-7">

            <button
              type="submit"
              disabled={loading}
              className="neon-button flex-1
                flex items-center justify-center
                gap-2 py-3 disabled:opacity-50"
            >

              {loading ? (
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
              ) : (
                <Sparkles size={20} />
              )}

              {loading ? "Predicting..." : "Predict Revenue"}

            </button>


            <button
              type="button"
              onClick={resetForm}
              disabled={loading}
              aria-label="Reset prediction form"
              className="border border-blue-500/40
                rounded-xl px-5 hover:bg-blue-500/10"
            >

              <RotateCcw size={20} />

            </button>

          </div>


          {error && (

            <p className="text-red-400 text-sm mt-4">
              {error}
            </p>

          )}

        </form>


        {/* RESULT CARD */}

        <div className="glass-card p-6
          flex flex-col justify-center min-w-0">

          {!result ? (

            <div className="text-center py-12">

              <BrainCircuit
                size={80}
                className="mx-auto text-cyan-400/60
                  drop-shadow-[0_0_20px_#ffac6360]"
              />

              <h2 className="text-xl font-bold mt-6">
                Ready to Predict
              </h2>

              <p className="text-sm text-slate-400
                mt-3 max-w-xs mx-auto leading-6">

                Enter historical sales information or load
                the sample data to generate a prediction.

              </p>

            </div>

          ) : (

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >

              <div className="flex items-center gap-3">

                <TrendingUp
                  size={24}
                  className="text-cyan-400"
                />

                <h2 className="font-semibold">
                  Predicted Net Revenue
                </h2>

              </div>


              <h1 className="text-4xl font-extrabold
                neon-text mt-5">

                {currency(result.predicted_revenue)}

              </h1>


              <p className="text-sm text-slate-400 mt-3">

                {months[result.inputs.month - 1]}
                {" "}{result.inputs.year}

              </p>


              <div className="mt-7">

                <ResponsiveContainer width="100%" height={220}>

                  <AreaChart data={chartData}>

                    <defs>

                      <linearGradient
                        id="predictionGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >

                        <stop
                          offset="0%"
                          stopColor="#ffac63"
                          stopOpacity={0.4}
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
                      vertical={false}
                      strokeDasharray="4 4"
                    />


                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#91a7c8", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />


                    <YAxis
                      tick={{ fill: "#91a7c8", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />


                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171e2b",
                        border: "1px solid #313b4c",
                        borderRadius: "12px",
                      }}
                      itemStyle={{ color: "#ffac63" }}
                      formatter={(value) => [
                        currency(value),
                        "Revenue",
                      ]}
                    />


                    <Area
                      type="linear"
                      dataKey="revenue"
                      stroke="#ffac63"
                      strokeWidth={3}
                      fill="url(#predictionGradient)"
                      dot={{
                        fill: "#ffac63",
                        r: 5,
                      }}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </div>


              <p className="text-xs text-slate-400 mt-4">
                Generated using {result.model}
              </p>

            </motion.div>

          )}

        </div>

      </div>


      {/* MODEL LIMITATIONS */}

      <div className="glass-card p-5">

        <p className="text-sm text-slate-400 leading-7">

          This model uses historical retail data from
          2009–2011. Predictions are estimates based on
          previous sales patterns. Forecasts outside the
          historical period may be less reliable.

        </p>

      </div>

    </motion.div>
  );
}

export default Prediction;