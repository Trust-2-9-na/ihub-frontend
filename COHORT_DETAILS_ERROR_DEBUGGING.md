# Cohort Details Page Error Debugging Guide

## Error Summary
"Cohort not found in the response" - The API response structure doesn't match the expected format.

## What I've Fixed

### 1. Enhanced Logging
The page now logs the **complete API response structure** to the console. When you see the error, check your browser console for:
```
📥 ========== FULL API RESPONSE ==========
```

This will show you:
- The complete response object
- All response keys
- The data structure as JSON
- Full diagnostic information

### 2. Multiple Fallback Strategies
The code now tries multiple extraction methods in this order:

1. **Structure 1**: `response.data.cohorts[0]` - List of cohorts, take first
2. **Structure 2**: `response.data.cohort` - Single cohort object
3. **Structure 3**: `response.cohort` - Direct cohort property
4. **Structure 4**: `response.data` (if it has cohort_id) - Data is the cohort
5. **Fallback 1**: `response` (if it has cohort_id) - Response is the cohort
6. **Fallback 2**: Search through `response.data.cohorts` array for matching ID
7. **Fallback 3**: Treat response as cohort if it has cohort-like fields
8. **Last Resort**: Use `response.data` if it has cohort fields

### 3. Last Resort Handling
If none of the extraction methods work, the code now attempts a final fallback to use `response.data` directly if it contains common cohort fields (cohort_id, id, or name).

## How to Debug

### Step 1: Check the Browser Console
When you see the error, open your browser's developer console and look for:
```
📥 ========== FULL API RESPONSE ==========
```

This will show you the exact structure of the API response.

### Step 2: Identify the Response Structure
Look at the logged response and determine which structure it follows:

**Example 1 - List Response:**
```json
{
  "data": {
    "cohorts": [ { "cohort_id": 1, ... } ]
  }
}
```

**Example 2 - Single Cohort:**
```json
{
  "data": {
    "cohort": { "cohort_id": 1, ... }
  }
}
```

**Example 3 - Direct Cohort:**
```json
{
  "cohort_id": 1,
  "name": "...",
  ...
}
```

### Step 3: Update the Extraction Logic
If the response structure still doesn't match, we need to add a new extraction pattern. Share the logged response structure and I can add the appropriate handler.

### Step 4: Check Backend API
The endpoint should be:
```
GET /api/supervisor/cohorts?cohort_id={cohortId}
```

Verify:
1. The endpoint exists and is accessible
2. The endpoint returns cohort data in the expected format
3. Authentication is working correctly
4. The cohort with the given ID exists

## Common Causes

### 1. Authentication Issue
**Symptom**: Response is null or empty
**Solution**: Check if user is authenticated and has proper permissions

### 2. Cohort Doesn't Exist
**Symptom**: 404 or empty response
**Solution**: Verify the cohort ID exists in the database

### 3. Wrong Response Format
**Symptom**: Error logged with full response in console
**Solution**: The backend may have changed the response structure. Check logs to see actual format.

### 4. Permission Issue
**Symptom**: 403 error
**Solution**: User may not have permission to view this cohort

## Next Steps

1. **Check Console**: Look for the full API response in the browser console
2. **Check Backend Logs**: See if there are any errors on the backend
3. **Verify Authentication**: Ensure the user is properly authenticated
4. **Test API Directly**: Try calling the API endpoint directly (with auth token) to see what it returns

## Temporary Workaround

If you need to see the data immediately, you can temporarily add this before line 203 in the file:

```typescript
// TEMPORARY: Force use of response as cohort
if (!cohortData && apiResponse) {
  cohortData = apiResponse as any;
  console.warn('Temporary workaround: Using entire response as cohort');
}
```

Then check the console to see what structure the API is actually returning, and we can add the proper handler.

## What to Report

If the error persists, please provide:
1. The complete console output (copy from browser console)
2. The exact error message
3. Network tab screenshot showing the API response
4. Any backend logs that show what the API is returning

This will help me add the correct extraction pattern for your specific API response structure.

