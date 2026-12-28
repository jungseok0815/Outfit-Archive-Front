import { useState, useRef } from "react";
import DaumPostcode from "react-daum-postcode";
import { toast } from "react-toastify";
import { InsertAddress, UpdateAddress } from "../../../api/user/address";
import { MAX_LENGTH, toDigits } from "../../../utils/userValidation";
import "./AddressFormModal.css";

const EMPTY_FORM = { recipientName: "", recipientPhone: "", zipCode: "", baseAddress: "", detailAddress: "", isDefault: false };

// 배송지 등록 / 수정 모달 (address가 있으면 수정) — 마이페이지와 주문 페이지에서 함께 사용
function AddressFormModal({ address, isFirst, onClose, onSaved }) {
  const isEdit = !!address;
  const [form, setForm] = useState(() => (isEdit ? {
    recipientName: address.recipientName || "",
    recipientPhone: toDigits(address.recipientPhone || "", MAX_LENGTH.phone),
    zipCode: address.zipCode || "",
    baseAddress: address.baseAddress || "",
    detailAddress: address.detailAddress || "",
  } : EMPTY_FORM));
  const [showPostcode, setShowPostcode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const detailRef = useRef(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const next = type === "checkbox" ? checked
      : name === "recipientPhone" ? toDigits(value, MAX_LENGTH.phone) : value;
    setForm(prev => ({ ...prev, [name]: next }));
    setError("");
  };

  const handlePostcodeComplete = (data) => {
    setForm(prev => ({
      ...prev, zipCode: data.zonecode, baseAddress: data.roadAddress || data.jibunAddress, detailAddress: "",
    }));
    setError("");
    setShowPostcode(false);
    setTimeout(() => detailRef.current?.focus(), 100);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.recipientName.trim()) { setError("수령인을 입력해주세요."); return; }
    // 휴대폰(11자리)과 지역번호 전화(9~10자리) 모두 허용
    if (!/^0\d{8,10}$/.test(form.recipientPhone)) { setError("연락처를 정확히 입력해주세요."); return; }
    if (!form.zipCode || !form.baseAddress) { setError("주소를 검색해주세요."); return; }

    const dto = { ...form, recipientName: form.recipientName.trim(), detailAddress: form.detailAddress.trim() };
    setSaving(true);
    (isEdit ? UpdateAddress(address.id, dto) : InsertAddress(dto))
      .then(() => {
        toast.success(isEdit ? "배송지가 수정되었습니다." : "배송지가 등록되었습니다.");
        onSaved();
      })
      .catch(() => {
        setError("배송지를 저장하지 못했습니다. 잠시 후 다시 시도해주세요.");
        setSaving(false);
      });
  };

  return (
    <>
      <div className="order-modal-overlay" onClick={onClose}>
        <div className="order-modal order-addr-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
          <div className="order-modal-header">
            <h3 className="order-modal-title">{isEdit ? "배송지 수정" : "배송지 추가"}</h3>
            <button type="button" className="order-modal-close" onClick={onClose} aria-label="닫기">✕</button>
          </div>
          <div className="order-modal-body">
            <form className="order-form" onSubmit={handleSubmit}>
              <div className="order-field">
                <label className="order-label" htmlFor="addrName">수령인</label>
                <input id="addrName" className="order-input" type="text" name="recipientName" placeholder="수령인 이름"
                  value={form.recipientName} onChange={handleChange} maxLength={50} />
              </div>
              <div className="order-field">
                <label className="order-label" htmlFor="addrPhone">연락처</label>
                <input id="addrPhone" className="order-input" type="tel" name="recipientPhone" placeholder="숫자만 입력하세요 (예: 01012345678)"
                  value={form.recipientPhone} onChange={handleChange} />
              </div>
              <div className="order-field order-field-address">
                <span className="order-label">주소</span>
                <div className="order-address-wrap">
                  <div className="order-address-zip-row">
                    <input className="order-input order-input-zip" type="text" value={form.zipCode} readOnly placeholder="우편번호" aria-label="우편번호" />
                    <button type="button" className="order-address-search-btn" onClick={() => setShowPostcode(true)}>주소 검색</button>
                  </div>
                  <input className="order-input" type="text" value={form.baseAddress} readOnly placeholder="기본 주소" aria-label="기본 주소" />
                  <input className="order-input" type="text" name="detailAddress" placeholder="상세 주소 (동, 호수 등)" aria-label="상세 주소"
                    value={form.detailAddress} onChange={handleChange} maxLength={100} ref={detailRef} />
                </div>
              </div>
              {/* 첫 배송지는 서버가 자동으로 기본 배송지로 지정 */}
              {!isEdit && !isFirst && (
                <label className="order-addr-default-check">
                  <input type="checkbox" name="isDefault" checked={form.isDefault} onChange={handleChange} />
                  기본 배송지로 설정
                </label>
              )}
              {error && <p className="order-error" role="alert">{error}</p>}
              <button type="submit" className="order-submit-btn" disabled={saving}>{saving ? "저장 중..." : "저장"}</button>
            </form>
          </div>
        </div>
      </div>

      {showPostcode && (
        <div className="order-postcode-overlay" onClick={() => setShowPostcode(false)}>
          <div className="order-postcode-popup" onClick={e => e.stopPropagation()}>
            <div className="order-postcode-header">
              <span>주소 검색</span>
              <button type="button" onClick={() => setShowPostcode(false)} aria-label="닫기">✕</button>
            </div>
            <DaumPostcode onComplete={handlePostcodeComplete} autoClose={false} />
          </div>
        </div>
      )}
    </>
  );
}

export default AddressFormModal;
