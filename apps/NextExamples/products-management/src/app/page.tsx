export default function Home() {
  const isItBrowser = typeof window !== "undefined";
  console.log("isItBrowser", isItBrowser);
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <button>Click</button>
      <p>You clicked times</p>
    </div>
  );
}
