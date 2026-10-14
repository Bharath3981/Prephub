// Higher-order function = a function that takes a function as an argument,
// returns a function, or both.


function createUser(name, age) {
    console.log("User Inserted:", name, age);
}

function withLogging(fn) {
    return function(...args) {
        console.log("Calling function:", fn.name);
        const result = fn(...args);
        console.log("Function called:", fn.name);
        return result;
    }
}

const loggedCreateUser = withLogging(createUser);
console.log(loggedCreateUser("Alice", 30)); 
