# QuestMetadata


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**title** | **string** |  | [optional] [default to undefined]
**description** | **string** |  | [optional] [default to undefined]
**frequency** | **string** |  | [optional] [default to undefined]
**cooldown** | **number** | Cooldown in minutes | [optional] [default to undefined]
**category** | **string** |  | [optional] [default to undefined]
**type** | **string** |  | [optional] [default to undefined]
**prerequisites** | [**Array&lt;ConditionConfig&gt;**](ConditionConfig.md) | Global conditions required to start | [optional] [default to undefined]
**author** | **string** |  | [optional] [default to undefined]
**createdAt** | **string** |  | [optional] [default to undefined]
**updatedAt** | **string** |  | [optional] [default to undefined]
**tags** | **Array&lt;string&gt;** |  | [optional] [default to undefined]
**internalNotes** | **string** | Developer comments | [optional] [default to undefined]
**publishedVersion** | **string** |  | [optional] [default to undefined]
**isDraft** | **boolean** |  | [optional] [default to undefined]
**minLevel** | **number** |  | [optional] [default to undefined]
**maxLevel** | **number** |  | [optional] [default to undefined]

## Example

```typescript
import { QuestMetadata } from './api';

const instance: QuestMetadata = {
    title,
    description,
    frequency,
    cooldown,
    category,
    type,
    prerequisites,
    author,
    createdAt,
    updatedAt,
    tags,
    internalNotes,
    publishedVersion,
    isDraft,
    minLevel,
    maxLevel,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
