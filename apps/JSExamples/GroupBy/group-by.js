// GROUP an array of objects by a property, with reduce()
//
// groupNamesByCity([{ name: "Asha", city: "Hyderabad" }, { name: "Ravi", city: "Pune" }, { name: "Meena", city: "Hyderabad" }])
//   -> { Hyderabad: ["Asha", "Meena"], Pune: ["Ravi"] }
// An item without a city goes under the key "unknown". The input must not be changed.

export function groupNamesByCity(people) {
  return people.reduce((acc, person) => {
    const city = person.city || "unknown";
    if(acc[city]) {
      acc[city].push(person.name);
    } else {
      acc[city] = [person.name];
    }
    return acc;
  }, {});
}

// ---- checks (nothing to change below) ----
const people = [
  { name: "Asha", city: "Hyderabad" },
  { name: "Ravi", city: "Pune" },
  { name: "Meena", city: "Hyderabad" },
  { name: "Kiran" },
];
let result = groupNamesByCity(people);
console.log(result);
