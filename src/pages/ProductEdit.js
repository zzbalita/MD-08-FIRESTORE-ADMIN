import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "./StyleWeb/ProductAdd.css";
import { BASE_URL } from "../config";
import { LABEL_ORIGIN, LABEL_PACKAGE, LABEL_PRICE, LABEL_IMPORT_PRICE } from "../config/storeLabels";


export default function ProductEdit() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [importPrice, setImportPrice] = useState("");
    const [category, setCategory] = useState("");
    const [origin, setOrigin] = useState("");
    const [status, setStatus] = useState("Đang bán");
    const [product, setProduct] = useState(null);

    const [categories, setCategories] = useState([]);
    const [origins, setOrigins] = useState([]);
    const [packageOptions, setPackageOptions] = useState([]);
    const [descriptionFields, setDescriptionFields] = useState([]);

    const [selectedFields, setSelectedFields] = useState([]);
    const [descriptions, setDescriptions] = useState([]);

    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    useEffect(() => {
        return () => {
            if (imagePreview?.startsWith("blob:")) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    const [oldImage, setOldImage] = useState(null);


    const [images, setImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [imagesToKeep, setImagesToKeep] = useState([]);
    const [imagesToRemove, setImagesToRemove] = useState([]);

    const [variations, setVariations] = useState([]);
    const [selectedPackage, setSelectedPackage] = useState("");
    const [variationQty, setVariationQty] = useState("");

    const [message, setMessage] = useState("");

    useEffect(() => {
        fetchProduct();
        fetchCategories();
        fetchOrigins();
        fetchPackages();
        fetchDescriptionFields();
    }, []);

    const fetchProduct = async () => {
        try {
            const res = await axios.get(`${BASE_URL}/api/products/${id}`);
            const data = res.data;
            setProduct(data);
            setName(data.name);
            setPrice(data.price);
            setImportPrice(data.import_price || "");
            setCategory(data.category);
            setOrigin(data.origin || data.brand || "");
            setStatus(data.status);
            setDescriptions(data.description || []);
            setOldImage(data.image);
            setImagePreview(
                data.image
                    ? data.image.startsWith("http")
                        ? data.image // ảnh Cloudinary
                        : `${BASE_URL}${data.image}` // ảnh local
                    : null
            );

            setImagesToKeep(data.images || []);
            setVariations(data.variations || []);

            // Chọn sẵn các trường mô tả đang có
            setSelectedFields((data.description || []).map((d) => d.field));
        } catch (err) {
            setMessage("❌ Không thể tải dữ liệu sản phẩm.");
        }
    };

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

    const handleImageListChange = (e) => {
        const newFiles = Array.from(e.target.files);
        if (images.length + imagesToKeep.length + newFiles.length > 6) {
            setMessage("❌ Tối đa 6 ảnh sản phẩm.");
            return;
        }
        setImages((prev) => [...prev, ...newFiles]);
        const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
        setImagePreviews((prev) => [...prev, ...newPreviews]);
    };

    const handleRemoveOldImage = (idx) => {
        const removed = imagesToKeep[idx];
        setImagesToKeep((prev) => prev.filter((_, i) => i !== idx));
        setImagesToRemove((prev) => [...prev, removed]);
    };

    const handleRemoveNewImage = (idx) => {
        const newImgs = [...images];
        const newPreviews = [...imagePreviews];
        newImgs.splice(idx, 1);
        newPreviews.splice(idx, 1);
        setImages(newImgs);
        setImagePreviews(newPreviews);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const errors = [];
        if (!name.trim()) errors.push("Tên không được để trống.");
        if (!price || isNaN(price) || Number(price) <= 0) errors.push("Giá không hợp lệ.");
        if (!importPrice || isNaN(importPrice) || Number(importPrice) <= 0)
            errors.push("Giá nhập không hợp lệ.");
        if (!category) errors.push("Chọn danh mục.");
        if (variations.length === 0) errors.push("Thêm ít nhất một biến thể.");
        const emptyDescriptions = descriptions.filter((desc) => !desc.value.trim());
        if (emptyDescriptions.length > 0)
            errors.push("Mô tả còn trống: " + emptyDescriptions.map((d) => d.field).join(", "));

        if (errors.length > 0) {
            setMessage("❌ " + errors.join(" "));
            return;
        }

        try {
            const formData = new FormData();
            formData.append("name", name);
            formData.append("price", price);
            formData.append("import_price", importPrice);
            formData.append("category", category);
            formData.append("origin", origin);
            formData.append("status", status);
            formData.append("description", JSON.stringify(descriptions));
            formData.append("variations", JSON.stringify(variations));

            if (image) {
                formData.append("image", image);
            } else {
                formData.append("imageMode", "keep");
            }

            if (imagesToRemove.length > 0) {
                formData.append("imagesToRemove", JSON.stringify(imagesToRemove));
            } else {
                formData.append("imagesToRemove", JSON.stringify([]));
            }

            if (images.length > 0) {
                images.forEach((img) => formData.append("images", img));
                formData.append("imagesMode", "append");
            } else {
                formData.append("imagesMode", "keep");
            }

            const response = await axios.put(`${BASE_URL}/api/products/${id}`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            setMessage("✅ Cập nhật thành công!");
            setTimeout(() => navigate("/products"), 1000);
        } catch (err) {
            console.error("Lỗi khi cập nhật:", err);
            const errorMessage = err.response?.data?.message || err.message || "Cập nhật thất bại";
            setMessage(`❌ ${errorMessage}`);
        }
    };

    return (
        <div className="product-add-container">
            <button onClick={() => navigate("/products")} className="btn-back">Quay lại</button>
            <h2 style={{ marginLeft: "220px" }}>Chỉnh sửa sản phẩm</h2>
            {message && <div className="message-box">{message}</div>}

            <form onSubmit={handleSubmit}>
                {/* Tên sản phẩm */}
                <div className="form-group">
                    <h3><strong>Tên sản phẩm</strong></h3>
                    <input name="product-name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>

                {/* Ảnh đại diện */}
                <div className="form-group">
                    <h3><strong>Ảnh đại diện</strong></h3>
                    <div className="preview-list">


                        {imagePreview && (
                            <img
                                src={
                                    imagePreview.startsWith("http") || imagePreview.startsWith("blob:")
                                        ? imagePreview
                                        : `${BASE_URL}${imagePreview}`
                                }
                                alt="current"
                                className="preview-img"
                            />
                        )}

                    </div>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                                setImage(file);
                                setImagePreview(URL.createObjectURL(file));
                            }
                        }}
                    />


                </div>

                {/* Ảnh bổ sung */}
                <div className="form-group">
                    <h3><strong>Ảnh bổ sung hiện tại</strong></h3>
                    <div className="preview-list">
                        {imagesToKeep.map((img, idx) => (
                            <div key={idx} className="preview-item">
                                <img
                                    src={img.startsWith("http") ? img : `${BASE_URL}${img}`}
                                    alt={`img-${idx}`}
                                    className="preview-img"
                                    onClick={() => handleRemoveOldImage(idx)}
                                    title="Nhấn để xóa ảnh"
                                    style={{ cursor: "pointer" }}
                                />
                            </div>
                        ))}

                        {imagePreviews.map((src, idx) => (
                            <div key={idx} className="preview-item">
                                <img
                                    src={src}
                                    alt={`new-${idx}`}
                                    className="preview-img"
                                    onClick={() => handleRemoveNewImage(idx)}
                                    title="Nhấn để xóa ảnh"
                                    style={{ cursor: "pointer" }}
                                />
                            </div>
                        ))}
                    </div>

                    <input type="file" multiple onChange={handleImageListChange} />
                </div>

                {/* Biến thể */}
                <div className="form-group">
                    <h3><strong>Thêm {LABEL_PACKAGE.toLowerCase()} + số lượng</strong></h3>
                    <div
                        style={{
                            display: "flex",
                            gap: "10px",
                            marginBottom: "10px",
                            flexWrap: "wrap",
                        }}
                    >
                        <select
                            value={selectedPackage}
                            onChange={(e) => setSelectedPackage(e.target.value)}
                            style={{ width: "140px" }}
                        >
                            <option value="">{LABEL_PACKAGE}</option>
                            {packageOptions.map((s) => (
                                <option key={s._id} value={s.name}>
                                    {s.name}
                                </option>
                            ))}
                        </select>

                        {/* Số lượng */}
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
                            }}
                        >
                            + Thêm
                        </button>
                    </div>

                    {/* Danh sách biến thể */}
                    <table style={{ borderCollapse: "collapse", width: "100%", marginTop: "12px" }}>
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
                                    <td style={{ padding: "6px", border: "1px solid #ddd" }}>
                                        <select
                                            value={v.package}
                                            onChange={(e) => {
                                                const newVars = [...variations];
                                                newVars[idx].package = e.target.value;
                                                setVariations(newVars);
                                            }}
                                            style={{ width: "120px" }}
                                        >
                                            {packageOptions.map((s) => (
                                                <option key={s._id} value={s.name}>
                                                    {s.name}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td style={{ padding: "6px", border: "1px solid #ddd" }}>
                                        <input
                                            type="number"
                                            value={v.quantity}
                                            onChange={(e) => {
                                                const newVars = [...variations];
                                                newVars[idx].quantity = Number(e.target.value);
                                                setVariations(newVars);
                                            }}
                                            style={{ width: "80px" }}
                                        />
                                    </td>
                                    <td style={{ padding: "6px", border: "1px solid #ddd" }}>
                                        <button
                                            type="button"
                                            className="btn-save"
                                            onClick={() => {
                                                // Remove variation from list
                                                const newVars = variations.filter((_, i) => i !== idx);
                                                setVariations(newVars);
                                                setMessage("✅ Đã xóa biến thể!");
                                            }}
                                            style={{ backgroundColor: "#ef6161", color: "#fff" }}
                                        >
                                            Xóa
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>


                </div>



                {/* Tổng số lượng */}
                <div className="form-group">
                    <h3><strong>Tổng số lượng</strong></h3>
                    <input
                        type="number"
                        readOnly
                        value={variations.reduce((sum, v) => sum + Number(v.quantity || 0), 0)}
                    />
                </div>

                {/* Mô tả */}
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

                {/* Giá, danh mục, thương hiệu, trạng thái */}
                <div className="form-group">
                    <h3><strong>Giá nhập</strong></h3>
                    <input
                        type="number"
                        value={importPrice}
                        onChange={(e) => setImportPrice(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <h3><strong>Giá bán</strong></h3>
                    <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
                </div>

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

                <div className="form-group">
                    <h3><strong>Trạng thái</strong></h3>
                    <select value={status} onChange={(e) => setStatus(e.target.value)}>
                        <option>Đang bán</option>
                        <option>Ngừng bán</option>
                    </select>
                </div>

                <button type="submit" className="submit-btn">Lưu thay đổi</button>
                {message && <div className="message-box">{message}</div>}

            </form>
        </div>
    );
}
