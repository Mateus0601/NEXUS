-- Enum para tipos de serviço
CREATE TYPE public.tipo_servico AS ENUM (
  'Saúde',
  'Educação',
  'Assistência Social',
  'Habitação',
  'Infraestrutura',
  'Documentação',
  'Jurídico',
  'Outros'
);

-- Enum para status do atendimento
CREATE TYPE public.status_atendimento AS ENUM (
  'Pendente',
  'Em Andamento',
  'Concluído',
  'Cancelado'
);

-- Tabela de perfis de usuários
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  email TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabela de atendimentos
CREATE TABLE public.atendimentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Dados pessoais
  nome_completo TEXT NOT NULL,
  cpf TEXT NOT NULL,
  data_nascimento DATE,
  telefone TEXT,
  
  -- Endereço
  cep TEXT,
  rua TEXT,
  numero TEXT,
  bairro TEXT,
  complemento TEXT,
  cidade TEXT,
  estado TEXT,
  
  -- Atendimento
  tipo_servico public.tipo_servico NOT NULL DEFAULT 'Outros',
  status public.status_atendimento NOT NULL DEFAULT 'Pendente',
  data_solicitacao DATE NOT NULL DEFAULT CURRENT_DATE,
  data_conclusao DATE,
  observacoes TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabela de anexos
CREATE TABLE public.anexos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  atendimento_id UUID REFERENCES public.atendimentos(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  nome_arquivo TEXT NOT NULL,
  url TEXT NOT NULL,
  tipo TEXT,
  tamanho INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabela de histórico/timeline
CREATE TABLE public.historico_atendimento (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  atendimento_id UUID REFERENCES public.atendimentos(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  acao TEXT NOT NULL,
  descricao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.atendimentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anexos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historico_atendimento ENABLE ROW LEVEL SECURITY;

-- RLS Policies para profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies para atendimentos
CREATE POLICY "Users can view own atendimentos" ON public.atendimentos
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own atendimentos" ON public.atendimentos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own atendimentos" ON public.atendimentos
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own atendimentos" ON public.atendimentos
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies para anexos
CREATE POLICY "Users can view own anexos" ON public.anexos
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own anexos" ON public.anexos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own anexos" ON public.anexos
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies para historico
CREATE POLICY "Users can view own historico" ON public.historico_atendimento
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own historico" ON public.historico_atendimento
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Trigger para criar perfil automaticamente
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, nome, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nome', 'Usuário'), NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_atendimentos_updated_at
  BEFORE UPDATE ON public.atendimentos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger para registrar histórico automaticamente
CREATE OR REPLACE FUNCTION public.log_atendimento_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.historico_atendimento (atendimento_id, user_id, acao, descricao)
    VALUES (NEW.id, NEW.user_id, 'Criado', 'Atendimento criado');
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.status != NEW.status THEN
      INSERT INTO public.historico_atendimento (atendimento_id, user_id, acao, descricao)
      VALUES (NEW.id, NEW.user_id, 'Status alterado', 'De ' || OLD.status || ' para ' || NEW.status);
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER log_atendimento_trigger
  AFTER INSERT OR UPDATE ON public.atendimentos
  FOR EACH ROW EXECUTE FUNCTION public.log_atendimento_changes();

-- Storage bucket para anexos
INSERT INTO storage.buckets (id, name, public) VALUES ('anexos', 'anexos', false);

-- Storage policies
CREATE POLICY "Users can upload own files" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'anexos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view own files" ON storage.objects
  FOR SELECT USING (bucket_id = 'anexos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own files" ON storage.objects
  FOR DELETE USING (bucket_id = 'anexos' AND auth.uid()::text = (storage.foldername(name))[1]);