// COOKIES in plain JavaScript
//
// document.cookie is a strange property: reading it gives ONE string with every readable cookie ("a=1; b=2"),
// but assigning to it sets or changes ONE cookie (it does not replace the others).
// The flags go into the same assignment: "name=value; Max-Age=60; Path=/; SameSite=Lax; Secure".
// Cookies marked HttpOnly never appear here: JavaScript cannot read them (only the server can set that flag).

// Set one cookie. Names and values are encoded, so spaces, ";" and "=" cannot break the string.
function setCookie(name, value, { maxAge, sameSite = "Lax", secure = false } = {}) {
  let cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=/; SameSite=${sameSite}`;
  if (maxAge) cookie += `; Max-Age=${maxAge}`; // without Max-Age it is a session cookie
  if (secure) cookie += "; Secure";
  document.cookie = cookie;
}

// Read all readable cookies as an object: "a=1; b=2" -> { a: "1", b: "2" }
function getCookies() {
  if (!document.cookie) return {};
  return Object.fromEntries(
    document.cookie.split("; ").map((pair) => {
      const index = pair.indexOf("=");
      return [decodeURIComponent(pair.slice(0, index)), decodeURIComponent(pair.slice(index + 1))];
    }),
  );
}

// Delete = set the same name and path again with Max-Age=0 (the browser removes it at once).
function deleteCookie(name) {
  document.cookie = `${encodeURIComponent(name)}=; Path=/; Max-Age=0`;
}

// ---- the page ----
const raw = document.getElementById("raw");
const rows = document.getElementById("rows");

function show() {
  raw.textContent = document.cookie || "(empty)";
  rows.replaceChildren(
    ...Object.entries(getCookies()).map(([name, value]) => {
      const row = document.createElement("tr");
      row.innerHTML = "<td></td><td></td><td><button>Delete</button></td>";
      row.children[0].textContent = name;
      row.children[1].textContent = value;
      row.querySelector("button").addEventListener("click", () => {
        deleteCookie(name);
        show();
      });
      return row;
    }),
  );
}

document.getElementById("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const lifetime = document.getElementById("lifetime").value;
  setCookie(document.getElementById("name").value, document.getElementById("value").value, {
    maxAge: lifetime ? Number(lifetime) : undefined,
    sameSite: document.getElementById("sameSite").value,
    secure: document.getElementById("secure").checked,
  });
  show();
});

show();
