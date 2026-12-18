import { useState } from 'react';
import { ChevronDown, Edit2, Package } from 'lucide-react';
import BrandItemCard from './BrandItemCard';
import ProductItemCard from '../product/ProductItemCard';
import AdminModal from '../modal/AdminModal';
import '../../../pages/admin/brand/BrandContent.css';

// 관리자(최고 관리자/관리자) 화면: 브랜드 상품은 조회와 숨김 처리만 가능
// 상품 등록/수정/삭제는 협력 업체 전용 (constants/adminPermission.js 참고)
const BrandAccordion = ({ brand, id, onRefresh, isSelected, onToggleSelect }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);

    const products = brand.products || [];
    const productCount = products.length;
    const hiddenCount = products.filter((p) => p.hidden).length;
    const totalStock = products.reduce((sum, p) => sum + (p.productQuantity || 0), 0);

    return (
        <div className={`brand-row ${isSelected ? 'is-selected' : ''} ${isOpen ? 'is-open' : ''}`}>
            {/* 브랜드 헤더 */}
            <div className="brand-row-head">
                <label className="brand-row-check" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={!!isSelected} onChange={() => onToggleSelect(id)} />
                </label>

                <button className="brand-row-toggle" onClick={() => setIsOpen(!isOpen)}>
                    <div className="brand-row-logo">
                        {brand.imgPath
                            ? <img src={brand.imgPath} alt={brand.brandNm} />
                            : <span>{brand.brandNm?.charAt(0)}</span>}
                    </div>
                    <div className="brand-row-info">
                        <span className="brand-row-name">{brand.brandNm}</span>
                        {brand.brandDc && <span className="brand-row-desc">{brand.brandDc}</span>}
                    </div>
                    <span className="brand-row-count">
                        <Package size={14} />
                        상품 {productCount}개
                    </span>
                    <ChevronDown size={18} className="brand-row-chevron" />
                </button>
            </div>

            {/* 펼친 영역 */}
            {isOpen && (
                <div className="brand-row-body">
                    <div className="brand-row-summary">
                        <dl className="brand-row-stats">
                            <div><dt>상품</dt><dd>{productCount}개</dd></div>
                            <div><dt>숨김</dt><dd>{hiddenCount}개</dd></div>
                            <div><dt>총 재고</dt><dd>{totalStock.toLocaleString()}개</dd></div>
                        </dl>
                        <button className="admin-btn admin-btn--secondary admin-btn--sm" onClick={() => setShowEditForm(true)}>
                            <Edit2 size={13} />
                            브랜드 수정
                        </button>
                    </div>

                    <p className="brand-row-hint">
                        상품 등록·수정·삭제는 협력 업체만 할 수 있습니다. 관리자는 숨김 처리만 가능합니다.
                    </p>

                    {productCount > 0 ? (
                        <div className="pm-grid">
                            {products.map((product) => (
                                <ProductItemCard key={product.id} product={product} onHideToggle={onRefresh} />
                            ))}
                        </div>
                    ) : (
                        <div className="admin-empty">등록된 상품이 없습니다.</div>
                    )}
                </div>
            )}

            {/* 브랜드 수정 모달 */}
            {showEditForm && (
                <AdminModal isOpen title="브랜드 수정" onClose={() => setShowEditForm(false)}>
                    <BrandItemCard
                        brand={brand}
                        onSuccess={() => {
                            setShowEditForm(false);
                            onRefresh();
                        }}
                    />
                </AdminModal>
            )}
        </div>
    );
};

export default BrandAccordion;
