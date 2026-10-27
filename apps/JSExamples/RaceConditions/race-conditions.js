// RACE CONDITIONS WITH fetch (plain JavaScript)
//
// Two requests are sent one after the other, but the OLD one answers LAST and overwrites the new one:
//
//   click post 1  --------------------------------------> answer after ~2 s (slow on purpose)
//   click post 2  -------> answer after ~0.5 s
//
// The data is from the free fake API JSONPlaceholder. It is always quick, so post 1 is made slow by hand (see getPost).

const brokenBox = document.getElementById("broken");
const fixedBox = document.getElementById("fixed");
let lastClicked = null; // the post the user asked for last: the screen is right when it shows this one

// A pause that stops when the AbortSignal is aborted (fetch stops the same way).
function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

async function getPost(id, signal) {
  const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, { signal });
  const post = await response.json();
  await sleep(id === 1 ? 2000 : 100, signal); // post 1 is slow
  return post;
}

// Put a post in a box and say whether it is the right one.
function show(box, post) {
  const correct = post.id === lastClicked;
  box.textContent = `Post ${post.id}: ${post.title}\n${correct ? "Correct" : `WRONG: post ${lastClicked} was clicked last`}`;
  box.className = correct ? "ok" : "wrong";
}

// 1. BROKEN: every click sends a request, and whichever answer arrives last is shown.
function loadBroken(id) {
  getPost(id).then((post) => show(brokenBox, post)); // the old answer can arrive after the new one and replace it
}

// 2. FIXED: before a new request, cancel the previous one. Its answer never arrives.
let controller = null;
function loadFixed(id) {
  controller?.abort(); // cancel the previous request, if it is still running
  controller = new AbortController();
  console.log(`loadFixed(${id})`);
  getPost(id, controller.signal)
    .then((post) => {
      console.log(`loadFixed(${id}) answer arrived`);
      show(fixedBox, post);
    })
    .catch((error) => {
      console.log(`loadFixed(${id}) request failed`);
      if (error.name !== "AbortError") throw error; // being cancelled is not an error
    });
}
// Another way to fix it: give every request a number (`const mine = ++latest`) and show the answer only if `mine === latest`.

function clickPost(id) {
  lastClicked = id;
  loadBroken(id);
  //loadFixed(id);
}

// The race on demand: post 1 is slow, post 2 is fast, clicked 50 ms later.
function clickOneThenTwo() {
  clickPost(1);
  setTimeout(() => clickPost(2), 50);
}

function reset() {
  location.reload(); // the simplest way to forget requests that are still running
}
