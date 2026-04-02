import { useRef, useEffect, useMemo, forwardRef, useImperativeHandle } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { themeQuartz } from 'ag-grid-community';
import { Button, Box } from '@mui/material';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

const filterOptions = [
  { displayKey: 'contains',    displayName: 'Contains',     predicate: () => true, numberOfInputs: 1 },
  { displayKey: 'equals',      displayName: 'Equals',       predicate: () => true, numberOfInputs: 1 },
  { displayKey: 'startsWith',  displayName: 'Starts with',  predicate: () => true, numberOfInputs: 1 },
  { displayKey: 'endsWith',    displayName: 'Ends with',    predicate: () => true, numberOfInputs: 1 },
  { displayKey: 'isEmpty',     displayName: 'Is empty',     predicate: () => true, numberOfInputs: 0 },
  { displayKey: 'greaterThan', displayName: 'Greater than', predicate: () => true, numberOfInputs: 1 },
  { displayKey: 'lessThan',    displayName: 'Less than',    predicate: () => true, numberOfInputs: 1 },
];

const defaultColDef = {
  flex: 1,
  minWidth: 100,
  sortable: false,
  resizable: true,
  filter: 'agTextColumnFilter',
  filterParams: { filterOptions, maxNumConditions: 1 },
};

const DataGrid = forwardRef(function DataGrid({ columns, onView, onDelete, onEdit, datasetId, search }, ref) {
  const gridRef = useRef(null);

  useImperativeHandle(ref, () => ({
    api: gridRef.current?.api,
  }));

  // predicate always returns true so AG Grid skips client-side filtering;
  // the actual filtering happens in the getRows fetch below
  const datasource = useMemo(() => ({
    getRows(params) {
      const { startRow, endRow, filterModel } = params.request;
      const pageSize = endRow - startRow;
      const page = Math.floor(startRow / pageSize) + 1;

      let url = `${API}/datasets/${datasetId}/rows?page=${page}&pageSize=${pageSize}`;

      if (search) {
        url += `&search=${encodeURIComponent(search)}`;
      } else {
        const filterKeys = Object.keys(filterModel);
        if (filterKeys.length > 0) {
          const filters = filterKeys.map(col => ({
            col,
            op:  filterModel[col].type,
            val: filterModel[col].filter ?? '',
          }));
          url += `&filters=${encodeURIComponent(JSON.stringify(filters))}`;
        }
      }

      fetch(url)
        .then(r => r.json())
        .then(({ rows, total }) => params.success({ rowData: rows, rowCount: total }))
        .catch(() => params.fail());
    }
  }), [datasetId, search]);

  useEffect(() => {
    if (gridRef.current?.api) {
      gridRef.current.api.setGridOption('serverSideDatasource', datasource);
    }
  }, [datasource]);

  const actionsColumn = {
    headerName: 'Actions',
    minWidth: 260,
    flex: 0,
    sortable: false,
    filter: false,
    cellRenderer: ({ data }) => (
      <Box display="flex" gap={1} alignItems="center" height="100%" pr={1}>
        {onView   && <Button size="small" variant="contained"                onClick={() => onView(data.id)}>View</Button>}
        {onEdit   && <Button size="small" variant="outlined" color="warning" onClick={() => onEdit(data)}>Edit</Button>}
        {onDelete && <Button size="small" variant="outlined" color="error"   onClick={() => onDelete(data.id)}>Delete</Button>}
      </Box>
    ),
  };

  return (
    <div style={{ height: 600, width: '100%' }}>
      <AgGridReact
        ref={gridRef}
        rowModelType="serverSide"
        serverSideDatasource={datasource}
        columnDefs={[...columns, actionsColumn]}
        defaultColDef={defaultColDef}
        pagination={true}
        paginationPageSize={20}
        paginationPageSizeSelector={[10, 20, 50, 100]}
        cacheBlockSize={20}
        theme={themeQuartz}
      />
    </div>
  );
});

export default DataGrid;

