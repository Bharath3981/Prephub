import { useEffect, useState } from "react";

const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100 disabled:opacity-50";
const field = "rounded-md border px-2 py-1 text-sm";

// ---------------------------------------------------------------------------------------------
// A RACE CONDITION ON THE SERVER: many buyers, one item.
//
// This page sends several "place order" requests at the SAME moment (Promise.all) to the PrepHub API, and it does NOT try to
// protect anything: no abort, no ignoring answers. The buyers would be different people on different computers, so nothing in
// the browser could stop them. The API has to protect the stock, and which way it does that is the `strategy` you choose.
//
// Needs the API running (development only: the routes are not mounted in production):   yarn api:dev
//
// One setup, three fields: Strategy, Buyers, Items in stock. "Set" saves them in the database. The stock field follows the database:
// after Set and after every Buy it shows what the state call returns, so you watch the stock go down with the orders.
//
// The calls (apps/api):
//   Set    POST .../reset  {stock, strategy, buyers}   saves the setup in the database (and removes the old orders)
//   Buy    POST .../orders {buyer, strategy}           once per buyer, all at the same moment
//   Check  GET  .../state                              read right after the buyers are answered: the stock field and the verdict come from it
// Nothing is slowed down on purpose: the race comes from the real time the server needs between reading the stock and writing it.
// The code that sells the item, one function per strategy: apps/api/src/repos/repo.example-order.ts
// ---------------------------------------------------------------------------------------------
const API = "/api/v1/real-time-examples"; // forwarded to http://localhost:5001 by the dev server (see vite.config.ts)

type Strategy = "naive" | "atomic" | "row-lock" | "optimistic";

const STRATEGY_NAMES: Record<Strategy, string> = { naive: "naive (the bug)", atomic: "atomic update", "row-lock": "row lock", optimistic: "optimistic version" };

const STRATEGY_INFO: Record<Strategy, string> = {
  naive: "NAIVE (the bug): read the stock, check it in code, then write. Between the read and the write other requests run, so every buyer sees 'one left'.",
  atomic: "ATOMIC: one SQL statement checks and changes the stock together: UPDATE ... SET stock = stock - 1 WHERE stock >= 1. Only one buyer changes a row; the others change 0 rows.",
  "row-lock": "ROW LOCK: a transaction locks the product row (SELECT ... FOR UPDATE). Other buyers wait for the lock, then see the real stock.",
  optimistic: "OPTIMISTIC: no lock. Update only if the product's version is still the one that was read; otherwise read again and retry.",
};

interface State {
  product: { stock: number; initialStock: number; strategy: Strategy; buyers: number };
  orders: unknown[];
  oversold: boolean;
}
interface Answer {
  buyer: string;
  status: number;
  message: string;
  ms: number;
}

async function call<T>(path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(API + path, { headers: { "content-type": "application/json" }, ...init });
  return { status: response.status, body: (await response.json()) as T };
}

export function PlaceOrder() {
  // The three fields. They start from what the database holds and stay editable.
  const [strategy, setStrategy] = useState<Strategy>("naive");
  const [buyers, setBuyers] = useState(5);
  const [stock, setStock] = useState(1);

  // The last answer of the state call: used for the orders count and the verdict.
  const [state, setState] = useState<State | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [summary, setSummary] = useState("");
  const [running, setRunning] = useState(false);

  // Put everything the database says into the three fields.
  const showSetup = (data: State) => {
    setState(data);
    setStrategy(data.product.strategy);
    setBuyers(data.product.buyers);
    setStock(data.product.stock);
  };

  // When the page opens, the fields show what the database holds.
  useEffect(() => {
    call<{ data: State }>("/state").then(
      ({ body }) => showSetup(body.data),
      () => setSummary("Could not reach the API. Is it running (yarn api:dev)? After the proxy was added the example dev server must be restarted too."),
    );
  }, []);

  // Set: save the three fields. Every Set starts over: it also removes the orders of earlier runs.
  const saveSetup = async () => {
    setRunning(true);
    try {
      const { body } = await call<{ data: State }>("/reset", { method: "POST", body: JSON.stringify({ stock, strategy, buyers }) });
      setAnswers([]);
      showSetup(body.data);
      setSummary(`Saved: ${stock} item(s), ${buyers} buyers, ${STRATEGY_NAMES[strategy]}. Now press "Buyers buy at the same time" (as often as you like).`);
    } catch (error) {
      setSummary(`Could not reach the API: ${(error as Error).message}`);
    } finally {
      setRunning(false);
    }
  };

  // Buy: every buyer clicks "buy" at the same instant. Nothing is reset: it works on the stock the database holds now, so pressing it
  // again continues where the last run stopped.
  const buyTogether = async () => {
    setRunning(true);
    try {
      const started = performance.now();

      // Promise.all starts every request at once, without waiting for the others: that is what "at the same time" means here.
      const results = await Promise.all(
        Array.from({ length: buyers }, async (_, index): Promise<Answer> => {
          const buyer = `User ${index + 1}`;
          const sentAt = performance.now();
          const { status, body } = await call<{ error?: { code: string; message: string } }>("/orders", { method: "POST", body: JSON.stringify({ buyer, strategy }) });
          return { buyer, status, message: status === 201 ? "Order accepted" : `${body.error?.code}: ${body.error?.message}`, ms: Math.round(performance.now() - sentAt) };
        }),
      );

      setAnswers(results);
      setSummary(`${results.filter((a) => a.status === 201).length} of ${buyers} requests were accepted. All ${buyers} were sent at once and answered within ${Math.round(performance.now() - started)} ms.`);
      // Check: ask the database what happened. The answers above only say what each buyer was told; only the database knows how much
      // stock is left and how many orders really exist (the naive version can say "accepted" to more buyers than there are items).
      const data = (await call<{ data: State }>("/state")).body.data;
      setState(data);
      setStock(data.product.stock); // only the stock follows the database here; strategy and buyers stay as typed
    } catch (error) {
      setSummary(`Could not reach the API: ${(error as Error).message}`);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate-600">
        One item is in stock and several buyers click "buy" at the same moment. This page has no protection on purpose; the PrepHub API has to protect the stock.
        Choose the strategy, the number of buyers and the stock, press <b>Set</b> to save them, then press the buy button as often as you like: the items in stock go down with the orders.
      </p>

      <section className="space-y-3 rounded-lg border border-slate-200 p-4">
        <div className="flex flex-wrap items-end gap-4 text-sm">
          <label className="grid gap-1">
            Strategy
            <select className={field} value={strategy} onChange={(event) => setStrategy(event.target.value as Strategy)}>
              {(Object.keys(STRATEGY_NAMES) as Strategy[]).map((name) => (
                <option key={name} value={name}>
                  {STRATEGY_NAMES[name]}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1">
            Buyers
            <input className={`${field} w-20`} type="number" min={1} max={50} value={buyers} onChange={(event) => setBuyers(Number(event.target.value))} />
          </label>
          <label className="grid gap-1">
            Items in stock
            <input className={`${field} w-24`} type="number" min={1} max={10} value={stock} onChange={(event) => setStock(Number(event.target.value))} />
          </label>
          <button className={btn} disabled={running} onClick={() => void saveSetup()}>
            Set
          </button>
        </div>
        <p className="rounded-md bg-slate-50 p-3 text-sm">{STRATEGY_INFO[strategy]}</p>
        <div className="flex flex-wrap items-center gap-3">
          <button className={btn} disabled={running || !state || state.product.stock < 1} onClick={() => void buyTogether()}>
            Buyers buy at the same time
          </button>
          {state && state.product.stock < 1 && <span className="text-xs text-slate-500">Nothing is left in stock: enter a number in "Items in stock" and press Set.</span>}
        </div>
      </section>

      <section className="space-y-2 rounded-lg border border-slate-200 p-4">
        <h2 className="font-semibold">Answers the buyers got</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs text-slate-500">
              <th className="py-1">Buyer</th>
              <th>HTTP status</th>
              <th>Answer</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {answers.map((answer) => (
              <tr key={answer.buyer} className={`border-b ${answer.status === 201 ? "text-emerald-700" : ""}`}>
                <td className="py-1">{answer.buyer}</td>
                <td>{answer.status}</td>
                <td>{answer.message}</td>
                <td>{answer.ms} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-sm text-slate-600">{summary}</p>
      </section>

      {state && (
        <section className="space-y-1 rounded-lg border border-slate-200 p-4">
          <h2 className="font-semibold">What the database says</h2>
          <p className="text-sm">
            Stock: <b>{state.product.stock}</b> (it started at {state.product.initialStock}). Orders created: <b>{state.orders.length}</b>.
          </p>
          <p className={`text-sm font-medium ${state.oversold ? "text-red-700" : "text-emerald-700"}`}>
            {state.oversold ? `OVERSOLD: ${state.orders.length} orders for ${state.product.initialStock} item(s).` : `Correct: ${state.orders.length} order(s) for ${state.product.initialStock} item(s).`}
          </p>
        </section>
      )}
    </div>
  );
}
