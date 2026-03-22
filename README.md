# Budget Tracker

개인 수입/지출 관리 웹 애플리케이션

## Features

- 수입/지출 거래 등록, 수정, 삭제
- 월별 통계 대시보드 (수입, 지출, 잔액, 일평균 지출)
- 지출 카테고리 파이차트
- 월별 수입/지출 추이 바차트
- 날짜, 유형, 카테고리 필터링 (URL 기반 상태 관리)

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Database:** PostgreSQL 16 (Docker) + Drizzle ORM
- **UI:** shadcn/ui + Tailwind CSS + Recharts

## Getting Started

### Prerequisites

- Node.js 18+
- Docker Desktop

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Start PostgreSQL
docker-compose -f docker/docker-compose.yml up -d

# 3. Apply database migrations
npx drizzle-kit push

# 4. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use the app.

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — system design, component hierarchy, data flow
- [Database](docs/DATABASE.md) — schema, queries, migration strategy
- [PRD](docs/PRD.md) — product requirements
