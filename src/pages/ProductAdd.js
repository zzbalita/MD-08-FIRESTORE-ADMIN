import React, { useState, useEffect } from "react";
import axios from "axios";
import "./StyleWeb/ProductAdd.css";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../config";
import { LABEL_ORIGIN, LABEL_PACKAGE, LABEL_PRICE, LABEL_IMPORT_PRICE } from "../config/storeLabels";


export default function ProductAdd() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [importPrice, setImportPrice] = useState("");
  const [category, setCategory] = useState("");
  const [origin, setOrigin] = useState("");
  const [status, setStatus] = useState("Đang bán");

  const [categories, setCategories] = useState([]);
  const [origins, setOrigins] = useState([]);
  const [packageOptions, setPackageOptions] = useState([]);
  const [descriptionFields, setDescriptionFields] = useState([]);

  const [selectedFields, setSelectedFields] = useState([]);
  const [descriptions, setDescriptions] = useState([]);

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [message, setMessage] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);


  const [variations, setVariations] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState("");
  const [variationQty, setVariationQty] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);


  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
    fetchOrigins();
    fetchPackages();
    fetchDescriptionFields();
  }, []);

  const fetchCategories = async () => {
    const res = await axios.get(`${BASE_URL}/api/categories`);
    setCategories(res.data);
  };

  const fetchOrigins = async () => {
    const res = await axios.get(`${BASE_URL}/api/origins`);
    setOrigins(res.data);
  };

  const fetchPackages = async () => {
    const res = await axios.get(`${BASE_URL}/api/packages`);
    setPackageOptions(res.data);
  };

  const fetchDescriptionFields = async () => {
    const res = await axios.get(`${BASE_URL}/api/description-fields`);
    setDescriptionFields(res.data);
  };

  const MAX_IMAGES = 6;

  const handleImageListChange = (e) => {
    const newFiles = Array.from(e.target.files);
    if (images.length + newFiles.length > MAX_IMAGES) {
      setMessage(`Chỉ cho phép tối đa ${MAX_IMAGES} ảnh.`);
      return;
    }

    setImages((prev) => [...prev, ...newFiles]);
    const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
    setImagePreviews((prev) => [...prev, ...newPreviews]);
  };

  const handleRemoveImage = (index) => {
    const newImages = [...images];
    const newPreviews = [...imagePreviews];
    newImages.splice(index, 1);
    newPreviews.splice(index, 1);
    setImages(newImages);
    setImagePreviews(newPreviews);
  };

  const handleToggleField = (field) => {
    const updated = selectedFields.includes(field)
      ? selectedFields.filter((f) => f !== field)
      : [...selectedFields, field];

    setSelectedFields(updated);

    if (!selectedFields.includes(field)) {
      setDescriptions((prev) => [...prev, { field, value: "" }]);
    } else {
      setDescriptions((prev) => prev.filter((d) => d.field !== field));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = [];
    if (!name.trim()) errors.push("Vui lòng nhập tên sản phẩm.");
    if (!price || isNaN(price) || Number(price) <= 0)
      errors.push("Giá sản phẩm phải là số dương.");
    if (!category) errors.push("Vui lòng chọn danh mục.");
    if (!images.length) errors.push("Vui lòng chọn ít nhất một ảnh sản phẩm.");
    if (variations.length === 0) errors.push("Vui lòng thêm ít nhất một biến thể sản phẩm.");
    if (!image) errors.push("Vui lòng chọn ảnh đại diện.");
    if (!importPrice || isNaN(importPrice) || Number(importPrice) <= 0)
      errors.push("Giá nhập phải là số dương.");


    const emptyDescriptions = descriptions.filter((desc) => !desc.value.trim());
    if (emptyDescriptions.length > 0) {
      errors.push(
        `Vui lòng điền nội dung cho: ${emptyDescriptions.map((d) => d.field).join(", ")}.`
      );
    }

    if (errors.length > 0) {
      setMessage("❌ " + errors.join(" "));
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("image", image); // ảnh đại diện
      formData.append("description", JSON.stringify(descriptions));
      formData.append("price", price);
      formData.append("import_price", importPrice);
      formData.append("category", category);
      formData.append("origin", origin);
      formData.append("status", status);
      formData.append("variations", JSON.stringify(variations));
      images.forEach((img) => formData.append("images", img));
      formData.append("is_featured", isFeatured);


      await axios.post(`${BASE_URL}/api/products`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });


      setMessage("✅ Thêm sản phẩm thành công!");
      setTimeout(() => navigate("/products"), 1000);
    } catch (err) {
      console.error("Lỗi khi thêm sản phẩm:", err);
      setMessage("❌ Có lỗi xảy ra khi gửi dữ liệu.");
    }
  };

  return (
    <div className="product-add-container">
      <div className="header-section">
        <button onClick={() => navigate("/products")} className="btn-back">← Quay lại</button>
        <h2>Thêm sản phẩm mới ✏️</h2>
      </div>
      {message && <div className={`message-box ${message.includes('❌') ? 'error' : ''}`}>{message}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <h3><strong>Tên sản phẩm</strong></h3>
          <input name="product-name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>

        <div className="form-group">
          <h3><strong>Ảnh đại diện</strong></h3>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files[0];
              setImage(file);
              setImagePreview(URL.createObjectURL(file));
            }}
          />
          {imagePreview && (
            <div className="preview-list">
              <img src={imagePreview} alt="preview" className="preview-img" />
            </div>
          )}
        </div>

        <div className="form-group">
          <h3><strong>Chọn nhiều ảnh</strong></h3>
          <input type="file" multiple accept="image/*" onChange={handleImageListChange} />
          <div className="preview-list">
            {imagePreviews.map((src, idx) => (
              <div key={idx} className="preview-item" onClick={() => handleRemoveImage(idx)}>
                <img src={src} alt={`preview-${idx}`} className="preview-img" />
              </div>
            ))}
          </div>
        </div>

        <div className="form-group">
          <h3><strong>Thêm {LABEL_PACKAGE.toLowerCase()} + số lượng</strong></h3>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
            <select
              value={selectedPackage}
              onChange={(e) => setSelectedPackage(e.target.value)}
              style={{ width: "140px" }}
            >
              <option value="">{LABEL_PACKAGE}</option>
              {packageOptions.map((s) => (
                <option key={s._id} value={s.name}>{s.name}</option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Số lượng"
              min={1}
              value={variationQty}
              onChange={(e) => setVariationQty(e.target.value)}
              style={{ width: "100px" }}
            />
            <button
              className="add-btn"
              type="button"
              onClick={() => {
                if (!selectedPackage || !variationQty || variationQty <= 0) {
                  setMessage("Vui lòng nhập đủ quy cách và số lượng.");
                  return;
                }
                const exists = variations.find((v) => v.package === selectedPackage);
                if (exists) {
                  setMessage(`${LABEL_PACKAGE} này đã tồn tại.`);
                  return;
                }

                setVariations([
                  ...variations,
                  {
                    package: selectedPackage,
                    quantity: Number(variationQty),
                  },
                ]);
                setSelectedPackage("");
                setVariationQty("");
                setMessage("");
              }}
            >
              + Thêm
            </button>
          </div>

          {variations.length > 0 && (
            <table
              className="variation-table"
              style={{ width: "100%", marginTop: "10px", borderCollapse: "collapse" }}
            >
              <thead>
                <tr style={{ background: "#2d3748" }}>
                  <th style={{ padding: "8px", border: "1px solid #ddd" }}>{LABEL_PACKAGE}</th>
                  <th style={{ padding: "8px", border: "1px solid #ddd" }}>Số lượng</th>
                  <th style={{ padding: "8px", border: "1px solid #ddd" }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {variations.map((v, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: "6px", border: "1px solid #ddd" }}>{v.package}</td>
                    <td style={{ padding: "6px", border: "1px solid #ddd" }}>{v.quantity}</td>
                    <td style={{ padding: "6px", border: "1px solid #ddd" }}>
                      <button
                        type="button"
                        className="btn-delete"
                        style={{ marginRight: "6px" }}
                        onClick={() => {
                          setSelectedPackage(v.package);
                          setVariationQty(v.quantity);
                          // bỏ biến thể cũ ra để người dùng nhập lại
                          setVariations(variations.filter((_, i) => i !== idx));
                        }}
                      >
                        Xóa
                      </button>
                      {/* <button
              type="button"
              onClick={() => setVariations(variations.filter((_, i) => i !== idx))}
            >
              ❌ Xoá
            </button> */}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

        </div>
        <div className="form-group">
          <h3><strong>Tổng số lượng</strong></h3>
          <input
            type="number"
            value={variations.reduce((sum, v) => sum + Number(v.quantity || 0), 0)}
            readOnly
          />
        </div>


        <div className="form-group">
          <h3><strong>Chọn các mục mô tả</strong></h3>
          <div className="desc-options">
            {descriptionFields.map((field) => (
              <label key={field._id}>
                <input
                  type="checkbox"
                  checked={selectedFields.includes(field.name)}
                  onChange={() => handleToggleField(field.name)}
                />
                {field.name}
              </label>
            ))}
          </div>
        </div>

        {descriptions.map((desc, index) => (
          <div key={index} className="desc-field">
            <strong>{desc.field}</strong>
            <textarea
              maxLength={200}
              value={desc.value}
              onChange={(e) => {
                const newDescs = [...descriptions];
                newDescs[index].value = e.target.value;
                setDescriptions(newDescs);
              }}
              className="desc-textarea"
            />
          </div>
        ))}

        <div className="form-row">
          <div className="form-group">
            <h3><strong>{LABEL_IMPORT_PRICE}</strong></h3>
            <input
              type="number"
              value={importPrice}
              onChange={(e) => setImportPrice(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <h3><strong>{LABEL_PRICE}</strong></h3>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <h3><strong>Danh mục</strong></h3>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c._id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <h3><strong>{LABEL_ORIGIN} (tuỳ chọn)</strong></h3>
            <select value={origin} onChange={(e) => setOrigin(e.target.value)}>
              <option value="">-- Chọn {LABEL_ORIGIN.toLowerCase()} --</option>
              {origins.map((b) => (
                <option key={b._id} value={b.name}>{b.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <h3><strong>Trạng thái</strong></h3>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option>Đang bán</option>
              <option>Ngừng bán</option>
            </select>
          </div>

          <div className="form-group">
            <h3><strong>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                style={{ transform: "scale(1.3)", cursor: "pointer", marginRight: "8px" }} 
              />
              Đánh dấu là sản phẩm nổi bật</strong>
            </h3>
          </div>
        </div>

        <button type="submit" className="submit-btn">Lưu sản phẩm</button>
      </form>
    </div>
  );
}
