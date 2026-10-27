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
// API (apps/api):  POST .../reset   POST .../orders {buyer, strategy}   GET .../state
// Nothing is slowed down on purpose: the race comes from the real time the server needs between reading the stock and writing it.
// The code that sells the item, one function per strategy: apps/api/src/repos/repo.example-order.ts
// ---------------------------------------------------------------------------------------------
const API = "/api/v1/real-time-examples"; // forwarded to http://localhost:5001 by the dev server (see vite.config.ts)

type Strategy = "naive" | "atomic" | "row-lock" | "optimistic";

const STRATEGY_INFO: Record<Strategy, string> = {
  naive: "NAIVE (the bug): read the stock, check it in code, then write. Between the read and the write other requests run, so every buyer sees 'one left'.",
  atomic: "ATOMIC: one SQL statement checks and changes the stock together: UPDATE ... SET stock = stock - 1 WHERE stock >= 1. Only one buyer changes a row; the others change 0 rows.",
  "row-lock": "ROW LOCK: a transaction locks the product row (SELECT ... FOR UPDATE). Other buyers wait for the lock, then see the real stock.",
  optimistic: "OPTIMISTIC: no lock. Update only if the product's version is still the one that was read; otherwise read again and retry.",
};

interface State {
  product: { stock: number; initialStock: number };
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
  const [strategy, setStrategy] = useState<Strategy>("naive");
  const [buyers, setBuyers] = useState(5);
  const [stock, setStock] = useState(1);

  const [state, setState] = useState<State | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [summary, setSummary] = useState("");
  const [running, setRunning] = useState(false);

  const reset = async () => {
    const { body } = await call<{ data: State }>("/reset", { method: "POST", body: JSON.stringify({ stock }) });
    setAnswers([]);
    setSummary("");
    setState(body.data);
  };

  // Show the current state when the page opens.
  useEffect(() => {
    call<{ data: State }>("/state").then(
      ({ body }) => setState(body.data),
      () => setSummary("Could not reach the API. Is it running (yarn api:dev) and is the example dev server restarted after the proxy was added?"),
    );
  }, []);

  // The experiment: every buyer clicks "buy" at the same instant.
  const buyTogether = async () => {
    setRunning(true);
    try {
      await reset();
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
      setState((await call<{ data: State }>("/state")).body.data);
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
        Choose how it does that and run the experiment. Start with <b>naive</b>, then try the other three.
      </p>

      <section className="space-y-3 rounded-lg border border-slate-200 p-4">
        <div className="flex flex-wrap items-end gap-4 text-sm">
          <label className="grid gap-1">
            Strategy
            <select className={field} value={strategy} onChange={(event) => setStrategy(event.target.value as Strategy)}>
              <option value="naive">naive (the bug)</option>
              <option value="atomic">atomic update</option>
              <option value="row-lock">row lock</option>
              <option value="optimistic">optimistic version</option>
            </select>
          </label>
          <label className="grid gap-1">
            Buyers
            <input className={`${field} w-20`} type="number" min={1} max={50} value={buyers} onChange={(event) => setBuyers(Number(event.target.value))} />
          </label>
          <label className="grid gap-1">
            Items in stock
            <input className={`${field} w-20`} type="number" min={1} max={10} value={stock} onChange={(event) => setStock(Number(event.target.value))} />
          </label>
        </div>
        <p className="rounded-md bg-slate-50 p-3 text-sm">{STRATEGY_INFO[strategy]}</p>
        <div className="flex gap-2">
          <button className={btn} disabled={running} onClick={() => void buyTogether()}>
            Buyers buy at the same time
          </button>
          <button className={btn} disabled={running} onClick={() => void reset()}>
            Reset
          </button>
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

      <section className="space-y-1 rounded-lg border border-slate-200 p-4">
        <h2 className="font-semibold">What the database says afterwards</h2>
        {state && (
          <>
            <p className="text-sm">
              Stock in the database: <b>{state.product.stock}</b> (it started at {state.product.initialStock}). Orders created: <b>{state.orders.length}</b>.
            </p>
            <p className={`text-sm font-medium ${state.oversold ? "text-red-700" : "text-emerald-700"}`}>
              {state.oversold ? `OVERSOLD: ${state.orders.length} orders for ${state.product.initialStock} item(s).` : `Correct: ${state.orders.length} order(s) for ${state.product.initialStock} item(s).`}
            </p>
          </>
        )}
      </section>
    </div>
  );
}
