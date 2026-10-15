let name1 = {
  firstName: "John",
  lastName: "Doe"
}

const printFullName = function(hometown, state) {
  console.log(this.firstName + " " + this.lastName + " from " + hometown + ", " + state);
}

//printFullName.call(name1, "Los Angeles", "CA"); // John Doe from Los Angeles, CA

let name2 = {
  firstName: "Jane",
  lastName: "Smith"
}

//printFullName.apply(name2, ["New York", "NY"]); // Jane Smith from New York, NY

//bind method
const printFullNameForName1 = printFullName.bind(name1, "Los Angeles", "CA");
printFullNameForName1(); // John Doe from Los Angeles, CA

const printFullNameForName2 = printFullName.bind(name2, "New York", "NY");
printFullNameForName2(); // Jane Smith from New York, NY