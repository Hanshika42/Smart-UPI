
import { useState } from "react";
import Card from "../components/Card";
import { loadData, saveData } from "../utils/storage";
import { formatINR } from "../utils/calculations";

export default function SplitBills() {
  const [data, setData] = useState(loadData);

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupName, setGroupName] = useState("");
  const [members, setMembers] = useState("");

  const [expenseName, setExpenseName] = useState("");
  const [amount, setAmount] = useState("");
  const [payer, setPayer] = useState("You");

  const createGroup = () => {
    const name = groupName.trim();

    const friends = members
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);

    if (!name || !friends.length) {
      alert("Enter group name and members.");
      return;
    }

    const group = {
      id: Date.now().toString(),
      name,
      members: ["You", ...new Set(friends)],
      expenses: [],
      settlements: [],
    };

    const updated = {
      ...data,
      groups: [group, ...data.groups],
    };

    setData(updated);
    saveData(updated);

    setGroupName("");
    setMembers("");
  };

  const getBalances = (group) => {
    const balances = {};

    group.members.forEach((member) => {
      balances[member] = 0;
    });

    group.expenses.forEach((expense) => {
      const share = expense.amount / group.members.length;

      balances[expense.payer] += expense.amount;

      group.members.forEach((member) => {
        balances[member] -= share;
      });
    });

    group.settlements.forEach((settlement) => {
      balances[settlement.from] += settlement.amount;
      balances[settlement.to] -= settlement.amount;
    });

    return balances;
  };

  const getTransfers = (balances) => {
    const creditors = [];
    const debtors = [];

    Object.entries(balances).forEach(([name, value]) => {
      if (value > 0.5) {
        creditors.push({ name, amount: value });
      } else if (value < -0.5) {
        debtors.push({ name, amount: -value });
      }
    });

    const transfers = [];

    let i = 0;
    let j = 0;

    while (
      i < debtors.length &&
      j < creditors.length
    ) {
      const amount = Math.min(
        debtors[i].amount,
        creditors[j].amount
      );

      transfers.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: Math.round(amount),
      });

      debtors[i].amount -= amount;
      creditors[j].amount -= amount;

      if (debtors[i].amount < 0.5) i++;
      if (creditors[j].amount < 0.5) j++;
    }

    return transfers;
  };

  const addExpense = () => {
    const group = data.groups.find(
      (g) => g.id === selectedGroup
    );

    const value = Number(amount);

    if (!group || !expenseName.trim() || value <= 0) {
      alert("Enter valid expense details.");
      return;
    }

    const updatedGroup = {
      ...group,
      expenses: [
        {
          id: Date.now(),
          name: expenseName,
          amount: value,
          payer,
          ts: Date.now(),
        },
        ...group.expenses,
      ],
    };

    const updated = {
      ...data,
      groups: data.groups.map((g) =>
        g.id === group.id ? updatedGroup : g
      ),
    };

    setData(updated);
    saveData(updated);

    setExpenseName("");
    setAmount("");
  };

  const markPaid = (transfer) => {
    const group = data.groups.find(
      (g) => g.id === selectedGroup
    );

    if (!group) return;

    const updatedGroup = {
      ...group,
      settlements: [
        {
          ...transfer,
          ts: Date.now(),
        },
        ...group.settlements,
      ],
    };

    const updated = {
      ...data,
      groups: data.groups.map((g) =>
        g.id === group.id ? updatedGroup : g
      ),
    };

    setData(updated);
    saveData(updated);
  };

  const group = data.groups.find(
    (g) => g.id === selectedGroup
  );

  if (group) {
    const balances = getBalances(group);
    const transfers = getTransfers(balances);

    return (
      <div>
        <h1>{group.name}</h1>

        <button
          className="secondary"
          onClick={() => setSelectedGroup(null)}
        >
          ← All Groups
        </button>

        <div className="page-grid">

          <Card title="Group Balances">
            {group.members.map((member) => {
              const balance = balances[member];

              return (
                <div className="row" key={member}>
                  <b>{member}</b>

                  <span>
                    {balance < -0.5
                      ? `Owes ${formatINR(-balance)}`
                      : balance > 0.5
                      ? `Gets ${formatINR(balance)}`
                      : "Settled"}
                  </span>
                </div>
              );
            })}

            <h3 style={{ marginTop: 20 }}>
              Settlement Suggestions
            </h3>

            {transfers.map((transfer, index) => (
              <div className="row" key={index}>
                <div>
                  {transfer.from} → {transfer.to}
                  <br />
                  <b>{formatINR(transfer.amount)}</b>
                </div>

                <button
                  onClick={() => markPaid(transfer)}
                >
                  Mark Paid
                </button>
              </div>
            ))}

            {!transfers.length && (
              <p className="muted">
                Everyone is settled! 🎉
              </p>
            )}
          </Card>

          <Card title="Add Expense">
            <label>Expense Description</label>

            <input
              value={expenseName}
              onChange={(e) =>
                setExpenseName(e.target.value)
              }
              placeholder="Dinner, Hotel, Travel..."
            />

            <label>Amount (₹)</label>

            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) =>
                setAmount(e.target.value)
              }
              placeholder="Enter amount"
            />

            <label>Paid By</label>

            <select
              value={payer}
              onChange={(e) => setPayer(e.target.value)}
            >
              {group.members.map((member) => (
                <option key={member}>{member}</option>
              ))}
            </select>

            <p className="muted">
              Expense will be divided equally among all
              group members.
            </p>

            <button onClick={addExpense}>
              Add Expense
            </button>
          </Card>

        </div>

        <Card title="Expense History">
          {group.expenses.map((expense) => (
            <div className="row" key={expense.id}>
              <span>
                <b>{expense.name}</b>
                <div className="muted">
                  Paid by {expense.payer}
                </div>
              </span>

              <b>{formatINR(expense.amount)}</b>
            </div>
          ))}
        </Card>

        <Card title="Settlement History">
          {group.settlements.map((s, i) => (
            <div className="row" key={i}>
              {s.from} paid {s.to}
              <b>{formatINR(s.amount)}</b>
            </div>
          ))}
        </Card>
      </div>
    );
  }

  return (
    <div>
      <h1>👥 Split Bills</h1>

      <div className="page-grid">

        <div>
          {data.groups.map((g) => (
            <Card key={g.id}>
              <div className="row">
                <b>{g.name}</b>

                <button
                  onClick={() =>
                    setSelectedGroup(g.id)
                  }
                >
                  Open Group
                </button>
              </div>

              <p className="muted">
                {g.members.join(", ")}
              </p>

              <p className="muted">
                {g.expenses.length} expenses
              </p>
            </Card>
          ))}
        </div>

        <Card title="Create New Group">
          <label>Group Name</label>

          <input
            value={groupName}
            onChange={(e) =>
              setGroupName(e.target.value)
            }
            placeholder="Goa Trip"
          />

          <label>Friends</label>

          <input
            value={members}
            onChange={(e) =>
              setMembers(e.target.value)
            }
            placeholder="Riya, Arjun, Meera"
          />

          <button onClick={createGroup}>
            Create Group
          </button>
        </Card>

      </div>
    </div>
  );
}
