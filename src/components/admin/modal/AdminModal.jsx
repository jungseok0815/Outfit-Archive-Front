import { X } from 'lucide-react';
import './AdminModal.css';

// 관리자 화면 공통 모달 틀: 배경 + 헤더(아이콘/제목/부제목/닫기) + 본문 + 푸터
// - isOpen: false면 렌더링하지 않음
// - onClose: 배경 클릭, X 버튼 클릭 시 호출
// - closeDisabled: true면 배경 클릭과 X 버튼으로 닫히지 않음 (저장·수집 진행 중 등)
// - headerActions: X 버튼 왼쪽에 둘 버튼 (예: 미리보기)
// - footer: 하단 버튼 영역 (없으면 푸터를 그리지 않음)
// - width: 최대 너비(px), maxHeight: 최대 높이, height: 고정 높이가 필요할 때
// - bodyClassName / footerClassName: 화면별로 본문·푸터 레이아웃을 바꿀 때
const AdminModal = ({
    isOpen,
    onClose,
    title,
    subtitle,
    icon,
    headerActions,
    footer,
    width = 680,
    maxHeight = '90vh',
    height,
    closeDisabled = false,
    bodyClassName = '',
    footerClassName = '',
    children,
}) => {
    if (!isOpen) return null;

    const handleClose = () => {
        if (!closeDisabled) onClose?.();
    };

    return (
        <div className="admin-modal-overlay" onClick={handleClose}>
            <div
                className="admin-modal"
                style={{ maxWidth: width, maxHeight, height }}
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="admin-modal-header">
                    <div className="admin-modal-header-left">
                        {icon && <div className="admin-modal-icon">{icon}</div>}
                        <div>
                            <h3 className="admin-modal-title">{title}</h3>
                            {subtitle && <p className="admin-modal-subtitle">{subtitle}</p>}
                        </div>
                    </div>
                    <div className="admin-modal-header-right">
                        {headerActions}
                        <button
                            type="button"
                            className="admin-modal-close"
                            onClick={handleClose}
                            disabled={closeDisabled}
                            aria-label="닫기"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>

                <div className={`admin-modal-body ${bodyClassName}`.trim()}>{children}</div>

                {footer && <div className={`admin-modal-footer ${footerClassName}`.trim()}>{footer}</div>}
            </div>
        </div>
    );
};

export default AdminModal;
