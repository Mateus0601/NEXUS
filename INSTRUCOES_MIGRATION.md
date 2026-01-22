# Instruções para Aplicar Migration - CPF Opcional

## Opção 1: Via Supabase Dashboard (RECOMENDADO - MAIS FÁCIL)

1. Acesse o Supabase Dashboard: https://supabase.com/dashboard
2. Selecione seu projeto
3. Vá em **SQL Editor** (menu lateral esquerdo)
4. Clique em **New Query**
5. Cole o seguinte código:

```sql
-- Tornar CPF opcional na tabela atendimentos
ALTER TABLE public.atendimentos
ALTER COLUMN cpf DROP NOT NULL;
```

6. Clique em **Run** (ou pressione Ctrl+Enter)
7. Pronto! CPF agora é opcional

---

## Opção 2: Via CLI do Supabase (Se você tiver instalado)

1. Abra o terminal na pasta do projeto
2. Execute:

```bash
cd "C:\Users\HP\Documents\Projetos\quantum-dash-main"
supabase db push
```

Isso vai aplicar automaticamente a migration que está em:
`supabase/migrations/20260111000000_make_cpf_optional.sql`

---

## Verificar se funcionou

Execute no SQL Editor:

```sql
SELECT column_name, is_nullable
FROM information_schema.columns
WHERE table_name = 'atendimentos'
AND column_name = 'cpf';
```

Deve retornar: `is_nullable = YES`

---

## O que foi alterado?

✅ Banco de dados: CPF agora é opcional (pode ser NULL)
✅ TypeScript: Interface `Atendimento` e `AtendimentoFormData` com `cpf?: string`
✅ Formulário: CPF sem asterisco (*), sem `required`
✅ Validação: Só valida CPF se ele for preenchido
