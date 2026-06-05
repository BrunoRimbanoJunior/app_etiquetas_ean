# 🐛 Troubleshooting - Gerador de Etiquetas

## Problemas Comuns e Soluções

### ❌ "Cargo.toml not found"

**Problema**: Ao tentar compilar, recebe erro de Cargo.toml não encontrado.

**Solução**:
```bash
# ❌ ERRADO - não execute aqui
cd /Users/brunorimbanojunior/Documents/app_etiqueta/src-tauri
cargo build

# ✅ CORRETO - execute na raiz
cd /Users/brunorimbanojunior/Documents/app_etiqueta
pnpm tauri dev
```

---

### ❌ "Port 1420 already in use"

**Problema**: A porta 1420 já está em uso.

**Solução**:
O script dev já trata isso automaticamente. Se persistir:

```bash
# Encontrar processo usando a porta
lsof -ti tcp:1420

# Matar o processo (Mac/Linux)
kill -9 <PID>

# Tentar novamente
pnpm tauri dev
```

---

### ❌ "Coluna não encontrada"

**Problema**: Erro "Coluna codigo nao encontrada no cadastro"

**Causas Possíveis**:
1. Nome da coluna diferente
2. Acentuação errada
3. Espaços extras

**Solução**:

O sistema normaliza automaticamente, mas tente:
- `codigo` ✅
- `cod` ✅
- `codproduto` ✅
- `codigoproduto` ✅
- `sku` ✅

Se ainda não funcionar:
```
Verifique exatamente que seu cabeçalho contenha uma destas variações
Sem espaços extras no início/fim
```

---

### ❌ "EAN-13 inválido"

**Problema**: Etiquetas não são geradas, ou mostra "EAN-13 invalido"

**Causas Possíveis**:
1. EAN com menos de 12 dígitos
2. EAN com caracteres especiais
3. EAN vazio

**Solução**:

O EAN deve ter:
- ✅ 12 dígitos (dígito verificador será calculado)
- ✅ 13 dígitos (será validado e usado)
- ❌ Menos de 12 dígitos
- ❌ Caracteres especiais
- ❌ Espaços

**Exemplo Válido**:
```
789123456789      ✅ 12 dígitos (automaticamente preenchido)
7891234567895     ✅ 13 dígitos (validado)
78912345678AB     ❌ Contém letras
789 123 456 789   ❌ Contém espaços
```

---

### ❌ "Códigos não encontrados no cadastro"

**Problema**: Alguns códigos do pedido aparecem como "não encontrados"

**Causa**: Os códigos do pedido não existem no cadastro de produtos.

**Solução**:
1. Verifique os nomes dos arquivos
2. Certifique-se que os códigos nos dois arquivos combinam
3. Use a mesma formatação (ex: "001" vs "1")

**Exemplo**:
```
produtos.xlsx: 001, 002, 003
pedidos.xlsx:  001, 002      ✅ OK (003 não pedido)
pedidos.xlsx:  001, 004      ❌ ERRO (004 não existe)
```

---

### ❌ "Arquivo não abre"

**Problema**: Não consegue selecionar arquivo ou diz "não é um arquivo Excel válido"

**Causas Possíveis**:
1. Arquivo corrompido
2. Formato não suportado
3. Caminho com caracteres especiais

**Solução**:

Verifique:
```bash
# Formatos suportados
.xlsx    ✅ Melhor
.xls     ✅ OK
.xlsm    ✅ OK
.ods     ❌ NÃO suportado
.csv     ❌ NÃO suportado
```

Tente:
1. Salvar arquivo como .xlsx
2. Verificar se arquivo está corrupto
3. Usar caminho sem caracteres especiais/acentos

---

### ❌ "Primeira linha não é cabeçalho"

**Problema**: Dados não são importados, ou aparecem com valores errados.

**Causa**: Primeira linha da planilha não contém cabeçalhos.

**Solução**:
Certifique-se que a primeira linha contém os nomes das colunas:

❌ ERRADO:
```
001 | Parafuso   | Industrial | 789123456789
002 | Porca      | Industrial | 789123456796
```

✅ CORRETO:
```
codigo | descricao | aplicacao  | ean
001    | Parafuso  | Industrial | 789123456789
002    | Porca     | Industrial | 789123456796
```

---

### ❌ "Compilação muito lenta"

**Problema**: `pnpm tauri dev` ou `cargo build` demora muito.

**Causas Possíveis**:
1. Primeira compilação (normal)
2. Disco cheio
3. Falta de RAM

**Solução**:

Primeira compilação Rust pode levar:
- 5-10 minutos em máquina lenta
- 2-5 minutos em máquina rápida
- 1-2 minutos em máquina de desenvolvimento

Isso é normal. Compilações subsequentes são muito mais rápidas.

Se persiste:
```bash
# Limpar cache
cargo clean

# Tentar novamente (vai recompilar tudo)
pnpm tauri dev
```

---

### ❌ "Etiquetas não imprimem corretamente"

**Problema**: Impressão está cortada, dimensões erradas, ou vazia.

**Soluções**:

1. **Ajustar visualização de impressão**:
   - Abrir Print Preview (Cmd+P ou Ctrl+P)
   - Verificar margens
   - Desabilitar cabeçalho/rodapé

2. **Ajustar tamanho de página**:
   - Usar A4 (padrão)
   - Verificar orientação (retrato)
   - Testar 100% de zoom

3. **Usar o editor de labels**:
   - Ajustar tamanho de fonte
   - Ajustar altura de código de barras
   - Mudar largura do código de barras

---

### ❌ "Interface vazia ou com erro de compilação"

**Problema**: Aplicação não carrega, tela em branco, ou mostra erro no console.

**Soluções**:

1. **Verificar console**:
   - Abrir DevTools (F12 ou Cmd+Option+I)
   - Verificar aba "Console" para erros
   - Verificar aba "Network" para falhas

2. **Verificar servidor Vite**:
   ```bash
   pnpm tauri dev
   # Verificar se aparece:
   # ✓ ready in 1234 ms
   ```

3. **Recompiar**:
   ```bash
   # Parar a compilação (Ctrl+C)
   # Limpar cache
   cargo clean
   pnpm install
   # Tentar novamente
   pnpm tauri dev
   ```

---

### ❌ "TypeScript Error"

**Problema**: Erro de tipo durante compilação TypeScript.

**Soluções**:

1. **Verificar tipos**:
   ```bash
   pnpm check
   # Mostra todos os erros de tipo
   ```

2. **Erros comuns**:
   - Propriedade não existe em objeto
   - Tipo incompat

ível
   - Variável não declarada

3. **Solução**:
   - Ler mensagem de erro atentamente
   - Verificar linha indicada
   - Consultar tipos em `src/types.ts`

---

### ❌ "App não responde"

**Problema**: Interface congela, não responde a cliques.

**Causas Possíveis**:
1. Arquivo muito grande
2. Muitas etiquetas sendo processadas
3. Navegador com problemas

**Soluções**:

1. **Usar arquivo menor**:
   - Testar com 10-20 produtos
   - Testar com 10-20 itens do pedido

2. **Reiniciar aplicação**:
   ```bash
   # Fechar a aplicação
   # Usar Cmd+Q (Mac) ou Alt+F4 (Windows)
   # Reabrir: pnpm tauri dev
   ```

3. **Limpar cache do navegador**:
   - DevTools → Application → Clear Storage
   - Recarregar (Cmd+R ou Ctrl+F5)

---

### ❌ "Build falha em produção"

**Problema**: `pnpm tauri build` retorna erro.

**Soluções**:

1. **Verificar erros de compilação**:
   ```bash
   pnpm check              # TypeScript
   pnpm build              # Vite
   cargo check --release   # Rust
   ```

2. **Tentar build novamente**:
   ```bash
   cargo clean
   pnpm tauri build
   ```

3. **Verificar logs detalhados**:
   ```bash
   # Mac/Linux
   RUST_LOG=debug pnpm tauri build
   
   # Windows
   set RUST_LOG=debug && pnpm tauri build
   ```

---

## 📞 Se Nada Funcionar

### Checklist Final

- [ ] Confirmou que está na pasta correta?
- [ ] Rodou `pnpm install`?
- [ ] Node 18+ e pnpm 9+?
- [ ] Rust instalado (para dev)?
- [ ] Arquivo Excel válido e bem formatado?
- [ ] Primeira linha tem cabeçalho?
- [ ] EAN tem 12 ou 13 dígitos?

### Se Ainda Não Funcionar

1. **Limpar tudo**:
   ```bash
   # Remover node_modules e cache
   rm -rf node_modules pnpm-lock.yaml
   rm -rf src-tauri/target
   
   # Reinstalar
   pnpm install
   pnpm tauri dev
   ```

2. **Usar versão anterior** (se tiver):
   ```bash
   git checkout HEAD~1
   pnpm install
   pnpm tauri dev
   ```

3. **Procurar em logs**:
   - Verificar console do navegador
   - Verificar terminal de erros
   - Procurar por mensagens de erro específicas

---

## 💡 Dicas para Evitar Problemas

✅ Use a interface, não edite files JSON manualmente  
✅ Sempre salve arquivos Excel como .xlsx  
✅ Verifique nome das colunas antes de usar  
✅ Teste com poucos produtos primeiro  
✅ Mantenha cache limpo (`cargo clean` ocasionalmente)  
✅ Use nomes simples sem caracteres especiais  

---

## 🙏 Suporte

Se nenhuma solução funcionar:

1. Consulte os arquivos README.md e QUICK_START.md
2. Verifique console do navegador (F12)
3. Tente em outra máquina para descartar problemas de ambiente

---

**Última atualização**: 2025-06-05  
**Versão**: 0.1.0
