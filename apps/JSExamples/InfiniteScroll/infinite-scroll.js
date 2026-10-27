// INFINITE SCROLL in plain JavaScript
//
// The idea: put an empty box (the "sentinel") under the list. The browser tells us, through an IntersectionObserver, when that box
// comes into view. That is the moment to load the next page and add it to the list, which pushes the box down again.
// No scroll listener and no measuring of positions.
//
// The data is from the free fake API JSONPlaceholder: 100 posts, which understands ?_page=1&_limit=10.

const PAGE_SIZE = 10;

const list = document.getElementById("list");
const sentinel = document.getElementById("sentinel");

let page = 1; // the next page to load
let loading = false; // a page is being loaded right now
let hasMore = true; // false after the last page

async function loadPage() {
  if (loading || !hasMore) return; // never ask for two pages at once, never ask after the last one
  loading = true;
  sentinel.textContent = "Loading...";

  try {
    const response = await fetch(`https://jsonplaceholder.typicode.com/posts?_page=${page}&_limit=${PAGE_SIZE}`);
    if (!response.ok) throw new Error(`The server answered ${response.status}`);
    const posts = await response.json();

    for (const post of posts) {
      const item = document.createElement("li");
      item.textContent = `${post.id}. ${post.title}`; // textContent, not innerHTML: the text is shown, never run as HTML
      list.append(item); // add to the end, never replace
    }

    page += 1;
    hasMore = posts.length === PAGE_SIZE; // fewer than a full page: that was the last one
    sentinel.textContent = hasMore ? "" : `That is all ${list.children.length} posts.`;
  } catch (error) {
    sentinel.innerHTML = `Could not load: ${error.message}. <button id="retry">Try again</button>`;
    document.getElementById("retry").addEventListener("click", loadPage);
    loading = false;
    return;
  }

  loading = false;

  // An observer only reports CHANGES. If the sentinel is still on screen after the new posts were added (a tall screen), nothing
  // changed, so nothing would be reported. Watching it again makes the observer report its current state, so loading continues
  // until the screen is full.
  if (hasMore) {
    observer.unobserve(sentinel);
    observer.observe(sentinel);
  }
}

const observer = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) loadPage();
});
observer.observe(sentinel); // the first report (the sentinel is on screen when the page opens) loads page 1
