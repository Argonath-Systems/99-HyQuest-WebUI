#!/bin/bash

# Generate TypeScript API client from OpenAPI spec

echo "🔧 Generating API client from swagger.yaml..."

npx openapi-generator-cli generate \
  -i ./swagger.yaml \
  -g typescript-axios \
  -o ./src/api/generated \
  --additional-properties=withSeparateModelsAndApi=true,apiPackage=api,modelPackage=models

echo "✅ API client generated successfully!"
