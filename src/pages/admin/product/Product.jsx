import { useState, useEffect, useRef } from 'react';
import AdminSearch from "../../../components/admin/AdminSearch/AdminSearch";
import ProductItemCard from "../../../components/admin/product/ProductItemCard";
import BulkUploadGuide from "../../../components/admin/product/BulkUploadGuide";
import ProducttModal from "../../../components/common/Modal/ProductModal"
import "../../../styles/admin/productManagement/ProductManagement.css"
import { toast } from "react-toastify";
import { ListProduct, BulkInsertProduct, DeleteProduct } from '../../../api/admin/product';
import useUpdateEffect from '../../../hooks/useDidMountEffect';
import ConfirmModal from '../../../components/common/Modal/ConfirmModal';
import Pagination from '../../../components/common/Pagination/Pagination';
import { ADMIN_ROLE } from '../../../constants/adminRole';
import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react';

const PAGE_SIZE = 24;

const ProductManagement = ({ user }) => {
  const isPartner = user?.adminRole === ADMIN_ROLE.PARTNER;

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
  const excelInputRef = useRef(null);

  const filterByBrand = (list) => {
    if (!Array.isArray(list)) return [];
    if (!isPartner || !user?.brandId) return list;
    return list.filter((p) => p.brandId === user.brandId);
  };

  // 초기 상품 리스트 조회
  useEffect(() => {fetchProducts()}, [])

  // 상품 변경 시 렌더링
  useEffect(()=> {
    if(updateProduct){
      fetchProducts()
      setUpdateProduct(false)
    }
  },[updateProduct])


  useUpdateEffect(()=>{
    ListProduct(searchTerm).then((res)=>{
      if(res.status === 200) {
        setProducts(filterByBrand(res.data.content))
        setCurrentPage(1)
      }
    })
  },[searchTerm])

  //product list를 호출하는 api
  const fetchProducts =  async () => {
    try {
        const response = await ListProduct(null);
        setProducts(filterByBrand(response.data.content));
    } catch (error) {
    }
  };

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

  const handleBulkDelete = async () => {
    try {
      await Promise.all([...selectedIds].map(id => DeleteProduct(id)));
      toast.success(`${selectedIds.size}개 상품이 삭제되었습니다.`);
      setSelectedIds(new Set());
      fetchProducts();
    } catch {
      toast.error('일부 상품 삭제에 실패했습니다.');
    } finally {
      setBulkDeleteOpen(false);
    }
  };

  // 페이징 계산
  const totalProducts = products.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedProducts = products.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const isAllPageSelected = pagedProducts.length > 0 && pagedProducts.every(p => selectedIds.has(p.id));

  const handleSelectAll = () => {
    if (isAllPageSelected) {
      setSelectedIds(prev => {
        const next = new Set(prev);
        pagedProducts.forEach(p => next.delete(p.id));
        return next;
      });
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        pagedProducts.forEach(p => next.add(p.id));
        return next;
      });
    }
  };


  const handleExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    BulkInsertProduct(file)
      .then(res => {
        toast.success(res.data);
        fetchProducts();
      })
      .catch(err => toast.error(err?.response?.data?.msg || '일괄 등록에 실패했습니다.'))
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
        </div>
      </div>

      {/* 선택 바 */}
      <div className="admin-list-bar">
        <label className="admin-check">
          <input
            type="checkbox"
            checked={isAllPageSelected}
            onChange={handleSelectAll}
            disabled={pagedProducts.length === 0}
          />
          {selectedIds.size > 0 ? `${selectedIds.size}개 선택됨` : '전체 선택'}
        </label>
        <div className="admin-toolbar-actions">
          <span className="admin-toolbar-count">전체 상품 <strong>{totalProducts}</strong>개</span>
          {selectedIds.size > 0 && (
            <button className="admin-btn admin-btn--danger admin-btn--sm" onClick={() => setBulkDeleteOpen(true)}>
              <Trash2 size={13}/>
              선택 삭제
            </button>
          )}
        </div>
      </div>

      {/* 상품 목록 */}
      {pagedProducts.length === 0 ? (
        <div className="admin-empty">{searchTerm ? '검색 결과가 없습니다.' : '등록된 상품이 없습니다.'}</div>
      ) : (
        <div className="pm-grid">
          {pagedProducts.map((p) => (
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
          currentPage={safePage}
          totalPages={totalPages}
          totalCount={totalProducts}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      )}

      <BulkUploadGuide isOpen={guideOpen} onClose={() => setGuideOpen(false)} />
      <ConfirmModal
        isOpen={bulkDeleteOpen}
        message={`선택한 ${selectedIds.size}개 상품을 삭제하시겠습니까?`}
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkDeleteOpen(false)}
      />
      <ProducttModal isOpen={isModalOpen} onClose={handleCloseModal} updateProduct={handleUpdateProduct} product={product} user={user}/>
    </div>;
};

export default ProductManagement;
