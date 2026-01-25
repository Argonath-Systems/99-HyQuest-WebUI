# ComponentDefinition


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**type** | **string** | Internal ID of the component type | [optional] [default to undefined]
**label** | **string** | Display name | [optional] [default to undefined]
**description** | **string** |  | [optional] [default to undefined]
**icon** | **string** |  | [optional] [default to undefined]
**category** | **string** |  | [optional] [default to undefined]
**schema** | **object** | JSON Schema for configuration fields | [optional] [default to undefined]

## Example

```typescript
import { ComponentDefinition } from './api';

const instance: ComponentDefinition = {
    type,
    label,
    description,
    icon,
    category,
    schema,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
