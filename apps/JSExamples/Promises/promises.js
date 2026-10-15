const BASE_URL = "https://jsonplaceholder.typicode.com";

// fetch only rejects on network errors. A 404 or 500 still RESOLVES, so we check res.ok ourselves.
function getJson(path) {
  return fetch(BASE_URL + path).then(function onResponse(res) {
    if (!res.ok) {
      throw new Error(path + " failed: " + res.status);
    }
    return res.json();
  });
}

function getUser() {
  return getJson("/users/1");
}
function getPosts() {
  return getJson("/posts?userId=1");
}
function getTodos() {
  return getJson("/todos?userId=1");
}
function getMissingPost() {
  return getJson("/posts/9999"); // does not exist: 404, so this one fails
}

// Only log a short summary so the console stays readable.
function summary(value) {
  return Array.isArray(value) ? value.length + " items" : value.name;
}

// 1) Promise.all with 3 successful calls: resolves with an array, in the SAME order as the input.
// Promise.all([getUser(), getPosts(), getTodos()]).then(function onAll(results) {
//   console.log("1) all succeeded:", results);
// });

// 2) Promise.all with one failing call: rejects as soon as the failing one fails.
//    The results of the successful calls are thrown away.
// Promise.all([getUser(), getPosts(), getTodos(), getMissingPost()])
//   .then(function onAll(results) {
//     console.log("2) all succeeded:", results); // never runs
//   })
//   .catch(function onError(error) {
//     console.log("2) Promise.all rejected:", error.message);
//   });

// 3) Promise.allSettled: waits for every call and reports each one, so nothing is lost.
// Promise.allSettled([getUser(), getPosts(), getTodos(), getMissingPost()]).then(function onSettled(results) {
//   console.log("3) allSettled:");
//   results.forEach(function show(result, index) {
//     if (result.status === "fulfilled") {
//       console.log("  #" + index, "fulfilled", summary(result.value));
//     } else {
//       console.log("  #" + index, "rejected ", result.reason.message);
//     }
//   });
// });

// 4) Keep the good results with Promise.all: catch inside each call so it never rejects.
function safe(promise) {
  return promise.catch(function onError(error) {
    return { error: error.message };
  });
}
// Promise.all([safe(getUser()), safe(getPosts()), safe(getTodos()), safe(getMissingPost())]).then(function onAll(results) {
//   console.log("4) all with safe():", results.map(function show(r) {
//     return r.error ? r : summary(r);
//   }));
// });

// ---------------------------------------------------------------------------
// Promise.race and Promise.any
// ---------------------------------------------------------------------------

// A promise that rejects after ms milliseconds. Used to put a time limit on a call.
function timeout(ms) {
  return new Promise(function executor(resolve, reject) {
    setTimeout(function done() {
      reject(new Error("timed out after " + ms + "ms"));
    }, ms);
  });
}

// A promise that resolves after ms milliseconds with a label, so we can see who wins.
function delay(label, ms, status = "fulfilled") {
  return new Promise(function executor(resolve, reject) {
    setTimeout(function done() {
      if (status === "fulfilled") {
        resolve(label);
      } else {
        reject(new Error(label));
      }
    }, ms);
  });
}

// 5) Promise.race: settles with the FIRST promise to settle, whether it fulfils or rejects.
// Promise.race([delay("slow (300ms)", 300, "fulfilled"), delay("fast (100ms)", 100, "rejected")]).then(function onRace(winner) {
//   console.log("5) race winner:", winner);
// });

// 6) Promise.race as a timeout: the real call against a timer.
//    1ms is too short for a network call, so the timer wins and race REJECTS.
// Promise.race([getPosts(), timeout(1)])
//   .then(function onRace(posts) {
//     console.log("6) got posts:", summary(posts)); // never runs
//   })
//   .catch(function onError(error) {
//     console.log("6) race rejected:", error.message);
//   });

// 7) Promise.race with a generous timeout: the real call wins and race resolves.
Promise.race([getPosts(), timeout(10000)]).then(function onRace(posts) {
  console.log("7) race resolved:", summary(posts));
});

// 8) Promise.any: settles with the FIRST promise that FULFILS. Rejections are ignored.
//    The failing call comes first in the array, but any() skips it and waits for a success.
// Promise.any([getMissingPost(), getUser(), getTodos()]).then(function onAny(first) {
//   console.log("8) any first success:", summary(first));
// });

// 9) Promise.any when EVERY call fails: rejects with an AggregateError that holds all the reasons.
// Promise.any([getJson("/posts/9998"), getJson("/posts/9999")]).catch(function onError(error) {
//   console.log("9) any rejected:", error.name, "-", error.message);
//   error.errors.forEach(function show(reason, index) {
//     console.log("  #" + index, reason.message);
//   });
// });
