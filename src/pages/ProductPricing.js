import React, { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../config";
import { useAdminAuth, isAdmin } from "../contexts/AdminAuthContext";
import { money } from "./finance/fields";

// Preview only. Checkout always prices the selected package on the server.
function preview(price, label) {
  const match = /^([0-9]+(?:[.,][0-9]+)?)\s*(kg|g|gr|gram)$/i.exec(label.trim());
  if (!match) return price;
  const grams = Math.round(Number(match[1].replace(",", ".")) * (match[2].toLowerCase() === "kg" ? 1000 : 1));
  return grams > 0 ? Math.max(1, Math.round(price * grams / 1000)) : price;
}

export default function ProductPricing({ price, variations }) {
  const { adminInfo, adminToken } = useAdminAuth();
  const admin = isAdmin(adminInfo);
  const [reference, setReference] = useState("Đang tải…");
  useEffect(() => {
    if (!admin || !adminToken) return;
    const controller = new AbortController();
    axios.get(BASE_URL + "/api/admin/finance/cost-reference", {
      headers: { Authorization: "Bearer " + adminToken }, signal: controller.signal,
    }).then(({ data }) => {
      setReference(data.costPerKg == null ? "Chưa có số cân thực thu" : money(data.costPerKg) + "/kg");
    }).catch(() => {
      if (!controller.signal.aborted) setReference("Không tải được giá vốn");
    });
    return () => controller.abort();
  }, [admin, adminToken]);
  return <>
    {admin && <p style={{ color: "#475569", fontSize: 14 }}>
      Giá vốn bình quân 7 ngày · <strong>{reference}</strong>
      <br />Chỉ tính các lần nhập có khối lượng thực thu. Giá bán do bạn quyết định.
    </p>}
    {price > 0 && variations.map(v => <div key={v.package}
      style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #e2e8f0" }}>
      <span>{v.package}</span><strong>{money(preview(price, v.package))}</strong>
    </div>)}
  </>;
}
