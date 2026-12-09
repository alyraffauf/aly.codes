import type { ReactElement } from "react";

const ROSE_PATHS = [
  "M17 10h-1a4 4 0 1 1 4-4v.534",
  "M17 6h1a4 4 0 0 1 1.42 7.74l-2.29.87a6 6 0 0 1-5.339-10.68l2.069-1.31",
  "M4.5 17c2.8-.5 4.4 0 5.5.8s1.8 2.2 2.3 3.7c-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2",
  "M9.77 12C4 15 2 22 2 22",
];

type RoseProps = {
  size: number;
  color: string;
  rotate: number;
  flip?: boolean;
  top: number;
  left: number;
};

export function Rose({
  size: roseSize,
  color,
  rotate,
  flip,
  top,
  left,
}: RoseProps): ReactElement {
  // Satori/Yoga only fully resolves absolute position when both width/height
  // and an explicit top+left are set in style; right/bottom offsets fall back
  // to the parent's alignItems/justifyContent instead of the corner intended.
  return (
    <svg
      width={roseSize}
      height={roseSize}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        position: "absolute",
        width: roseSize,
        height: roseSize,
        top,
        left,
        transform: `rotate(${rotate}deg)${flip === true ? " scaleX(-1)" : ""}`,
      }}
    >
      {ROSE_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
      <circle cx="17" cy="8" r="2" />
    </svg>
  );
}
