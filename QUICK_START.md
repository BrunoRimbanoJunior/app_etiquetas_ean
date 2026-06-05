# 🚀 Guia Rápido - Gerador de Etiquetas EAN-13

## Primeiros Passos

### 1. Instale as Dependências
```bash
cd app_etiqueta
pnpm install
```

### 2. Execute em Desenvolvimento
```bash
pnpm tauri dev
```

### 3. Prepare seus Arquivos Excel

#### Arquivo 1: Cadastro de Produtos
Crie um arquivo Excel com as colunas:
- **Código** (nome qualquer: codigo, cod, sku, etc)
- **Descrição** (desc, descricao, etc)
- **Aplicação** (aplic, uso, aplicacao, etc)
- **EAN** (ean, codigoean, codigobarras, etc)

**Exemplo:**
```
codigo | descricao        | aplicacao    | ean
001    | Produto Alpha    | Industrial   | 789123456789
002    | Produto Beta     | Uso Geral    | 789123456796
```

#### Arquivo 2: Pedidos/Quantidades
Crie um arquivo Excel com as colunas:
- **Código** (codigo, cod, sku, etc)
- **Quantidade** (qtd, quantidade, etiquetas, etc)

**Exemplo:**
```
codigo | quantidade
001    | 50
002    | 30
```

### 4. Use o Aplicativo

1. Clique em **Selecionar Arquivo** na seção "Cadastro de Produtos"
2. Escolha seu arquivo Excel de produtos
3. Clique em **Selecionar Arquivo** na seção "Pedidos"
4. Escolha seu arquivo de pedidos
5. Revise os dados no resumo
6. Clique em **🖨️ Imprimir** para gerar as etiquetas
7. Use Cmd+P (Mac) ou Ctrl+P (Windows) para imprimir em PDF

## Dicas Importantes

### ✅ O que o App Faz Automaticamente

- ✨ Normaliza nomes de coluna (ignora acentos e caixa)
- ✨ Calcula dígito verificador para EAN com 12 dígitos
- ✨ Valida todos os EAN-13
- ✨ Mapeia produtos para pedidos
- ✨ Gera uma etiqueta por unidade

### ⚠️ Requisitos de Dados

- Arquivos devem ser Excel (.xlsx, .xls, .xlsm)
- Primeira linha deve ser o cabeçalho
- Códigos não podem estar vazios
- EAN deve ter 12 ou 13 dígitos (apenas números)
- Quantidade deve ser número positivo

### 🎨 Personalizar Impressão

As etiquetas são customizáveis na interface:
- Tamanho de fonte do código
- Tamanho de fonte da descrição
- Tamanho de fonte do EAN
- Altura do código de barras
- Largura do código de barras

## 🔧 Compilação para Produção

```bash
# Build único
pnpm tauri build

# Resultado em: src-tauri/target/release/bundle/
```

## 🐛 Troubleshooting

| Problema | Solução |
|----------|---------|
| "Coluna não encontrada" | Verifique os nomes das colunas (veja aliases aceitos) |
| "EAN inválido" | EAN deve ter 12 ou 13 dígitos, sem caracteres especiais |
| Arquivo não abre | Use apenas formatos Excel |
| Codigos não encontrados | Certifique-se que os códigos nos dois arquivos combinam |

## 📋 Exemplo Completo

### produtos.xlsx
```
codigo | descricao | aplicacao | ean
001    | Parafuso  | Industrial| 789123456789
002    | Porca     | Industrial| 789123456796
```

### pedidos.xlsx
```
codigo | quantidade
001    | 100
002    | 50
```

Resultado: 150 etiquetas (100 parafusos + 50 porcas)

## 💡 Dicas Avançadas

- Use a prévia antes de imprimir
- Teste com poucos produtos primeiro
- Salve seus arquivos em formato .xlsx (mais compatível)
- Imprima em papel A4 para melhores resultados

---

**Versão:** 0.1.0  
**Stack:** Tauri 2 + React 19 + Rust
