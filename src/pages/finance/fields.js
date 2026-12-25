export const tabs = {
  profit: "Thống kê lợi nhuận",
  batch: "Nhập heo",
  labor: "Chi phí nhân công",
  tax: "Chi phí thuế",
  operating: "Chi phí khác",
};

export const dayLabel = day => day.split("-").reverse().join("/");
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
export const kg = grams => (grams / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 3 }) + " kg";
export const money = amount => amount == null ? "Chưa đủ dữ liệu" : Math.round(amount).toLocaleString("vi-VN") + " ₫";
export const sum = (rows, key) => rows.reduce((value, row) => value + row[key], 0);
export const yieldRate = (usable, live) => usable && live
  ? (usable / live).toLocaleString("vi-VN", { style: "percent", maximumFractionDigits: 2 }) : "—";
