import { css } from "@emotion/react";

export const globalStyles = css`
  :root {
    font-family: "Pretendard Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    color: #0f172a;
    background-color: #f8fafc;
  }

  * {
    box-sizing: border-box;
  }

  html,
  body {
    margin: 0;
    padding: 0;
    width: 100%;
    min-height: 100vh;
    overflow-x: hidden; /* 가로 스크롤만 방지 */
    overflow-y: auto; /* 세로 스크롤 허용 */
  }

  body {
    min-height: 100vh;
  }

  #root {
    width: 100%;
    min-height: 100vh;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  button {
    cursor: pointer;
    font: inherit;
  }
`;
