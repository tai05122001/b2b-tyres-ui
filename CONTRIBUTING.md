# Contributing to Smart LMS

Cảm ơn bạn đã quan tâm đến việc đóng góp cho Smart LMS! Hướng dẫn này sẽ giúp bạn bắt đầu.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (khuyến nghị: 20.x)
- npm, yarn, hoặc pnpm
- Git

### Development Setup

1. **Fork và clone repository:**

```bash
git clone https://github.com/your-username/lms-smart-ui.git
cd lms-smart-ui
```

2. **Cài đặt dependencies:**

```bash
npm install
```

3. **Cấu hình environment:**

```bash
cp env.example .env
# Chỉnh sửa .env với cấu hình của bạn
```

4. **Chạy development server:**

```bash
npm run dev
```

## 🧪 Testing

### Unit Tests (Vitest + Testing Library)

```bash
# Chạy tất cả tests
npm run test

# Chạy tests với UI
npm run test:ui

# Chạy tests với coverage
npm run test:coverage

# Chạy tests một lần (CI mode)
npm run test:run
```

### End-to-End Tests (Playwright)

```bash
# Chạy E2E tests
npm run e2e

# Chạy E2E tests với UI
npm run e2e:ui

# Chạy E2E tests với browser visible
npm run e2e:headed
```

### Component Testing

```bash
# Chạy Storybook
npm run storybook

# Build Storybook
npm run build-storybook
```

### Test Guidelines

- **Unit tests**: Test components, hooks, và utilities
- **Integration tests**: Test component interactions
- **E2E tests**: Test complete user workflows
- **Coverage**: Maintain > 80% test coverage
- **Mocking**: Mock external dependencies appropriately

## 📚 Storybook

```bash
# Chạy Storybook development server
npm run storybook

# Build Storybook cho production
npm run build-storybook
```

### Storybook Guidelines

- **Component stories**: Tạo stories cho tất cả components
- **Controls**: Sử dụng controls để test props
- **Documentation**: Viết mô tả rõ ràng cho components
- **Accessibility**: Test components với screen readers
- **Visual testing**: Sử dụng visual regression testing

## 📝 Code Standards

### TypeScript

- Sử dụng TypeScript strict mode
- Định nghĩa interface rõ ràng
- Sử dụng type guards khi cần thiết

### Code Style

- ESLint + Prettier được cấu hình sẵn
- Chạy `npm run lint:fix` trước khi commit
- Sử dụng absolute imports với `@/` alias
- Git hooks tự động chạy lint và format

### Component Guidelines

- Sử dụng functional components
- Tách logic phức tạp thành custom hooks
- Props phải có default values
- Viết JSDoc cho functions phức tạp
- Sử dụng TypeScript interfaces cho props

### Form Guidelines

- Sử dụng react-hook-form cho form management
- Zod schemas cho validation
- FormInput, FormTextarea, FormSelect components
- Error handling và validation feedback

## 🔄 Git Workflow

### Commit Convention

Sử dụng [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new feature
fix: fix bug
docs: update documentation
style: code style changes
refactor: code refactoring
test: add or update tests
chore: maintenance tasks
```

### Branch Naming

```
feature/feature-name
fix/bug-description
docs/documentation-update
```

### Pull Request Process

1. **Tạo feature branch:**

```bash
git checkout -b feature/amazing-feature
```

2. **Commit changes:**

```bash
git add .
git commit -m "feat: add amazing feature"
```

3. **Push branch:**

```bash
git push origin feature/amazing-feature
```

4. **Tạo Pull Request:**

- Mô tả rõ ràng thay đổi
- Liên kết với issues liên quan
- Đảm bảo tất cả tests pass
- Cập nhật documentation nếu cần
- Thêm screenshots nếu có UI changes
- Đảm bảo Storybook stories được cập nhật

### Pre-commit Hooks

- **Husky**: Tự động chạy lint-staged trước khi commit
- **lint-staged**: Chỉ lint và format files đã thay đổi
- **commitlint**: Kiểm tra format commit message
- **Tests**: Chạy tests trước khi push (tùy chọn)

## 🏗️ Project Structure

```
src/
├── components/       # Reusable components
│   ├── ui/          # Basic UI components
│   ├── form/        # Form components
│   └── common/      # Common components
├── features/         # Feature modules
├── hooks/            # Custom hooks
├── lib/              # Library configurations
│   ├── axios.ts     # Axios configuration
│   ├── react-query.ts
│   ├── sentry.ts    # Sentry error tracking
│   └── validation.ts # Zod validation schemas
├── pages/            # Page components
├── services/         # API services
├── store/            # Redux store
├── test/             # Test files and setup
│   ├── setup.ts     # Test environment setup
│   ├── Button.test.tsx
│   └── FormInput.test.tsx
├── types/            # TypeScript types
└── utils/            # Utility functions
```

## 🐛 Bug Reports

Khi báo cáo bug, vui lòng bao gồm:

1. **Mô tả bug** - Mô tả rõ ràng vấn đề
2. **Steps to reproduce** - Các bước tái tạo lỗi
3. **Expected behavior** - Hành vi mong đợi
4. **Actual behavior** - Hành vi thực tế
5. **Environment** - Browser, OS, version
6. **Screenshots** - Nếu có thể

## 💡 Feature Requests

Khi đề xuất tính năng mới:

1. **Mô tả tính năng** - Mô tả rõ ràng tính năng
2. **Use case** - Trường hợp sử dụng
3. **Mockups** - Thiết kế nếu có
4. **Alternatives** - Các phương án thay thế

## 🔧 Development Tools

### Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run format           # Format with Prettier
npm run format:check     # Check formatting
npm run type-check       # TypeScript type checking

# Testing
npm run test             # Run unit tests
npm run test:ui          # Run tests with UI
npm run test:coverage    # Run tests with coverage
npm run test:run         # Run tests once
npm run e2e              # Run E2E tests
npm run e2e:ui           # Run E2E tests with UI
npm run e2e:headed       # Run E2E tests with browser

# Documentation
npm run storybook        # Start Storybook
npm run build-storybook  # Build Storybook

# Analysis
npm run analyze          # Analyze bundle size
```

### Environment Variables

```bash
# Copy example environment file
cp env.example .env

# Required variables
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=LMS Smart UI
VITE_APP_VERSION=1.0.0

# Optional variables
VITE_SENTRY_DSN=          # Sentry error tracking
VITE_GOOGLE_ANALYTICS_ID= # Google Analytics
VITE_ENABLE_DEV_TOOLS=true
VITE_ENABLE_ANALYTICS=false
```

## 📞 Getting Help

- **GitHub Issues** - Báo cáo bugs và đề xuất features
- **Discussions** - Thảo luận và hỏi đáp
- **Email** - Liên hệ trực tiếp nếu cần
- **Storybook** - Xem component documentation
- **Tests** - Chạy tests để hiểu behavior

## 📄 License

Bằng cách đóng góp, bạn đồng ý rằng đóng góp của bạn sẽ được cấp phép theo [MIT License](LICENSE).

---

**Cảm ơn bạn đã đóng góp cho Smart LMS! 🎉**
