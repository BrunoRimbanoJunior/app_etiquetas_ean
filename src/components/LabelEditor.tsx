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
    <label className="number-control">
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

function RangeControl({
  label,
  min,
  max,
  step,
  value,
  unit = "pt",
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="range-control">
      <span>{label}</span>
      <div className="range-row">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <output>{`${value}${unit}`}</output>
      </div>
    </label>
  );
}

export function LabelEditor({ settings, previewLabel, onChange }: LabelEditorProps) {
  const patch = (next: Partial<LabelSettings>) => onChange({ ...settings, ...next });

  return (
    <section className="editor-panel" aria-label="Editor da etiqueta">
      <div className="editor-controls">
        <h2>Editor</h2>
        <div className="control-section">
          <h3>Fontes</h3>
          <RangeControl
            label="Codigo"
            min={8}
            max={22}
            value={settings.codeFontSize}
            onChange={(codeFontSize) => patch({ codeFontSize })}
          />
          <RangeControl
            label="Descricao"
            min={7}
            max={16}
            value={settings.textFontSize}
            onChange={(textFontSize) => patch({ textFontSize })}
          />
          <RangeControl
            label="EAN"
            min={7}
            max={16}
            value={settings.eanFontSize}
            onChange={(eanFontSize) => patch({ eanFontSize })}
          />
        </div>

        <div className="control-section">
          <h3>Dimensoes</h3>
          <div className="control-grid">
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
              max={380}
              value={settings.contentWidth}
              onChange={(contentWidth) => patch({ contentWidth })}
            />
            <NumberControl
              label="Recuo superior"
              min={0}
              max={120}
              value={settings.topPadding}
              onChange={(topPadding) => patch({ topPadding })}
            />
          </div>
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
