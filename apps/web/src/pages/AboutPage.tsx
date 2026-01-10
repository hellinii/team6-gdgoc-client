import { css } from "@emotion/react";
import { useAuth } from "@/app/auth/auth.store";

const containerStyle = css`
  padding: 40px;
  max-width: 1200px;
  margin: 0 auto;
`;

const titleStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 32px;
  font-weight: 700;
  color: #2c2c2c;
  margin-bottom: 24px;
`;

const contentStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 16px;
  line-height: 1.6;
  color: #4b4b4b;
`;

const userInfoStyle = css`
  margin-top: 32px;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 8px;
`;

export function AboutPage() {
  const { role } = useAuth();

  return (
    <div css={containerStyle}>
      <h1 css={titleStyle}>About GDGOC</h1>
      <div css={contentStyle}>
        <p>Google Developer Groups on Campus Seoultech University</p>
        <p>GDGOC는 서울과학기술대학교의 Google Developer Groups입니다.</p>
        
        {role && (
          <div css={userInfoStyle}>
            <p><strong>현재 역할:</strong> {role}</p>
          </div>
        )}
      </div>
    </div>
  );
}
