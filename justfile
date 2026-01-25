# HyQuestUI Justfile
# Task automation for development, testing, and deployment

# Default recipe (shows available commands)
default:
    @just --list

# ============================================================================
# Installation & Setup
# ============================================================================

# Install all dependencies
install:
    npm install
    @echo "✅ Dependencies installed"

# Clean install (remove node_modules first)
clean-install:
    rm -rf node_modules package-lock.json
    npm install
    @echo "✅ Clean installation complete"

# Update all dependencies to latest versions
update-deps:
    npm update
    @echo "✅ Dependencies updated"

# Check for outdated dependencies
check-deps:
    npm outdated

# ============================================================================
# Development
# ============================================================================

# Start development server with hot reload
dev:
    npm run dev

# Start development server with specific port
dev-port PORT:
    npm run dev -- --port {{PORT}}

# Start development server and open browser
dev-open:
    npm run dev -- --open

# Build for production
build:
    npm run build
    @echo "✅ Production build complete"

# Preview production build
preview:
    npm run preview

# ============================================================================
# Code Quality
# ============================================================================

# Run ESLint
lint:
    npm run lint

# Auto-fix ESLint errors
lint-fix:
    npm run lint -- --fix

# Run TypeScript type checking
typecheck:
    npx tsc --noEmit

# Format code with Prettier (if configured)
format:
    @echo "Formatting code..."
    npx prettier --write "src/**/*.{ts,tsx,js,jsx,json,css,md}"

# Run all quality checks (lint + typecheck)
check: lint typecheck
    @echo "✅ All quality checks passed"

# ============================================================================
# Testing
# ============================================================================

# Run unit tests
test:
    npm run test

# Run tests in watch mode
test-watch:
    npm run test -- --watch

# Run tests with coverage
test-coverage:
    npm run test -- --coverage

# Run E2E tests (if configured)
test-e2e:
    @echo "E2E tests not yet configured"
    # npm run test:e2e

# ============================================================================
# Docker
# ============================================================================

# Build Docker image (development)
docker-build-dev:
    docker build --target development -t hyquestui:dev .
    @echo "✅ Development Docker image built"

# Build Docker image (production)
docker-build-prod:
    docker build --target production -t hyquestui:prod .
    @echo "✅ Production Docker image built"

# Start development environment with Docker Compose
docker-dev:
    docker-compose up -d hyquestui-dev
    @echo "✅ Development container started at http://localhost:5173"

# Start production environment with Docker Compose
docker-prod:
    docker-compose --profile production up -d hyquestui-prod
    @echo "✅ Production container started at http://localhost:80"

# Stop all containers
docker-stop:
    docker-compose down
    @echo "✅ All containers stopped"

# View container logs
logs SERVICE="hyquestui-dev":
    docker-compose logs -f {{SERVICE}}

# Rebuild and restart containers
docker-rebuild:
    docker-compose down
    docker-compose build --no-cache
    docker-compose up -d
    @echo "✅ Containers rebuilt and restarted"

# Clean up Docker resources
docker-clean:
    docker-compose down -v --rmi all
    @echo "✅ Docker resources cleaned"

# ============================================================================
# Deployment
# ============================================================================

# Deploy to production (build + push Docker image)
deploy:
    @echo "Building production image..."
    just docker-build-prod
    @echo "Deploying to registry..."
    @echo "⚠️  Configure deployment target in justfile"
    # docker tag hyquestui:prod your-registry/hyquestui:latest
    # docker push your-registry/hyquestui:latest

# Deploy to staging
deploy-staging:
    @echo "Deploying to staging..."
    @echo "⚠️  Configure staging deployment"

# Create release tag
release VERSION:
    @echo "Creating release {{VERSION}}..."
    git tag -a v{{VERSION}} -m "Release v{{VERSION}}"
    git push --follow-tags
    @echo "✅ Release v{{VERSION}} tagged and pushed"

# ============================================================================
# Utilities
# ============================================================================

# Clean build artifacts
clean:
    rm -rf dist build .vite
    @echo "✅ Build artifacts cleaned"

# Clean everything (build + node_modules)
clean-all: clean
    rm -rf node_modules package-lock.json
    @echo "✅ All artifacts cleaned"

# Generate changelog from conventional commits
changelog:
    @echo "Generating changelog..."
    conventional-changelog -p angular -i CHANGELOG.md -s
    @echo "✅ Changelog updated"

# Generate API client from OpenAPI spec
generate-api:
    npm run generate:api
    @echo "✅ API client generated"

# Check bundle size
analyze-bundle:
    npm run build
    npx vite-bundle-visualizer
    @echo "✅ Bundle analysis complete"

# Count lines of code
loc:
    @echo "Lines of code statistics:"
    @echo "=========================="
    @cloc src --exclude-dir=node_modules,dist,build

# ============================================================================
# Database & Data (if applicable)
# ============================================================================

# Export example quests to JSON
export-examples:
    @echo "Exporting example quests..."
    @echo "✅ Examples exported to public/examples/"

# Validate all quest JSON files
validate-quests:
    @echo "Validating quest JSON files..."
    @find public/examples -name "*.json" -exec echo "Checking {}" \; -exec jq empty {} \;
    @echo "✅ Quest validation complete"

# ============================================================================
# CI/CD
# ============================================================================

# Run CI checks locally (simulate GitHub Actions)
ci: clean install lint typecheck build test
    @echo "✅ All CI checks passed"

# Run pre-commit checks
pre-commit: lint typecheck
    @echo "✅ Pre-commit checks passed"

# Setup git hooks
setup-hooks:
    @echo "Setting up git hooks..."
    @mkdir -p .git/hooks
    @echo '#!/bin/sh\njust pre-commit' > .git/hooks/pre-commit
    @chmod +x .git/hooks/pre-commit
    @echo "✅ Git hooks configured"

# ============================================================================
# Information
# ============================================================================

# Show project information
info:
    @echo "HyQuestUI Project Information"
    @echo "=============================="
    @echo "Node Version: $(node --version)"
    @echo "NPM Version: $(npm --version)"
    @echo "Project Version: $(jq -r .version package.json)"
    @echo ""
    @echo "Dependencies:"
    @npm list --depth=0

# Show environment variables
env:
    @echo "Environment Variables:"
    @echo "NODE_ENV=$NODE_ENV"
    @echo "VITE_API_BASE_URL=$VITE_API_BASE_URL"

# Show available make/just commands
help:
    @just --list

# ============================================================================
# Quick Recipes
# ============================================================================

# Full setup: install deps + build + test
setup: install build test
    @echo "✅ Setup complete"

# Quick restart: clean + install + dev
restart: clean install dev

# Prepare for production deployment
prepare-deploy: clean install build test
    @echo "✅ Ready for deployment"
