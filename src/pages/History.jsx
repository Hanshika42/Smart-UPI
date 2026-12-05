
import { useState } from "react";
import Card from "../components/Card";
import Transaction from "../components/Transaction";
import { loadData } from "../utils/storage";
import { formatINR } from "../utils/calculations";

export default function History() {
  const [data] = useState(loadData);

  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [risk, setRisk] = useState("");
  const [minimum, setMinimum] = useState("");

  const transactions = data.transactions.filter((t) => {
    const text = `${t.who} ${t.cat}`.toLowerCase();

    return (
      (!search || text.includes(search.toLowerCase())) &&
      (!type || t.type === type) &&
      (!status || t.st === status) &&
      (!risk || t.risk === risk) &&
      t.amt >= (Number(minimum) || 0)
    );
  });

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - 5 + i);

    const spent = data.transactions
      .filter((t) => {
        const date = new Date(t.ts);

        return (
          ["sent", "intl"].includes(t.type) &&
          t.st === "Success" &&
          date.getMonth() === d.getMonth() &&
          date.getFullYear() === d.getFullYear()
        );
      })
      .reduce((sum, t) => sum + t.amt, 0);

    return {
      name: d.toLocaleString("en", { month: "short" }),
      spent,
    };
  });

  const max = Math.max(...months.map((m) => m.spent), 1);

  return (
    <div>
      <h1>🧾 Transaction History</h1>

      <Card title="Monthly Spending">
        <div className="chart">
          {months.map((m) => (
            <div className="chart-item" key={m.name}>
              <b>{formatINR(m.spent)}</b>

              <div
                className="chart-bar"
                style={{
                  height: `${(m.spent / max) * 150}px`,
                }}
              />

              <span>{m.name}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Filter Transactions">
        <input
          placeholder="Search recipient or category"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="page-grid">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">All Types</option>
            <option value="sent">Sent</option>
            <option value="recv">Received</option>
            <option value="save">Savings</option>
            <option value="intl">International</option>
            <option value="emergency">Emergency</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Success">Success</option>
            <option value="Failed">Failed</option>
          </select>

          <select
            value={risk}
            onChange={(e) => setRisk(e.target.value)}
          >
            <option value="">All Risk Levels</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          <input
            type="number"
            placeholder="Minimum Amount"
            value={minimum}
            onChange={(e) => setMinimum(e.target.value)}
          />
        </div>
      </Card>

      <Card title={`Transactions (${transactions.length})`}>
        {transactions.length ? (
          transactions.map((t) => (
            <Transaction
              key={t.id}
              transaction={t}
            />
          ))
        ) : (
          <p className="muted">
            No transactions found.
          </p>
        )}
      </Card>
    </div>
  );
}
