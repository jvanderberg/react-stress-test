import { useState, useCallback, useRef } from 'react';
import VirtualizedTable from './VirtualizedTable';

interface DataRow {
  id: number;
  name: string;
  value: number;
  status: string;
  timestamp: string;
}

const STATUSES = ['Active', 'Pending', 'Completed', 'Failed', 'Processing'];
const NAMES = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta', 'Iota', 'Kappa'];

const CHUNK_SIZE = 10000;

function generateChunk(startId: number, count: number): DataRow[] {
  const data: DataRow[] = [];
  for (let i = 0; i < count; i++) {
    data.push({
      id: startId + i,
      name: `${NAMES[Math.floor(Math.random() * NAMES.length)]}-${Math.random().toString(36).substring(2, 8)}`,
      value: Math.random() * 10000,
      status: STATUSES[Math.floor(Math.random() * STATUSES.length)],
      timestamp: new Date(Date.now() - Math.random() * 1e10).toISOString(),
    });
  }
  return data;
}

function App() {
  const [rowCount, setRowCount] = useState(10000);
  const [showTables, setShowTables] = useState(false);
  const [dataGenTime, setDataGenTime] = useState<number | null>(null);
  const [datasets, setDatasets] = useState<DataRow[][]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [virtualized, setVirtualized] = useState(true);
  const cancelRef = useRef(false);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const generateAllDatasets = useCallback(async () => {
    setIsGenerating(true);
    setProgress(0);
    setDatasets([]);
    setDataGenTime(null);
    cancelRef.current = false;

    const start = performance.now();
    const totalTables = 10;
    const result: DataRow[][] = [];
    let lastProgressUpdate = 0;

    for (let tableIndex = 0; tableIndex < totalTables; tableIndex++) {
      if (cancelRef.current) break;

      const tableData: DataRow[] = [];
      let generated = 0;

      while (generated < rowCount) {
        if (cancelRef.current) break;

        const chunkSize = Math.min(CHUNK_SIZE, rowCount - generated);
        const chunk = generateChunk(generated + 1, chunkSize);
        tableData.push(...chunk);
        generated += chunkSize;

        const overallProgress = ((tableIndex * rowCount + generated) / (totalTables * rowCount)) * 100;

        // Only update progress every 1%
        if (overallProgress - lastProgressUpdate >= 1) {
          lastProgressUpdate = overallProgress;
          // Update DOM directly for immediate visual feedback
          if (progressBarRef.current) {
            progressBarRef.current.style.width = `${overallProgress}%`;
          }
          setProgress(overallProgress);
          // Yield to main thread
          await new Promise(resolve => requestAnimationFrame(resolve));
        }
      }

      if (!cancelRef.current) {
        result.push(tableData);
      }
    }

    if (!cancelRef.current) {
      setDataGenTime(performance.now() - start);
      setDatasets(result);
      setProgress(100);
    }
    setIsGenerating(false);
  }, [rowCount]);

  const handleCancel = useCallback(() => {
    cancelRef.current = true;
  }, []);

  const handleLoad = useCallback(() => {
    setShowTables(true);
  }, []);

  const handleClose = useCallback(() => {
    setShowTables(false);
    setDataGenTime(null);
    setDatasets([]);
  }, []);

  const totalRows = datasets.length * rowCount;

  return (
    <div className="app">
      <header className="header">
        <h1>React Stress Test</h1>
        <div className="controls">
          <div className="slider-container">
            <label htmlFor="rows">Rows per table: <strong>{rowCount.toLocaleString()}</strong></label>
            <input
              id="rows"
              type="range"
              min="1000"
              max="1000000"
              step="1000"
              value={rowCount}
              onChange={(e) => setRowCount(Number(e.target.value))}
              disabled={showTables || isGenerating}
            />
          </div>
          <label className="toggle-container">
            <input
              type="checkbox"
              checked={virtualized}
              onChange={(e) => setVirtualized(e.target.checked)}
              disabled={showTables || isGenerating}
            />
            <span className="toggle-label">Virtualized</span>
          </label>
          <div className="button-group">
            {isGenerating ? (
              <button className="cancel-btn" onClick={handleCancel}>
                Cancel
              </button>
            ) : (
              <button className="generate-btn" onClick={generateAllDatasets} disabled={showTables}>
                Generate {(rowCount * 10).toLocaleString()} Rows
              </button>
            )}
            {!showTables ? (
              <button className="load-btn" onClick={handleLoad} disabled={datasets.length === 0 || isGenerating}>
                Show Tables
              </button>
            ) : (
              <button className="close-btn" onClick={handleClose}>
                Close Tables
              </button>
            )}
          </div>
        </div>

        {isGenerating && (
          <div className="progress-container">
            <div className="progress-bar">
              <div ref={progressBarRef} className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <span className="progress-text">{progress.toFixed(1)}%</span>
          </div>
        )}

        {dataGenTime !== null && !isGenerating && (
          <div className="stats">
            Generated {totalRows.toLocaleString()} rows in {dataGenTime.toFixed(0)}ms
          </div>
        )}
      </header>

      {showTables && (
        <div className="table-grid">
          {datasets.map((data, index) => (
            <VirtualizedTable key={index} data={data} tableIndex={index} virtualized={virtualized} />
          ))}
        </div>
      )}

      {!showTables && (
        <div className="empty-state">
          <p>Adjust the row count, generate data, then show tables</p>
          <p className="hint">10 virtualized tables with up to 10 million total rows</p>
          {datasets.length > 0 && !isGenerating && (
            <p className="ready">Data ready - click "Show Tables" to render</p>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
