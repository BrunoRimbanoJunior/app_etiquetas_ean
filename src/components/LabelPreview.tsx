import { Barcode } from "./Barcode";
import type { Label, LabelSettings } from "../types";

type LabelPreviewProps = {
  label: Label;
  settings: LabelSettings;
};

export function LabelPreview({ label, settings }: LabelPreviewProps) {
  return (
    <article className="label-page">
      <div
        className="label-content"
        style={
          {
            "--label-content-width": `${settings.contentWidth}px`,
            "--label-top-padding": `${settings.topPadding}px`,
            "--label-code-size": `${settings.codeFontSize}pt`,
            "--label-text-size": `${settings.textFontSize}pt`,
            "--label-ean-size": `${settings.eanFontSize}pt`,
            "--barcode-height": `${settings.barcodeHeight + 12}px`,
          } as Record<string, string>
        }
      >
        {settings.showProductCode && <p className="product-code">{label.code}</p>}
        <p className="product-text">
          {label.description} {label.application}
        </p>
        <Barcode value={label.ean} height={settings.barcodeHeight} width={settings.barcodeWidth} />
        {settings.showEanNumber && <p className="ean-number">{label.ean}</p>}
      </div>
    </article>
  );
}
