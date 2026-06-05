import { LabelPreview } from "./LabelPreview";
import type { Label, LabelSettings } from "../types";

type LabelEditorProps = {
  settings: LabelSettings;
  previewLabel: Label;
  onChange: (settings: LabelSettings) => void;
};

function NumberControl({
  label,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label>
      <span>{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function LabelEditor({ settings, previewLabel, onChange }: LabelEditorProps) {
  const patch = (next: Partial<LabelSettings>) => onChange({ ...settings, ...next });

  return (
    <section className="editor-panel" aria-label="Editor da etiqueta">
      <div className="editor-controls">
        <h2>Editor</h2>
        <div className="control-grid">
          <NumberControl
            label="Fonte codigo"
            min={8}
            max={28}
            value={settings.codeFontSize}
            onChange={(codeFontSize) => patch({ codeFontSize })}
          />
          <NumberControl
            label="Fonte descricao"
            min={8}
            max={22}
            value={settings.textFontSize}
            onChange={(textFontSize) => patch({ textFontSize })}
          />
          <NumberControl
            label="Fonte EAN"
            min={8}
            max={22}
            value={settings.eanFontSize}
            onChange={(eanFontSize) => patch({ eanFontSize })}
          />
          <NumberControl
            label="Altura barras"
            min={36}
            max={120}
            value={settings.barcodeHeight}
            onChange={(barcodeHeight) => patch({ barcodeHeight })}
          />
          <NumberControl
            label="Largura barras"
            min={1}
            max={4}
            step={0.25}
            value={settings.barcodeWidth}
            onChange={(barcodeWidth) => patch({ barcodeWidth })}
          />
          <NumberControl
            label="Largura conteudo"
            min={240}
            max={760}
            value={settings.contentWidth}
            onChange={(contentWidth) => patch({ contentWidth })}
          />
          <NumberControl
            label="Recuo superior"
            min={0}
            max={240}
            value={settings.topPadding}
            onChange={(topPadding) => patch({ topPadding })}
          />
        </div>

        <div className="toggle-row">
          <label>
            <input
              type="checkbox"
              checked={settings.showProductCode}
              onChange={(event) => patch({ showProductCode: event.target.checked })}
            />
            <span>Codigo do produto</span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={settings.showEanNumber}
              onChange={(event) => patch({ showEanNumber: event.target.checked })}
            />
            <span>EAN numerico</span>
          </label>
        </div>
      </div>

      <div className="editor-preview">
        <h2>Pre visualizacao</h2>
        <LabelPreview label={previewLabel} settings={settings} />
      </div>
    </section>
  );
}
