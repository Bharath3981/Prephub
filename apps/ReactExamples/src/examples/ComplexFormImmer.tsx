import { useEffect, useState } from "react";
import { produce } from "immer";
import type { ChangeEvent, FormEvent } from "react";

// ---------- types ----------
interface Address {
  id: string; // stable key for list rendering and for targeting one address in updates
  village: string;
  city: string;
  state: string;
  country: string;
  pin: string;
}

interface Person {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  company: string;
  addresses: Address[];
}

const STORAGE_KEY = "react-examples:complex-form-immer"; // separate from the plain version

const newId = () => crypto.randomUUID();
const emptyAddress = (): Address => ({ id: newId(), village: "", city: "", state: "", country: "", pin: "" });
const emptyPerson = (): Person => ({
  id: newId(), firstName: "", lastName: "", phone: "", company: "", addresses: [emptyAddress()],
});

// Lazy initial state: read localStorage once, not on every render.
function loadSubmissions(): Person[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Person[]) : [];
  } catch {
    return [];
  }
}

const input = "w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm";
const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";
const primary = "rounded-md bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700";

type AddressField = Exclude<keyof Address, "id">;
type PersonField = Exclude<keyof Person, "id" | "addresses">;

export function ComplexFormImmer() {
  const [submissions, setSubmissions] = useState<Person[]>(loadSubmissions);
  const [draft, setDraft] = useState<Person>(emptyPerson); // the form's working copy
  const [editingId, setEditingId] = useState<string | null>(null);

  // Persist after every change to the saved list.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
  }, [submissions]);

  // With Immer, `produce(state, draft => { ... })` gives a draft you may "mutate".
  // Immer records the changes and returns a new immutable object (unchanged parts keep identity).
  // Passing produce(recipe) as the setState argument is the curried form: it becomes (state) => newState.

  // ----- object field: just assign -----
  function setField(field: PersonField, value: string) {
    setDraft(produce((d: Person) => {
      d[field] = value;
    }));
  }

  // ----- nested array item: find it and assign, no map and no spread -----
  function setAddressField(addressId: string, field: AddressField, value: string) {
    setDraft(produce((d: Person) => {
      const address = d.addresses.find((a) => a.id === addressId);
      if (address) address[field] = value;
    }));
  }

  function addAddress() {
    setDraft(produce((d: Person) => {
      d.addresses.push(emptyAddress()); // push is fine on a draft
    }));
  }

  function removeAddress(addressId: string) {
    setDraft(produce((d: Person) => {
      const index = d.addresses.findIndex((a) => a.id === addressId);
      if (index !== -1) d.addresses.splice(index, 1);
    }));
  }

  // ----- save: add to the list (array) or replace one item in it -----
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (editingId) {
      setSubmissions(produce((list: Person[]) => {
        const index = list.findIndex((p) => p.id === editingId);
        if (index !== -1) list[index] = draft; // replace
      }));
    } else {
      setSubmissions(produce((list: Person[]) => {
        list.push(draft); // append
      }));
    }
    resetForm();
  }

  function startEdit(person: Person) {
    setDraft(person); // safe: Immer froze `person`, and produce() never mutates the original
    setEditingId(person.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteSubmission(id: string) {
    setSubmissions(produce((list: Person[]) => {
      const index = list.findIndex((p) => p.id === id);
      if (index !== -1) list.splice(index, 1);
    }));
    if (editingId === id) resetForm();
  }

  function resetForm() {
    setDraft(emptyPerson());
    setEditingId(null);
  }

  const onPerson = (field: PersonField) => (e: ChangeEvent<HTMLInputElement>) => setField(field, e.target.value);
  const onAddress = (id: string, field: AddressField) => (e: ChangeEvent<HTMLInputElement>) =>
    setAddressField(id, field, e.target.value);

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-lg font-semibold">{editingId ? "Edit submission" : "New submission"}</h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">First name
            <input required className={input} value={draft.firstName} onChange={onPerson("firstName")} />
          </label>
          <label className="space-y-1 text-sm">Last name
            <input required className={input} value={draft.lastName} onChange={onPerson("lastName")} />
          </label>
          <label className="space-y-1 text-sm">Phone
            <input className={input} type="tel" value={draft.phone} onChange={onPerson("phone")} />
          </label>
          <label className="space-y-1 text-sm">Company
            <input className={input} value={draft.company} onChange={onPerson("company")} />
          </label>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Addresses ({draft.addresses.length})</h3>
            <button type="button" className={btn} onClick={addAddress}>+ Add address</button>
          </div>

          {draft.addresses.map((a, i) => (
            <fieldset key={a.id} className="space-y-2 rounded-lg border border-slate-200 p-3">
              <div className="flex items-center justify-between">
                <legend className="text-sm font-medium text-slate-600">Address {i + 1}</legend>
                <button
                  type="button"
                  className="text-sm text-red-600 hover:underline disabled:opacity-40"
                  disabled={draft.addresses.length === 1}
                  onClick={() => removeAddress(a.id)}
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <input className={input} placeholder="Village" value={a.village} onChange={onAddress(a.id, "village")} />
                <input className={input} placeholder="City" value={a.city} onChange={onAddress(a.id, "city")} />
                <input className={input} placeholder="State" value={a.state} onChange={onAddress(a.id, "state")} />
                <input className={input} placeholder="Country" value={a.country} onChange={onAddress(a.id, "country")} />
                <input className={input} placeholder="PIN" value={a.pin} onChange={onAddress(a.id, "pin")} />
              </div>
            </fieldset>
          ))}
        </div>

        <div className="flex gap-2">
          <button type="submit" className={primary}>{editingId ? "Save changes" : "Submit"}</button>
          {editingId && <button type="button" className={btn} onClick={resetForm}>Cancel edit</button>}
        </div>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Submissions ({submissions.length})</h2>
        {submissions.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing submitted yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Name</th>
                  <th className="pr-3">Phone</th>
                  <th className="pr-3">Company</th>
                  <th className="pr-3">Addresses</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {submissions.map((p) => (
                  <tr key={p.id} className={`border-b align-top ${p.id === editingId ? "bg-indigo-50" : ""}`}>
                    <td className="py-2 pr-3">{p.firstName} {p.lastName}</td>
                    <td className="pr-3">{p.phone}</td>
                    <td className="pr-3">{p.company}</td>
                    <td className="pr-3">
                      {p.addresses.map((a) => (
                        <div key={a.id}>{[a.village, a.city, a.state, a.country, a.pin].filter(Boolean).join(", ")}</div>
                      ))}
                    </td>
                    <td className="space-x-2 whitespace-nowrap py-2">
                      <button className="text-indigo-600 hover:underline" onClick={() => startEdit(p)}>Edit</button>
                      <button className="text-red-600 hover:underline" onClick={() => deleteSubmission(p.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
