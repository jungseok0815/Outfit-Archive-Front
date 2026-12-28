import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import ConfirmModal from "../../../components/common/Modal/ConfirmModal";
import AddressFormModal from "../../../components/user/address/AddressFormModal";
import { ListAddress, DeleteAddress, SetDefaultAddress } from "../../../api/user/address";
import { formatPhone } from "../../../utils/formatPhone";
import "./AddressTab.css";

// 마이페이지 > 배송지 관리
function AddressTab() {
  const [addresses, setAddresses] = useState(null); // null = 아직 못 불러옴
  const [loadFailed, setLoadFailed] = useState(false);
  const [formTarget, setFormTarget] = useState(null); // null: 닫힘, "new": 추가, 배송지 객체: 수정
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadAddresses = () => {
    setLoadFailed(false);
    ListAddress()
      .then(res => setAddresses(res.data || []))
      .catch(() => setLoadFailed(true));
  };

  useEffect(() => { loadAddresses(); }, []);

  const handleSetDefault = (id) => {
    SetDefaultAddress(id)
      .then(() => {
        toast.success("기본 배송지로 설정되었습니다.");
        loadAddresses();
      })
      .catch(() => toast.error("기본 배송지 설정에 실패했습니다."));
  };

  const handleDelete = () => {
    const { id } = deleteTarget;
    setDeleteTarget(null);
    DeleteAddress(id)
      .then(() => {
        toast.success("배송지가 삭제되었습니다.");
        loadAddresses();
      })
      .catch(() => toast.error("배송지 삭제에 실패했습니다."));
  };

  if (loadFailed) {
    return (
      <div className="mypage-addresses mypage-orders-empty">
        <p>배송지를 불러오지 못했습니다.</p>
        <button type="button" className="mypage-address-btn" onClick={loadAddresses}>다시 시도</button>
      </div>
    );
  }
  if (addresses === null) return <p className="mypage-orders-empty">불러오는 중...</p>;

  return (
    <div className="mypage-addresses">
      <ConfirmModal
        isOpen={deleteTarget !== null}
        message={`"${deleteTarget?.recipientName}" 님의 배송지를 삭제하시겠습니까?`}
        confirmText="삭제"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      {formTarget && (
        <AddressFormModal
          address={formTarget === "new" ? null : formTarget}
          isFirst={addresses.length === 0}
          onClose={() => setFormTarget(null)}
          onSaved={() => { setFormTarget(null); loadAddresses(); }}
        />
      )}

      <div className="mypage-addresses-header">
        <span>등록된 배송지 {addresses.length}개</span>
        <button type="button" className="mypage-address-btn mypage-address-btn--primary" onClick={() => setFormTarget("new")}>+ 배송지 추가</button>
      </div>

      {addresses.length === 0 ? (
        <p className="mypage-orders-empty">등록된 배송지가 없습니다.</p>
      ) : (
        <ul className="mypage-address-list">
          {addresses.map(addr => (
            <li key={addr.id} className={`mypage-address-card${addr.isDefault ? ' is-default' : ''}`}>
              <div className="mypage-address-top">
                {addr.isDefault && <span className="mypage-address-badge">✓ 기본 배송지</span>}
                <strong>{addr.recipientName}</strong>
              </div>
              <p className="mypage-address-phone">{formatPhone(addr.recipientPhone)}</p>
              <p className="mypage-address-text">[{addr.zipCode}] {addr.baseAddress} {addr.detailAddress}</p>
              <div className="mypage-address-actions">
                {!addr.isDefault && (
                  <button type="button" className="mypage-address-btn" onClick={() => handleSetDefault(addr.id)}>기본 배송지로 설정</button>
                )}
                <button type="button" className="mypage-address-btn" onClick={() => setFormTarget(addr)}>수정</button>
                <button type="button" className="mypage-address-btn mypage-address-btn--danger" onClick={() => setDeleteTarget(addr)}>삭제</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AddressTab;
