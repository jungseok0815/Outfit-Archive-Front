import { useState, useEffect, useRef } from 'react';
import { ImagePlus } from 'lucide-react';
import { toast } from 'react-toastify';
import { GetMyBrand, UpdateMyBrand } from '../../../api/admin/brand';
import './MyBrand.css';

const MAX_LENGTH = 255; // 백엔드 컬럼 길이

// 새로 고른 파일의 미리보기 주소 (파일이 바뀌거나 화면을 나가면 해제)
const usePreview = (file) => {
    const [url, setUrl] = useState(null);
    useEffect(() => {
        if (!file) { setUrl(null); return; }
        const next = URL.createObjectURL(file);
        setUrl(next);
        return () => URL.revokeObjectURL(next);
    }, [file]);
    return url;
};

const ImageField = ({ label, hint, savedPath, file, onSelect, variant }) => {
    const inputRef = useRef(null);
    const preview = usePreview(file);
    const src = preview || savedPath;

    const handleChange = (e) => {
        const selected = e.target.files[0];
        e.target.value = ''; // 같은 파일을 다시 골라도 change가 발생하도록
        if (!selected) return;
        if (!selected.type.startsWith('image/')) {
            toast.warn('이미지 파일만 선택할 수 있습니다.');
            return;
        }
        onSelect(selected);
    };

    return (
        <div className="mybrand-image-field">
            <span className="mybrand-label">{label}</span>
            <button
                type="button"
                className={`mybrand-image mybrand-image--${variant}`}
                onClick={() => inputRef.current?.click()}
                aria-label={`${label} 선택`}
            >
                {src
                    ? <img src={src} alt={label} />
                    : <span className="mybrand-image-empty"><ImagePlus size={20} />이미지 선택</span>}
            </button>
            <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleChange} aria-label={label} />
            {file ? (
                <span className="mybrand-hint">
                    저장하면 바뀝니다: {file.name}
                    <button type="button" className="mybrand-undo" onClick={() => onSelect(null)}>선택 취소</button>
                </span>
            ) : (
                <span className="mybrand-hint">{hint}</span>
            )}
        </div>
    );
};

// 협력 업체가 자기 브랜드 정보를 조회 / 수정하는 화면 (브랜드명은 관리자만 변경 가능)
const MyBrand = () => {
    const [brand, setBrand] = useState(null);
    const [loadFailed, setLoadFailed] = useState(false);
    const [form, setForm] = useState({ brandNum: '', brandLocation: '', brandDc: '' });
    const [logoFile, setLogoFile] = useState(null);
    const [bannerFile, setBannerFile] = useState(null);
    const [saving, setSaving] = useState(false);

    // 조회에 실패하면 폼을 보여주지 않는다 (빈 값으로 저장되면 기존 정보가 지워짐)
    const loadBrand = async () => {
        setLoadFailed(false);
        try {
            const { data } = await GetMyBrand();
            setBrand(data);
            setForm({
                brandNum: data.brandNum || '',
                brandLocation: data.brandLocation || '',
                brandDc: data.brandDc || '',
            });
            setLogoFile(null);
            setBannerFile(null);
        } catch {
            setBrand(null);
            setLoadFailed(true);
        }
    };

    useEffect(() => { loadBrand(); }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (saving) return;

        const fd = new FormData();
        // 빈 값도 보내야 내용을 지울 수 있음
        Object.entries(form).forEach(([key, value]) => fd.append(key, value.trim()));
        if (logoFile) fd.append('brandImg', logoFile);
        if (bannerFile) fd.append('brandBannerImg', bannerFile);

        setSaving(true);
        try {
            await UpdateMyBrand(fd);
            toast.success('브랜드 정보가 수정되었습니다.');
            await loadBrand();
        } catch (err) {
            toast.error(err.response?.data?.msg || '수정 중 오류가 발생했습니다.');
        } finally {
            setSaving(false);
        }
    };

    if (loadFailed) {
        return (
            <div className="admin-empty">
                <p className="mybrand-error">브랜드 정보를 불러오지 못했습니다.</p>
                <button type="button" className="admin-btn admin-btn--secondary" onClick={loadBrand}>다시 시도</button>
            </div>
        );
    }
    if (!brand) return <div className="admin-empty">불러오는 중...</div>;

    return (
        <form className="mybrand" onSubmit={handleSubmit}>
            <fieldset className="mybrand-fieldset" disabled={saving}>
                <ImageField
                    label="배너 이미지"
                    hint="가로로 긴 이미지를 권장합니다."
                    variant="banner"
                    savedPath={brand.bannerImgPath}
                    file={bannerFile}
                    onSelect={setBannerFile}
                />

                <div className="mybrand-columns">
                    <ImageField
                        label="로고 이미지"
                        hint="이미지를 눌러 변경하세요."
                        variant="logo"
                        savedPath={brand.imgPath}
                        file={logoFile}
                        onSelect={setLogoFile}
                    />

                    <div className="mybrand-fields">
                        <div className="mybrand-field">
                            <label className="mybrand-label" htmlFor="mybrand-name">브랜드명</label>
                            <input id="mybrand-name" className="mybrand-input" value={brand.brandNm || ''} readOnly />
                            <span className="mybrand-hint">브랜드명은 관리자만 변경할 수 있습니다.</span>
                        </div>
                        <div className="mybrand-field">
                            <label className="mybrand-label" htmlFor="mybrand-num">전화번호</label>
                            <input id="mybrand-num" type="tel" name="brandNum" className="mybrand-input"
                                value={form.brandNum} onChange={handleChange} maxLength={MAX_LENGTH} placeholder="예: 02-1234-5678" />
                        </div>
                        <div className="mybrand-field">
                            <label className="mybrand-label" htmlFor="mybrand-location">주소</label>
                            <input id="mybrand-location" name="brandLocation" className="mybrand-input"
                                value={form.brandLocation} onChange={handleChange} maxLength={MAX_LENGTH} placeholder="주소를 입력하세요" />
                        </div>
                        <div className="mybrand-field">
                            <label className="mybrand-label" htmlFor="mybrand-dc">브랜드 소개</label>
                            <textarea id="mybrand-dc" name="brandDc" rows={4} className="mybrand-input"
                                value={form.brandDc} onChange={handleChange} maxLength={MAX_LENGTH} placeholder="브랜드를 소개해주세요" />
                            <span className="mybrand-hint">{form.brandDc.length} / {MAX_LENGTH}자</span>
                        </div>
                    </div>
                </div>

                <div className="mybrand-actions">
                    <button type="submit" className="admin-btn admin-btn--primary">{saving ? '저장 중...' : '저장'}</button>
                </div>
            </fieldset>
        </form>
    );
};

export default MyBrand;
