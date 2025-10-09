import React from 'react';
import styles from './Table.module.css';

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
      <div className={`${styles.tableContainer} ${className}`}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={`${styles.tableContainer} ${className}`}>
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>📊</div>
          <p>{emptyText}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.tableContainer} ${className}`}>
      <table className={styles.table}>
        <thead>
          <tr>
            {selectable && (
              <th className={styles.checkboxColumn}>
                <input
                  type="checkbox"
                  checked={selectedRows.length === data.length && data.length > 0}
                  onChange={handleSelectAll}
                  className={styles.checkbox}
                />
              </th>
            )}
            {columns.map((column) => (
              <th 
                key={column.key}
                className={styles[`align-${column.align || 'left'}`]}
                style={{ width: column.width }}
              >
                {column.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((record, index) => {
            const rowKey = getRowKey(record);
            const isSelected = selectedRows.includes(rowKey);
            
            return (
              <tr 
                key={rowKey}
                className={`${styles.row} ${onRowClick ? styles.clickable : ''} ${isSelected ? styles.selected : ''}`}
                onClick={() => onRowClick?.(record, index)}
              >
                {selectable && (
                  <td className={styles.checkboxColumn}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleSelectRow(rowKey)}
                      onClick={(e) => e.stopPropagation()}
                      className={styles.checkbox}
                    />
                  </td>
                )}
                {columns.map((column) => (
                  <td 
                    key={column.key}
                    className={styles[`align-${column.align || 'left'}`]}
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
  );
}
