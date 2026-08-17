import type { RectangleProps } from "recharts";

type ChartBarShapeProps<T> = RectangleProps & {
  payload?: T;
  getColor: (item: T) => string;
};

export default function ChartBarShape<T>({
  x,
  y,
  width,
  height,
  payload,
  getColor,
}: ChartBarShapeProps<T>) {
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={4}
      fill={payload ? getColor(payload) : undefined}
      style={{ cursor: "pointer" }}
    />
  );
}