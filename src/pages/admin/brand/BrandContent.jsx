import { useState, useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import BrandAccordion from "../../../components/admin/brand/BrandAccordion";
import BrandItemCard from "../../../components/admin/brand/BrandItemCard";
import Pagination from "../../../components/common/Pagination/Pagination";
import { DeleteBrand } from "../../../api/admin/brand";
import AdminModal from "../../../components/admin/modal/AdminModal";
import "./BrandContent.css";

const BrandManagementContent = ({
    brands, loading, registerTrigger, onRefresh,
    currentPage, totalPages, totalCount, pageSize, onPageChange,
}) => {
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const isMounted = useRef(false);

    const allPageSelected = brands.length > 0 && brands.every(b => selectedIds.has(b.id));
    const someSelected = selectedIds.size > 0;

    useEffect(() => {
        if (!isMounted.current) { isMounted.current = true; return; }
        if (registerTrigger > 0) setModalOpen(true);
    }, [registerTrigger]);

    // 페이지 이동 시 선택 초기화
    useEffect(() => {
        setSelectedIds(new Set());
    }, [currentPage]);

    const toggleSelect = (id) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const toggleAllPage = () => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (allPageSelected) {
                brands.forEach(b => next.delete(b.id));
            } else {
                brands.forEach(b => next.add(b.id));
            }
            return next;
        });
    };

    const handleBulkDelete = async () => {
        setDeleting(true);
        try {
            await Promise.all([...selectedIds].map(id => DeleteBrand(id)));
            toast.success(`${selectedIds.size}개 브랜드가 삭제되었습니다.`);
            setSelectedIds(new Set());
            setConfirmDelete(false);
            onRefresh();
        } catch {
            toast.error("삭제 중 오류가 발생했습니다.");
        } finally {
            setDeleting(false);
        }
    };

    const selectedBrands = brands.filter(b => selectedIds.has(b.id));
    const totalProductCount = selectedBrands.reduce((sum, b) => sum + (b.products?.length || 0), 0);

    if (loading) {
        return (
            <div className="admin-empty">로딩 중...</div>
        );
    }

    return (
        <div className="brand-page">
                {/* 선택 바 */}
                {brands.length > 0 && (
                    <div className="admin-list-bar">
                        <label className="admin-check">
                            <input type="checkbox" checked={allPageSelected} onChange={toggleAllPage} />
                            {someSelected ? `${selectedIds.size}개 선택됨` : "전체 선택"}
                        </label>
                        {someSelected && (
                            <button className="admin-btn admin-btn--danger admin-btn--sm" onClick={() => setConfirmDelete(true)}>
                                <Trash2 size={13} />
                                선택 삭제
                            </button>
                        )}
                    </div>
                )}

                <div className="brand-list">
                    {brands.length === 0 ? (
                        <div className="admin-empty">등록된 브랜드가 없습니다.</div>
                    ) : (
                        brands.map((brand) => (
                            <BrandAccordion
                                brand={brand}
                                id={brand.id}
                                key={brand.id}
                                onRefresh={onRefresh}
                                isSelected={selectedIds.has(brand.id)}
                                onToggleSelect={toggleSelect}
                            />
                        ))
                    )}

                </div>

                {totalPages > 1 && (
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalCount={totalCount}
                        pageSize={pageSize}
                        onPageChange={onPageChange}
                    />
                )}

            {/* 브랜드 등록 모달 */}
            {modalOpen && (
                <AdminModal isOpen title="브랜드 등록" onClose={() => setModalOpen(false)}>
                    <BrandItemCard onSuccess={() => { setModalOpen(false); onRefresh(); }} />
                </AdminModal>
            )}

            {/* 삭제 확인 모달 */}
            {confirmDelete && (
                <div className="brand-modal-overlay" onClick={() => !deleting && setConfirmDelete(false)}>
                    <div className="brand-delete-confirm" onClick={e => e.stopPropagation()}>
                        <div className="brand-delete-confirm-icon">
                            <Trash2 size={22} />
                        </div>
                        <h3 className="brand-delete-confirm-title">브랜드 삭제</h3>
                        <p className="brand-delete-confirm-desc">
                            선택한 <strong>{selectedIds.size}개</strong> 브랜드를 삭제합니다.
                            {totalProductCount > 0 && (
                                <> 소속 상품 <strong>{totalProductCount}개</strong> 및 관련 주문·후기·위시리스트가 함께 삭제됩니다.</>
                            )}
                        </p>
                        <ul className="brand-delete-confirm-list">
                            {selectedBrands.map(b => (
                                <li key={b.id}>
                                    <span className="brand-delete-confirm-name">{b.brandNm}</span>
                                    <span className="brand-delete-confirm-count">상품 {b.products?.length || 0}개</span>
                                </li>
                            ))}
                        </ul>
                        <p className="brand-delete-confirm-warn">이 작업은 되돌릴 수 없습니다.</p>
                        <div className="brand-delete-confirm-actions">
                            <button
                                className="admin-btn admin-btn--secondary"
                                onClick={() => setConfirmDelete(false)}
                                disabled={deleting}
                            >
                                취소
                            </button>
                            <button
                                className="admin-btn admin-btn--danger"
                                onClick={handleBulkDelete}
                                disabled={deleting}
                            >
                                {deleting ? "삭제 중..." : "삭제"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BrandManagementContent;
