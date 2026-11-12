import { useEffect, useState } from "react";

const lightSteps = [
  { color: "red", delay: 1 },
  { color: "orange", delay: 2 },
  { color: "green", delay: 4 },
];

export function TrafficLight() {
  const [lightIndex, setLightIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLightIndex((index) => {
        if (index > 1) {
          return 0;
        } else {
          index++;
          return index;
        }
      });
    }, lightSteps[lightIndex].delay * 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [lightIndex]);
  return (
    <div>
      <div>
        {lightIndex}
        {lightSteps.map((step, index) => {
          return (
            <div
              style={{
                width: "50px",
                height: "50px",
                margin: "5px",
                border: "1px solid black",
                borderRadius: "30px",
                backgroundColor: lightIndex == index ? step.color : "white",
              }}
            ></div>
          );
        })}
      </div>
    </div>
  );
}
