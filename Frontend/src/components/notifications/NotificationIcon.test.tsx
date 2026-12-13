import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NotificationIcon } from "./NotificationIcon";

const backendIconNames = [
  "Job",
  "Ticket",
  "RFQ",
  "Invoice",
  "Asset",
  "Warehouse",
  "Chat",
  "User",
  "Report",
  "Task",
  "Comment",
  "Info",
  "CheckCircle",
  "Clock",
  "Lock",
  "Shield",
  "Mail",
  "System",
];

describe("NotificationIcon", () => {
  it.each(backendIconNames)("renders the backend icon %s", (name) => {
    const { container } = render(<NotificationIcon name={name} />);

    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("falls back to the bell for an unrecognized icon", () => {
    const { container } = render(<NotificationIcon name="unknown-icon" />);

    expect(container.querySelector("svg")).not.toBeNull();
  });
});
