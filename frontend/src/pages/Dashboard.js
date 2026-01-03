import React, { useState } from 'react';

const emptyField = () => ({
  name: '',
  type: 'INT',
  isPrimaryKey: false,
  isNullable: false,
  isUnique: false,
  defaultValue: '',
  foreignKeyTable: '',
  foreignKeyColumn: '',
});

const createEmptyRow = fields => {
  const row = {};
  fields.forEach(f => {
    if (f.name?.trim()) {
      row[f.name] = '';
    }
  });
  return row;
};

const Dashboard = ({ user }) => {
  const [databaseName, setDatabaseName] = useState('my_database');
  const [tables, setTables] = useState([]);
  const [selectedTableIndex, setSelectedTableIndex] = useState(null);
  const [dataMode, setDataMode] = useState(null); // 'insert' | 'update' | 'delete' | 'display'

  const addTable = () => {
    const newTableName = `table_${tables.length + 1}`;
    setTables([
      ...tables,
      {
        id: Date.now(),
        name: newTableName,
        engine: 'InnoDB',
               fields: [emptyField()],
        rows: [],
      },
    ]);
    setSelectedTableIndex(tables.length);
  };

  const updateTable = (index, updates) => {
    const newTables = [...tables];
    newTables[index] = { ...newTables[index], ...updates };
    setTables(newTables);
  };

  const deleteTable = index => {
    const newTables = tables.filter((_, i) => i !== index);
    setTables(newTables);
    if (selectedTableIndex === index) {
      setSelectedTableIndex(null);
    } else if (selectedTableIndex > index) {
      setSelectedTableIndex(selectedTableIndex - 1);
    }
  };

  const addField = tableIndex => {
    const newTables = [...tables];
    newTables[tableIndex] = {
      ...newTables[tableIndex],
      fields: [...newTables[tableIndex].fields, emptyField()],
    };
    setTables(newTables);
  };

  const updateField = (tableIndex, fieldIndex, updates) => {
    const newTables = [...tables];
    const fields = [...newTables[tableIndex].fields];
    fields[fieldIndex] = { ...fields[fieldIndex], ...updates };
    newTables[tableIndex] = { ...newTables[tableIndex], fields };
    setTables(newTables);
  };

  const deleteField = (tableIndex, fieldIndex) => {
    const newTables = [...tables];
    const fields = newTables[tableIndex].fields.filter((_, i) => i !== fieldIndex);
    newTables[tableIndex] = { ...newTables[tableIndex], fields };
    setTables(newTables);
  };

  const addRow = tableIndex => {
    const newTables = [...tables];
    const table = newTables[tableIndex];
    const row = createEmptyRow(table.fields);
    newTables[tableIndex] = {
      ...table,
      rows: [...(table.rows || []), row],
    };
    setTables(newTables);
  };

  const updateCell = (tableIndex, rowIndex, fieldName, value) => {
    const newTables = [...tables];
    const table = newTables[tableIndex];
    const rows = [...(table.rows || [])];
    rows[rowIndex] = {
      ...rows[rowIndex],
      [fieldName]: value,
    };
    newTables[tableIndex] = { ...table, rows };
    setTables(newTables);
  };

  const deleteRow = (tableIndex, rowIndex) => {
    const newTables = [...tables];
    const table = newTables[tableIndex];
    const rows = (table.rows || []).filter((_, i) => i !== rowIndex);
    newTables[tableIndex] = { ...table, rows };
    setTables(newTables);
  };

  const selectedTable =
    selectedTableIndex !== null ? tables[selectedTableIndex] : null;

  const generateCreateTableSQL = table => {
    if (!table) return '';
    const cols = table.fields
      .filter(f => f.name.trim())
      .map(f => {
        const parts = [];
        parts.push(`\`${f.name}\` ${f.type}`);
        if (f.isPrimaryKey) parts.push('PRIMARY KEY');
        if (!f.isNullable) parts.push('NOT NULL');
        if (f.isUnique && !f.isPrimaryKey) parts.push('UNIQUE');
        if (f.defaultValue) parts.push(`DEFAULT '${f.defaultValue}'`);
        return parts.join(' ');
      });

    const fks = table.fields
      .filter(f => f.foreignKeyTable && f.foreignKeyColumn)
      .map(
        f =>
          `FOREIGN KEY (\`${f.name}\`) REFERENCES \`${f.foreignKeyTable}\`(\`${f.foreignKeyColumn}\`)`,
      );

    const allDefs = [...cols, ...fks].join(',\n  ');

    return `CREATE TABLE \`${table.name}\` (\n  ${allDefs}\n) ENGINE=${table.engine};`;
  };

  return (
    <div className="page-container page-container--wide">
      <div className="card">
        <h2 className="card-title">Database Designer</h2>
        <p className="welcome-text">
          Welcome, {user?.fullName || 'Guest'}! Design your database schema here.
        </p>

        {/* Database name */}
        <div className="form-group">
          <label>Database name</label>
          <input
            type="text"
            value={databaseName}
            onChange={(e) => setDatabaseName(e.target.value)}
          />
        </div>

        <div className="db-layout">
          {/* Tables list / CRUD */}
          <div className="db-tables-panel">
            <div className="panel-header">
              <h3>Tables</h3>
              <button type="button" onClick={addTable}>
                + Add table
              </button>
            </div>
            {tables.length === 0 && (
              <p className="muted">No tables yet. Click "Add table" to start.</p>
            )}
            <ul className="table-list">
              {tables.map((table, index) => (
                <li
                  key={table.id}
                  className={
                    index === selectedTableIndex ? 'table-item active' : 'table-item'
                  }
                >
                  <button
                    type="button"
                    className="table-name-btn"
                    onClick={() => setSelectedTableIndex(index)}
                  >
                    {table.name}
                  </button>
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => deleteTable(index)}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Table details / fields CRUD */}
          <div className="db-table-details">
            {selectedTable ? (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label>Table name</label>
                    <input
                      type="text"
                      value={selectedTable.name}
                      onChange={(e) =>
                        updateTable(selectedTableIndex, { name: e.target.value })
                      }
                    />
                  </div>
                </div>

                <h4>Fields</h4>
                <div className="fields-header">
                  <button
                    type="button"
                    onClick={() => addField(selectedTableIndex)}
                  >
                    + Add field
                  </button>
                </div>

                {selectedTable.fields.length === 0 && (
                  <p className="muted">
                    No fields yet. Add at least one column to this table.
                  </p>
                )}

                <div className="fields-table">
                  <div className="fields-table-head">
                    <span>Name</span>
                    <span>Type</span>
                    <span>PK</span>
                    <span>Nullable</span>
                    <span>Unique</span>
                    <span>Default</span>
                    <span>FK Table</span>
                    <span>FK Column</span>
                    <span />
                  </div>
                  {selectedTable.fields.map((field, fieldIndex) => (
                    <div key={fieldIndex} className="fields-table-row">
                      <input
                        type="text"
                        value={field.name}
                        onChange={(e) =>
                          updateField(selectedTableIndex, fieldIndex, {
                            name: e.target.value,
                          })
                        }
                      />
                      <select
                        value={field.type}
                        onChange={(e) =>
                          updateField(selectedTableIndex, fieldIndex, {
                            type: e.target.value,
                          })
                        }
                      >
                        <option value="INT">INT</option>
                        <option value="BIGINT">BIGINT</option>
                        <option value="VARCHAR(255)">VARCHAR(255)</option>
                        <option value="TEXT">TEXT</option>
                        <option value="DATE">DATE</option>
                        <option value="DATETIME">DATETIME</option>
                        <option value="BOOLEAN">BOOLEAN</option>
                        <option value="DECIMAL(10,2)">DECIMAL(10,2)</option>
                      </select>
                      <input
                        type="checkbox"
                        checked={field.isPrimaryKey}
                        onChange={(e) =>
                          updateField(selectedTableIndex, fieldIndex, {
                            isPrimaryKey: e.target.checked,
                          })
                        }
                      />
                      <input
                        type="checkbox"
                        checked={field.isNullable}
                        onChange={(e) =>
                          updateField(selectedTableIndex, fieldIndex, {
                            isNullable: e.target.checked,
                          })
                        }
                      />
                      <input
                        type="checkbox"
                        checked={field.isUnique}
                        onChange={(e) =>
                          updateField(selectedTableIndex, fieldIndex, {
                            isUnique: e.target.checked,
                          })
                        }
                      />
                      <input
                        type="text"
                        value={field.defaultValue}
                        onChange={(e) =>
                          updateField(selectedTableIndex, fieldIndex, {
                            defaultValue: e.target.value,
                          })
                        }
                      />
                      <input
                        type="text"
                        value={field.foreignKeyTable}
                        placeholder="users"
                        onChange={(e) =>
                          updateField(selectedTableIndex, fieldIndex, {
                            foreignKeyTable: e.target.value,
                          })
                        }
                      />
                      <input
                        type="text"
                        value={field.foreignKeyColumn}
                        placeholder="id"
                        onChange={(e) =>
                          updateField(selectedTableIndex, fieldIndex, {
                            foreignKeyColumn: e.target.value,
                          })
                        }
                      />
                      <button
                        type="button"
                        className="danger-btn"
                        onClick={() => deleteField(selectedTableIndex, fieldIndex)}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>

                {/* Data rows grid */}
                <div className="data-section">
                  <h4>Data</h4>
                  <p className="muted">
                    Choose whether you want to insert, update, or delete rows for this table.
                  </p>

                  <div className="data-mode-buttons">
                    <button
                      type="button"
                      className={dataMode === 'insert' ? 'active' : ''}
                      onClick={() => setDataMode('insert')}
                    >
                      Insert rows
                    </button>
                    <button
                      type="button"
                      className={dataMode === 'update' ? 'active' : ''}
                      onClick={() => setDataMode('update')}
                    >
                      Update rows
                    </button>
                    <button
                      type="button"
                      className={dataMode === 'delete' ? 'active' : ''}
                      onClick={() => setDataMode('delete')}
                    >
                      Delete rows
                    </button>
                    <button
                      type="button"
                      className={dataMode === 'display' ? 'active' : ''}
                      onClick={() => setDataMode('display')}
                    >
                      Display data
                    </button>
                  </div>

                  {dataMode && (
                    <>
                      <div className="data-header">
                        <h5>
                          {dataMode === 'insert' && 'Insert new rows'}
                          {dataMode === 'update' && 'Update existing rows'}
                          {dataMode === 'delete' && 'Delete rows by key'}
                          {dataMode === 'display' && 'Display current data'}
                        </h5>
                        {dataMode !== 'display' && (
                          <button
                            type="button"
                            onClick={() => addRow(selectedTableIndex)}
                          >
                            + Add row
                          </button>
                        )}
                      </div>

                      {dataMode !== 'display' &&
                        (!selectedTable.rows || selectedTable.rows.length === 0) && (
                          <p className="muted">
                            No rows configured yet. Click "+ Add row" to start.
                          </p>
                        )}

                      {selectedTable.fields.filter(f => f.name.trim()).length > 0 &&
                        selectedTable.rows &&
                        selectedTable.rows.length > 0 && (
                          <div className="data-table">
                            <div className="data-table-head">
                              {selectedTable.fields
                                .filter(f => f.name.trim())
                                .map(f => (
                                  <span key={f.name}>{f.name}</span>
                                ))}
                              {dataMode !== 'display' && <span />}
                            </div>
                            {selectedTable.rows.map((row, rowIndex) => (
                              <div key={rowIndex} className="data-table-row">
                                {selectedTable.fields
                                  .filter(f => f.name.trim())
                                  .map(f => (
                                    <input
                                      key={f.name}
                                      type="text"
                                      value={row[f.name] ?? ''}
                                      onChange={(e) =>
                                        dataMode === 'display'
                                          ? undefined
                                          : updateCell(
                                              selectedTableIndex,
                                              rowIndex,
                                              f.name,
                                              e.target.value,
                                            )
                                      }
                                      readOnly={dataMode === 'display'}
                                    />
                                  ))}
                                {dataMode !== 'display' && (
                                  <button
                                    type="button"
                                    className="danger-btn"
                                    onClick={() =>
                                      deleteRow(selectedTableIndex, rowIndex)
                                    }
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                      {selectedTable.rows &&
                        selectedTable.rows.length > 0 &&
                        dataMode !== 'display' && (
                          <div className="data-actions">
                            {dataMode === 'insert' && (
                              <button
                                type="button"
                                onClick={() =>
                                  window.alert(
                                    'Rows would be INSERTed into the database here.',
                                  )
                                }
                              >
                                Insert rows into database
                              </button>
                            )}
                            {dataMode === 'update' && (
                              <button
                                type="button"
                                onClick={() =>
                                  window.alert(
                                    'Rows would be UPDATEd in the database here.',
                                  )
                                }
                              >
                                Update rows in database
                              </button>
                            )}
                            {dataMode === 'delete' && (
                              <button
                                type="button"
                                className="danger-btn"
                                onClick={() => {
                                  const newTables = [...tables];
                                  const table = newTables[selectedTableIndex];
                                  newTables[selectedTableIndex] = { ...table, rows: [] };
                                  setTables(newTables);
                                }}
                              >
                                Delete rows from database
                              </button>
                            )}
                          </div>
                        )}
                    </>
                  )}

                </div>

                <div className="sql-preview">
                  <h4>Preview SQL</h4>
                  <pre>
                    <code>
{`CREATE DATABASE \`${databaseName}\`;\nUSE \`${databaseName}\`;\n\n${generateCreateTableSQL(selectedTable)}`}
                    </code>
                  </pre>
                </div>
              </>
            ) : (
              <p className="muted">
                Select a table on the left or create a new one to start designing.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

