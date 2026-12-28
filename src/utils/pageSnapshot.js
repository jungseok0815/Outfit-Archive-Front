import { useEffect, useLayoutEffect, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// 상품을 보고 "뒤로" 왔을 때 목록 상태와 스크롤 위치를 되살리기 위한 임시 저장소 (새로고침하면 비워짐)
const snapshots = new Map();
const MAX_SNAPSHOTS = 10;

// restored: 뒤로/앞으로 이동으로 돌아온 경우 저장해 둔 값, 아니면 undefined
// save(data): 다른 페이지로 떠나기 직전에 호출
export function usePageSnapshot() {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const [snapshot] = useState(() => (navigationType === "POP" ? snapshots.get(key) : undefined));

  useLayoutEffect(() => {
    if (snapshot) window.scrollTo(0, snapshot.scrollY);
  }, [snapshot]);

  const save = (data) => {
    snapshots.delete(key);
    snapshots.set(key, { data, scrollY: window.scrollY });
    if (snapshots.size > MAX_SNAPSHOTS) snapshots.delete(snapshots.keys().next().value);
  };

  return { restored: snapshot?.data, save };
}

// 새로 연 페이지는 맨 위부터 보여줌 (뒤로가기는 브라우저가 위치를 되살림)
export function useScrollTopOnOpen() {
  const navigationType = useNavigationType();
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
