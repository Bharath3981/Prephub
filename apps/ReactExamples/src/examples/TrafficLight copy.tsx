import { useEffect, useState } from "react";

const lightSteps = [
  { color: "red", delay: 5 },
  { color: "orange", delay: 1 },
  { color: "green", delay: 2 },
];
export function TrafficLight() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => {
      setIndex((i) => {
        if (i + 1 >= lightSteps.length) {
          return 0;
        }
        return i + 1;
      });
    }, lightSteps[index].delay * 1000);
    return () => clearTimeout(timer);
  }, [index]);
  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {index}
        {lightSteps.map((step, i) => (
          <div
            key={i}
            style={{
              height: "50px",
              width: "50px",
              backgroundColor: i === index ? step.color : "lightgray",
              borderRadius: "40px",
            }}
          ></div>
        ))}
      </div>
    </div>
  );
}
