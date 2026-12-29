import { HERO_BG_COLORS } from "../../../constants/heroBanner";
import "../../../styles/user/Hero.css";

const slideStyle = (slide, index) => {
  const style = { backgroundColor: slide.bgColor || HERO_BG_COLORS[index % HERO_BG_COLORS.length] };
  if (slide.imgPath) {
    style.backgroundImage = `url(${slide.imgPath})`;
    style.backgroundSize = "cover";
    style.backgroundPosition = "center";
  }
  return style;
};

// 메인 상단 배너. 메인 페이지와 관리자 배너 미리보기가 함께 사용 (한쪽만 달라지지 않도록)
// - index / onIndexChange: 현재 배너 번호 (0부터)
// - onSlideClick(slide): buttonUrl이 있는 배너를 눌렀을 때
function HeroBanner({ slides, index, onIndexChange, onSlideClick }) {
  const move = (step) => onIndexChange?.((index + step + slides.length) % slides.length);

  return (
    <div className="hero-container">
      <div className="hero-slider">
        {slides.map((slide, i) => (
          <div
            key={slide.id ?? i}
            className={`hero-slide ${i === index ? "active" : ""} ${slide.imgPath ? "has-image" : ""} ${slide.buttonUrl && onSlideClick ? "clickable" : ""}`}
            style={slideStyle(slide, i)}
            onClick={() => slide.buttonUrl && onSlideClick?.(slide)}
          >
            {slide.imgPath && <div className="hero-slide-dim" />}
            <div className="hero-slide-content">
              <h1>{slide.title}{slide.highlight && <span>{slide.highlight}</span>}</h1>
              {slide.description && <p>{slide.description}</p>}
            </div>
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <>
          <button type="button" className="slider-button prev" aria-label="이전 배너" onClick={() => move(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15,5 8,12 15,19" /></svg>
          </button>
          <button type="button" className="slider-button next" aria-label="다음 배너" onClick={() => move(1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9,5 16,12 9,19" /></svg>
          </button>
          <button type="button" className="slider-counter" onClick={() => move(1)}>
            {index + 1} / {slides.length}
            <svg width="8" height="10" viewBox="0 0 8 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><polyline points="2,1 6,5 2,9" /></svg>
          </button>
        </>
      )}
    </div>
  );
}

export default HeroBanner;
