import { useRef, useState } from "react";
import { RenderBadge } from "./context-api/components/RenderBadge";

// The same 10 fields as MixedForm, but WITHOUT a <form> element: a plain <div> and a Save button with an onClick.
//
// Without a <form> there is no FormData and no submit event. So:
//  - the 4 controlled fields still live in state (nothing changes for them),
//  - the 6 uncontrolled fields each get a ref (useRef). A ref points to the real input in the page,
//    and ref.current.value reads what the user typed at the moment of the click.
// Typing in a ref input never touches React, so the page does not render again.
//
// What you give up by not using a <form>: Enter does not submit, and the browser does not check type="email" or "required" for you.
// (You can still ask an input: ref.current.checkValidity() or reportValidity().)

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

export function MixedFormRefs() {
  // The 4 controlled fields: one state each.
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [country, setCountry] = useState("IN");

  // The 6 uncontrolled fields: one ref each. useRef(null) starts empty; React fills .current with the input element.
  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const birthDateRef = useRef<HTMLInputElement>(null);
  const websiteRef = useRef<HTMLInputElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);

  const usernameValid = /^[a-z0-9_]{3,20}$/i.test(username);
  const strength = passwordStrength(password);
  const dialCode = COUNTRIES.find((c) => c.code === country)?.dial ?? "";

  // The click handler. This is where all the fields are collected.
  const onSave = () => {
    const allFields = {
      // controlled: the value is in state
      username,
      password, // never log a password in real code: this is only a demo
      bio,
      country,
      // uncontrolled: the value is read from the input through its ref, right now
      fullName: fullNameRef.current?.value ?? "",
      lastName: lastNameRef.current?.value ?? "",
      email: emailRef.current?.value ?? "",
      phone: phoneRef.current?.value ?? "",
      birthDate: birthDateRef.current?.value ?? "",
      website: websiteRef.current?.value ?? "",
      notes: notesRef.current?.value ?? "",
    };

    console.log("Saved:", allFields);
    console.table(allFields);
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600">
        There is no &lt;form&gt; here: only a Save button with an onClick. This component rendered <RenderBadge />{" "}
        time(s). Type in a controlled field and the number goes up. Type in an uncontrolled field and it stays. Press
        Save and open the browser console to see all 10 values.
      </p>

      <fieldset className="space-y-4 rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold">Controlled fields (4): kept in React state</legend>

        <div>
          <label htmlFor="r-username" className={label}>
            Username
          </label>
          <input
            id="r-username"
            className={input}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="off"
          />
          {username && (
            <p className={`mt-1 text-xs ${usernameValid ? "text-green-700" : "text-red-600"}`}>
              {usernameValid ? "Looks good." : "3 to 20 letters, numbers or underscores."}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="r-password" className={label}>
            Password
          </label>
          <input
            id="r-password"
            type="password"
            className={input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          <div className="mt-2 flex items-center gap-2">
            <div className="flex flex-1 gap-1">
              {[1, 2, 3, 4].map((segment) => (
                <div
                  key={segment}
                  className={`h-1.5 flex-1 rounded ${strength.score >= segment ? "bg-indigo-600" : "bg-slate-100"}`}
                />
              ))}
            </div>
            <span className="w-16 text-xs text-slate-500">{strength.label}</span>
          </div>
        </div>

        <div>
          <label htmlFor="r-bio" className={label}>
            Short bio
          </label>
          <textarea
            id="r-bio"
            rows={3}
            maxLength={BIO_LIMIT}
            className={input}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
          <p className={`mt-1 text-right text-xs ${bio.length >= BIO_LIMIT - 10 ? "text-red-600" : "text-slate-500"}`}>
            {bio.length} / {BIO_LIMIT}
          </p>
        </div>

        <div>
          <label htmlFor="r-country" className={label}>
            Country
          </label>
          <select id="r-country" className={input} value={country} onChange={(e) => setCountry(e.target.value)}>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">
            The phone number below uses the {dialCode} code of this country.
          </p>
        </div>
      </fieldset>

      <fieldset className="space-y-4 rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold">
          Uncontrolled fields (6): kept by the browser, read with refs
        </legend>

        <div>
          <label htmlFor="r-fullName" className={label}>
            Full name1
          </label>
          <input id="r-fullName" ref={fullNameRef} defaultValue="" className={input} />
        </div>
        <div>
          <label htmlFor="r-lastName" className={label}>
            Last name
          </label>
          <input id="r-lastName" type="text" ref={lastNameRef} defaultValue="" className={input} />
        </div>
        <div>
          <label htmlFor="r-email" className={label}>
            Email
          </label>
          <input id="r-email" ref={emailRef} type="email" defaultValue="" className={input} />
        </div>
        <div>
          <label htmlFor="r-phone" className={label}>
            Phone ({dialCode})
          </label>
          <input id="r-phone" ref={phoneRef} type="tel" defaultValue="" className={input} />
        </div>
        <div>
          <label htmlFor="r-birthDate" className={label}>
            Date of birth
          </label>
          <input id="r-birthDate" ref={birthDateRef} type="date" defaultValue="" className={input} />
        </div>
        <div>
          <label htmlFor="r-website" className={label}>
            Website
          </label>
          <input id="r-website" ref={websiteRef} type="url" defaultValue="" placeholder="https://" className={input} />
        </div>
        <div>
          <label htmlFor="r-notes" className={label}>
            Notes
          </label>
          <textarea id="r-notes" ref={notesRef} rows={3} defaultValue="" className={input} />
        </div>
      </fieldset>

      {/* type="button": a plain button. It does nothing by itself except run onSave. */}
      <button
        type="button"
        onClick={onSave}
        className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500"
      >
        Save
      </button>
    </div>
  );
}
