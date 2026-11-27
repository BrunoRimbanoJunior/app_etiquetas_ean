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

### 3. Cadastro e Pedidos

#### Cadastro de Produtos no Google
O cadastro é carregado automaticamente da [planilha configurada](https://docs.google.com/spreadsheets/d/1niwSFhcEdQNmf90mDVd0OAcrO2Ukc8xX/edit?gid=1189902195#gid=1189902195), aba **Planilha1**, sempre que o aplicativo abre. Mantenha a leitura por link habilitada e as colunas:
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

1. Abra o aplicativo conectado à internet
2. Aguarde o status **Dados atualizados** no cadastro de produtos
3. Digite os códigos e quantidades ou clique em **Selecionar Arquivo** na seção de pedidos
4. Para buscar alterações no cadastro durante o uso, clique em **Ferramentas → Atualizar Dados**
5. Revise os dados no resumo
6. Clique em **🖨️ Imprimir** para gerar as etiquetas
7. Use Cmd+P (Mac) ou Ctrl+P (Windows) para imprimir em PDF

## Dicas Importantes

### ✅ O que o App Faz Automaticamente

- ✨ Normaliza nomes de coluna (ignora acentos e caixa)
- ✨ Atualiza produtos pelo Google ao abrir e salva a última versão para uso sem internet
- ✨ Calcula dígito verificador para EAN com 12 dígitos
- ✨ Valida todos os EAN-13
- ✨ Mapeia produtos para pedidos
- ✨ Gera uma etiqueta por unidade

### ⚠️ Requisitos de Dados

- Arquivos de pedidos devem ser Excel (.xlsx, .xls, .xlsm); o cadastro vem do Google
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
| Falha ao atualizar produtos | Verifique a internet e o compartilhamento de leitura por link; use **Ferramentas → Atualizar Dados** para tentar novamente. Os últimos dados salvos continuam disponíveis. |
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
