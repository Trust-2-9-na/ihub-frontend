import React from 'react';

interface Column<T> {
  key: string;
  title: string;
  dataIndex: keyof T;
  render?: (value: any, record: T, index: number) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
}

interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  emptyText?: string;
  className?: string;
  onRowClick?: (record: T, index: number) => void;
  selectable?: boolean;
  selectedRows?: string[];
  onSelectionChange?: (selectedRows: string[]) => void;
  getRowKey?: (record: T) => string;
}

export default function Table<T extends Record<string, any>>({
  data,
  columns,
  loading = false,
  emptyText = 'No data available',
  className = '',
  onRowClick,
  selectable = false,
  selectedRows = [],
  onSelectionChange,
  getRowKey = (record) => record.id || record.key
}: TableProps<T>) {
  const handleSelectAll = () => {
    if (!onSelectionChange) return;
    
    if (selectedRows.length === data.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(data.map(getRowKey));
    }
  };

  const handleSelectRow = (rowKey: string) => {
    if (!onSelectionChange) return;
    
    const newSelection = selectedRows.includes(rowKey)
      ? selectedRows.filter(key => key !== rowKey)
      : [...selectedRows, rowKey];
    
    onSelectionChange(newSelection);
  };

  if (loading) {
    return (
      <div className={`bg-background-primary rounded-lg border border-border-primary overflow-hidden ${className}`}>
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-text-secondary">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={`bg-background-primary rounded-lg border border-border-primary overflow-hidden ${className}`}>
        <div className="flex flex-col items-center justify-center py-12">
          <div className="text-4xl mb-4">📊</div>
          <p className="text-text-secondary">{emptyText}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-background-primary rounded-lg border border-border-primary overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-background-secondary">
            <tr>
              {selectable && (
                <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={selectedRows.length === data.length && data.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-border-primary text-primary-500 focus:ring-primary-500"
                  />
                </th>
              )}
              {columns.map((column) => (
                <th 
                  key={column.key}
                  className={`px-6 py-3 text-xs font-medium text-text-tertiary uppercase tracking-wider ${
                    column.align === 'center' ? 'text-center' : 
                    column.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                  style={{ width: column.width }}
                >
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-background-primary divide-y divide-border-primary">
            {data.map((record, index) => {
              const rowKey = getRowKey(record);
              const isSelected = selectedRows.includes(rowKey);
              
              return (
                <tr 
                  key={rowKey}
                  className={`hover:bg-background-secondary transition-colors-fast ${
                    onRowClick ? 'cursor-pointer' : ''
                  } ${isSelected ? 'bg-primary-50' : ''}`}
                  onClick={() => onRowClick?.(record, index)}
                >
                  {selectable && (
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectRow(rowKey)}
                        onClick={(e) => e.stopPropagation()}
                        className="rounded border-border-primary text-primary-500 focus:ring-primary-500"
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td 
                      key={column.key}
                      className={`px-6 py-4 whitespace-nowrap text-sm ${
                        column.align === 'center' ? 'text-center' : 
                        column.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {column.render 
                        ? column.render(record[column.dataIndex], record, index)
                        : record[column.dataIndex]
                      }
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
