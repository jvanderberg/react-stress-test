import { FixedSizeList as List } from 'react-window';
import { memo } from 'react';

interface DataRow {
  id: number;
  name: string;
  value: number;
  status: string;
  timestamp: string;
}

interface VirtualizedTableProps {
  data: DataRow[];
  tableIndex: number;
  virtualized: boolean;
}

const rowStyle = {
  display: 'flex',
  alignItems: 'center',
  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  padding: '0 16px',
};

const cellStyles = {
  id: { flex: '0 0 70px', padding: '0 4px' },
  name: { flex: '1 1 auto', padding: '0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const },
  value: { flex: '0 0 90px', padding: '0 4px', textAlign: 'right' as const },
  status: { flex: '0 0 80px', padding: '0 4px' },
  timestamp: { flex: '0 0 160px', padding: '0 4px', fontSize: '11px', opacity: 0.7 },
};

const Row = memo(({ index, style, data }: { index: number; style: React.CSSProperties; data: DataRow[] }) => {
  const row = data[index];
  return (
    <div style={{ ...style, ...rowStyle }} className="table-row">
      <span style={cellStyles.id}>{row.id.toLocaleString()}</span>
      <span style={cellStyles.name}>{row.name}</span>
      <span style={cellStyles.value}>{row.value.toFixed(2)}</span>
      <span style={cellStyles.status}>{row.status}</span>
      <span style={cellStyles.timestamp}>{row.timestamp}</span>
    </div>
  );
});

const PlainRow = memo(({ row }: { row: DataRow }) => {
  return (
    <div style={{ ...rowStyle, height: 32 }} className="table-row">
      <span style={cellStyles.id}>{row.id.toLocaleString()}</span>
      <span style={cellStyles.name}>{row.name}</span>
      <span style={cellStyles.value}>{row.value.toFixed(2)}</span>
      <span style={cellStyles.status}>{row.status}</span>
      <span style={cellStyles.timestamp}>{row.timestamp}</span>
    </div>
  );
});

export default function VirtualizedTable({ data, tableIndex, virtualized }: VirtualizedTableProps) {
  return (
    <div className="table-container">
      <div className="table-header">
        <span>Table {tableIndex + 1} <span style={{ opacity: 0.6, fontWeight: 400 }}>({data.length.toLocaleString()} rows)</span></span>
        {!virtualized && <span className="warning">Not virtualized</span>}
      </div>
      <div className="table-columns">
        <span style={{ flex: '0 0 70px' }}>ID</span>
        <span style={{ flex: '1 1 auto' }}>Name</span>
        <span style={{ flex: '0 0 90px', textAlign: 'right' }}>Value</span>
        <span style={{ flex: '0 0 80px' }}>Status</span>
        <span style={{ flex: '0 0 160px' }}>Timestamp</span>
      </div>
      {virtualized ? (
        <List
          height={260}
          itemCount={data.length}
          itemSize={32}
          width="100%"
          itemData={data}
        >
          {Row}
        </List>
      ) : (
        <div className="plain-table-body">
          {data.map((row) => (
            <PlainRow key={row.id} row={row} />
          ))}
        </div>
      )}
    </div>
  );
}
