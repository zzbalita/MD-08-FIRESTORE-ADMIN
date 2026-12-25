import React, { act } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import { AdminAuthProvider, hasPermission } from "../contexts/AdminAuthContext";
import Finance from "./Finance";

let mockTab;
jest.mock("react-router-dom", () => ({
  useParams: () => ({ tab: mockTab }),
  NavLink: ({ children }) => children,
}));
jest.mock("axios", () => Object.assign(jest.fn(), { get: jest.fn(), defaults: { headers: { common: {} } } }));

test("only an admin can enter the finance pages", () => {
  for (const role of ["staff", "Staff", "user", "guest"]) {
    expect(hasPermission({ role }, "manage_finance")).toBe(false);
  }
  expect(hasPermission({ role: "admin" }, "manage_finance")).toBe(true);
});

test.each(["tax", "labor", "batch"])("saves an admin %s entry using đồng and grams", async kind => {
  mockTab = kind;
  window.scrollTo = jest.fn();
  localStorage.setItem("adminToken", "test");
  axios.mockResolvedValue({ data: {} });
  axios.get.mockResolvedValue({ data: { entries: [], summary: { profit: 0 } } });
  const container = document.createElement("div");
  const root = createRoot(container);
  try {
    // React DOM needs act for root.render without a Testing Library wrapper.
    // eslint-disable-next-line testing-library/no-unnecessary-act
    await act(async () => {
      root.render(<AdminAuthProvider><Finance /></AdminAuthProvider>);
    });
    await act(async () => { container.querySelector(".finance-primary").click(); });
    const form = container.querySelector("form");
    const values = kind === "batch" ? ["2", "240", "70000", "600000", "200000"] : ["300000"];
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    for (const input of form.querySelectorAll("input:not([type=date])")) {
      await act(async () => {
        set.call(input, input.type === "text" ? "Test" : values.shift());
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    }
    expect(form.textContent).toContain(kind === "batch" ? "17.600.000 ₫" : "Số tiền");
    await act(async () => { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    const expected = kind === "batch" ? { pigCount: 2, liveGrams: 240000, pricePerKg: 70000 } : { amount: 300000 };
    expect(axios).toHaveBeenLastCalledWith(expect.objectContaining({
      method: "post", headers: { Authorization: "Bearer test" },
      data: expect.objectContaining({ kind, note: "Test", ...expected }),
    }));
    expect(container.textContent).toContain("Đã lưu.");
  } finally {
    act(() => root.unmount());
    localStorage.clear();
  }
});
