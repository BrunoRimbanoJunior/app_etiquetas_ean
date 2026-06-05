export type Product = {
  code: string;
  description: string;
  application: string;
  ean: string;
};

export type OrderItem = {
  code: string;
  quantity: number;
};

export type Label = Product & {
  labelNumber: number;
};

export type LabelSettings = {
  codeFontSize: number;
  textFontSize: number;
  eanFontSize: number;
  barcodeHeight: number;
  barcodeWidth: number;
  contentWidth: number;
  topPadding: number;
  showProductCode: boolean;
  showEanNumber: boolean;
};

export type ImportState<T> = {
  fileName: string;
  rows: T[];
  error: string;
};
