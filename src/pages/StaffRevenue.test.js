import React, { act } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import { StatisticsContext } from "../layouts/AdminLayout";
import StaffRevenue from "./StaffRevenue";

jest.mock("axios", () => ({ get: jest.fn() }));
jest.mock("../contexts/AdminAuthContext", () => ({
  useAdminAuth: () => ({ adminToken: "test" }),
}));
jest.mock("../layouts/AdminLayout", () => ({
  StatisticsContext: require("react").createContext({ refreshKey: 0 }),
}));

test("shows separate staff rows and updates totals when filtering by date", async () => {
  const container = document.createElement("div");
  const root = createRoot(container);
  const staff = [
    { id: "1", code: "NV001", name: "An", handled: 3, delivered: 2, revenue: 400000 },
    { id: "2", code: "NV002", name: "An", handled: 1, delivered: 1, revenue: 80000 },
  ];
  axios.get.mockResolvedValueOnce({ data: { staff } })
    .mockResolvedValueOnce({ data: { staff: [{ ...staff[1], handled: 0 }] } });
  try {
    // React DOM root.render needs act here because we use no Testing Library wrapper.
    // eslint-disable-next-line testing-library/no-unnecessary-act
    await act(async () => {
      root.render(
        <StatisticsContext.Provider value={{ refreshKey: 0 }}>
          <StaffRevenue />
        </StatisticsContext.Provider>
      );
    });
    expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(container.querySelector("tbody").textContent).toContain("NV002");
    expect(container.querySelector(".os__kpis").textContent).toContain("480.000 đ");
    const today = container.querySelector(".os__chips button");
    await act(async () => { today.click(); });
    const { from, to } = axios.get.mock.calls[1][1].params;
    expect(from).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(from).toBe(to);
    expect(container.querySelector(".os__kpis").textContent).toContain("80.000 đ");
    expect(container.querySelector("tbody tr").cells[2].textContent).toBe("0");
    expect(container.querySelector("tbody tr").cells[3].textContent).toBe("1");
    expect(container.querySelector("tbody").textContent).not.toContain("NV001");
  } finally {
    act(() => root.unmount());
  }
});
