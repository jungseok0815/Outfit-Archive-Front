import { useState, useEffect, useMemo } from 'react';
import { Plus, Pencil, Trash2, Check, X, Tag, ChevronDown, ChevronRight } from 'lucide-react';
import { toast } from 'react-toastify';
import ConfirmModal from '../../../components/common/Modal/ConfirmModal';
import { ListCategory, InsertCategory, UpdateCategory, UpdateCategorySizes, DeleteCategory } from '../../../api/admin/category';
import { ListKeyword, InsertKeyword, DeleteKeyword } from '../../../api/admin/keyword';
import { can, PERMISSION } from '../../../constants/adminPermission';
import './Category.css';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Pagination from '../../../components/common/Pagination/Pagination';

const PAGE_SIZE = 10;
const EMPTY_FORM = { name: '', korName: '', engName: '', defaultSizes: '' };

// 카테고리는 모든 브랜드가 함께 쓴다
// - 관리자: 카테고리 등록 / 수정 / 비활성화, 기본 사이즈 지정
// - 협력 업체: 우리 브랜드가 쓸 사이즈만 변경
const CategoryManagement = ({ user }) => {
    const canWrite = can(user, PERMISSION.CATEGORY_WRITE);
    const canEditSize = can(user, PERMISSION.CATEGORY_SIZE);
    const columnCount = 7;
    const [currentPage, setCurrentPage] = useState(1);
    const [categories, setCategories] = useState([]);
    const [keywords, setKeywords] = useState([]);
    const [keywordAvailable, setKeywordAvailable] = useState(false); // 키워드 API를 쓸 수 있을 때만 키워드 영역 표시
    const [loading, setLoading] = useState(true);

    // 카테고리 등록 폼
    const [form, setForm] = useState(EMPTY_FORM);
    const [submitting, setSubmitting] = useState(false);

    // 카테고리 인라인 수정
    const [editId, setEditId] = useState(null);
    const [editForm, setEditForm] = useState({});

    // 카테고리 삭제 확인
    const [deleteTarget, setDeleteTarget] = useState(null);

    // 아코디언 열림 상태
    const [expandedId, setExpandedId] = useState(null);

    // 키워드 추가 입력값 (카테고리 id → 텍스트)
    const [kwInputs, setKwInputs] = useState({});
    const [kwAdding, setKwAdding] = useState({});
    const [kwDeleteTarget, setKwDeleteTarget] = useState(null);

    // insertedName: 방금 등록한 카테고리 식별자. 그 카테고리가 있는 페이지로 이동한다
    const loadAll = (insertedName) => {
        setLoading(true);
        // 키워드 조회가 실패해도 카테고리 목록은 표시
        Promise.all([ListCategory(), ListKeyword().catch(() => null)])
            .then(([catRes, kwRes]) => {
                const list = catRes.data || [];
                setCategories(list);
                const insertedIndex = insertedName ? list.findIndex(c => c.name === insertedName) : -1;
                if (insertedIndex >= 0) setCurrentPage(Math.floor(insertedIndex / PAGE_SIZE) + 1);
                setKeywords(kwRes?.data || []);
                setKeywordAvailable(!!kwRes);
            })
            .catch(() => toast.error('목록을 불러오지 못했습니다.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => { loadAll(); }, []);

    const keywordsByCategory = useMemo(() => {
        const map = {};
        keywords.forEach(kw => {
            if (!map[kw.categoryId]) map[kw.categoryId] = [];
            map[kw.categoryId].push(kw);
        });
        return map;
    }, [keywords]);

    // 협력 업체에는 쓸 수 있는 카테고리만 표시
    const visibleCategories = useMemo(
        () => canWrite ? categories : categories.filter(c => c.active),
        [categories, canWrite]
    );

    const totalPages = Math.max(1, Math.ceil(visibleCategories.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, totalPages);
    const pagedCategories = visibleCategories.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

    // 다른 페이지로 가면 수정 중이던 내용과 펼친 행을 닫는다
    const changePage = (page) => {
        setCurrentPage(page);
        setExpandedId(null);
        cancelEdit();
    };

    /* ===== 카테고리 CRUD ===== */
    const handleInsert = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.korName.trim() || !form.engName.trim()) {
            toast.warn('식별자, 한글명, 영문명은 필수입니다.');
            return;
        }
        setSubmitting(true);
        const name = form.name.trim().toUpperCase();
        try {
            await InsertCategory({
                name,
                korName: form.korName.trim(),
                engName: form.engName.trim(),
                defaultSizes: form.defaultSizes.trim(),
            });
            toast.success('카테고리가 등록되었습니다.');
            setForm(EMPTY_FORM);
            loadAll(name);
        } catch (e) {
            toast.error(e.response?.data?.msg || '등록 중 오류가 발생했습니다.');
        } finally {
            setSubmitting(false);
        }
    };

    const startEdit = (e, cat) => {
        e.stopPropagation();
        setEditId(cat.id);
        setEditForm({ korName: cat.korName, engName: cat.engName, defaultSizes: cat.defaultSizes || '' });
    };

    const cancelEdit = (e) => {
        e?.stopPropagation();
        setEditId(null);
        setEditForm({});
    };

    const handleUpdate = async (e, id) => {
        e.stopPropagation();
        if (canWrite && (!editForm.korName.trim() || !editForm.engName.trim())) {
            toast.warn('한글명, 영문명은 필수입니다.');
            return;
        }
        try {
            if (canWrite) await UpdateCategory({ id, ...editForm });
            else await UpdateCategorySizes({ categoryId: id, sizes: editForm.defaultSizes });
            toast.success(canWrite ? '카테고리가 수정되었습니다.' : '우리 브랜드 사이즈가 변경되었습니다.');
            cancelEdit();
            loadAll();
        } catch (err) {
            toast.error(err.response?.data?.msg || '수정 중 오류가 발생했습니다.');
        }
    };

    const handleDeleteCategory = async () => {
        if (!deleteTarget) return;
        try {
            await DeleteCategory(deleteTarget.id);
            toast.success(`"${deleteTarget.korName}" 카테고리가 비활성화되었습니다.`);
            setDeleteTarget(null);
            loadAll();
        } catch (err) {
            toast.error(err.response?.data?.msg || '삭제 중 오류가 발생했습니다.');
        }
    };

    /* ===== 키워드 CRUD ===== */
    const handleAddKeyword = async (categoryId) => {
        const text = (kwInputs[categoryId] || '').trim();
        if (!text) return;
        setKwAdding(prev => ({ ...prev, [categoryId]: true }));
        try {
            await InsertKeyword({ keyword: text, categoryId });
            setKwInputs(prev => ({ ...prev, [categoryId]: '' }));
            const kwRes = await ListKeyword();
            setKeywords(kwRes.data || []);
        } catch {
            toast.error('키워드 등록 중 오류가 발생했습니다.');
        } finally {
            setKwAdding(prev => ({ ...prev, [categoryId]: false }));
        }
    };

    const handleDeleteKeyword = async () => {
        if (!kwDeleteTarget) return;
        try {
            await DeleteKeyword(kwDeleteTarget.id);
            setKwDeleteTarget(null);
            const kwRes = await ListKeyword();
            setKeywords(kwRes.data || []);
        } catch {
            toast.error('키워드 삭제 중 오류가 발생했습니다.');
        }
    };

    const toggleExpand = (catId) => {
        setExpandedId(prev => prev === catId ? null : catId);
    };

    const activeCount = visibleCategories.filter(c => c.active).length;

    return (
        <div className="catmgmt">
            <ConfirmModal
                isOpen={deleteTarget !== null}
                message={`"${deleteTarget?.korName}" 카테고리를 비활성화하시겠습니까? 모든 브랜드가 상품 등록에 쓸 수 없고, 쇼핑 탭에서도 사라집니다.`}
                onConfirm={handleDeleteCategory}
                onCancel={() => setDeleteTarget(null)}
            />
            <ConfirmModal
                isOpen={kwDeleteTarget !== null}
                message={`"${kwDeleteTarget?.keyword}" 키워드를 삭제하시겠습니까?`}
                onConfirm={handleDeleteKeyword}
                onCancel={() => setKwDeleteTarget(null)}
            />

            {/* 협력 업체 안내 */}
            {canEditSize && (
            <div className="catmgmt-add-card">
                <h3 className="catmgmt-add-title">{user?.brandNm ? `${user.brandNm} 사이즈 설정` : '사이즈 설정'}</h3>
                <p className="catmgmt-add-desc">
                    우리 브랜드가 쓰는 사이즈로 바꿀 수 있습니다. 비우면 기본 사이즈로 돌아가고, 이미 등록한 상품의 사이즈와 재고는 바뀌지 않습니다.
                    필요한 카테고리가 없으면 관리자에게 요청해주세요.
                </p>
            </div>
            )}

            {/* 카테고리 등록 폼 (관리자만) */}
            {canWrite && (
            <div className="catmgmt-add-card">
                <h3 className="catmgmt-add-title">카테고리 등록</h3>
                <p className="catmgmt-add-desc">
                    모든 브랜드가 함께 쓰는 카테고리입니다. 사이즈는 브랜드마다 따로 바꿀 수 있습니다. 비활성화한 카테고리는 같은 식별자로 다시 등록하면 활성화됩니다.
                </p>
                <form className="catmgmt-add-form" onSubmit={handleInsert}>
                    <div className="catmgmt-field-group">
                        <div className="catmgmt-field">
                            <label className="catmgmt-label">식별자 <span className="catmgmt-required">*</span></label>
                            <input
                                className="catmgmt-input"
                                placeholder="예: TOP"
                                value={form.name}
                                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                maxLength={20}
                            />
                            <span className="catmgmt-hint">영문 대문자, 저장 시 자동 변환됩니다.</span>
                        </div>
                        <div className="catmgmt-field">
                            <label className="catmgmt-label">한글명 <span className="catmgmt-required">*</span></label>
                            <input
                                className="catmgmt-input"
                                placeholder="예: 상의"
                                value={form.korName}
                                onChange={e => setForm(f => ({ ...f, korName: e.target.value }))}
                                maxLength={30}
                            />
                        </div>
                        <div className="catmgmt-field">
                            <label className="catmgmt-label">영문명 <span className="catmgmt-required">*</span></label>
                            <input
                                className="catmgmt-input"
                                placeholder="예: Tops"
                                value={form.engName}
                                onChange={e => setForm(f => ({ ...f, engName: e.target.value }))}
                                maxLength={30}
                            />
                        </div>
                        <div className="catmgmt-field">
                            <label className="catmgmt-label">기본 사이즈</label>
                            <input
                                className="catmgmt-input"
                                placeholder="예: S,M,L,XL"
                                value={form.defaultSizes}
                                onChange={e => setForm(f => ({ ...f, defaultSizes: e.target.value }))}
                                maxLength={100}
                            />
                            <span className="catmgmt-hint">쉼표(,)로 구분하여 입력하세요.</span>
                        </div>
                    </div>
                    <button className="admin-btn admin-btn--primary" type="submit" disabled={submitting}>
                        <Plus size={15} />
                        {submitting ? '등록 중...' : '카테고리 등록'}
                    </button>
                </form>
            </div>
            )}

            {/* 목록 헤더 */}
            <div className="catmgmt-list-header">
                <span className="catmgmt-list-title">카테고리 목록</span>
                <div className="catmgmt-list-tools">
                    <span className="catmgmt-list-count">활성 <strong>{activeCount}</strong> / 전체 <strong>{visibleCategories.length}</strong></span>
                </div>
            </div>

            {/* 아코디언 테이블 */}
            <div className="catmgmt-table-wrap">
                <table className="catmgmt-table">
                    <thead>
                        <tr>
                            <th style={{ width: 32 }}></th>
                            <th>식별자</th>
                            <th>한글명</th>
                            <th>영문명</th>
                            <th>{canEditSize ? '사이즈' : '기본 사이즈'}</th>
                            <th>상태</th>
                            <th>관리</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={columnCount} className="catmgmt-empty">불러오는 중...</td></tr>
                        ) : visibleCategories.length === 0 ? (
                            <tr><td colSpan={columnCount} className="catmgmt-empty">등록된 카테고리가 없습니다.</td></tr>
                        ) : (
                            pagedCategories.map(cat => {
                                const isExpanded = keywordAvailable && expandedId === cat.id;
                                const catKeywords = keywordsByCategory[cat.id] || [];
                                const inputVal = kwInputs[cat.id] || '';
                                const adding = !!kwAdding[cat.id];

                                return (
                                    <>
                                        {/* 카테고리 행 */}
                                        <tr
                                            key={cat.id}
                                            className={`catmgmt-cat-row ${!cat.active ? 'catmgmt-row-inactive' : ''} ${isExpanded ? 'expanded' : ''}`}
                                            onClick={() => toggleExpand(cat.id)}
                                        >
                                            <td className="catmgmt-chevron-cell">
                                                {keywordAvailable && (isExpanded
                                                    ? <ChevronDown size={14} className="catmgmt-chevron" />
                                                    : <ChevronRight size={14} className="catmgmt-chevron" />
                                                )}
                                            </td>
                                            <td>
                                                <span className="catmgmt-name-badge">{cat.name}</span>
                                            </td>
                                            <td>
                                                {canWrite && editId === cat.id ? (
                                                    <input
                                                        className="catmgmt-edit-input"
                                                        value={editForm.korName}
                                                        onClick={e => e.stopPropagation()}
                                                        onChange={e => setEditForm(f => ({ ...f, korName: e.target.value }))}
                                                        maxLength={30}
                                                    />
                                                ) : cat.korName}
                                            </td>
                                            <td>
                                                {canWrite && editId === cat.id ? (
                                                    <input
                                                        className="catmgmt-edit-input"
                                                        value={editForm.engName}
                                                        onClick={e => e.stopPropagation()}
                                                        onChange={e => setEditForm(f => ({ ...f, engName: e.target.value }))}
                                                        maxLength={30}
                                                    />
                                                ) : cat.engName}
                                            </td>
                                            <td>
                                                {editId === cat.id ? (
                                                    <input
                                                        className="catmgmt-edit-input"
                                                        value={editForm.defaultSizes}
                                                        onClick={e => e.stopPropagation()}
                                                        onChange={e => setEditForm(f => ({ ...f, defaultSizes: e.target.value }))}
                                                        placeholder={canEditSize ? `기본: ${cat.baseSizes || '없음'}` : 'S,M,L,XL'}
                                                        maxLength={100}
                                                    />
                                                ) : (
                                                    <div className="catmgmt-size-wrap">
                                                        {cat.defaultSizes
                                                            ? cat.defaultSizes.split(',').map(s => (
                                                                <span key={s} className="catmgmt-size-chip">{s.trim()}</span>
                                                            ))
                                                            : <span className="catmgmt-no-size">-</span>
                                                        }
                                                        {cat.customSizes && <StatusBadge tone="info">직접 설정</StatusBadge>}
                                                    </div>
                                                )}
                                            </td>
                                            <td>
                                                <StatusBadge tone={cat.active ? 'success' : 'neutral'}>
                                                    {cat.active ? '활성' : '비활성'}
                                                </StatusBadge>
                                            </td>
                                            <td>
                                                {editId === cat.id ? (
                                                    <div className="admin-icon-actions">
                                                        <button className="admin-icon-btn admin-icon-btn--success" onClick={(e) => handleUpdate(e, cat.id)} title="저장">
                                                            <Check size={14} />
                                                        </button>
                                                        <button className="admin-icon-btn" onClick={cancelEdit} title="취소">
                                                            <X size={14} />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="admin-icon-actions">
                                                        <button className="admin-icon-btn" onClick={(e) => startEdit(e, cat)} title="수정">
                                                            <Pencil size={14} />
                                                        </button>
                                                        {canWrite && cat.active && (
                                                            <button className="admin-icon-btn admin-icon-btn--danger" onClick={(e) => { e.stopPropagation(); setDeleteTarget(cat); }} title="비활성화">
                                                                <Trash2 size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                        </tr>

                                        {/* 키워드 확장 행 */}
                                        {isExpanded && (
                                            <tr key={`kw-${cat.id}`} className="catmgmt-kw-expand-row">
                                                <td colSpan={columnCount}>
                                                    <div className="catmgmt-kw-expand-inner">
                                                        <div className="catmgmt-kw-expand-label">
                                                            <Tag size={12} />
                                                            수집 키워드
                                                            <span className="catmgmt-kw-expand-count">{catKeywords.length}개</span>
                                                        </div>
                                                        <div className="catmgmt-kw-chips">
                                                            {catKeywords.length === 0 && (
                                                                <span className="catmgmt-kw-empty">등록된 키워드 없음</span>
                                                            )}
                                                            {catKeywords.map(kw => (
                                                                <span
                                                                    key={kw.id}
                                                                    className={`catmgmt-kw-chip ${!kw.active ? 'inactive' : ''}`}
                                                                >
                                                                    {kw.keyword}
                                                                    <button
                                                                        className="catmgmt-kw-chip-del"
                                                                        onClick={() => setKwDeleteTarget(kw)}
                                                                        title="삭제"
                                                                    >
                                                                        <X size={10} />
                                                                    </button>
                                                                </span>
                                                            ))}
                                                            <div className="catmgmt-kw-add-wrap">
                                                                <input
                                                                    className="catmgmt-kw-input"
                                                                    placeholder="키워드 입력 후 Enter"
                                                                    value={inputVal}
                                                                    onChange={e => setKwInputs(prev => ({ ...prev, [cat.id]: e.target.value }))}
                                                                    onKeyDown={e => e.key === 'Enter' && handleAddKeyword(cat.id)}
                                                                    maxLength={50}
                                                                    disabled={adding}
                                                                />
                                                                <button
                                                                    className="catmgmt-kw-add-btn"
                                                                    onClick={() => handleAddKeyword(cat.id)}
                                                                    disabled={adding || !inputVal.trim()}
                                                                >
                                                                    <Plus size={13} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* 페이징 */}
            {visibleCategories.length > 0 && (
                <Pagination
                    currentPage={safePage}
                    totalPages={totalPages}
                    totalCount={visibleCategories.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={changePage}
                />
            )}
        </div>
    );
};

export default CategoryManagement;
