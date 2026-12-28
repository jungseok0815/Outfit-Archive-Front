// 회원 정보 검사 기준 (회원가입 / 프로필 수정 / 비밀번호 재설정에서 사용)
// ※ 백엔드 JoinDto, UpdateUserDto, ResetPasswordDto 와 같은 기준을 유지할 것
// 각 함수는 문제가 있으면 안내 문구, 없으면 '' 을 반환

// 입력칸에 넣을 수 있는 최대 글자 수
export const MAX_LENGTH = { userNm: 20, userAge: 3, email: 255, phone: 11, password: 16 };

// 숫자만 남기고 최대 자릿수까지 자름
// (maxLength 속성은 "010-1234-5678"을 붙여넣으면 하이픈까지 세어 번호가 잘리고, type="number"에는 적용되지 않음)
export const toDigits = (value, max) => value.replace(/\D/g, '').slice(0, max);

// 비밀번호를 붙여넣을 때 최대 길이를 넘으면 막고 알림
// (조용히 잘리면 사용자가 자신이 정한 비밀번호와 다르게 저장된 것을 알 수 없음)
export const blockLongPasswordPaste = (e, notify) => {
    if (e.clipboardData.getData('text').length <= MAX_LENGTH.password) return;
    e.preventDefault();
    notify(`비밀번호는 최대 ${MAX_LENGTH.password}자까지 입력할 수 있습니다.`);
};

export const validateUserNm = (value) => {
    const length = value.trim().length;
    return length < 2 || length > 20 ? '이름은 2~20자로 입력해주세요.' : '';
};

export const validateUserAge = (value) => {
    const age = Number(value);
    return !Number.isInteger(age) || age < 1 || age > 120 ? '나이는 1~120 사이의 숫자로 입력해주세요.' : '';
};

export const validateEmail = (value) => {
    const email = value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return '이메일 형식이 올바르지 않습니다.';
    return email.length > 255 ? '이메일은 255자 이하로 입력해주세요.' : '';
};

export const validatePhone = (value) =>
    /^010\d{8}$/.test(value) ? '' : '010으로 시작하는 숫자 11자리를 입력해주세요.';

export const validatePassword = (value) => {
    if (!value.trim()) return '비밀번호를 입력해주세요.';
    return value.length < 8 || value.length > 16 ? '비밀번호는 8~16자로 입력해주세요.' : '';
};

export const validatePasswordConfirm = (password, confirm) =>
    password === confirm ? '' : '비밀번호가 일치하지 않습니다.';
