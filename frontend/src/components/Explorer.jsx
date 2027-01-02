import { useState } from "react";

const label = month => new Date(month + "-01T12:00").toLocaleDateString("en-GB", {
  month: "short", year: "numeric",
});
const number = value => value.toLocaleString("en-GB");
const money = value => value.toLocaleString("en-GB", {style: "currency", currency: "GBP"});
const percent = value => value == null ? "—" : (value > 0 ? "+" : "") + value.toFixed(1) + "%";

function growth(row, rows) {
  const date = new Date(row.month + "-01T00:00Z");
  date.setUTCMonth(date.getUTCMonth() - 1);
  const prior = rows.find(r => r.month === date.toISOString().slice(0, 7));
  return prior?.revenue ? (row.revenue / prior.revenue - 1) * 100 : null;
}

export default function Explorer({ data, query }) {
  const [sort, setSort] = useState({ key: "revenue", direction: -1 });
  const [selected, setSelected] = useState("");
  const months = data.monthly_data;
  const max = Math.max(1, ...months.map(r => r.orders));
  const rows = months
    .filter(r => (label(r.month) + " " + r.month).toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => sort.direction * (sort.key === "month"
      ? a.month.localeCompare(b.month) : a[sort.key] - b[sort.key]));
  const current = rows.find(r => r.month === selected) || rows[0];
  const share = current && data.total_revenue ? current.revenue / data.total_revenue * 100 : 0;

  if (!current) return <p role="status">{months.length ? "No matching months. Try Nov or 2011." : "No records for these filters."}</p>;

  return (
    <section className="explorer">
      <div className="ledger" tabIndex={0} aria-label="Monthly results">
        <table>
          <thead><tr>
            {["month", "revenue", "orders"].map(key => (
              <th key={key} aria-sort={sort.key !== key ? "none" : sort.direction === 1 ? "ascending" : "descending"}>
                <button onClick={() => setSort({ key, direction: sort.key === key ? -sort.direction : -1 })}>
                  {key} {sort.key === key ? sort.direction === 1 ? "↑" : "↓" : "↕"}
                </button>
              </th>
            ))}
            <th title="Revenue change vs prior month">MoM</th><th>Volume</th>
          </tr></thead>
          <tbody>{rows.map(row => {
            const delta = growth(row, months);
            return (
              <tr key={row.month} className={row === current ? "chosen" : ""} onClick={() => setSelected(row.month)}>
                <td><button aria-pressed={row === current}>{label(row.month)}</button></td>
                <td>{money(row.revenue)}</td><td>{number(row.orders)}</td>
                <td style={{color: delta == null ? "inherit" : delta < 0 ? "#ff958a" : "#7be1bb"}}>{percent(delta)}</td>
                <td><div className="volume"><i style={{width: row.orders / max * 100 + "%"}} /></div></td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
      <aside aria-live="polite">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">{label(current.month)}</h2><small>Month detail</small>
        </div>
        <div className="share" style={{"--share": share + "%"}}>
          <div><strong>{share.toFixed(1)}%</strong>of filtered revenue</div>
        </div>
        <dl>{[
          ["Gross revenue", money(current.revenue)],
          ["Orders", number(current.orders)],
          ["Average order", current.orders ? money(current.revenue / current.orders) : "—"],
          ["Revenue vs prior month", percent(growth(current, months))],
        ].map(([title, value]) => <div key={title}><dt>{title}</dt><dd>{value}</dd></div>)}</dl>
        {current.month === "2011-12" && <p className="text-xs text-slate-400">December 2011 data is incomplete.</p>}
      </aside>
    </section>
  );
}
