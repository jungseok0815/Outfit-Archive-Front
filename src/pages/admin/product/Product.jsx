import { useState, useEffect, useRef, useCallback } from 'react';
import AdminSearch from "../../../components/admin/AdminSearch/AdminSearch";
import ProductItemCard from "../../../components/admin/product/ProductItemCard";
import BulkUploadGuide from "../../../components/admin/product/BulkUploadGuide";
import BulkUploadResult from "../../../components/admin/product/BulkUploadResult";
import ProducttModal, { PRODUCT_DELETE_WARNING } from "../../../components/common/Modal/ProductModal"
import "../../../styles/admin/productManagement/ProductManagement.css"
import { toast } from "react-toastify";
import { ListProduct, BulkInsertProduct, DeleteProduct } from '../../../api/admin/product';
import useUpdateEffect from '../../../hooks/useDidMountEffect';
import ConfirmModal from '../../../components/common/Modal/ConfirmModal';
import Pagination from '../../../components/common/Pagination/Pagination';
import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react';

const PAGE_SIZE = 24;

// 일괄 등록 요청 자체가 실패했을 때의 안내 (행별 실패는 정상 응답의 failures로 온다)
const getBulkErrorMessage = (err) => {
  const msg = err?.response?.data?.msg;
  if (msg) return msg;
  const status = err?.response?.status;
  if (status === 413) return 'ZIP 파일이 너무 큽니다. 상품을 나눠서 올려주세요.';
  if (!status || status === 504) {
    return '서버의 응답을 받지 못했습니다. 등록은 계속 진행 중일 수 있습니다.\n잠시 후 상품 목록을 확인하고, 빠진 상품이 있으면 같은 ZIP을 다시 올려주세요. 이미 등록된 상품은 자동으로 건너뜁니다.';
  }
  return `일괄 등록에 실패했습니다. (오류 코드 ${status})`;
};

const ProductManagement = ({ user }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [updateProduct, setUpdateProduct] = useState(false)
  const [product, setProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [guideOpen, setGuideOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [bulkResult, setBulkResult] = useState(null); // 마지막 일괄 등록 결과 (창을 닫아도 다시 볼 수 있게 유지)
  const [resultOpen, setResultOpen] = useState(false);
  const excelInputRef = useRef(null);

  const [totalProducts, setTotalProducts] = useState(0);
  const [keyword, setKeyword] = useState(""); // 실제 조회에 쓰는 검색어 (입력이 멈추면 searchTerm이 반영됨)
  const requestIdRef = useRef(0);

  // 현재 페이지의 상품만 서버에서 조회 (PARTNER는 서버가 자기 브랜드로 제한)
  const fetchProducts = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      const { data } = await ListProduct(keyword, currentPage - 1, PAGE_SIZE);
      if (requestId !== requestIdRef.current) return; // 더 늦게 보낸 조회가 있으면 이 응답은 버림
      const total = data.totalElements || 0;
      const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
      setTotalProducts(total);
      if (currentPage > lastPage) {
        setCurrentPage(lastPage); // 마지막 페이지의 상품을 모두 삭제한 경우
        return;
      }
      setProducts(data.content || []);
    } catch (error) {
      if (requestId === requestIdRef.current) toast.error('상품 목록을 불러오지 못했습니다.');
    }
  }, [keyword, currentPage]);

  // 첫 진입, 페이지 이동, 검색어 변경 시 조회
  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // 상품 변경 시 렌더링
  useEffect(()=> {
    if(updateProduct){
      fetchProducts()
      setUpdateProduct(false)
    }
  },[updateProduct, fetchProducts])

  // 입력이 0.4초 멈추면 1페이지부터 검색
  useUpdateEffect(() => {
    const timer = setTimeout(() => {
      setKeyword(searchTerm);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  //모달이 열리도록 상태값을 변경
  const handleOpenModal = (selectProduct) => {
    setIsModalOpen(true)
    if(selectProduct){   
      setProduct(selectProduct)
    }else{
      setProduct(null)
    }
  };  
  //모달이 닫히도록 상태가을 변경
  const handleCloseModal = () => setIsModalOpen(false);
  
  //상품 등록 수정 삭제 시 바로 반영되도록 상태값을 변경
  const handleUpdateProduct = () => setUpdateProduct(true)

  const handleChangeSearchTerm = (e) => setSearchTerm(e.target.value)

  const handleToggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // 다른 페이지에서 선택한 상품은 숨김 여부를 알 수 없으므로 서버에서 한 번 더 확인한다
  const handleOpenBulkDelete = () => {
    if (products.some(p => selectedIds.has(p.id) && !p.hidden)) {
      toast.error('숨김 처리한 상품만 삭제할 수 있습니다. 노출 중인 상품은 선택을 해제하거나 먼저 숨겨주세요.');
      return;
    }
    setBulkDeleteOpen(true);
  };

  const handleBulkDelete = async () => {
    setBulkDeleteOpen(false);
    const ids = [...selectedIds];
    const results = await Promise.allSettled(ids.map(id => DeleteProduct(id)));
    const failedIds = ids.filter((_, i) => results[i].status === 'rejected');
    const deletedCount = ids.length - failedIds.length;

    if (deletedCount > 0) toast.success(`${deletedCount}개 상품이 삭제되었습니다.`);
    if (failedIds.length > 0) {
      const reasons = new Set(results
        .filter(r => r.status === 'rejected')
        .map(r => r.reason?.response?.data?.msg || '잠시 후 다시 시도해주세요.'));
      toast.error(`${failedIds.length}개 상품을 삭제하지 못했습니다. ${[...reasons].join(' ')}`);
    }
    setSelectedIds(new Set(failedIds)); // 실패한 상품은 선택된 채로 남겨 확인할 수 있게 함
    fetchProducts();
  };

  const totalPages = Math.max(1, Math.ceil(totalProducts / PAGE_SIZE));

  const isAllPageSelected = products.length > 0 && products.every(p => selectedIds.has(p.id));

  const handleSelectAll = () => {
    if (isAllPageSelected) {
      setSelectedIds(prev => {
        const next = new Set(prev);
        products.forEach(p => next.delete(p.id));
        return next;
      });
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        products.forEach(p => next.add(p.id));
        return next;
      });
    }
  };


  const showBulkResult = (result) => {
    setBulkResult(result);
    setResultOpen(true);
  };

  const handleExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    BulkInsertProduct(file)
      .then(res => {
        showBulkResult({ ...res.data, fileName: file.name });
        // 새 상품은 최신순 첫 페이지에 나오므로 1페이지로 이동해 다시 조회
        setCurrentPage(1);
        setUpdateProduct(true);
      })
      .catch(err => showBulkResult({ error: getBulkErrorMessage(err), fileName: file.name }))
      .finally(() => setUploading(false));
    e.target.value = '';
  };

  return <div style={{ position: 'relative' }}>
      {uploading && (
        <div className="pm-upload-progress">
          <div className="pm-upload-progress-bar" />
        </div>
      )}
      {/* 툴바: 검색 + 상품 등록 + ZIP 일괄 등록 */}
      <div className="admin-toolbar">
        <AdminSearch value={searchTerm} onChange={handleChangeSearchTerm} placeholder="상품명 검색" />
        <div className="admin-toolbar-actions">
        <button className="admin-btn admin-btn--primary" onClick={() => handleOpenModal(null)}>
          <Plus size={16} strokeWidth={2.5}/>
          상품 등록
        </button>
        <button className="admin-btn admin-btn--secondary" onClick={() => excelInputRef.current?.click()} disabled={uploading}>
          <FileSpreadsheet size={15}/>
          {uploading ? '등록 중...' : 'ZIP 일괄 등록'}
        </button>
        <input ref={excelInputRef} type="file" accept=".zip" hidden onChange={handleExcelUpload}/>
        <button type="button" className="pm-btn-guide" onClick={() => setGuideOpen(true)} aria-label="ZIP 파일 구성 방법 보기" title="ZIP 파일 구성 방법">?</button>
        {bulkResult && (
          <button type="button" className="admin-btn admin-btn--secondary" onClick={() => setResultOpen(true)}>최근 등록 결과</button>
        )}
        </div>
      </div>

      {/* 선택 바 */}
      <div className="admin-list-bar">
        <label className="admin-check">
          <input
            type="checkbox"
            checked={isAllPageSelected}
            onChange={handleSelectAll}
            disabled={products.length === 0}
          />
          {selectedIds.size > 0 ? `${selectedIds.size}개 선택됨` : '전체 선택'}
        </label>
        <div className="admin-toolbar-actions">
          <span className="admin-toolbar-count">전체 상품 <strong>{totalProducts}</strong>개</span>
          {selectedIds.size > 0 && (
            <button className="admin-btn admin-btn--danger admin-btn--sm" onClick={handleOpenBulkDelete}>
              <Trash2 size={13}/>
              선택 삭제
            </button>
          )}
        </div>
      </div>

      {/* 상품 목록 */}
      {products.length === 0 ? (
        <div className="admin-empty">{keyword ? '검색 결과가 없습니다.' : '등록된 상품이 없습니다.'}</div>
      ) : (
        <div className="pm-grid">
          {products.map((p) => (
            <ProductItemCard
              key={p.id}
              product={p}
              onOpen={handleOpenModal}
              selected={selectedIds.has(p.id)}
              onToggleSelect={handleToggleSelect}
              onHideToggle={fetchProducts}
            />
          ))}
        </div>
      )}

      {/* 페이징 */}
      {totalProducts > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalProducts}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      )}

      <BulkUploadResult isOpen={resultOpen} onClose={() => setResultOpen(false)} result={bulkResult} />
      <BulkUploadGuide isOpen={guideOpen} onClose={() => setGuideOpen(false)} />
      <ConfirmModal
        isOpen={bulkDeleteOpen}
        title={`선택한 ${selectedIds.size}개 상품을 삭제하시겠습니까?`}
        message={PRODUCT_DELETE_WARNING}
        confirmText="삭제"
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkDeleteOpen(false)}
      />
      <ProducttModal isOpen={isModalOpen} onClose={handleCloseModal} updateProduct={handleUpdateProduct} product={product} user={user}/>
    </div>;
};

export default ProductManagement;
