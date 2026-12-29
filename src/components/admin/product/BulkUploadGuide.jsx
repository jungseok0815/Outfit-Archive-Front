import { useEffect, useState } from 'react';
import { FileArchive, FileSpreadsheet, Image } from 'lucide-react';
import AdminModal from '../modal/AdminModal';
import { ListCategory } from '../../../api/admin/category';
import './BulkUploadGuide.css';

// 엑셀 열 순서 (A열부터). examples: 예시 표의 2행, 3행 값
const COLUMNS = [
  { name: '상품명', desc: '화면에 보일 상품 이름', examples: ['슬림 데님 팬츠', '오버핏 셔츠'] },
  { name: '상품코드', desc: '상품을 구분하는 코드', examples: ['P2024-001', 'P2024-002'] },
  { name: '가격', desc: '원 단위, 숫자만 입력 (쉼표·"원" 제외)', examples: ['59000', '39000'] },
  { name: '수량', desc: '카테고리 기본 사이즈 순서대로 수량만 입력 (예: S,M,L,XL → 50,30,20,20). 일부 사이즈만 넣으려면 S:10,M:20 형식', examples: ['50,30,20,20', 'S:10,M:20'] },
  { name: '카테고리', desc: '우리 브랜드에 등록된 카테고리 코드 (아래 목록)', examples: ['BOTTOM', 'TOP'] },
  { name: '이미지파일명', desc: 'ZIP에 넣은 이미지 이름 (확장자 포함), 여러 장이면 쉼표로 구분 (첫 번째가 대표 이미지)', examples: ['image1.jpg,image1-2.jpg', 'image2.jpg'] },
];

const columnLetter = (i) => String.fromCharCode(65 + i);

// 상품 ZIP 일괄 등록 안내 모달
const BulkUploadGuide = ({ isOpen, onClose }) => {
  // 카테고리는 브랜드마다 다르므로 열 때마다 조회 (null = 아직 못 불러옴)
  const [categories, setCategories] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setLoadFailed(false);
    ListCategory()
      .then(res => setCategories((res.data || []).filter(c => c.active)))
      .catch(() => setLoadFailed(true));
  }, [isOpen]);

  return (
  <AdminModal
    isOpen={isOpen}
    onClose={onClose}
    title="ZIP 파일 구성 방법"
    subtitle="아래 3단계로 여러 상품을 한 번에 등록할 수 있어요."
    icon={<FileArchive size={18} />}
    width={760}
  >
    <ol className="bug-steps">
      <li className="bug-step">
        <h4 className="bug-step-title">엑셀에 상품 정보 입력하기</h4>
        <p className="bug-step-desc">
          파일 이름은 <code>products.xlsx</code>로 저장하세요. 1행은 제목이고, <strong>2행부터 한 줄에 상품 하나씩</strong> 입력합니다.
        </p>

        <div className="bug-scroll">
          <table className="bug-sheet">
            <thead>
              <tr>
                <th aria-label="행 번호" />
                {COLUMNS.map((c, i) => <th key={c.name}>{columnLetter(i)}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="bug-sheet-head">
                <th>1</th>
                {COLUMNS.map((c) => <td key={c.name}>{c.name}</td>)}
              </tr>
              {[0, 1].map((row) => (
                <tr key={row}>
                  <th>{row + 2}</th>
                  {COLUMNS.map((c) => <td key={c.name}>{c.examples[row]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="bug-fields">
          {COLUMNS.map((c, i) => (
            <div key={c.name} className="bug-field">
              <dt><span className="bug-col">{columnLetter(i)}</span>{c.name}</dt>
              <dd>{c.desc}</dd>
            </div>
          ))}
        </dl>

        <p className="bug-label">우리 브랜드 카테고리 코드</p>
        {loadFailed ? (
          <p className="bug-step-desc">카테고리를 불러오지 못했습니다. 카테고리 관리에서 확인해주세요.</p>
        ) : categories === null ? (
          <p className="bug-step-desc">불러오는 중...</p>
        ) : categories.length === 0 ? (
          <p className="bug-tip">등록된 카테고리가 없습니다. 카테고리 관리에서 먼저 등록해주세요.</p>
        ) : (
          <ul className="bug-categories">
            {categories.map(c => (
              <li key={c.id}><strong>{c.name}</strong>{c.korName}{c.defaultSizes ? ` (${c.defaultSizes})` : ''}</li>
            ))}
          </ul>
        )}
        <p className="bug-tip">문제가 있는 행만 빼고 등록하며, 등록하지 못한 행 번호와 이유를 알려드립니다. 고친 뒤 다시 올리면 이미 등록된 상품은 건너뜁니다.</p>
      </li>

      <li className="bug-step">
        <h4 className="bug-step-title">엑셀과 이미지를 하나의 ZIP으로 압축하기</h4>
        <p className="bug-step-desc">
          엑셀 파일과 <strong>상품 이미지를 모두 함께</strong> 압축하세요.
        </p>
        <div className="bug-files">
          <div className="bug-file bug-file--root"><FileArchive size={15} />products.zip</div>
          <div className="bug-file"><FileSpreadsheet size={15} />products.xlsx<span>상품 정보</span></div>
          <div className="bug-file"><Image size={15} />image1.jpg<span>슬림 데님 팬츠 이미지</span></div>
          <div className="bug-file"><Image size={15} />image1-2.jpg<span>슬림 데님 팬츠 추가 이미지</span></div>
          <div className="bug-file"><Image size={15} />image2.jpg<span>오버핏 셔츠 이미지</span></div>
        </div>
        <p className="bug-tip">이미지 파일 이름은 엑셀 F열에 적은 이름과 똑같아야 합니다.</p>
      </li>

      <li className="bug-step">
        <h4 className="bug-step-title">ZIP 파일 올리기</h4>
        <p className="bug-step-desc">
          상품 목록 위의 <strong>ZIP 일괄 등록</strong> 버튼을 누르고 파일을 선택하면 바로 등록됩니다.
        </p>
      </li>
    </ol>
  </AdminModal>
  );
};

export default BulkUploadGuide;
