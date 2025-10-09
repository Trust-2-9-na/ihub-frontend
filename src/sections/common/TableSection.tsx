import React from 'react';
import { Table } from '../../components/ui';
import styles from './TableSection.module.css';

interface Column<T> {
  key: string;
  title: string;
  dataIndex: keyof T;
  render?: (value: any, record: T, index: number) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
}

interface TableSectionProps<T> {
  title?: string;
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
  actions?: React.ReactNode;
}

export default function TableSection<T extends Record<string, any>>({
  title,
  data,
  columns,
  loading = false,
  emptyText = 'No data available',
  className = '',
  onRowClick,
  selectable = false,
  selectedRows = [],
  onSelectionChange,
  getRowKey = (record) => record.id || record.key,
  actions
}: TableSectionProps<T>) {
  return (
    <div className={`${styles.tableSection} ${className}`}>
      {(title || actions) && (
        <div className={styles.header}>
          {title && <h2 className={styles.title}>{title}</h2>}
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      )}
      
      <Table
        data={data}
        columns={columns}
        loading={loading}
        emptyText={emptyText}
        onRowClick={onRowClick}
        selectable={selectable}
        selectedRows={selectedRows}
        onSelectionChange={onSelectionChange}
        getRowKey={getRowKey}
      />
    </div>
  );
}