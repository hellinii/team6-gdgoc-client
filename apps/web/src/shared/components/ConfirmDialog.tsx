import { css } from "@emotion/react";

interface ConfirmDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const dialogOverlayStyle = css`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
`;

const dialogStyle = css`
  background-color: #fafafa;
  border-radius: 16px;
  padding: 40px;
  max-width: 400px;
  width: 90%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
`;

const dialogHeaderStyle = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
`;

const googleLogoStyle = css`
  width: 100.999px;
  height: 50px;
  position: relative;
  flex-shrink: 0;
  margin: 0 auto;
`;

const logoPartStyle = css`
  position: absolute;
  width: 15.039px;
  height: 45.098px;
  border-radius: 59.215px;
`;

const logoOffset = "23.36%";

const logoPart1Style = css`
  ${logoPartStyle}
  top: 28.91%;
  left: calc(53.28% + ${logoOffset});
  transform: rotate(59.039deg) skewX(358.031deg);
  background-color: #fbbc04;
  box-shadow: 0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 2px 6px 2px rgba(0, 0, 0, 0.15);
`;

const logoPart2Style = css`
  ${logoPartStyle}
  top: 0;
  left: calc(0.71% + ${logoOffset});
  transform: rotate(59.039deg) skewX(358.031deg);
  background-color: #ea4335;
`;

const logoPart3Style = css`
  ${logoPartStyle}
  top: 0;
  left: calc(53.28% + ${logoOffset});
  transform: rotate(120.961deg) scaleY(-1) skewX(358.031deg);
  background-color: #0f9d58;
`;

const logoPart4Style = css`
  ${logoPartStyle}
  top: 28.91%;
  left: ${logoOffset};
  width: 15.039px;
  height: 46.732px;
  transform: rotate(120.961deg) scaleY(-1) skewX(358.031deg);
  background-color: #4285f4;
  box-shadow: 0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 2px 6px 2px rgba(0, 0, 0, 0.15);
`;

const dialogTitleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 28.8px;
  color: #2c2c2c;
  margin: 0;
  text-align: center;
`;

const dialogMessageContainerStyle = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const imgErrorOutline = "https://www.figma.com/api/mcp/asset/a5ef76f0-be9e-4df0-971c-eb0210908d90";

const errorIconStyle = css`
  width: 33px;
  height: 33px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

const dialogMessageStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 16px;
  color: #dc2626;
  margin: 0;
  text-align: center;
`;

const dialogButtonsStyle = css`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 288px;
  align-items: stretch;
`;

const dialogCancelButtonStyle = css`
  background-color: #f5f5f5;
  border: 1px solid #eaeaea;
  border-radius: 16px;
  padding: 3px 20px;
  height: 36px;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 16px;
  color: #4b4b4b;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  outline: none;

  &:hover {
    background-color: #eaeaea;
  }
`;

const dialogConfirmButtonStyle = css`
  background-color: #ef4444;
  border: none;
  border-radius: 16px;
  padding: 3px 20px;
  height: 36px;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 16px;
  color: #ffffff;
  cursor: pointer;
  transition: opacity 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  outline: none;

  &:hover {
    opacity: 0.9;
  }
`;

export function ConfirmDialog({ isOpen, onConfirm, onCancel }: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div css={dialogOverlayStyle} onClick={onCancel}>
      <div css={dialogStyle} onClick={(e) => e.stopPropagation()}>
        <div css={dialogHeaderStyle}>
          <div css={googleLogoStyle}>
            <div css={logoPart1Style} />
            <div css={logoPart2Style} />
            <div css={logoPart3Style} />
            <div css={logoPart4Style} />
          </div>
          <h2 css={dialogTitleStyle}>GDGoC 계정 생성</h2>
        </div>
        <div css={dialogMessageContainerStyle}>
          <div css={errorIconStyle}>
            <img src={imgErrorOutline} alt="" />
          </div>
          <p css={dialogMessageStyle}>
            회원가입을 취소하시겠어요?<br />
            지금까지 입력한 정보는 저장되지 않습니다.
          </p>
        </div>
        <div css={dialogButtonsStyle}>
          <button css={dialogCancelButtonStyle} onClick={onCancel} type="button">
            계속하기
          </button>
          <button css={dialogConfirmButtonStyle} onClick={onConfirm} type="button">
            그만두기
          </button>
        </div>
      </div>
    </div>
  );
}
