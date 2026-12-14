import { Sector } from "recharts";
import type { PieSectorDataItem } from "recharts/types/polar/Pie";

type ChartPieShapeProps = {
  cx?: number;
  cy?: number;
  innerRadius?: number;
  outerRadius?: number;
  startAngle?: number;
  endAngle?: number;
  payload?: PieSectorDataItem["payload"];

  getColor: (
    item: NonNullable<PieSectorDataItem["payload"]>
  ) => string;

  onSliceClick?: (
    item: NonNullable<PieSectorDataItem["payload"]>
  ) => void;
};

export default function ChartPieShape({
  innerRadius,
  outerRadius,
  startAngle,
  endAngle,
  payload,
  getColor,
  onSliceClick,
}: ChartPieShapeProps) {
  return (
    <Sector
      innerRadius={innerRadius}
      outerRadius={outerRadius}
      startAngle={startAngle}
      endAngle={endAngle}
      fill={payload ? getColor(payload) : undefined}
      onClick={() => {
        if (payload && onSliceClick) {
          onSliceClick(payload);
        }
      }}
      style={{
        cursor: onSliceClick ? "pointer" : undefined,
      }}
    />
  );
}