# 📥 Guia de Importação - NEXUS

## Como Importar os 2.000 Cadastros do SAGA

### ✅ MÉTODO 1: PDF do SAGA → Excel → NEXUS (RECOMENDADO)

#### Passo 1: Converter PDF do SAGA para Excel

**Opção A - Usando ferramenta online (GRÁTIS):**
1. Acesse: https://www.ilovepdf.com/pt/pdf-para-excel
2. Faça upload do PDF do SAGA
3. Baixe o arquivo Excel (.xlsx)

**Opção B - Usando Adobe Acrobat (se tiver):**
1. Abra o PDF
2. Arquivo → Exportar para → Planilha → Microsoft Excel
3. Salve o arquivo

**Opção C - Copiar e colar no Excel:**
1. Abra o PDF
2. Selecione e copie a tabela (Ctrl+C)
3. Abra Excel
4. Cole (Ctrl+V)
5. Ajuste as colunas se necessário

#### Passo 2: Ajustar o Excel (se necessário)

Certifique-se que o Excel tem essas colunas (podem ter nomes diferentes, o sistema vai reconhecer):

**Obrigatório:**
- ✅ Nome / nome_completo / NOME

**Opcional:**
- CPF / cpf
- Data de Nascimento / data_nascimento / DATA_NASCIMENTO
- Telefone / telefone / WhatsApp
- CEP / cep
- Rua / rua / Logradouro
- Número / numero / NUMERO
- Bairro / bairro / BAIRRO
- Complemento / complemento
- Cidade / cidade / CIDADE
- Estado / estado / UF / uf

**Exemplo de como deve ficar:**

| Nome          | CPF           | Telefone         | Bairro    | Cidade          | Estado |
|---------------|---------------|------------------|-----------|-----------------|--------|
| João Silva    | 123.456.789-00| (31) 99999-9999  | Centro    | Belo Horizonte  | MG     |
| Maria Santos  |               | (31) 98888-8888  | Savassi   | Belo Horizonte  | MG     |

#### Passo 3: Importar no NEXUS

1. **Acesse o NEXUS** → Menu lateral → **Importação**

2. **Clique em "Baixar Modelo"** (opcional)
   - Isso baixa um arquivo de exemplo para você ver o formato

3. **Selecione o arquivo Excel do SAGA**
   - Clique na área "Clique para selecionar arquivo"
   - Escolha o arquivo .xlsx

4. **Clique em "Visualizar"**
   - O sistema vai processar o arquivo
   - Vai mostrar quantos registros foram encontrados
   - Vai mostrar preview dos dados

5. **Revise os dados**
   - ✅ Verde = Válido (será importado)
   - ❌ Vermelho = Erro (não será importado)
   - Veja os erros passando o mouse sobre o ícone vermelho

6. **Clique em "Importar X Cadastros"**
   - Aguarde a importação (pode demorar alguns minutos para 2.000 registros)
   - Você verá o progresso

7. **Pronto!** 🎉
   - Todos os cadastros estão no NEXUS
   - Você pode ver em: **Atendimentos**

---

## 🔧 Resolução de Problemas

### ❌ "Nome obrigatório"
**Solução:** Certifique-se que todas as linhas têm nome preenchido

### ❌ "Formato não suportado"
**Solução:** Use apenas Excel (.xlsx) ou PDF

### ❌ "Nenhuma coluna reconhecida"
**Solução:** Renomeie as colunas para um dos nomes aceitos (Nome, CPF, Telefone, etc)

### ❌ "Erro ao importar"
**Solução:**
1. Verifique se está logado no NEXUS
2. Verifique conexão com internet
3. Tente importar em lotes menores (500 de cada vez)

---

## 📊 Importação em Lotes (Recomendado para 2.000 cadastros)

Para evitar problemas, importe em partes:

1. **Filtrar no Excel:** Selecione linhas 1-500
2. **Copiar** para novo arquivo Excel
3. **Importar no NEXUS**
4. **Repetir** para linhas 501-1000, 1001-1500, etc.

**Vantagens:**
- ✅ Mais rápido
- ✅ Menos chance de erro
- ✅ Fácil de identificar problemas

---

## 🎯 Dicas Importantes

1. **CPF não é obrigatório** - Pode importar mesmo sem CPF
2. **Telefone aceita vários formatos** - (31) 99999-9999 ou 31999999999
3. **CEP pode ser com ou sem traço** - 30000-000 ou 30000000
4. **Data aceita formato BR ou ISO** - 15/01/1990 ou 1990-01-15
5. **Campos vazios são OK** - Só o nome é obrigatório

---

## 📝 Campos que o NEXUS Preenche Automaticamente

Ao importar, o sistema define automaticamente:
- **Tipo de Serviço:** "Outros"
- **Status:** "Pendente"
- **Data de Solicitação:** Data atual
- **Usuário:** Você (logado)

Você pode editar depois clicando no cadastro em **Atendimentos**

---

## 🚀 Próximos Passos Após Importação

1. Acesse **Dashboard** para ver estatísticas
2. Acesse **Atendimentos** para gerenciar cadastros
3. Use **Filtros** para buscar por bairro, nome, etc
4. Exporte **Relatórios** quando precisar

---

## 💡 Precisa de Ajuda?

Se tiver dificuldade para converter o PDF do SAGA para Excel:
1. Me mande o PDF
2. Eu converto pra você
3. Você importa no NEXUS

Ou me chame que eu te ajudo! 😊
