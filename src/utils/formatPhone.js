// 01012345678 → 010-1234-5678 (다른 형식은 저장된 그대로 표시)
export const formatPhone = (phone) => (phone || "").replace(/^(\d{3})(\d{4})(\d{4})$/, "$1-$2-$3");
