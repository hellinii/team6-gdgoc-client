# 팀6 GDGOC 웹 클라이언트 초기 세팅

## 목적 / 범위
- 로컬에서 개발 서버 실행, React Router 라우팅 정상 동작
- OAuth 로그인 시작 버튼이 서버 OAuth URL로 이동
- 인증/권한(멤버/코어/회장) 가드 골격과 API 클라이언트(Authorization 헤더 첨부) 골격 존재
- React Query Provider 구성 완료
- Vercel(SPA) 새로고침 404 방지 rewrite 설정 포함
- GitHub Actions CI에서 build 성공

## 기술 스택 / 도구
- React + TypeScript, Vite, React Router, TanStack Query(React Query), Emotion
- pnpm workspaces(모노레포), Vite 빌드
- CI: GitHub Actions / Hosting: Vercel(SPA rewrite)

## 패키지 매니저
- 루트 `package.json`에 `packageManager: pnpm@9.12.0` 고정  
  ```bash
  corepack prepare pnpm@9.12.0 --activate
  pnpm install
  ```

## 디렉토리 구조
```
team6-gdgoc-client/
  package.json               # name: team6-gdgoc-client, workspace scripts
  pnpm-workspace.yaml        # apps/*, packages/*
  .github/workflows/ci.yml   # web 빌드 CI
  apps/
    web/                     # Vite + React 앱 (배포 대상)
      index.html
      vercel.json            # SPA rewrite
      vite.config.ts         # @/* alias
      tsconfig*.json
      eslint.config.js
      .env.example
      src/
        main.tsx             # 엔트리
        app/
          App.tsx
          providers/AppProviders.tsx    # React Query + Emotion Theme/Global
          router/{routes.tsx,guards.tsx}
          auth/{auth.store.ts,auth.types.ts}
        pages/               # 라우트별 최소 페이지
        shared/
          api/http.ts        # Authorization 자동 첨부 fetch
          config/env.ts      # VITE_* 래퍼
          components/Layout.tsx
          styles/{theme.ts,GlobalStyle.tsx}
  packages/
    shared/                  # 비어 있음(확장 포인트)
    api-client/              # 비어 있음(확장 포인트)
    ui/                      # 비어 있음(확장 포인트)
```

## 주요 구현 요약
- **라우팅**: `routes.tsx`에 Public(/, /about, /auth/callback), RequireAuth 보호(/members, /members/:id, /projects), RequireRole 보호(/admin) 트리 구성. 나머지는 `/`로 리다이렉트.
- **가드**: `guards.tsx`에서만 role 비교. `RequireRole`은 `"PENDING"`을 차단하고 allow(CORE, PRESIDENT 등)만 통과.
- **인증 스토어(임시)**: `auth.store.ts`의 localStorage 기반 `setAuth/clearAuth/useAuth`. First Commit용으로만 사용하며 추후 교체 전제.
- **React Query**: `AppProviders`에서 QueryClientProvider 적용. 인증 상태는 React Query에 올리지 않고 별도 store로만 관리.
- **API 클라이언트**: `shared/api/http.ts`에서 Authorization 자동 첨부, 401 시 `clearAuth` 호출 후 에러 throw.
- **OAuth 시작 버튼**: `LandingPage.tsx`에서 `env.OAUTH_START_URL`로 이동.
- **환경변수 래퍼**: `shared/config/env.ts`에서 VITE_OAUTH_START_URL, VITE_API_BASE_URL 기본값 제공. `.env.example` 포함.
- **스타일**: Emotion 테마/전역 스타일(`theme.ts`, `GlobalStyle.tsx`) 적용, Layout 헤더/본문 기본 레이아웃.
- **AuthCallbackPage**: 접근 가능 placeholder만 렌더; 실제 토큰 교환 로직은 미구현(추후 `auth.api.ts` 예정).
- **Vercel Rewrite**: `vercel.json`으로 SPA 새로고침 404 방지.
- **CI**: `.github/workflows/ci.yml`에서 pnpm 9, Node 20으로 `apps/web` 빌드.

## 실행/빌드 명령(루트 기준)
```bash
pnpm dev        # apps/web 개발 서버
pnpm build      # 타입체크 + Vite 빌드
pnpm lint       # ESLint
pnpm typecheck  # TS noEmit
```

## 주의사항 / 합의사항
- `auth.store.ts`의 localStorage 구현은 First Commit용 임시 구조. 토큰 저장 전략(HttpOnly Cookie/메모리/Refresh)은 추후 교체 예정. 스토어 로직을 확장하지 말고 교체 가능한 인터페이스로만 취급.
- Role 문자열은 가정값이며 백엔드 확정 전까지 최소 비교만 수행(guards.tsx 내부에서만 사용).
- AuthCallbackPage는 placeholder만 렌더(콘솔/텍스트). 실제 토큰 교환은 이후 커밋에서 `auth.api.ts`로 이동.
- packages/*는 현재 코드 없음. 확장 포인트로만 디렉토리 유지. 모든 실제 구현은 `apps/web` 내부에서 시작.
- 백엔드 연동 시 CORS/쿠키 정책 주의: `credentials: 'include'` 필요 시 설정, 백엔드 `Access-Control-Allow-Credentials: true`, 허용 Origin 지정, 운영 https에서 Secure/SameSite 확인.
