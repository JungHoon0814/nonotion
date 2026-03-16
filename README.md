# Team Workspace

Next.js 15, NextAuth, Prisma, PostgreSQL 기반의 문서 협업 앱입니다.

## Quick Start

1. 의존성 설치
   - `npm install`
2. 환경변수 준비
   - `cp .env.example .env`
3. 로컬 PostgreSQL 실행
   - `docker compose up -d`
4. Prisma 반영
   - `npm run db:generate`
   - `npm run db:push`
5. 로컬 계정 시드
   - `npm run db:seed`
6. 개발 서버 실행
   - `npm run dev`

## Local Login

- 기본 시드 계정은 `.env`의 `SEED_USER_EMAIL`, `SEED_USER_PASSWORD` 값을 사용합니다.
- Google OAuth는 `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`이 있을 때만 활성화됩니다.

## Security Model

- 모든 페이지 API는 워크스페이스 멤버십과 문서 접근 권한을 함께 검사합니다.
- 페이지 visibility는 `PRIVATE`, `SHARED`, `WORKSPACE` 3단계입니다.
- 문서 owner만 삭제/공유를 수행할 수 있습니다.
