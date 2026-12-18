import { useState } from 'react';
import { Eye, EyeOff, Package } from 'lucide-react';
import { toast } from 'react-toastify';
import { HideProduct } from '../../../api/admin/product';
import './ProductItemCard.css';

const CATEGORY_KOR = {
  TOP: '상의', BOTTOM: '하의', OUTER: '아우터',
  DRESS: '원피스/세트', SHOES: '신발', BAG: '가방',
};

const categoryLabel = (category) =>
  typeof category === 'object'
    ? (category?.korName || category?.name)
    : (CATEGORY_KOR[category] || category);

/**
 * 관리자 상품 카드 (협력 업체 상품 관리 / 관리자 브랜드 메뉴 공용)
 *
 * @param {object}   product
 * @param {function} onHideToggle   숨김/노출 처리 후 호출 (목록 새로고침)
 * @param {function} [onOpen]       카드 클릭 시 (수정 모달). 없으면 클릭 불가
 * @param {boolean}  [selected]
 * @param {function} [onToggleSelect] 있으면 선택 체크박스 표시
 */
const ProductItemCard = ({ product, onHideToggle, onOpen, selected, onToggleSelect }) => {
  const [hiding, setHiding] = useState(false);
  const thumb = product.images?.length > 0 ? product.images[0].imgPath : null;

  const handleHideToggle = (e) => {
    e.stopPropagation();
    setHiding(true);
    HideProduct(product.id)
      .then((res) => {
        toast.success(res.data ? '상품이 숨김 처리되었습니다.' : '상품이 노출 처리되었습니다.');
        onHideToggle?.();
      })
      .catch(() => toast.error('처리에 실패했습니다.'))
      .finally(() => setHiding(false));
  };

  const className = [
    'pm-card',
    onOpen ? 'is-clickable' : '',
    selected ? 'is-selected' : '',
    product.hidden ? 'is-hidden' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={className} onClick={onOpen ? () => onOpen(product) : undefined}>
      <div className="pm-card-thumb">
        {thumb
          ? <img src={thumb} alt={product.productNm} />
          : <div className="pm-card-noimg"><Package size={28} strokeWidth={1.5} /></div>}

        {onToggleSelect && (
          <label className="pm-card-check" onClick={(e) => e.stopPropagation()}>
            <input type="checkbox" checked={!!selected} onChange={() => onToggleSelect(product.id)} />
          </label>
        )}
        {product.hidden && <span className="pm-card-hidden-badge">숨김 중</span>}
      </div>

      <div className="pm-card-body">
        <span className="pm-card-category">{categoryLabel(product.category)}</span>
        <h3 className="pm-card-name" title={product.productNm}>{product.productNm}</h3>
        <div className="pm-card-meta">
          <span className="pm-card-price">₩{product.productPrice?.toLocaleString()}</span>
          <span className="pm-card-stock">재고 {product.productQuantity?.toLocaleString()}</span>
        </div>
        <button
          className="admin-btn admin-btn--secondary admin-btn--sm admin-btn--block pm-card-hide-btn"
          onClick={handleHideToggle}
          disabled={hiding}
        >
          {product.hidden ? <Eye size={13} /> : <EyeOff size={13} />}
          {product.hidden ? '노출하기' : '숨기기'}
        </button>
      </div>
    </div>
  );
};

export default ProductItemCard;
