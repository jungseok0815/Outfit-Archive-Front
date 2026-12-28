import React,{useState, useCallback} from "react";
import "../auth/loginForm.css"
import { postJoin } from '../../../api/user/auth';
import Toast from '../../../components/common/Toast/Toast';
import {
  validateUserNm, validateUserAge, validateEmail, validatePhone, validatePassword, validatePasswordConfirm,
  MAX_LENGTH, toDigits, blockLongPasswordPaste,
} from '../../../utils/userValidation';

const FIELDS = [
  { name: "userNm", label: "사용자 이름", type: "text", placeholder: "이름을 입력하세요 (2~20자)", maxLength: MAX_LENGTH.userNm, autoComplete: "name" },
  { name: "userAge", label: "나이", type: "number", placeholder: "나이를 입력하세요", min: 1, max: 120 },
  { name: "userId", label: "이메일", type: "email", placeholder: "이메일을 입력하세요", maxLength: MAX_LENGTH.email, autoComplete: "email" },
  { name: "phone", label: "전화번호", type: "tel", placeholder: "숫자만 입력하세요 (예: 01012345678)", autoComplete: "tel" },
  { name: "userPwd", label: "비밀번호", type: "password", placeholder: "비밀번호를 입력하세요 (8~16자)", maxLength: MAX_LENGTH.password, autoComplete: "new-password" },
  { name: "confirmPwd", label: "비밀번호 확인", type: "password", placeholder: "비밀번호를 다시 입력하세요", maxLength: MAX_LENGTH.password, autoComplete: "new-password" },
];

const validate = (form) => ({
  userNm: validateUserNm(form.userNm),
  userAge: validateUserAge(form.userAge),
  userId: validateEmail(form.userId),
  phone: validatePhone(form.phone),
  userPwd: validatePassword(form.userPwd),
  confirmPwd: validatePasswordConfirm(form.userPwd, form.confirmPwd),
});

function JoinForm({ onSuccess }){
  const [form, setForm] = useState({ userNm: "", userAge: "", userId: "", phone: "", userPwd: "", confirmPwd: "" });
  const [touched, setTouched] = useState({}); // 입력을 마친 항목만 오류 표시
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const closeToast = useCallback(() => setToast({ message: "", type: "success" }), []);

  const errors = validate(form);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // 전화번호와 나이는 숫자만, 정해진 자릿수까지만 입력됨
    const next = name === "phone" || name === "userAge" ? toDigits(value, MAX_LENGTH[name]) : value;
    setForm(prev => ({ ...prev, [name]: next }));
  };

  const handlePasswordPaste = (e) =>
    blockLongPasswordPaste(e, (message) => setToast({ message, type: "error" }));

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (value) setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;

    const firstInvalid = FIELDS.find(({ name }) => errors[name]);
    if (firstInvalid) {
      setTouched(Object.fromEntries(FIELDS.map(({ name }) => [name, true])));
      document.getElementById(firstInvalid.name)?.focus();
      return;
    }

    setSubmitting(true);
    postJoin({
      userId: form.userId.trim(),
      userPwd: form.userPwd,
      userNm: form.userNm.trim(),
      userAge: Number(form.userAge),
      phone: form.phone,
    }).then(() => {
        // 로그인 화면으로 넘어갈 때까지 버튼을 막아 중복 가입 요청 방지
        setToast({ message: "회원가입이 완료되었습니다! 로그인해주세요.", type: "success" });
        setTimeout(() => { if (onSuccess) onSuccess(); }, 1500);
    }).catch(error => {
        const msg = error.response?.data?.msg || '회원가입에 실패했습니다.';
        setToast({ message: msg, type: "error" });
        setSubmitting(false);
    });
  };

  return (
    <>
      <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      <form onSubmit={handleSubmit} noValidate>
        {FIELDS.map(({ name, label, ...inputProps }) => {
          const error = touched[name] ? errors[name] : "";
          return (
            <div className="form-group" key={name}>
              <label htmlFor={name}>{label}</label>
              <input
                {...inputProps}
                id={name}
                name={name}
                value={form[name]}
                onChange={handleChange}
                onBlur={handleBlur}
                onPaste={inputProps.type === "password" ? handlePasswordPaste : undefined}
                aria-invalid={!!error}
                aria-describedby={error ? `${name}-error` : undefined}
              />
              {error && <p className="form-error" id={`${name}-error`}>{error}</p>}
            </div>
          );
        })}
        <button type="submit" className="submit-button" disabled={submitting}>
          {submitting ? "처리 중..." : "회원가입"}
        </button>
      </form>
    </>
  );
}

export default JoinForm;
