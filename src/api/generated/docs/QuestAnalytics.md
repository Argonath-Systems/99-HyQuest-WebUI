# QuestAnalytics


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**questId** | **string** |  | [optional] [default to undefined]
**timesStarted** | **number** |  | [optional] [default to undefined]
**timesCompleted** | **number** |  | [optional] [default to undefined]
**completionRate** | **number** |  | [optional] [default to undefined]
**averageCompletionTime** | **number** | Average time in minutes | [optional] [default to undefined]
**abandonmentRate** | **number** |  | [optional] [default to undefined]
**abandonmentsByObjective** | **{ [key: string]: number; }** |  | [optional] [default to undefined]
**playerRatings** | [**QuestAnalyticsPlayerRatings**](QuestAnalyticsPlayerRatings.md) |  | [optional] [default to undefined]

## Example

```typescript
import { QuestAnalytics } from './api';

const instance: QuestAnalytics = {
    questId,
    timesStarted,
    timesCompleted,
    completionRate,
    averageCompletionTime,
    abandonmentRate,
    abandonmentsByObjective,
    playerRatings,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
