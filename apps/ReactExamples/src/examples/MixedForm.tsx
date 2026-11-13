import { useState, type FormEvent } from "react";
import { RenderBadge } from "./context-api/components/RenderBadge";

// A form with 10 fields: 4 are CONTROLLED (kept in React state) and 6 are UNCONTROLLED (kept by the browser).
//
// Controlled: use state when the screen must react to every change while the user types or selects
//   (live validation, a strength meter, a character counter, something that depends on a selected option).
//   Each change calls setState, so the component renders again. That is the price.
// Uncontrolled: when you only need the value at submit time, let the browser keep it.
//   Give the input a name and a defaultValue. Typing does not touch React, so nothing renders again.
//   On submit, new FormData(form) reads all of them at once. (A ref on each input also works.)
//
// The "renders" badge at the top shows it: type in a controlled field and the number goes up, type in an uncontrolled one and it does not.

const COUNTRIES = [
  { code: "IN", name: "India", dial: "+91" },
  { code: "US", name: "United States", dial: "+1" },
  { code: "GB", name: "United Kingdom", dial: "+44" },
];
const BIO_LIMIT = 120;

function passwordStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ["Too weak", "Weak", "Fair", "Good", "Strong"];
  return { score, label: password ? labels[score] : "" };
}

const input = "w-full rounded-md border border-slate-300 px-2 py-1";
const label = "block text-sm font-medium";

export function MixedForm() {
  // The 4 controlled fields: one state each.
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [country, setCountry] = useState("IN");

  // Values worked out from the state during render. They are why these fields need state: the screen depends on what was typed.
  const usernameValid = /^[a-z0-9_]{3,20}$/i.test(username);
  const strength = passwordStrength(password);
  const dialCode = COUNTRIES.find((c) => c.code === country)?.dial ?? "";

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // The uncontrolled fields are read from the DOM now, by their name.
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "");

    const allFields = {
      // controlled: the value is in state
      username,
      password, // never log a password in real code: this is only a demo
      bio,
      country,
      // uncontrolled: the value is in the DOM
      fullName: text("fullName"),
      email: text("email"),
      phone: text("phone"),
      birthDate: text("birthDate"),
      website: text("website"),
      notes: text("notes"),
    };

    console.log("Submitted form:", allFields);
    console.table(allFields);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <p className="text-sm text-slate-600">
        This component rendered <RenderBadge /> time(s). Type in a controlled field and the number goes up. Type in an uncontrolled field and it stays.
        Press Submit and open the browser console (DevTools, Console tab) to see all 10 values.
      </p>

      <fieldset className="space-y-4 rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold">Controlled fields (4): kept in React state</legend>

        <div>
          <label htmlFor="username" className={label}>Username</label>
          <input id="username" className={input} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" />
          {username && (
            <p className={`mt-1 text-xs ${usernameValid ? "text-green-700" : "text-red-600"}`}>
              {usernameValid ? "Looks good." : "3 to 20 letters, numbers or underscores."}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className={label}>Password</label>
          <input id="password" type="password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          <div className="mt-2 flex items-center gap-2">
            <div className="flex flex-1 gap-1">
              {[1, 2, 3, 4].map((segment) => (
                <div key={segment} className={`h-1.5 flex-1 rounded ${strength.score >= segment ? "bg-indigo-600" : "bg-slate-100"}`} />
              ))}
            </div>
            <span className="w-16 text-xs text-slate-500">{strength.label}</span>
          </div>
        </div>

        <div>
          <label htmlFor="bio" className={label}>Short bio</label>
          <textarea id="bio" rows={3} maxLength={BIO_LIMIT} className={input} value={bio} onChange={(e) => setBio(e.target.value)} />
          <p className={`mt-1 text-right text-xs ${bio.length >= BIO_LIMIT - 10 ? "text-red-600" : "text-slate-500"}`}>
            {bio.length} / {BIO_LIMIT}
          </p>
        </div>

        <div>
          <label htmlFor="country" className={label}>Country</label>
          <select id="country" className={input} value={country} onChange={(e) => setCountry(e.target.value)}>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">The phone number below uses the {dialCode} code of this country.</p>
        </div>
      </fieldset>

      <fieldset className="space-y-4 rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold">Uncontrolled fields (6): kept by the browser</legend>

        <div>
          <label htmlFor="fullName" className={label}>Full name</label>
          <input id="fullName" name="fullName" defaultValue="" className={input} />
        </div>
        <div>
          <label htmlFor="email" className={label}>Email</label>
          <input id="email" name="email" type="email" defaultValue="" className={input} />
        </div>
        <div>
          <label htmlFor="phone" className={label}>Phone ({dialCode})</label>
          <input id="phone" name="phone" type="tel" defaultValue="" className={input} />
        </div>
        <div>
          <label htmlFor="birthDate" className={label}>Date of birth</label>
          <input id="birthDate" name="birthDate" type="date" defaultValue="" className={input} />
        </div>
        <div>
          <label htmlFor="website" className={label}>Website</label>
          <input id="website" name="website" type="url" defaultValue="" placeholder="https://" className={input} />
        </div>
        <div>
          <label htmlFor="notes" className={label}>Notes</label>
          <textarea id="notes" name="notes" rows={3} defaultValue="" className={input} />
        </div>
      </fieldset>

      <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500">
        Submit
      </button>
    </form>
  );
}
