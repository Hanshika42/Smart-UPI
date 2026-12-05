
import { useState } from "react";
import Card from "../components/Card";
import { loadData, saveData } from "../utils/storage";
import { formatINR, percentage } from "../utils/calculations";

export default function Savings() {
  const [data, setData] = useState(loadData);

  const [goalName, setGoalName] = useState("");
  const [target, setTarget] = useState("");
  const [deadline, setDeadline] = useState("");

  const [goalId, setGoalId] = useState(
    data.goals[0]?.id || ""
  );

  const [amount, setAmount] = useState("");
  const [account, setAccount] = useState(data.settings.pref);

  const createGoal = () => {
    if (!goalName.trim() || Number(target) <= 0) {
      alert("Enter valid goal details.");
      return;
    }

    const goal = {
      id: Date.now().toString(),
      name: goalName,
      target: Number(target),
      saved: 0,
      deadline: deadline || "Not set",
      history: [],
    };

    const updated = {
      ...data,
      goals: [...data.goals, goal],
    };

    setData(updated);
    saveData(updated);

    setGoalName("");
    setTarget("");
    setDeadline("");
  };

  const contribute = () => {
    const value = Number(amount);

    const goal = data.goals.find(
      (g) => g.id === goalId
    );

    const bank = data.accounts.find(
      (a) => a.id === account
    );

    if (!goal || value <= 0) {
      alert("Enter a valid contribution.");
      return;
    }

    if (!bank || bank.bal < value) {
      alert("Insufficient account balance.");
      return;
    }

    const history = {
      amount: value,
      ts: Date.now(),
    };

    const updated = {
      ...data,

      accounts: data.accounts.map((a) =>
        a.id === account
          ? { ...a, bal: a.bal - value }
          : a
      ),

      goals: data.goals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              saved: g.saved + value,
              history: [history, ...g.history],
            }
          : g
      ),

      transactions: [
        {
          id: Date.now(),
          type: "save",
          who: goal.name,
          amt: value,
          ts: Date.now(),
          cat: "Savings",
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
    alert("Savings contribution added!");
  };

  const totalPoints = data.goals.reduce(
    (sum, goal) => sum + goal.history.length * 10,
    0
  );

  return (
    <div>
      <h1>🎯 Savings Goals</h1>

      <div className="page-grid">
        <div>
          {data.goals.map((goal) => (
            <Card key={goal.id}>
              <h3>{goal.name}</h3>

              <div className="row">
                <span>{formatINR(goal.saved)}</span>
                <b>
                  {percentage(goal.saved, goal.target)}%
                </b>
              </div>

              <div className="progress">
                <div
                  className="progress-fill"
                  style={{
                    width:
                      percentage(goal.saved, goal.target) +
                      "%",
                  }}
                />
              </div>

              <p className="muted">
                Target: {formatINR(goal.target)}
              </p>

              <p className="muted">
                Deadline: {goal.deadline}
              </p>

              {goal.saved >= goal.target && (
                <p>🎉 Goal Completed!</p>
              )}
            </Card>
          ))}
        </div>

        <div>
          <Card title="Add Contribution">
            <label>Select Goal</label>

            <select
              value={goalId}
              onChange={(e) => setGoalId(e.target.value)}
            >
              {data.goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>

            <label>Amount (₹)</label>

            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />

            <label>Pay From</label>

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

            <button onClick={contribute}>
              Add Money
            </button>
          </Card>

          <Card title="Create New Goal">
            <input
              placeholder="Goal Name"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
            />

            <input
              type="number"
              min="1"
              placeholder="Target Amount"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />

            <label>Deadline</label>

            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />

            <button onClick={createGoal}>
              Create Goal
            </button>
          </Card>
        </div>
      </div>

      <Card title={`🏅 Savings Points: ${totalPoints}`}>
        <p className="muted">
          Earn 10 virtual points for every contribution.
        </p>
      </Card>

      <Card title="Savings History">
        {data.goals.flatMap((goal) =>
          goal.history.map((h, i) => (
            <div className="row" key={`${goal.id}-${i}`}>
              <span>
                {goal.name}
                <div className="muted">
                  {new Date(h.ts).toLocaleDateString()}
                </div>
              </span>

              <b>+{formatINR(h.amount)}</b>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
