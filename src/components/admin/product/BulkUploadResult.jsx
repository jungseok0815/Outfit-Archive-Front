import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import AdminModal from '../modal/AdminModal';
import './BulkUploadResult.css';

// 실패 유형별 제목과 해결 방법 (type은 백엔드 BulkProductResult.FailureType)
const FAILURE_GROUPS = [
  { type: 'IMAGE', title: '이미지 문제', guide: '상품만 찍힌 사진이나 착용 사진 한 장(짧은 변 300px 이상)으로 바꿔주세요.' },
  { type: 'DATA', title: '엑셀 입력 오류', guide: '엑셀에서 해당 행을 찾아 내용을 고쳐주세요.' },
  { type: 'ALREADY_REGISTERED', title: '이미 등록된 상품', guide: '같은 상품코드가 있어 건너뛰었습니다. 따로 할 일은 없습니다.' },
];

const getHeader = (result) => {
  if (result.error) return { title: '일괄 등록 결과를 확인해주세요', icon: <XCircle size={18} /> };
  if (result.failures.length === 0) return { title: '모든 상품을 등록했습니다', icon: <CheckCircle2 size={18} /> };
  if (result.registered === 0) return { title: '새로 등록된 상품이 없습니다', icon: <XCircle size={18} /> };
  return { title: '일부 상품만 등록했습니다', icon: <AlertTriangle size={18} /> };
};

// 상품 ZIP 일괄 등록 결과 모달 (직접 닫을 때까지 유지)
// - result: 백엔드 응답 { total, registered, failures: [{ rowNumber, productNm, productCode, type, reasons }] }
//           또는 요청 자체가 실패한 경우 { error: '메시지' }. 둘 다 fileName(올린 파일 이름)을 함께 넘긴다
const BulkUploadResult = ({ isOpen, onClose, result }) => {
  if (!result) return null;

  const { title, icon } = getHeader(result);
  const needsFix = !result.error && result.failures.some(f => f.type !== 'ALREADY_REGISTERED');

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={result.fileName}
      icon={icon}
      width={760}
      footer={<button type="button" className="admin-btn admin-btn--primary" onClick={onClose}>확인</button>}
    >
      {result.error ? (
        <p className="bur-error">{result.error}</p>
      ) : (
        <>
          <dl className="bur-summary">
            <div><dt>전체</dt><dd>{result.total}개</dd></div>
            <div className="bur-summary-ok"><dt>등록</dt><dd>{result.registered}개</dd></div>
            <div className={result.failures.length > 0 ? 'bur-summary-fail' : ''}><dt>등록 안 됨</dt><dd>{result.failures.length}개</dd></div>
          </dl>

          {needsFix && (
            <p className="bur-notice">
              아래 내용을 고친 뒤 <strong>ZIP으로 다시 압축해 올려주세요.</strong> 이미 등록된 상품은 자동으로 건너뛰므로 엑셀에서 지우지 않아도 됩니다.
            </p>
          )}

          {FAILURE_GROUPS.map(({ type, title: groupTitle, guide }) => {
            const failures = result.failures.filter(f => f.type === type);
            if (failures.length === 0) return null;
            return (
              <section key={type} className="bur-group">
                <h4 className="bur-group-title">{groupTitle} <span>{failures.length}개</span></h4>
                <p className="bur-group-guide">{guide}</p>
                <table className="bur-table">
                  <thead>
                    <tr><th>엑셀 행</th><th>상품</th><th>이유</th></tr>
                  </thead>
                  <tbody>
                    {failures.map(f => (
                      <tr key={f.rowNumber}>
                        <td className="bur-row">{f.rowNumber}행</td>
                        <td>
                          <div className="bur-name">{f.productNm || '(상품명 없음)'}</div>
                          <div className="bur-code">{f.productCode || '(상품코드 없음)'}</div>
                        </td>
                        <td>
                          <ul className="bur-reasons">
                            {f.reasons.map(reason => <li key={reason}>{reason}</li>)}
                          </ul>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            );
          })}
        </>
      )}
    </AdminModal>
  );
};

export default BulkUploadResult;
