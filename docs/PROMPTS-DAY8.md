# Day 8 - Budget Tracker 프롬프트 기록

## 1. Next.js 프로젝트 초기화

```
npx create-next-app@latest day8-budget-tracker --typescript --tailwind --eslint --app --src-dir=false
```

## 2. shadcn/ui, Drizzle 설치

```
npx shadcn@latest init

npx shadcn@latest add button input select card dialog calendar badge table

npm install drizzle-orm postgres
npm install -D drizzle-kit
```

## 3. PRD.md 작성 (수동)

`docs/PRD.md` 파일을 수동으로 작성 - Budget Tracker 요구사항 정의

## 4. ARCHITECTURE.md, DATABASE.md, CLAUDE.md 생성

```
docs/PRD.md 파일을 읽고 다음 문서들을 생성해줘:
1. docs/ARCHITECTURE.md - 시스템 아키텍처
2. docs/DATABASE.md - 데이터베이스 설계
3. CLAUDE.md - 개발 가이드라인
```

## 5. IMPLEMENTATION.md 생성

```
PRD.md의 Implementation Phases를 기반으로 docs/IMPLEMENTATION.md 파일을 생성해줘.
각 Phase별 상세 구현 단계와 체크리스트를 포함해야 해.
```

## 6. Co-pilot 검증 & 피드백 반영

```
생성된 문서들을 검토하고 PRD.md와 일관성이 있는지 확인해줘.
불일치하는 부분이 있으면 수정해줘.
```

## 7. Git 초기화

```
git init
git add .
git commit -m "docs: Initial project setup with Drizzle ORM and reviewed implementation plan"
```

## 8. Phase 1-6 구현

### Phase 1: Database Setup
```
Phase 1을 진행해줘:
- Drizzle schema 생성 (lib/db/schema.ts)
- Drizzle config 설정 (drizzle.config.ts)
- DB client 설정 (lib/db/index.ts)
- Migration 실행
```

### Phase 2: Server Actions
```
Phase 2를 진행해줘:
- transactions.ts CRUD actions
- stats.ts 통계 actions
- Type definitions
- Error handling
```

### Phase 3: Transaction Management
```
phase3 끝까지 진행해줘.
```

### Phase 3 커밋
```
implementation update해주고 커밋해줘.
```

### Phase 4-5: Dashboard & Filtering
```
phase4 - phase5 도 진행해줘. 각 단계가 끝나면 implementation 업데이트후 커밋해야해.
```

### Phase 6: Testing
```
phase6 테스트하고 마무리해줘
```

## 9. 버그 수정

### Hydration Warning 수정
```
## Error Type
Console Error

## Error Message
A tree hydrated but some attributes of the server rendered HTML didn't match the client properties...
data-testim-main-word-scripts-loaded="true"
...
이런 오류가 발생합니다
```

### Duplicate Key 수정
```
## Error Type
Console Error

## Error Message
Encountered two children with the same key, `기타`. Keys should be unique...
```

## 10. CLAUDE.md 재생성

```
claude.md파일 지우고 현재 코드베이스 기준으로 초기화 해주세요.
```

## 11. 프롬프트 문서화

```
오늘 사용한 모든 프롬프트 리스트업해줘.

포함:
1. Next.js 프로젝트 초기화
2. shadcn/ui, Drizzle 설치
3. PRD.md (수동 작성)
4. ARCHITECTURE.md, DATABASE.md, CLAUDE.md 생성
5. IMPLEMENTATION.md 생성
6. Co-pilot 검증 & 피드백 반영
7. Git 초기화
8. Phase 1-6 구현
9. CLAUDE.md 재생성
10. 전부

시간순으로.
docs/PROMPTS-DAY8.md에 저장.
```

---

## 커밋 히스토리

```
fe50e80 docs: Reset CLAUDE.md for completed project
1148b23 fix: Remove duplicate category key in CategoryFilter
b50daf0 fix: Suppress hydration warning from browser extensions
32ea4ca chore: Phase 6 - Testing & Refinement complete
a0ef5cb feat: Phase 5 - Filtering & URL state management
17a80f3 feat: Phase 4 - Dashboard & Stats with Recharts
2c9215b feat: Phase 3 - Transaction Management UI components
22c6b5f feat: Phase 2 - Server Actions and type definitions
6fd56f2 feat: Phase 1 - Database setup with Drizzle ORM
e0afcd7 docs: Initial project setup with Drizzle ORM and reviewed implementation plan
0299425 Initial commit from Create Next App
```
