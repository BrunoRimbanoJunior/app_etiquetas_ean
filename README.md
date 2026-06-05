# Gerador de Etiquetas

Aplicativo Tauri + React para gerar etiquetas de produtos com codigo de barras no padrao EAN-13 a partir de duas planilhas.

## Planilhas

A primeira planilha deve conter o cadastro de produtos:

- `codigo`
- `descricao`
- `aplicacao`
- `codigo ean`

A segunda planilha deve conter as quantidades:

- `codigo`
- `quantidade`

O app usa a primeira aba de cada arquivo e aceita `.xlsx`, `.xls` e `.csv`. As etiquetas sao geradas cruzando o `codigo` da planilha de quantidades com o `codigo` do cadastro.

## Etiqueta

Cada etiqueta e impressa em uma pagina:

- primeira linha: codigo do produto centralizado em fonte 14
- segunda e terceira linhas: descricao e aplicacao concatenadas
- quarta linha: codigo de barras EAN-13
- quinta linha: codigo EAN numerico

## Comandos

```bash
pnpm install
pnpm dev
pnpm tauri dev
pnpm build
pnpm tauri build
```
