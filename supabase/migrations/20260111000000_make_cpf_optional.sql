-- Tornar CPF opcional na tabela atendimentos
ALTER TABLE public.atendimentos
ALTER COLUMN cpf DROP NOT NULL;
