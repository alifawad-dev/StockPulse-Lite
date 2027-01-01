import { useEffect, useState } from "react";
import { animate, motion } from "framer-motion";

function KpiCard({
  title,
  value,
  icon: Icon,
  money = false,
}) {

  const [count, setCount] = useState(0);

  useEffect(() => {

    const controls = animate(0, value, {
      duration: 1.3,
      ease: "easeOut",
      onUpdate: (latest) => setCount(latest),
    });

    return () => controls.stop();

  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="glass-card relative overflow-hidden
        p-5 min-w-0"
    >

      <div className="absolute -right-8 -top-8
        w-28 h-28 bg-blue-500/10
        rounded-full blur-2xl" />

      <Icon
        size={27}
        className="text-cyan-400 mb-3
          drop-shadow-[0_0_8px_#00cfff]"
      />

      <p className="text-sm text-slate-300 font-medium">
        {title}
      </p>

      <h2 className="text-2xl font-extrabold
        text-white mt-2 tracking-tight">

        {money && "£"}

        {count.toLocaleString("en-GB", {
          minimumFractionDigits: money ? 2 : 0,
          maximumFractionDigits: money ? 2 : 0,
        })}

      </h2>

      <div className="mt-5 h-[2px] rounded-full
        bg-gradient-to-r from-cyan-400
        via-blue-500 to-purple-500
        shadow-[0_0_10px_#008cff]" />

    </motion.div>
  );
}

export default KpiCard;