# Admin Trash Management System

This directory contains components and functionality for managing deleted items in the Operations Admin interface.

## Overview

The trash management system provides a comprehensive solution for handling soft-deleted entities (cohorts, proposals, submission windows) with the ability to restore or permanently delete them.

## Components

### TrashStats.tsx
Displays statistics about deleted items including:
- Total deleted items
- Deleted items by type (cohorts, proposals, submission windows)
- Recently deleted items (last 7 days)

### TrashFilters.tsx
Provides filtering capabilities for the trash view:
- Filter by item type
- Search by title/description
- Filter by date range
- Clear all filters

### TrashTable.tsx
Main table component for displaying and managing deleted items:
- Bulk selection with checkboxes
- Individual item actions (restore, permanent delete, view details)
- Expandable rows for detailed information
- Action buttons for selected items

## API Integration

### Trash API (`src/lib/api/trash.ts`)
Handles all trash-related API operations:
- `getTrashItems()` - Fetch deleted items with filtering
- `getTrashStats()` - Get trash statistics
- `restoreItems()` - Restore deleted items
- `permanentDelete()` - Permanently delete items
- `emptyTrash()` - Clear all trash

### Soft Delete Integration
The system integrates with existing entity APIs to use soft delete:
- **Cohorts**: `src/lib/api/cohorts.ts` - `deleteCohort()` now uses `action: 'soft_delete'`
- **Submission Windows**: `src/lib/api/windows.ts` - `systemAdminWindowApi.deleteWindow()` now uses `action: 'soft_delete'`
- **Proposals**: `src/lib/api/adminProposals.ts` - New API for admin proposal management with soft delete

## Usage

### Basic Implementation
```tsx
import { useTrash } from '../../hooks/useTrash';

function TrashPage() {
  const {
    items,
    stats,
    loading,
    restoreItems,
    permanentDelete,
    emptyTrash
  } = useTrash();

  // Use the hook methods to manage trash items
}
```

### With Filters
```tsx
import TrashFilters from './TrashFilters';

function TrashPage() {
  const [filters, setFilters] = useState<TrashFilters>({});
  
  return (
    <TrashFilters
      filters={filters}
      onFiltersChange={setFilters}
      onClearFilters={() => setFilters({})}
    />
  );
}
```

## Features

### 1. Soft Delete
- All delete operations now move items to trash instead of permanent deletion
- Original data is preserved for restoration
- Deletion metadata (who, when) is tracked

### 2. Restore Functionality
- Restore individual items or bulk restore
- Items are restored to their original state
- Automatic refresh of data after restoration

### 3. Permanent Delete
- Permanently remove items from the system
- Cannot be undone
- Confirmation dialogs for safety

### 4. Empty Trash
- Clear all deleted items at once
- Confirmation dialog required
- Bulk operation for efficiency

### 5. Filtering and Search
- Filter by item type (cohorts, proposals, submission windows)
- Search by title or description
- Date range filtering
- Real-time filter application

### 6. Statistics Dashboard
- Overview of deleted items
- Breakdown by type
- Recent activity tracking

## Navigation Integration

The trash functionality is integrated into the Operations Admin dashboard:
- New "Trash" tab in the main navigation
- Direct access from the operations overview
- Breadcrumb navigation for easy access

## Security

- Operations Admin privilege required
- All operations are logged
- Confirmation dialogs for destructive actions
- Role-based access control

## Future Enhancements

1. **Audit Trail**: Detailed logging of all trash operations
2. **Auto-cleanup**: Automatic permanent deletion after configurable time period
3. **Bulk Operations**: Enhanced bulk restore/delete with progress indicators
4. **Export Functionality**: Export trash data for reporting
5. **Advanced Filtering**: More sophisticated filtering options
6. **Notification System**: Alerts for important trash operations

## API Endpoints

The trash system expects the following backend endpoints:

- `GET /api/admin/trash` - Get deleted items
- `GET /api/admin/trash/stats` - Get trash statistics
- `POST /api/admin/trash/restore` - Restore items
- `DELETE /api/admin/trash/permanent` - Permanently delete items
- `POST /api/admin/trash/empty` - Empty trash

## Error Handling

- Comprehensive error handling for all API operations
- User-friendly error messages
- Fallback states for loading and error conditions
- Toast notifications for user feedback


