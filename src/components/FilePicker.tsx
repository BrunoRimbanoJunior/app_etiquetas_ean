type FilePickerProps = {
  title: string;
  description: string;
  fileName: string;
  error: string;
  onSelect: () => void;
  isLoading?: boolean;
  count?: number;
};

export function FilePicker({ 
  title, 
  description, 
  fileName, 
  error, 
  onSelect,
  isLoading = false,
  count = 0
}: FilePickerProps) {
  return (
    <div className={`file-picker ${error ? 'error' : fileName ? 'loaded' : ''}`}>
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: 600 }}>{title}</h3>
        <p style={{ margin: 0, fontSize: '13px', color: '#6b7280' }}>{description}</p>
      </div>

      <button 
        type="button" 
        onClick={onSelect}
        disabled={isLoading}
        style={{ marginBottom: '12px' }}
      >
        {isLoading ? '⏳ Carregando...' : '📁 Selecionar Arquivo'}
      </button>

      {fileName && (
        <div style={{ marginBottom: '8px', padding: '8px', backgroundColor: '#f0f9ff', borderRadius: '4px' }}>
          <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#0369a1', fontWeight: 500 }}>
            ✓ Arquivo selecionado
          </p>
          <p style={{ margin: 0, fontSize: '12px', color: '#0c4a6e', wordBreak: 'break-word' }}>
            {fileName}
          </p>
          {count > 0 && (
            <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#0c4a6e' }}>
              {count} registro{count !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      )}

      {error && (
        <div style={{ padding: '8px', backgroundColor: '#fef2f2', borderRadius: '4px' }}>
          <p style={{ margin: 0, fontSize: '12px', color: '#7f1d1d' }}>
            ❌ {error}
          </p>
        </div>
      )}
    </div>
  );
}
