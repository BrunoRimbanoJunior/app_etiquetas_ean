# Gerador de Etiquetas EAN-13

Um aplicativo desktop leve e funcional para gerar etiquetas de produtos com código de barras EAN-13, desenvolvido com **Tauri + React + Rust**.

## 📋 Funcionalidades

- ✅ Cadastro de produtos atualizado automaticamente pela planilha Google ao abrir o app
- ✅ Menu de ferramentas com a opção **Atualizar Dados**
- ✅ Última atualização salva localmente para uso sem internet
- ✅ Pedidos por planilha Excel ou digitação manual
- ✅ Validação automática de dados e EAN-13
- ✅ Geração de etiquetas para impressão
- ✅ Suporte a múltiplos formatos Excel (.xlsx, .xls, .xlsm)
- ✅ Interface moderna e responsiva
- ✅ Processamento rápido no backend Rust
- ✅ Impressão otimizada com paginação automática

## 📄 Formato das Planilhas

### Cadastro de Produtos no Google

Fonte configurada: [LISTA_DE_PRODUTOS](https://docs.google.com/spreadsheets/d/1niwSFhcEdQNmf90mDVd0OAcrO2Ukc8xX/edit?gid=1189902195#gid=1189902195), aba **Planilha1** (`gid=1189902195`).

O aplicativo busca essa aba ao abrir, em segundo plano. Para buscar novamente durante o uso, clique no ícone de ferramentas e em **Atualizar Dados**. O cadastro mostra a quantidade de produtos, o andamento e a data/hora da última atualização bem-sucedida. Os pedidos digitados ou importados são preservados ao atualizar o cadastro.

A fonte permite atualmente leitura para qualquer pessoa com o link. Essa permissão precisa continuar disponível para a atualização sem login. O link abre um `.xlsx` armazenado no Drive; a integração lê a exportação da aba indicada e também funciona se o arquivo passar a ser uma planilha nativa Google com o mesmo ID e `gid`.

Após cada atualização bem-sucedida, o app salva uma cópia em sua pasta de dados (`products-google-1189902195.json`). Se faltar internet, houver erro de acesso ou a planilha estiver inválida/vazia, ele avisa e mantém a última versão carregada. Na primeira execução, é necessário estar conectado para obter o cadastro. Se o cache não puder ser salvo, os novos dados continuam disponíveis na sessão e um aviso é exibido.

Deve conter as seguintes colunas (qualquer ordem):

| Coluna | Aliases Aceitos |
|--------|-----------------|
| Código | `codigo`, `cod`, `codproduto`, `codigoproduto`, `sku` |
| Descrição | `descricao`, `descr`, `desc`, `produto` |
| Aplicação | `aplicacao`, `aplic`, `uso` |
| EAN | `ean`, `codigoean`, `codigo_ean`, `codigobarras` |

**Exemplo:**
```
codigo | descricao          | aplicacao    | ean
001    | Produto A          | Uso Geral    | 7891234567895
002    | Produto B          | Industrial   | 7891234567902
```

### Planilha 2: Pedidos/Quantidades

Deve conter as seguintes colunas (qualquer ordem):

| Coluna | Aliases Aceitos |
|--------|-----------------|
| Código | `codigo`, `cod`, `codproduto`, `codigoproduto`, `sku` |
| Quantidade | `quantidade`, `qtd`, `qtde`, `quant`, `etiquetas` |

**Exemplo:**
```
codigo | quantidade
001    | 10
002    | 5
```

### Notas sobre EAN-13

- Se o EAN tiver 12 dígitos, o dígito verificador será calculado automaticamente
- Se tiver 13 dígitos, será validado e utilizado como está
- Colunas com EAN inválido serão ignoradas

## 🚀 Início Rápido

### Instalação

```bash
# Instalar dependências
pnpm install

# Executar em modo desenvolvimento
pnpm tauri dev

# Compilar para produção
pnpm tauri build
```

### Uso

1. Abra o aplicativo e aguarde a atualização do **cadastro de produtos** pelo Google
2. Informe os itens e quantidades manualmente ou selecione o arquivo de **pedidos**
3. Revise o resumo de dados e alertas
4. Clique em **Imprimir** para gerar as etiquetas

## 🛠️ Ferramentas de Desenvolvimento

```bash
# Verificar tipos TypeScript
pnpm check

# Build apenas do frontend
pnpm build

# Testes do backend (cache)
cargo test --manifest-path src-tauri/Cargo.toml --lib

# Teste opcional com a planilha real (requer internet)
cargo test --manifest-path src-tauri/Cargo.toml --lib live_google_download -- --ignored --nocapture

# Preview do build
pnpm preview

# Tauri dev/build
pnpm tauri dev
pnpm tauri build
```

## 📐 Especificações da Etiqueta

Cada etiqueta é formatada como:

```
[CÓDIGO DO PRODUTO]
[DESCRIÇÃO + APLICAÇÃO]
[CÓDIGO DE BARRAS EAN-13]
[NÚMEROS DO EAN]
```

- Código: fonte 14pt, negrito
- Descrição/Aplicação: fonte 11pt, máximo 2 linhas
- Código de barras: altura ajustável
- EAN numérico: fonte 11pt

## 🔧 Stack Técnico

- **Frontend**: React 19 + TypeScript + Vite
- **Backend**: Rust + Tauri 2
- **Planilhas**: Calamine (parser Excel)
- **Código de Barras**: jsbarcode
- **Gerenciador de Pacotes**: pnpm
- **Build Tool**: Vite

## 📦 Dependências Principais

- `@tauri-apps/api`: API Tauri
- `@tauri-apps/plugin-dialog`: Diálogo de arquivo
- `@tauri-apps/plugin-opener`: Abrir arquivo
- `jsbarcode`: Gerador de código de barras
- `calamine`: Parser de planilhas Excel
- `reqwest`: Download HTTPS da aba de produtos no Google

## 💡 Dicas de Uso

- Use a visualização para verificar os dados antes de imprimir
- Atenção aos alertas sobre códigos não encontrados
- Certifique-se que todos os EAN-13 são válidos
- Para melhor resultado de impressão, ajuste as configurações de página do navegador

## 🐛 Troubleshooting

**Coluna não encontrada**: Verifique se o nome da coluna está exatamente como descrito na tabela acima. O sistema normaliza caracteres acentuados.

**EAN inválido**: EAN deve ter 12 ou 13 dígitos. Verifique se não há caracteres especiais.

**Arquivo não abre**: Use apenas formatos Excel (.xlsx, .xls, .xlsm).

## 📝 Licença

GPL-3.0
