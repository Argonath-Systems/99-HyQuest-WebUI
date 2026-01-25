# Contributing to HyQuestUI

Thank you for your interest in contributing to HyQuestUI! This document provides guidelines and instructions for contributing.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing Guidelines](#testing-guidelines)

---

## Code of Conduct

### Our Pledge
We pledge to make participation in our project a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, gender identity and expression, level of experience, nationality, personal appearance, race, religion, or sexual identity and orientation.

### Our Standards
- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community

---

## Getting Started

### Prerequisites
- Node.js >= 22.12.0
- npm >= 10.0.0
- just (optional, recommended)
- Git

### Setup Development Environment

```bash
# Fork and clone the repository
git clone https://github.com/your-username/HyQuestUI.git
cd HyQuestUI

# Add upstream remote
git remote add upstream https://github.com/original-org/HyQuestUI.git

# Install dependencies
just install
# or
npm install

# Start development server
just dev
# or
npm run dev
```

---

## Development Process

### 1. Find or Create an Issue
- Check existing issues before starting work
- For new features, create an issue first to discuss
- For bugs, provide reproduction steps

### 2. Create a Branch
```bash
# Update main branch
git checkout main
git pull upstream main

# Create feature branch
git checkout -b feature/your-feature-name

# Or bug fix branch
git checkout -b fix/bug-description
```

### 3. Make Changes
- Write clean, readable code
- Follow existing code style
- Add comments for complex logic
- Update documentation as needed

### 4. Test Your Changes
```bash
# Run linter
just lint

# Run type checker
just typecheck

# Run tests
just test

# Test in browser
just dev
```

---

## Coding Standards

### TypeScript
- Use TypeScript for all new code
- Prefer interfaces over types for object shapes
- Use proper type annotations (avoid `any`)
- Leverage type inference where appropriate

**Good:**
```typescript
interface QuestNode {
  id: string;
  type: NodeType;
  data: NodeData;
}

function createNode(type: NodeType): QuestNode {
  return {
    id: generateId(),
    type,
    data: {}
  };
}
```

**Avoid:**
```typescript
function createNode(type: any): any {
  return {
    id: generateId(),
    type: type,
    data: {}
  };
}
```

### React Components
- Use functional components with hooks
- Keep components small and focused
- Extract reusable logic into custom hooks
- Use proper prop typing

**Good:**
```typescript
interface QuestNodeProps {
  node: QuestNode;
  onUpdate: (node: QuestNode) => void;
}

export function QuestNodeComponent({ node, onUpdate }: QuestNodeProps) {
  const [isEditing, setIsEditing] = useState(false);
  
  // Component logic
}
```

### File Organization
```
src/
├── components/
│   ├── ComponentName/
│   │   ├── ComponentName.tsx
│   │   ├── ComponentName.test.tsx
│   │   └── index.ts
├── hooks/
│   └── useCustomHook.ts
├── types/
│   └── domain.ts
└── utils/
    └── helpers.ts
```

### Naming Conventions
- **Components**: PascalCase (`QuestEditor`)
- **Files**: Match component name (`QuestEditor.tsx`)
- **Functions**: camelCase (`handleNodeUpdate`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_NODES`)
- **Interfaces**: PascalCase with "I" prefix optional (`QuestNode`)
- **Types**: PascalCase (`NodeType`)

---

## Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/) for clear, automated changelog generation.

### Commit Message Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, missing semi colons, etc)
- `refactor`: Code refactoring
- `perf`: Performance improvement
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `ci`: CI/CD changes
- `build`: Build system changes

### Examples
```bash
# Feature
git commit -m "feat(editor): add undo/redo functionality"

# Bug fix
git commit -m "fix(simulator): correct state transition logic"

# Documentation
git commit -m "docs: update API integration guide"

# Breaking change
git commit -m "feat!: redesign quest JSON schema

BREAKING CHANGE: Quest format changed from v1 to v2.
Migration guide available in MIGRATION.md"
```

### Scope
Use lowercase scope for the affected area:
- `editor`: Quest editor
- `simulator`: Quest simulator
- `graph`: Graph editor
- `ui`: UI components
- `api`: API integration
- `build`: Build system
- `ci`: CI/CD

---

## Pull Request Process

### Before Submitting
1. **Update from upstream**
   ```bash
   git checkout main
   git pull upstream main
   git checkout your-branch
   git rebase main
   ```

2. **Run quality checks**
   ```bash
   just check
   just test
   just build
   ```

3. **Update documentation**
   - Update README.md if adding features
   - Update CHANGELOG.md under [Unreleased]
   - Add JSDoc comments to new functions

### Creating Pull Request
1. Push your branch to your fork
   ```bash
   git push origin your-branch
   ```

2. Open PR with clear title and description
   ```markdown
   ## Description
   Brief description of changes
   
   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Breaking change
   - [ ] Documentation update
   
   ## Testing
   - [ ] Unit tests pass
   - [ ] Manual testing completed
   - [ ] UI tested in browser
   
   ## Checklist
   - [ ] Code follows style guidelines
   - [ ] Self-review completed
   - [ ] Comments added for complex code
   - [ ] Documentation updated
   - [ ] No new warnings generated
   ```

3. Link related issues
   ```markdown
   Closes #123
   Fixes #456
   ```

### Review Process
- Maintainers will review within 48 hours
- Address feedback in new commits
- Keep discussions respectful and constructive
- Be patient and collaborative

### Merging
- PRs require at least 1 approval
- All CI checks must pass
- Conflicts must be resolved
- Squash commits may be used for cleaner history

---

## Testing Guidelines

### Unit Tests
Write tests for:
- Utility functions
- Custom hooks
- Complex business logic
- Edge cases

**Example:**
```typescript
import { describe, it, expect } from 'vitest';
import { validateQuest } from './validation';

describe('validateQuest', () => {
  it('should require quest root node', () => {
    const quest = {
      id: 'test',
      nodes: []
    };
    
    const result = validateQuest(quest);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Missing Quest Root node');
  });
});
```

### Integration Tests
Test component integration:
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { QuestEditor } from './QuestEditor';

describe('QuestEditor', () => {
  it('should add node on button click', () => {
    render(<QuestEditor />);
    
    const addButton = screen.getByText('Add Node');
    fireEvent.click(addButton);
    
    expect(screen.getByText('New Node')).toBeInTheDocument();
  });
});
```

### Manual Testing
Always test manually:
1. Navigate through UI
2. Test all edge cases
3. Test with different quest configurations
4. Verify in different browsers
5. Check mobile responsiveness

---

## Documentation

### Code Comments
```typescript
/**
 * Validates a quest definition structure.
 * 
 * @param quest - The quest definition to validate
 * @returns Validation result with errors if invalid
 * 
 * @example
 * ```ts
 * const result = validateQuest(myQuest);
 * if (!result.valid) {
 *   console.error(result.errors);
 * }
 * ```
 */
export function validateQuest(quest: QuestDefinition): ValidationResult {
  // Implementation
}
```

### README Updates
When adding features, update:
- Feature list
- Usage examples
- API documentation
- Screenshots/GIFs if applicable

---

## Release Process

### Version Numbering
Follow [Semantic Versioning](https://semver.org/):
- **MAJOR**: Breaking changes
- **MINOR**: New features (backwards compatible)
- **PATCH**: Bug fixes

### Creating a Release
1. **Update version**
   ```bash
   npm version minor -m "chore: release v1.1.0"
   ```

2. **Generate changelog**
   ```bash
   just changelog
   ```

3. **Review and commit**
   ```bash
   git add CHANGELOG.md
   git commit -m "docs: update changelog for v1.1.0"
   ```

4. **Create tag and push**
   ```bash
   git tag -a v1.1.0 -m "Release v1.1.0"
   git push --follow-tags
   ```

5. **GitHub Actions will handle the rest**

---

## Getting Help

- **Questions**: Open a GitHub Discussion
- **Bugs**: Create an issue with reproduction steps
- **Features**: Open an issue to discuss first
- **Security**: Email security@example.com privately

---

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- GitHub contributors page

Thank you for contributing to HyQuestUI! 🎉
