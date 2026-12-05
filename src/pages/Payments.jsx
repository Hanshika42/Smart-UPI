
import { useState } from "react";
import Card from "../components/Card";
import Modal from "../components/Modal";

import { loadData, saveData } from "../utils/storage";

import {
  formatINR,
  recommendAccount,
} from "../utils/calculations";

import { checkPaymentRisk } from "../utils/fraudDetection";

export default function Payments() {
  const [data, setData] = useState(loadData);

  const [recipient, setRecipient] = useState(
    data.people[0] || ""
  );

  const [newRecipient, setNewRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [account, setAccount] = useState("b");
  const [review, setReview] = useState(null);

  const value = Number(amount) || 0;

  const recommendation = recommendAccount(
    value,
    data.accounts,
    data.settings
  );

  const selectedAccount = data.accounts.find(
    (a) => a.id === account
  );

  const updateAccount = (id) => {
    setAccount(id);
  };

  const handleAmount = (value) => {
    setAmount(value);

    if (Number(value) > 0) {
      const result = recommendAccount(
        Number(value),
        data.accounts,
        data.settings
      );

      if (result.id) {
        setAccount(result.id);
      }
    }
  };

  const handlePayment = () => {
    const name =
      recipient === "__new"
        ? newRecipient.trim()
        : recipient;

    if (!name || value <= 0) {
      alert("Enter recipient and valid amount.");
      return;
    }

    const selected = data.accounts.find(
      (a) => a.id === account
    );

    if (!selected || selected.bal < value) {
      alert("Insufficient account balance.");
      return;
    }

    const result = checkPaymentRisk(
      name,
      value,
      data.transactions,
      data.settings.thr
    );

    setReview({
      name,
      amount: value,
      account,
      ...result,
    });
  };

  const confirmPayment = () => {
    if (!review) return;

    const updated = {
      ...data,
      accounts: data.accounts.map((a) =>
        a.id === review.account
          ? { ...a, bal: a.bal - review.amount }
          : a
      ),

      people: data.people.includes(review.name)
        ? data.people
        : [...data.people, review.name],

      transactions: [
        {
          id: Date.now(),
          type: "sent",
          who: review.name,
          amt: review.amount,
          ts: Date.now(),
          cat: "Transfer",
          st: "Success",
          method: selectedAccount?.name || "",
          risk: review.risk,
        },
        ...data.transactions,
      ],
    };

    setData(updated);
    saveData(updated);

    setReview(null);
    setAmount("");
    setNewRecipient("");

    alert(
      `Payment of ${formatINR(review.amount)} simulated successfully!`
    );
  };

  return (
    <div>
      <h1>💸 Payments</h1>

      <div className="page-grid">

        <Card title="Send Money">

          <label>Recipient</label>

          <select
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
          >
            {data.people.map((person) => (
              <option key={person} value={person}>
                {person}
              </option>
            ))}

            <option value="__new">
              + New Recipient
            </option>
          </select>

          {recipient === "__new" && (
            <input
              placeholder="Recipient name"
              value={newRecipient}
              onChange={(e) =>
                setNewRecipient(e.target.value)
              }
            />
          )}

          <label>Amount (₹)</label>

          <input
            type="number"
            min="1"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) =>
              handleAmount(e.target.value)
            }
          />

          <label>Pay From</label>

          <select
            value={account}
            onChange={(e) =>
              updateAccount(e.target.value)
            }
          >
            {data.accounts.map((a) => (
              <option
                key={a.id}
                value={a.id}
                disabled={a.bal < value}
              >
                {a.name} ({formatINR(a.bal)})
              </option>
            ))}
          </select>

          <Card>
            <b>💡 Smart Account Recommendation</b>

            <p className="muted">
              {value > 0
                ? recommendation.message
                : "Enter an amount to get a recommendation."}
            </p>
          </Card>

          <button onClick={handlePayment}>
            Review Payment
          </button>

        </Card>

        <Card title="🛡️ Payment Safety">
          <h3>How fraud checks work</h3>

          <p className="muted">
            SmartUPI checks payment patterns before
            simulated transactions.
          </p>

          <ul>
            <li>New recipient detection</li>
            <li>Unusually high payment detection</li>
            <li>High-value payment warnings</li>
            <li>Possible duplicate payment detection</li>
          </ul>

          <p className="muted">
            These are basic demonstration rules,
            not a complete fraud prevention system.
          </p>
        </Card>

      </div>

      {review && (
        <Modal
          title="Review Payment"
          onClose={() => setReview(null)}
        >
          <h2>{formatINR(review.amount)}</h2>

          <p>
            Recipient: <b>{review.name}</b>
          </p>

          <p>
            Risk Level:{" "}
            <span className={`risk ${review.risk}`}>
              {review.risk}
            </span>
          </p>

          {review.warnings.map((warning, index) => (
            <p key={index}>⚠️ {warning}</p>
          ))}

          {review.duplicate && (
            <p>
              🔁 Possible duplicate payment detected.
            </p>
          )}

          <p className="muted">
            Verify recipient details before proceeding.
            This payment is simulated.
          </p>

          <button
            className="secondary"
            onClick={() => setReview(null)}
          >
            Cancel
          </button>

          <button onClick={confirmPayment}>
            Proceed Anyway
          </button>
        </Modal>
      )}
    </div>
  );
}
