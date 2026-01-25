# DefaultApi

All URIs are relative to *http://localhost:19133/api/v1*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**assetsBatchPost**](#assetsbatchpost) | **POST** /assets/batch | Get multiple assets in one request|
|[**assetsNamespaceNameGet**](#assetsnamespacenameget) | **GET** /assets/{namespace}/{name} | Get game asset (icon/texture)|
|[**assetsUploadPost**](#assetsuploadpost) | **POST** /assets/upload | Upload custom quest icon/banner|
|[**authLoginPost**](#authloginpost) | **POST** /auth/login | Authenticate user|
|[**authRefreshPost**](#authrefreshpost) | **POST** /auth/refresh | Refresh authentication token|
|[**configurationGet**](#configurationget) | **GET** /configuration | Get editor configuration|
|[**debugAssignPost**](#debugassignpost) | **POST** /debug/assign | Assign a quest to a player for testing|
|[**debugSimulatePost**](#debugsimulatepost) | **POST** /debug/simulate | Run quest simulation|
|[**questLinesGet**](#questlinesget) | **GET** /quest-lines | List all quest lines (Storylines)|
|[**questsBatchDelete**](#questsbatchdelete) | **DELETE** /quests/batch | Bulk delete quests|
|[**questsBatchPost**](#questsbatchpost) | **POST** /quests/batch | Bulk create or update quests|
|[**questsGet**](#questsget) | **GET** /quests | List all quests|
|[**questsPost**](#questspost) | **POST** /quests | Create a new quest|
|[**questsQuestIdAnalyticsGet**](#questsquestidanalyticsget) | **GET** /quests/{questId}/analytics | Get quest analytics|
|[**questsQuestIdDelete**](#questsquestiddelete) | **DELETE** /quests/{questId} | Delete a quest|
|[**questsQuestIdDiffPost**](#questsquestiddiffpost) | **POST** /quests/{questId}/diff | Compare two versions of a quest|
|[**questsQuestIdGet**](#questsquestidget) | **GET** /quests/{questId} | Get a quest by ID|
|[**questsQuestIdLockDelete**](#questsquestidlockdelete) | **DELETE** /quests/{questId}/lock | Release edit lock on a quest|
|[**questsQuestIdLockPost**](#questsquestidlockpost) | **POST** /quests/{questId}/lock | Acquire edit lock on a quest|
|[**questsQuestIdPut**](#questsquestidput) | **PUT** /quests/{questId} | Update a quest|
|[**questsQuestIdVersionsGet**](#questsquestidversionsget) | **GET** /quests/{questId}/versions | List all versions of a quest|
|[**questsQuestIdVersionsVersionGet**](#questsquestidversionsversionget) | **GET** /quests/{questId}/versions/{version} | Get a specific version of a quest|
|[**questsQuestIdVersionsVersionPost**](#questsquestidversionsversionpost) | **POST** /quests/{questId}/versions/{version} | Revert quest to a specific version|
|[**registryEntitiesGet**](#registryentitiesget) | **GET** /registry/entities | Get registered entities|
|[**registryItemsGet**](#registryitemsget) | **GET** /registry/items | Get registered items|
|[**statusGet**](#statusget) | **GET** /status | Get server status|
|[**templatesGet**](#templatesget) | **GET** /templates | List quest templates|
|[**templatesPost**](#templatespost) | **POST** /templates | Save current quest as template|
|[**templatesTemplateIdInstantiatePost**](#templatestemplateidinstantiatepost) | **POST** /templates/{templateId}/instantiate | Create quest from template|
|[**validatePost**](#validatepost) | **POST** /validate | Validate quest logic|

# **assetsBatchPost**
> Array<AssetsBatchPost200ResponseInner> assetsBatchPost(assetsBatchPostRequestInner)


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let assetsBatchPostRequestInner: Array<AssetsBatchPostRequestInner>; //

const { status, data } = await apiInstance.assetsBatchPost(
    assetsBatchPostRequestInner
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **assetsBatchPostRequestInner** | **Array<AssetsBatchPostRequestInner>**|  | |


### Return type

**Array<AssetsBatchPost200ResponseInner>**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Assets retrieved |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **assetsNamespaceNameGet**
> File assetsNamespaceNameGet()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let namespace: string; // (default to undefined)
let name: string; // (default to undefined)

const { status, data } = await apiInstance.assetsNamespaceNameGet(
    namespace,
    name
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **namespace** | [**string**] |  | defaults to undefined|
| **name** | [**string**] |  | defaults to undefined|


### Return type

**File**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: image/png


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | The asset image |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **assetsUploadPost**
> AssetsUploadPost201Response assetsUploadPost()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let file: File; // (optional) (default to undefined)
let name: string; // (optional) (default to undefined)
let namespace: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.assetsUploadPost(
    file,
    name,
    namespace
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **file** | [**File**] |  | (optional) defaults to undefined|
| **name** | [**string**] |  | (optional) defaults to undefined|
| **namespace** | [**string**] |  | (optional) defaults to undefined|


### Return type

**AssetsUploadPost201Response**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: multipart/form-data
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** | Asset uploaded |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **authLoginPost**
> AuthLoginPost200Response authLoginPost(authLoginPostRequest)


### Example

```typescript
import {
    DefaultApi,
    Configuration,
    AuthLoginPostRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let authLoginPostRequest: AuthLoginPostRequest; //

const { status, data } = await apiInstance.authLoginPost(
    authLoginPostRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **authLoginPostRequest** | **AuthLoginPostRequest**|  | |


### Return type

**AuthLoginPost200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Authentication successful |  -  |
|**401** | Invalid credentials |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **authRefreshPost**
> AuthRefreshPost200Response authRefreshPost()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

const { status, data } = await apiInstance.authRefreshPost();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**AuthRefreshPost200Response**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Token refreshed |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **configurationGet**
> EditorConfiguration configurationGet()

Retrieves server-defined configuration including available quest types, categories, component definitions

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

const { status, data } = await apiInstance.configurationGet();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**EditorConfiguration**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Editor configuration |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **debugAssignPost**
> debugAssignPost(debugAssignPostRequest)


### Example

```typescript
import {
    DefaultApi,
    Configuration,
    DebugAssignPostRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let debugAssignPostRequest: DebugAssignPostRequest; //

const { status, data } = await apiInstance.debugAssignPost(
    debugAssignPostRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **debugAssignPostRequest** | **DebugAssignPostRequest**|  | |


### Return type

void (empty response body)

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Quest assigned |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **debugSimulatePost**
> DebugSimulatePost200Response debugSimulatePost(debugSimulatePostRequest)


### Example

```typescript
import {
    DefaultApi,
    Configuration,
    DebugSimulatePostRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let debugSimulatePostRequest: DebugSimulatePostRequest; //

const { status, data } = await apiInstance.debugSimulatePost(
    debugSimulatePostRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **debugSimulatePostRequest** | **DebugSimulatePostRequest**|  | |


### Return type

**DebugSimulatePost200Response**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Simulation result |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questLinesGet**
> Array<QuestLine> questLinesGet()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

const { status, data } = await apiInstance.questLinesGet();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**Array<QuestLine>**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | List of quest lines |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsBatchDelete**
> QuestsBatchDelete200Response questsBatchDelete(questsBatchDeleteRequest)


### Example

```typescript
import {
    DefaultApi,
    Configuration,
    QuestsBatchDeleteRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questsBatchDeleteRequest: QuestsBatchDeleteRequest; //

const { status, data } = await apiInstance.questsBatchDelete(
    questsBatchDeleteRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questsBatchDeleteRequest** | **QuestsBatchDeleteRequest**|  | |


### Return type

**QuestsBatchDelete200Response**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Quests deleted |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsBatchPost**
> QuestsBatchPost200Response questsBatchPost(questDefinition)


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questDefinition: Array<QuestDefinition>; //

const { status, data } = await apiInstance.questsBatchPost(
    questDefinition
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questDefinition** | **Array<QuestDefinition>**|  | |


### Return type

**QuestsBatchPost200Response**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Batch operation completed |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsGet**
> QuestsGet200Response questsGet()

Returns a paginated list of quests with filtering and search capabilities

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let type: 'STATIC' | 'TEMPLATE' | 'GENERATED'; //Filter by quest type (optional) (default to undefined)
let category: Array<string>; //Filter by categories (optional) (default to undefined)
let tags: Array<string>; //Filter by tags (optional) (default to undefined)
let search: string; //Search in title and description (optional) (default to undefined)
let minLevel: number; //Minimum level filter (optional) (default to undefined)
let maxLevel: number; //Maximum level filter (optional) (default to undefined)
let author: string; //Filter by author (optional) (default to undefined)
let isDraft: boolean; //Filter draft quests (optional) (default to undefined)
let page: number; // (optional) (default to 1)
let pageSize: number; // (optional) (default to 20)
let sort: 'created_desc' | 'created_asc' | 'updated_desc' | 'updated_asc' | 'title_asc' | 'title_desc'; // (optional) (default to 'updated_desc')

const { status, data } = await apiInstance.questsGet(
    type,
    category,
    tags,
    search,
    minLevel,
    maxLevel,
    author,
    isDraft,
    page,
    pageSize,
    sort
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **type** | [**&#39;STATIC&#39; | &#39;TEMPLATE&#39; | &#39;GENERATED&#39;**]**Array<&#39;STATIC&#39; &#124; &#39;TEMPLATE&#39; &#124; &#39;GENERATED&#39;>** | Filter by quest type | (optional) defaults to undefined|
| **category** | **Array&lt;string&gt;** | Filter by categories | (optional) defaults to undefined|
| **tags** | **Array&lt;string&gt;** | Filter by tags | (optional) defaults to undefined|
| **search** | [**string**] | Search in title and description | (optional) defaults to undefined|
| **minLevel** | [**number**] | Minimum level filter | (optional) defaults to undefined|
| **maxLevel** | [**number**] | Maximum level filter | (optional) defaults to undefined|
| **author** | [**string**] | Filter by author | (optional) defaults to undefined|
| **isDraft** | [**boolean**] | Filter draft quests | (optional) defaults to undefined|
| **page** | [**number**] |  | (optional) defaults to 1|
| **pageSize** | [**number**] |  | (optional) defaults to 20|
| **sort** | [**&#39;created_desc&#39; | &#39;created_asc&#39; | &#39;updated_desc&#39; | &#39;updated_asc&#39; | &#39;title_asc&#39; | &#39;title_desc&#39;**]**Array<&#39;created_desc&#39; &#124; &#39;created_asc&#39; &#124; &#39;updated_desc&#39; &#124; &#39;updated_asc&#39; &#124; &#39;title_asc&#39; &#124; &#39;title_desc&#39;>** |  | (optional) defaults to 'updated_desc'|


### Return type

**QuestsGet200Response**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Successful operation |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsPost**
> QuestDefinition questsPost(createQuestRequest)


### Example

```typescript
import {
    DefaultApi,
    Configuration,
    CreateQuestRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let createQuestRequest: CreateQuestRequest; //

const { status, data } = await apiInstance.questsPost(
    createQuestRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createQuestRequest** | **CreateQuestRequest**|  | |


### Return type

**QuestDefinition**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** | Quest created |  -  |
|**400** | Invalid request |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsQuestIdAnalyticsGet**
> QuestAnalytics questsQuestIdAnalyticsGet()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questId: string; // (default to undefined)

const { status, data } = await apiInstance.questsQuestIdAnalyticsGet(
    questId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questId** | [**string**] |  | defaults to undefined|


### Return type

**QuestAnalytics**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Quest analytics |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsQuestIdDelete**
> questsQuestIdDelete()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questId: string; // (default to undefined)

const { status, data } = await apiInstance.questsQuestIdDelete(
    questId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questId** | [**string**] |  | defaults to undefined|


### Return type

void (empty response body)

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**204** | Quest deleted |  -  |
|**404** | Quest not found |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsQuestIdDiffPost**
> QuestsQuestIdDiffPost200Response questsQuestIdDiffPost(questsQuestIdDiffPostRequest)


### Example

```typescript
import {
    DefaultApi,
    Configuration,
    QuestsQuestIdDiffPostRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questId: string; // (default to undefined)
let questsQuestIdDiffPostRequest: QuestsQuestIdDiffPostRequest; //

const { status, data } = await apiInstance.questsQuestIdDiffPost(
    questId,
    questsQuestIdDiffPostRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questsQuestIdDiffPostRequest** | **QuestsQuestIdDiffPostRequest**|  | |
| **questId** | [**string**] |  | defaults to undefined|


### Return type

**QuestsQuestIdDiffPost200Response**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Diff result |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsQuestIdGet**
> QuestDefinition questsQuestIdGet()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questId: string; // (default to undefined)
let version: string; //Specific version to retrieve (optional) (default to undefined)

const { status, data } = await apiInstance.questsQuestIdGet(
    questId,
    version
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questId** | [**string**] |  | defaults to undefined|
| **version** | [**string**] | Specific version to retrieve | (optional) defaults to undefined|


### Return type

**QuestDefinition**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Successful operation |  -  |
|**404** | Quest not found |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsQuestIdLockDelete**
> questsQuestIdLockDelete()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questId: string; // (default to undefined)

const { status, data } = await apiInstance.questsQuestIdLockDelete(
    questId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questId** | [**string**] |  | defaults to undefined|


### Return type

void (empty response body)

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**204** | Lock released |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsQuestIdLockPost**
> QuestsQuestIdLockPost200Response questsQuestIdLockPost()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questId: string; // (default to undefined)

const { status, data } = await apiInstance.questsQuestIdLockPost(
    questId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questId** | [**string**] |  | defaults to undefined|


### Return type

**QuestsQuestIdLockPost200Response**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Lock acquired |  -  |
|**409** | Quest is already locked |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsQuestIdPut**
> QuestsQuestIdPut200Response questsQuestIdPut(questDefinition)


### Example

```typescript
import {
    DefaultApi,
    Configuration,
    QuestDefinition
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questId: string; // (default to undefined)
let questDefinition: QuestDefinition; //
let ifMatch: string; //ETag for optimistic locking (optional) (default to undefined)

const { status, data } = await apiInstance.questsQuestIdPut(
    questId,
    questDefinition,
    ifMatch
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questDefinition** | **QuestDefinition**|  | |
| **questId** | [**string**] |  | defaults to undefined|
| **ifMatch** | [**string**] | ETag for optimistic locking | (optional) defaults to undefined|


### Return type

**QuestsQuestIdPut200Response**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Quest updated |  -  |
|**409** | Conflict - Quest was modified by another user |  -  |
|**412** | Precondition Failed - ETag mismatch |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsQuestIdVersionsGet**
> Array<QuestVersion> questsQuestIdVersionsGet()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questId: string; // (default to undefined)

const { status, data } = await apiInstance.questsQuestIdVersionsGet(
    questId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questId** | [**string**] |  | defaults to undefined|


### Return type

**Array<QuestVersion>**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Version history |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsQuestIdVersionsVersionGet**
> QuestDefinition questsQuestIdVersionsVersionGet()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questId: string; // (default to undefined)
let version: string; // (default to undefined)

const { status, data } = await apiInstance.questsQuestIdVersionsVersionGet(
    questId,
    version
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questId** | [**string**] |  | defaults to undefined|
| **version** | [**string**] |  | defaults to undefined|


### Return type

**QuestDefinition**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Quest version |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **questsQuestIdVersionsVersionPost**
> QuestDefinition questsQuestIdVersionsVersionPost()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questId: string; // (default to undefined)
let version: string; // (default to undefined)

const { status, data } = await apiInstance.questsQuestIdVersionsVersionPost(
    questId,
    version
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questId** | [**string**] |  | defaults to undefined|
| **version** | [**string**] |  | defaults to undefined|


### Return type

**QuestDefinition**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Quest reverted |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **registryEntitiesGet**
> Array<RegistryEntry> registryEntitiesGet()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let search: string; // (optional) (default to undefined)
let type: 'mob' | 'npc' | 'all'; // (optional) (default to undefined)

const { status, data } = await apiInstance.registryEntitiesGet(
    search,
    type
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **search** | [**string**] |  | (optional) defaults to undefined|
| **type** | [**&#39;mob&#39; | &#39;npc&#39; | &#39;all&#39;**]**Array<&#39;mob&#39; &#124; &#39;npc&#39; &#124; &#39;all&#39;>** |  | (optional) defaults to undefined|


### Return type

**Array<RegistryEntry>**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | List of game entities |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **registryItemsGet**
> Array<RegistryEntry> registryItemsGet()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let search: string; // (optional) (default to undefined)
let category: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.registryItemsGet(
    search,
    category
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **search** | [**string**] |  | (optional) defaults to undefined|
| **category** | [**string**] |  | (optional) defaults to undefined|


### Return type

**Array<RegistryEntry>**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | List of game items |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **statusGet**
> ServerStatus statusGet()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

const { status, data } = await apiInstance.statusGet();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**ServerStatus**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Server status |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **templatesGet**
> Array<QuestTemplate> templatesGet()


### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

const { status, data } = await apiInstance.templatesGet();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**Array<QuestTemplate>**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | List of templates |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **templatesPost**
> QuestTemplate templatesPost(templatesPostRequest)


### Example

```typescript
import {
    DefaultApi,
    Configuration,
    TemplatesPostRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let templatesPostRequest: TemplatesPostRequest; //

const { status, data } = await apiInstance.templatesPost(
    templatesPostRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **templatesPostRequest** | **TemplatesPostRequest**|  | |


### Return type

**QuestTemplate**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** | Template created |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **templatesTemplateIdInstantiatePost**
> QuestDefinition templatesTemplateIdInstantiatePost()


### Example

```typescript
import {
    DefaultApi,
    Configuration,
    TemplatesTemplateIdInstantiatePostRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let templateId: string; // (default to undefined)
let templatesTemplateIdInstantiatePostRequest: TemplatesTemplateIdInstantiatePostRequest; // (optional)

const { status, data } = await apiInstance.templatesTemplateIdInstantiatePost(
    templateId,
    templatesTemplateIdInstantiatePostRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **templatesTemplateIdInstantiatePostRequest** | **TemplatesTemplateIdInstantiatePostRequest**|  | |
| **templateId** | [**string**] |  | defaults to undefined|


### Return type

**QuestDefinition**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** | Quest created from template |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **validatePost**
> ValidationResult validatePost(questDefinition)


### Example

```typescript
import {
    DefaultApi,
    Configuration,
    QuestDefinition
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let questDefinition: QuestDefinition; //

const { status, data } = await apiInstance.validatePost(
    questDefinition
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **questDefinition** | **QuestDefinition**|  | |


### Return type

**ValidationResult**

### Authorization

[BearerAuth](../README.md#BearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | Validation result |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

