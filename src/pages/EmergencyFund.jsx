
import { useState } from "react";
import Card from "../components/Card";
import { loadData, saveData } from "../utils/storage";
import { formatINR, percentage } from "../utils/calculations";

export default function EmergencyFund() {
  const [data, setData] = useState(loadData);

  const [amount, setAmount] = useState("");
  const [account, setAccount] = useState(data.settings.pref);
  const [target, setTarget] = useState(data.emergency.target);
  const [reason, setReason] = useState("Medical expenses");

  const fund = data.emergency;

  const deposit = () => {
    const value = Number(amount);

    const bank = data.accounts.find(
      (a) => a.id === account
    );

    if (value <= 0 || !bank || bank.bal < value) {
      alert("Invalid amount or insufficient balance.");
      return;
    }

    const updated = {
      ...data,

      accounts: data.accounts.map((a) =>
        a.id === account
          ? { ...a, bal: a.bal - value }
          : a
      ),

      emergency: {
        ...fund,
        balance: fund.balance + value,
        history: [
          {
            type: "Deposit",
            amount: value,
            ts: Date.now(),
          },
          ...fund.history,
        ],
      },

      transactions: [
        {
          id: Date.now(),
          type: "emergency",
          who: "Emergency Fund",
          amt: value,
          ts: Date.now(),
          cat: "Deposit",
          st: "Success",
          method: bank.name,
          risk: "",
        },
        ...data.transactions,
      ],
    };

    setData(updated);
    saveData(updated);

    setAmount("");
    alert("Deposit added successfully!");
  };

  const withdraw = () => {
    const value = Number(amount);

    if (value <= 0 || value > fund.balance) {
      alert("Enter a valid withdrawal amount.");
      return;
    }

    const confirmed = window.confirm(
      `Withdraw ${formatINR(value)} for ${reason}?`
    );

    if (!confirmed) return;

    const updated = {
      ...data,

      accounts: data.accounts.map((a) =>
        a.id === data.settings.pref
          ? { ...a, bal: a.bal + value }
          : a
      ),

      emergency: {
        ...fund,
        balance: fund.balance - value,
        history: [
          {
            type: "Withdrawal",
            amount: value,
            reason,
            ts: Date.now(),
          },
          ...fund.history,
        ],
      },

      transactions: [
        {
          id: Date.now(),
          type: "emergency",
          who: `Emergency Fund: ${reason}`,
          amt: value,
          ts: Date.now(),
          cat: "Withdrawal",
          st: "Success",
          method: "Preferred account",
          risk: "",
        },
        ...data.transactions,
      ],
    };

    setData(updated);
    saveData(updated);

    setAmount("");
    alert("Withdrawal completed successfully!");
  };

  const updateTarget = () => {
    if (Number(target) <= 0) {
      alert("Enter a valid target.");
      return;
    }

    const updated = {
      ...data,
      emergency: {
        ...fund,
        target: Number(target),
      },
    };

    setData(updated);
    saveData(updated);
    alert("Target updated!");
  };

  return (
    <div>
      <h1>🐷 Emergency Fund</h1>

      <div className="page-grid">

        <Card title="Emergency Savings">
          <div className="big">
            {formatINR(fund.balance)}
          </div>

          <p className="muted">
            Target: {formatINR(fund.target)}
          </p>

          <div className="progress">
            <div
              className="progress-fill"
              style={{
                width:
                  percentage(fund.balance, fund.target) +
                  "%",
              }}
            />
          </div>

          <p>
            {percentage(fund.balance, fund.target)}%
            completed
          </p>

          <p className="muted">
            This balance is separate from everyday payment
            accounts.
          </p>
        </Card>

        <Card title="Add Money">
          <label>Amount (₹)</label>

          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <label>From Account</label>

          <select
            value={account}
            onChange={(e) => setAccount(e.target.value)}
          >
            {data.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({formatINR(a.bal)})
              </option>
            ))}
          </select>

          <button onClick={deposit}>
            Deposit Money
          </button>
        </Card>

        <Card title="Update Savings Target">
          <input
            type="number"
            min="1"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          />

          <button onClick={updateTarget}>
            Update Target
          </button>
        </Card>

        <Card title="Emergency Withdrawal">
          <label>Reason</label>

          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            <option>Medical expenses</option>
            <option>Urgent travel</option>
            <option>Unexpected bills</option>
          </select>

          <label>Amount (₹)</label>

          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <button onClick={withdraw}>
            Review and Withdraw
          </button>
        </Card>

      </div>

      <Card title="Emergency Fund History">
        {fund.history.map((h, index) => (
          <div className="row" key={index}>
            <div>
              <b>{h.type}</b>
              <div className="muted">
                {h.reason || "Emergency savings"}
                {" · "}
                {new Date(h.ts).toLocaleDateString()}
              </div>
            </div>

            <b>
              {h.type === "Deposit" ? "+" : "−"}
              {formatINR(h.amount)}
            </b>
          </div>
        ))}
      </Card>
    </div>
  );
}
