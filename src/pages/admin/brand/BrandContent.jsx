import { useState, useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import BrandAccordion from "../../../components/admin/brand/BrandAccordion";
import BrandItemCard, { BRAND_DELETE_WARNING } from "../../../components/admin/brand/BrandItemCard";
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
        const ids = [...selectedIds];
        const results = await Promise.allSettled(ids.map(id => DeleteBrand(id)));
        const failedIds = ids.filter((_, i) => results[i].status === 'rejected');
        const deletedCount = ids.length - failedIds.length;

        if (deletedCount > 0) toast.success(`${deletedCount}개 브랜드가 삭제되었습니다.`);
        if (failedIds.length > 0) {
            const reasons = new Set(results
                .filter(r => r.status === 'rejected')
                .map(r => r.reason?.response?.data?.msg || '잠시 후 다시 시도해주세요.'));
            toast.error(`${failedIds.length}개 브랜드를 삭제하지 못했습니다. ${[...reasons].join(' ')}`);
        }
        setSelectedIds(new Set(failedIds)); // 실패한 브랜드는 선택된 채로 남겨 확인할 수 있게 함
        setConfirmDelete(false);
        setDeleting(false);
        onRefresh();
    };

    const selectedBrands = brands.filter(b => selectedIds.has(b.id));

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
                        </p>
                        <ul className="brand-delete-confirm-list">
                            {selectedBrands.map(b => (
                                <li key={b.id}>
                                    <span className="brand-delete-confirm-name">{b.brandNm}</span>
                                </li>
                            ))}
                        </ul>
                        <p className="brand-delete-confirm-warn">{BRAND_DELETE_WARNING}</p>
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
