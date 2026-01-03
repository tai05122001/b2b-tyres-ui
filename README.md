# Smart LMS - Learning Management System

A modern, responsive Learning Management System built for Binh Duong University with React, TypeScript, Vite, TailwindCSS, shadcn/ui, Framer Motion, and Redux Toolkit.

## 🎯 Overview

Smart LMS is a comprehensive learning management platform designed to provide an intuitive and engaging educational experience for students, instructors, and administrators at Binh Duong University.

## 🚀 Key Features

### 🎨 **Modern UI/UX**

- ⚡ **Vite** - Lightning fast build tool and dev server
- ⚛️ **React 19** - Latest React with concurrent features
- 🔷 **TypeScript** - Full type safety and better developer experience
- 🎨 **TailwindCSS** - Utility-first CSS framework with custom color scheme
- 🧩 **shadcn/ui** - Beautiful, accessible, and customizable components
- 🎭 **Framer Motion** - Smooth animations and transitions
- 📱 **Responsive Design** - Mobile-first approach

### 🏪 **State Management & Data**

- 🏪 **Redux Toolkit** - Predictable state management
- 🔄 **React Query** - Server state management and caching
- 🛣️ **React Router** - Client-side routing with protected routes
- 🔐 **Authentication** - JWT-based auth with role-based access

### 🛠️ **Development Tools**

- 📏 **ESLint + Prettier** - Code quality and formatting
- 🎯 **TypeScript** - Static type checking
- 🔧 **Hot Module Replacement** - Instant feedback during development
- 📦 **Tree Shaking** - Optimized bundle size
- 🧪 **Vitest + Testing Library** - Unit and integration testing
- 🎭 **Playwright** - End-to-end testing
- 📚 **Storybook** - Component documentation and testing
- 🔒 **Husky + lint-staged** - Git hooks for code quality
- 📝 **Commitlint** - Conventional commit messages
- 🚨 **Sentry** - Error tracking and performance monitoring

### 🎓 **LMS Features**

- 👥 **User Management** - Students, instructors, and administrators
- 📚 **Course Management** - Create, edit, and organize courses
- 📝 **Assignment System** - Submit and grade assignments
- 📊 **Progress Tracking** - Monitor learning progress
- 💬 **Communication** - Messaging and announcements
- 📈 **Analytics Dashboard** - Learning insights and reports

## 📁 Project Structure

```
src/
├── api/              # API calls and endpoints
├── assets/           # Static assets (images, icons, fonts)
│   └── logo.png      # Binh Duong University logo
├── components/       # Reusable UI components
│   ├── ui/          # Basic UI components (Button, Input, Card, etc.)
│   ├── form/        # Form-specific components
│   └── common/      # Common shared components
├── features/         # Feature-based modules
│   └── auth/        # Authentication feature
│       ├── components/
│       ├── pages/
│       └── hooks/
├── hooks/            # Custom React hooks
│   ├── useAuth.ts   # Authentication hook
│   ├── useAppDispatch.ts
│   └── useAppSelector.ts
├── layouts/          # Layout components
│   └── MainLayout.tsx
├── lib/              # Library configurations
│   ├── axios.ts     # Axios configuration
│   ├── react-query.ts
│   ├── sentry.ts    # Sentry error tracking
│   └── validation.ts # Zod validation schemas
├── pages/            # Page components
│   ├── HomePage.tsx
│   └── TestServiceDemo.tsx
├── routes/           # Routing configuration
│   └── index.tsx
├── services/         # Business logic and API services
│   └── testService.ts
├── store/            # Redux store and slices
│   ├── index.ts
│   └── slices/
│       ├── authSlice.ts
│       └── uiSlice.ts
├── styles/           # Global styles and Tailwind config
├── test/             # Test files and setup
│   ├── setup.ts     # Test environment setup
│   ├── Button.test.tsx
│   └── FormInput.test.tsx
├── types/            # TypeScript type definitions
│   └── index.ts
├── utils/            # Utility functions
│   ├── cn.ts        # Class name utility
│   ├── date.ts      # Date utilities
│   ├── helpers.ts   # General helpers
│   ├── storage.ts   # Local storage utilities
│   ├── string.ts    # String utilities
│   ├── user.ts      # User utilities
│   └── validation.ts
├── App.tsx           # Main App component
└── main.tsx          # Application entry point
```

## 🛠️ Getting Started

### Prerequisites

- **Node.js** 18+ (recommended: 20.x)
- **npm** or **yarn** or **pnpm**
- **Git** for version control

### Installation

1. **Clone the repository:**

```bash
git clone <repository-url>
cd lms-smart-ui
```

2. **Install dependencies:**

```bash
npm install
# or
yarn install
# or
pnpm install
```

3. **Set up environment variables:**

```bash
cp env.example .env
# Edit .env with your configuration
```

4. **Start the development server:**

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

5. **Open your browser:**
   Navigate to [http://localhost:5173](http://localhost:5173)

### Available Scripts

| Script                    | Description                          |
| ------------------------- | ------------------------------------ |
| `npm run dev`             | Start development server with HMR    |
| `npm run build`           | Build for production                 |
| `npm run preview`         | Preview production build locally     |
| `npm run lint`            | Run ESLint to check code quality     |
| `npm run lint:fix`        | Fix ESLint issues automatically      |
| `npm run format`          | Format code with Prettier            |
| `npm run format:check`    | Check code formatting                |
| `npm run type-check`      | Run TypeScript type checking         |
| `npm run test`            | Run unit tests with Vitest           |
| `npm run test:ui`         | Run tests with UI interface          |
| `npm run test:coverage`   | Run tests with coverage report       |
| `npm run test:run`        | Run tests once (CI mode)             |
| `npm run e2e`             | Run end-to-end tests with Playwright |
| `npm run e2e:ui`          | Run E2E tests with UI interface      |
| `npm run e2e:headed`      | Run E2E tests with browser visible   |
| `npm run storybook`       | Start Storybook development server   |
| `npm run build-storybook` | Build Storybook for production       |
| `npm run analyze`         | Analyze bundle size                  |

## 🎨 Design System

### Color Palette

The project uses a custom color scheme inspired by Binh Duong University:

- **Primary**: `#2563EB` (Blue 600) - Main brand color
- **Secondary**: `#1E40AF` (Blue 800) - Secondary actions
- **Accent**: `#60A5FA` (Blue 400) - Highlights and accents

### Status Colors

- **Success**: `#22C55E` (Green 500) - Success states
- **Warning**: `#F59E0B` (Amber 500) - Warning states
- **Error**: `#EF4444` (Red 500) - Error states
- **Info**: `#3B82F6` (Blue 500) - Information states

### UI Components

Built with **shadcn/ui** and custom styling:

- **Button** - Various styles with hover animations and press effects
- **Input** - Form inputs with validation states and focus effects
- **Card** - Content containers with header, body, and footer
- **Table** - Data tables with sorting, pagination, and skeleton loading
- **Modal** - Overlay dialogs with backdrop and scale animations
- **Badge** - Status indicators and labels
- **Select** - Dropdown selectors with search functionality
- **Checkbox** - Custom styled checkboxes
- **Tooltip** - Contextual help and information
- **Label** - Form labels with accessibility support

### Form Components

Built with **react-hook-form** and **Zod** validation:

- **FormInput** - Input with validation and error handling
- **FormTextarea** - Textarea with validation and error handling
- **FormSelect** - Select dropdown with validation and error handling
- **Validation Schemas** - Zod schemas for login, register, course, assignment forms

## 🏪 State Management

### Redux Toolkit Structure

- **authSlice** - Authentication state (user, login status, permissions)
- **uiSlice** - UI state (modals, notifications, loading states)
- **courseSlice** - Course management (courses, assignments, progress)
- **userSlice** - User management (profiles, roles, preferences)

### React Query Integration

- **Server state caching** - Automatic caching and synchronization
- **Background updates** - Keep data fresh without user interaction
- **Optimistic updates** - Immediate UI feedback
- **Error handling** - Centralized error management

## 🧪 Testing & Quality Assurance

### Unit Testing (Vitest + Testing Library)

- **Component testing** - Test React components in isolation
- **Hook testing** - Test custom hooks and their behavior
- **Integration testing** - Test component interactions
- **Mocking** - Mock external dependencies and APIs
- **Coverage reports** - Track test coverage and identify gaps

### End-to-End Testing (Playwright)

- **User workflows** - Test complete user journeys
- **Cross-browser testing** - Test on Chrome, Firefox, Safari
- **Mobile testing** - Test responsive design on mobile devices
- **Visual regression** - Detect UI changes automatically
- **Performance testing** - Monitor page load times and interactions

### Component Documentation (Storybook)

- **Interactive playground** - Test components with different props
- **Documentation** - Auto-generated component documentation
- **Visual testing** - Visual regression testing for components
- **Design system** - Centralized component library
- **Accessibility testing** - Test components for accessibility

## 🎭 Animations & Interactions

### Framer Motion Features

- **Page transitions** - Smooth slide animations between routes
- **Component animations** - Hover, focus, and press effects
- **Loading states** - Skeleton animations and progress indicators
- **Modal animations** - Scale and fade effects
- **List animations** - Staggered item appearances
- **Form validation** - Shake animations for error states

### Interaction Guidelines

- **Hover effects** - Scale and color transitions
- **Press feedback** - Scale down to 0.95 on tap
- **Focus states** - Glow effects and border color changes
- **Loading feedback** - Skeleton screens and progress bars

## 📝 Code Standards

### TypeScript Guidelines

- **Strict mode** - All code must be properly typed
- **Interface definitions** - Clear type contracts
- **Generic types** - Reusable type definitions
- **Type guards** - Runtime type checking

### Code Quality

- **ESLint** - Strict linting rules for code quality
- **Prettier** - Consistent code formatting
- **Component-based** - Reusable, focused components
- **Absolute imports** - Use `@/` alias for clean imports
- **Custom hooks** - Extract reusable logic
- **Service layer** - Separate API calls from components
- **Git hooks** - Husky + lint-staged for pre-commit checks
- **Commit conventions** - Conventional commits for better history
- **Error tracking** - Sentry integration for production monitoring

### File Organization

- **Feature-based** - Group related functionality
- **Barrel exports** - Clean import statements
- **Consistent naming** - PascalCase for components, camelCase for functions
- **Documentation** - JSDoc comments for complex functions

## 🚀 Deployment

### Build Process

1. **Build the project:**

```bash
npm run build
```

2. **Preview locally:**

```bash
npm run preview
```

3. **Deploy to production:**
   The built files in `dist/` are ready for deployment to:

- **Vercel** - Recommended for React applications
- **Netlify** - Great for static sites
- **AWS S3** - Scalable cloud storage
- **GitHub Pages** - Free hosting for open source

### Environment Configuration

- **Development** - `.env.local` for local development
- **Staging** - `.env.staging` for testing environment
- **Production** - `.env.production` for live deployment

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🏫 About Binh Duong University

Smart LMS is developed for Binh Duong University, a leading educational institution in Vietnam, committed to providing quality education and innovative learning solutions.

---

**Built with ❤️ for Binh Duong University**
