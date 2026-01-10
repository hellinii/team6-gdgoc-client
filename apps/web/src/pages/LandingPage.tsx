import { css } from "@emotion/react";
import { env } from "@/shared/config/env";

// Figma에서 가져온 이미지 URL
const imgBackgroundImage131 = "https://www.figma.com/api/mcp/asset/53cde477-a8e5-43ef-9c8e-ff50c6cd48b4";
const imgUnion = "https://www.figma.com/api/mcp/asset/5da6d188-a1e1-40fb-8493-cae5fa97a51e";

const containerStyle = css`
  background-color: #fafafa;
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  position: relative;
  
  > * {
    box-sizing: border-box;
  }
`;

const leftPanelStyle = css`
  position: relative;
  width: 50%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
  background-color: #000000;
`;

const backgroundImageWrapperStyle = css`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  z-index: 0;
  background-size: cover;
  background-position: center center;
  background-repeat: no-repeat;
`;

const rightPanelStyle = css`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 36px;
  padding: 40px 60px;
  min-width: 0;
  height: 100vh;
  box-sizing: border-box;
  background-color: #fafafa;
  position: relative;
`;

const titleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  color: #2c2c2c;
  text-align: center;
  margin: 0;
`;

const buttonStyle = css`
  background-color: #2c2c2c;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 3px 20px;
  border-radius: 22px;
  width: 240px;
  border: none;
  gap: 16px;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.9;
  }

  &:active {
    opacity: 0.8;
  }
`;

const buttonTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 14px;
  line-height: 1.4;
  color: #ffffff;
  text-align: center;
`;

const arrowIconStyle = css`
  width: 30px;
  height: 19px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  
  img {
    width: 100%;
    height: 100%;
    max-width: 30px;
    max-height: 19px;
    object-fit: contain;
    display: block;
  }
`;

export function LandingPage() {
  const handleLogin = () => {
    window.location.href = env.OAUTH_START_URL;
  };

  return (
    <div css={containerStyle}>
      {/* 왼쪽 패널 - 배경 이미지 */}
      <div css={leftPanelStyle}>
        <div 
          css={backgroundImageWrapperStyle}
          style={{ backgroundImage: `url(${imgBackgroundImage131})` }}
        />
      </div>

      {/* 오른쪽 패널 - 로그인 폼 */}
      <div css={rightPanelStyle}>
        <h1 css={titleStyle}>Google 계정으로 로그인</h1>
        <button css={buttonStyle} onClick={handleLogin}>
          <span css={buttonTextStyle}>시작하기</span>
          <div css={arrowIconStyle}>
            <img src={imgUnion} alt="" />
          </div>
        </button>
      </div>
    </div>
  );
}
