const today = Date.now();
const day = 86400000;

export const initialData = {
  accounts: [
    { id: "a", name: "HDFC Savings", bal: 2000 },
    { id: "b", name: "SBI Salary", bal: 15000 },
    { id: "c", name: "ICICI Current", bal: 50000 },
  ],

  settings: {
    thr: 10000,
    min: 1000,
    pref: "b",
  },

  transactions: [
    {
      id: 1,
      type: "sent",
      who: "Riya",
      amt: 300,
      ts: today - 2 * day,
      cat: "Friends",
      st: "Success",
      method: "HDFC Savings",
      risk: "Low",
    },
    {
      id: 2,
      type: "sent",
      who: "Swiggy",
      amt: 620,
      ts: today - 3 * day,
      cat: "Food",
      st: "Success",
      method: "HDFC Savings",
      risk: "Low",
    },
    {
      id: 3,
      type: "recv",
      who: "Arjun",
      amt: 800,
      ts: today - 5 * day,
      cat: "Friends",
      st: "Success",
      method: "SBI Salary",
    },
    {
      id: 4,
      type: "sent",
      who: "Riya",
      amt: 450,
      ts: today - 9 * day,
      cat: "Friends",
      st: "Success",
      method: "HDFC Savings",
      risk: "Low",
    },
    {
      id: 5,
      type: "sent",
      who: "Arjun",
      amt: 500,
      ts: today - 20 * day,
      cat: "Friends",
      st: "Success",
      method: "SBI Salary",
      risk: "Low",
    },
    {
      id: 6,
      type: "sent",
      who: "Electricity Board",
      amt: 1800,
      ts: today - 35 * day,
      cat: "Bills",
      st: "Success",
      method: "ICICI Current",
      risk: "Low",
    },
  ],

  groups: [
    {
      id: "g1",
      name: "Goa Dinner",
      members: ["You", "Riya", "Arjun", "Meera"],
      expenses: [],
      settlements: [],
    },
  ],

  goals: [
    {
      id: "l1",
      name: "New laptop",
      target: 10000,
      saved: 4200,
      deadline: "2026-12-31",
      history: [],
    },
    {
      id: "l2",
      name: "Goa trip",
      target: 20000,
      saved: 2500,
      deadline: "2027-03-01",
      history: [],
    },
  ],

  emergency: {
    balance: 5000,
    target: 20000,
    history: [],
  },

  people: [
    "Riya",
    "Arjun",
    "Meera",
    "Kabir",
    "Swiggy",
  ],
};
