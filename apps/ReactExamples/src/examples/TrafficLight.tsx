import { useEffect, useState } from "react";

const LIGHT_STEPS = [
  { color: "red", delay: 5 },
  { color: "orange", delay: 1 },
  { color: "green", delay: 4 },
];

export function TrafficLight() {
  const [activeLight, setActivelight] = useState<number>(0);
  useEffect(() => {
    let timer = setTimeout(() => {
      setActivelight((index) => {
        if (index >= 2) {
          return 0;
        } else {
          return activeLight + 1;
        }
      });
    }, LIGHT_STEPS[activeLight].delay * 1000);
    return () => {
      clearTimeout(timer);
    };
  });
  return (
    <div>
      {LIGHT_STEPS.map((light, index) => {
        return (
          <div
            key={light.color}
            style={{
              margin: "10px",
              border: "1px solid black",
              borderRadius: "30px",
              background: index === activeLight ? light.color : "white",
              width: "50px",
              height: "50px",
            }}
          ></div>
        );
      })}
    </div>
  );
}
