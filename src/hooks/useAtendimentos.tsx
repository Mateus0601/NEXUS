import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Atendimento, AtendimentoFormData, Anexo, HistoricoAtendimento } from '@/types/atendimento';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

// Função para normalizar nome para comparação
function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .trim();
}

export interface DuplicateCheckResult {
  novos: AtendimentoFormData[];
  duplicados: {
    importado: AtendimentoFormData;
    existente: Atendimento;
  }[];
}

export function useAtendimentos() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: atendimentos = [], isLoading, error } = useQuery({
    queryKey: ['atendimentos', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('atendimentos')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Atendimento[];
    },
    enabled: !!user
  });

  const createAtendimento = useMutation({
    mutationFn: async (data: AtendimentoFormData) => {
      if (!user) throw new Error('Usuário não autenticado');
      
      const { data: result, error } = await supabase
        .from('atendimentos')
        .insert({
          ...data,
          user_id: user.id,
          data_solicitacao: data.data_solicitacao || new Date().toISOString().split('T')[0]
        })
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['atendimentos'] });
      toast.success('Atendimento criado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar atendimento: ${error.message}`);
    }
  });

  const updateAtendimento = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<AtendimentoFormData> }) => {
      const { error } = await supabase
        .from('atendimentos')
        .update(data)
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['atendimentos'] });
      toast.success('Atendimento atualizado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar: ${error.message}`);
    }
  });

  const deleteAtendimento = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('atendimentos')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['atendimentos'] });
      toast.success('Atendimento excluído com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir: ${error.message}`);
    }
  });

  const bulkImportAtendimentos = useMutation({
    mutationFn: async (atendimentosData: AtendimentoFormData[]) => {
      if (!user) throw new Error('Usuário não autenticado');

      const dataToInsert = atendimentosData.map(data => ({
        ...data,
        user_id: user.id,
        data_solicitacao: data.data_solicitacao || new Date().toISOString().split('T')[0]
      }));

      const { data: result, error } = await supabase
        .from('atendimentos')
        .insert(dataToInsert)
        .select();

      if (error) throw error;
      return result;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['atendimentos'] });
      toast.success(`${data?.length || 0} atendimento(s) importado(s) com sucesso!`);
    },
    onError: (error: Error) => {
      toast.error(`Erro ao importar: ${error.message}`);
    }
  });

  // Função para verificar duplicados antes de importar
  const checkDuplicates = async (atendimentosData: AtendimentoFormData[]): Promise<DuplicateCheckResult> => {
    if (!user) throw new Error('Usuário não autenticado');

    // Buscar todos os atendimentos existentes
    const { data: existentes, error } = await supabase
      .from('atendimentos')
      .select('*');

    if (error) throw error;

    const novos: AtendimentoFormData[] = [];
    const duplicados: DuplicateCheckResult['duplicados'] = [];

    for (const importado of atendimentosData) {
      const nomeNormalizado = normalizeName(importado.nome_completo);

      // Procurar duplicado: nome exato + data de nascimento igual
      const duplicado = (existentes as Atendimento[]).find(existente => {
        const nomeExistenteNormalizado = normalizeName(existente.nome_completo);
        const nomeIgual = nomeNormalizado === nomeExistenteNormalizado;

        // Se não tem data de nascimento em ambos, considera só o nome
        if (!importado.data_nascimento && !existente.data_nascimento) {
          return nomeIgual;
        }

        // Se um tem data e outro não, não é duplicado
        if (!importado.data_nascimento || !existente.data_nascimento) {
          return false;
        }

        // Comparar datas (normalizar formato)
        const dataImportada = importado.data_nascimento.split('T')[0];
        const dataExistente = existente.data_nascimento?.split('T')[0];

        return nomeIgual && dataImportada === dataExistente;
      });

      if (duplicado) {
        duplicados.push({ importado, existente: duplicado });
      } else {
        novos.push(importado);
      }
    }

    return { novos, duplicados };
  };

  return {
    atendimentos,
    isLoading,
    error,
    createAtendimento,
    updateAtendimento,
    deleteAtendimento,
    bulkImportAtendimentos,
    checkDuplicates
  };
}

export function useAtendimentoDetails(atendimentoId: string | null) {
  const { user } = useAuth();

  const { data: atendimento, isLoading: loadingAtendimento } = useQuery({
    queryKey: ['atendimento', atendimentoId],
    queryFn: async () => {
      if (!atendimentoId) return null;
      const { data, error } = await supabase
        .from('atendimentos')
        .select('*')
        .eq('id', atendimentoId)
        .maybeSingle();
      
      if (error) throw error;
      return data as Atendimento | null;
    },
    enabled: !!atendimentoId && !!user
  });

  const { data: historico = [], isLoading: loadingHistorico } = useQuery({
    queryKey: ['historico', atendimentoId],
    queryFn: async () => {
      if (!atendimentoId) return [];
      const { data, error } = await supabase
        .from('historico_atendimento')
        .select('*')
        .eq('atendimento_id', atendimentoId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as HistoricoAtendimento[];
    },
    enabled: !!atendimentoId && !!user
  });

  const { data: anexos = [], isLoading: loadingAnexos } = useQuery({
    queryKey: ['anexos', atendimentoId],
    queryFn: async () => {
      if (!atendimentoId) return [];
      const { data, error } = await supabase
        .from('anexos')
        .select('*')
        .eq('atendimento_id', atendimentoId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Anexo[];
    },
    enabled: !!atendimentoId && !!user
  });

  return {
    atendimento,
    historico,
    anexos,
    isLoading: loadingAtendimento || loadingHistorico || loadingAnexos
  };
}

export function useAnexos(atendimentoId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const uploadAnexo = useMutation({
    mutationFn: async (file: File) => {
      if (!user) throw new Error('Usuário não autenticado');

      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/${atendimentoId}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('anexos')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('anexos')
        .getPublicUrl(filePath);

      const { error: insertError } = await supabase
        .from('anexos')
        .insert({
          atendimento_id: atendimentoId,
          user_id: user.id,
          nome_arquivo: file.name,
          url: publicUrl,
          tipo: file.type,
          tamanho: file.size
        });

      if (insertError) throw insertError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anexos', atendimentoId] });
      toast.success('Arquivo enviado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao enviar arquivo: ${error.message}`);
    }
  });

  const deleteAnexo = useMutation({
    mutationFn: async (anexoId: string) => {
      const { error } = await supabase
        .from('anexos')
        .delete()
        .eq('id', anexoId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anexos', atendimentoId] });
      toast.success('Arquivo excluído!');
    }
  });

  return { uploadAnexo, deleteAnexo };
}

export function useEstatisticas() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['estatisticas', user?.id],
    queryFn: async () => {
      if (!user) return null;

      const { data: atendimentos, error } = await supabase
        .from('atendimentos')
        .select('*');

      if (error) throw error;

      const total = atendimentos.length;
      const pendentes = atendimentos.filter(a => a.status === 'Pendente').length;
      const emAndamento = atendimentos.filter(a => a.status === 'Em Andamento').length;
      const concluidos = atendimentos.filter(a => a.status === 'Concluído').length;
      const cancelados = atendimentos.filter(a => a.status === 'Cancelado').length;

      // Contagem por tipo de serviço
      const porTipoServico = atendimentos.reduce((acc, a) => {
        acc[a.tipo_servico] = (acc[a.tipo_servico] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Contagem por bairro
      const porBairro = atendimentos.reduce((acc, a) => {
        if (a.bairro) {
          acc[a.bairro] = (acc[a.bairro] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

      // Evolução mensal
      const evolucaoMensal = atendimentos.reduce((acc, a) => {
        const mes = new Date(a.created_at).toLocaleString('pt-BR', { month: 'short', year: '2-digit' });
        acc[mes] = (acc[mes] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        total,
        pendentes,
        emAndamento,
        concluidos,
        cancelados,
        porTipoServico,
        porBairro,
        evolucaoMensal,
        atendimentos
      };
    },
    enabled: !!user
  });
}
