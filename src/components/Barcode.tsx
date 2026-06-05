import { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";

type BarcodeProps = {
  value: string;
  height: number;
  width: number;
};

export function Barcode({ value, height, width }: BarcodeProps) {
  const barcodeRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!barcodeRef.current) {
      return;
    }

    JsBarcode(barcodeRef.current, value, {
      format: "EAN13",
      displayValue: false,
      margin: 0,
      height,
      width,
    });
  }, [height, value, width]);

  return <svg className="barcode" ref={barcodeRef} aria-label={`Codigo de barras ${value}`} />;
}
