-- Atualizar enum de tipos de serviço

-- Primeiro, criar um novo tipo temporário com os novos valores
CREATE TYPE public.tipo_servico_new AS ENUM (
  'Tapa-Buraco',
  'Poda de árvore',
  'Corte de árvore',
  'Vazamento de água',
  'Vazamento de esgoto',
  'Iluminação pública',
  'Limpeza do bueiro',
  'Manutenção do bueiro',
  'Capina e roçada',
  'Sinalização viária',
  'Recapeamento',
  'Certidão de nascimento',
  'Certidão de casamento',
  'Carteira de identidade',
  'Outros'
);

-- Alterar a coluna para usar o novo tipo, convertendo valores antigos para 'Outros'
ALTER TABLE public.atendimentos
  ALTER COLUMN tipo_servico TYPE public.tipo_servico_new
  USING 'Outros'::public.tipo_servico_new;

-- Remover o tipo antigo
DROP TYPE public.tipo_servico;

-- Renomear o novo tipo para o nome original
ALTER TYPE public.tipo_servico_new RENAME TO tipo_servico;

-- Atualizar o valor padrão
ALTER TABLE public.atendimentos
  ALTER COLUMN tipo_servico SET DEFAULT 'Outros'::public.tipo_servico;
