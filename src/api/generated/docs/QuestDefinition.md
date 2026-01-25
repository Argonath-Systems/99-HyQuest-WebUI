# QuestDefinition

Complete quest definition compatible with React Flow

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** |  | [optional] [default to undefined]
**version** | **string** |  | [optional] [default to undefined]
**nodes** | [**Array&lt;QuestDefinitionNodesInner&gt;**](QuestDefinitionNodesInner.md) |  | [optional] [default to undefined]
**edges** | [**Array&lt;GraphEdge&gt;**](GraphEdge.md) |  | [optional] [default to undefined]
**metadata** | [**QuestMetadata**](QuestMetadata.md) |  | [optional] [default to undefined]

## Example

```typescript
import { QuestDefinition } from './api';

const instance: QuestDefinition = {
    id,
    version,
    nodes,
    edges,
    metadata,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
