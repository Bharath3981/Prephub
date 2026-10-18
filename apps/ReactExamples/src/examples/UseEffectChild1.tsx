import { useEffect, useState } from "react";

export function UseEffectChild1() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        console.log("useEffectChild1: useEffect called");
        return () => {
            console.log("useEffectChild1: cleanup function called");
        };
    }, [count]);

    console.log("useEffectChild1: render called with count =", count);

    return (
        <div>
            <p>Count: {count}</p>
            <button onClick={() => setCount(count + 1)}>Increment</button>
        </div>
    );
}