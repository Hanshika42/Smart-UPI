
import { useState } from "react";
import Card from "../components/Card";
import Transaction from "../components/Transaction";
import { loadData } from "../utils/storage";
import {
  formatINR,
  percentage,
  getTotalBalance,
} from "../utils/calculations";

import { Link } from "react-router-dom";

export default function Home() {
  const [data] = useState(loadData);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const spent = data.transactions
    .filter(
      (t) =>
        t.type === "sent" &&
        t.st === "Success" &&
        new Date(t.ts).getMonth() === currentMonth &&
        new Date(t.ts).getFullYear() === currentYear
    )
    .reduce((sum, t) => sum + t.amt, 0);

  const alerts = data.transactions
    .filter(
      (t) =>
        t.risk === "High" ||
        t.risk === "Medium"
    )
    .slice(0, 3);

  const balance = getTotalBalance(data.accounts);

  return (
    <div>
      <h1>Namaste 👋</h1>

      <div className="page-grid">

        <Card title="Total Account Balance">
          <div className="big">
            {formatINR(balance)}
          </div>

          <p className="muted">
            Across all linked accounts
          </p>

          <div className="row">
            <span>Spent this month</span>
            <b>{formatINR(spent)}</b>
          </div>

          <p>
            <Link to="/payments">
              <button>Send Money</button>
            </Link>

            <Link to="/split-bills">
              <button className="secondary">
                Split Bill
              </button>
            </Link>
          </p>
        </Card>

        <Card title="🐷 Emergency Fund">
          <div className="big">
            {formatINR(data.emergency.balance)}
          </div>

          <p className="muted">
            Goal: {formatINR(data.emergency.target)}
          </p>

          <div className="progress">
            <div
              className="progress-fill"
              style={{
                width:
                  percentage(
                    data.emergency.balance,
                    data.emergency.target
                  ) + "%",
              }}
            />
          </div>

          <p>
            <Link to="/emergency-fund">
              <button>Manage Fund</button>
            </Link>
          </p>
        </Card>

        <Card title="⚠️ Safety Alerts">
          {alerts.length ? (
            alerts.map((t) => (
              <div className="row" key={t.id}>
                <div>
                  <b>{t.who}</b>
                  <div className="muted">
                    {formatINR(t.amt)}
                  </div>
                </div>

                <span className={`risk ${t.risk}`}>
                  {t.risk}
                </span>
              </div>
            ))
          ) : (
            <p className="muted">
              No flagged payments yet.
            </p>
          )}

          <p className="muted">
            Always verify recipient details before paying.
          </p>
        </Card>

        <Card title="🎯 Active Savings Goals">
          {data.goals.map((goal) => (
            <div key={goal.id}>
              <div className="row">
                <span>{goal.name}</span>
                <b>
                  {percentage(goal.saved, goal.target)}%
                </b>
              </div>

              <div className="progress">
                <div
                  className="progress-fill"
                  style={{
                    width:
                      percentage(
                        goal.saved,
                        goal.target
                      ) + "%",
                  }}
                />
              </div>

              <p className="muted">
                {formatINR(goal.saved)} of{" "}
                {formatINR(goal.target)}
              </p>
            </div>
          ))}
        </Card>

        <Card title="🧾 Recent Transactions">
          {data.transactions
            .slice(0, 5)
            .map((t) => (
              <Transaction
                key={t.id}
                transaction={t}
              />
            ))}
        </Card>

      </div>
    </div>
  );
}
