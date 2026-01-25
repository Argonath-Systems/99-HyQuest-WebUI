# ServerStatus


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**status** | **string** |  | [optional] [default to undefined]
**version** | **string** |  | [optional] [default to undefined]
**activeQuests** | **number** |  | [optional] [default to undefined]
**onlinePlayers** | **number** |  | [optional] [default to undefined]
**uptime** | **number** | Server uptime in seconds | [optional] [default to undefined]

## Example

```typescript
import { ServerStatus } from './api';

const instance: ServerStatus = {
    status,
    version,
    activeQuests,
    onlinePlayers,
    uptime,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
