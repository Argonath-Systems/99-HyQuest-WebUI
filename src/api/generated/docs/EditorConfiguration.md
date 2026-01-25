# EditorConfiguration


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**questTypes** | [**Array&lt;ConfigOption&gt;**](ConfigOption.md) | Available quest types | [optional] [default to undefined]
**questCategories** | [**Array&lt;ConfigOption&gt;**](ConfigOption.md) | Available categories | [optional] [default to undefined]
**objectiveTypes** | [**Array&lt;ComponentDefinition&gt;**](ComponentDefinition.md) | Registered objective types with config schema | [optional] [default to undefined]
**conditionTypes** | [**Array&lt;ComponentDefinition&gt;**](ComponentDefinition.md) | Registered condition types | [optional] [default to undefined]
**rewardTypes** | [**Array&lt;ComponentDefinition&gt;**](ComponentDefinition.md) | Registered reward types | [optional] [default to undefined]
**validationRules** | [**EditorConfigurationValidationRules**](EditorConfigurationValidationRules.md) |  | [optional] [default to undefined]

## Example

```typescript
import { EditorConfiguration } from './api';

const instance: EditorConfiguration = {
    questTypes,
    questCategories,
    objectiveTypes,
    conditionTypes,
    rewardTypes,
    validationRules,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
