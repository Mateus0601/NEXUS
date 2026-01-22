export type TipoServico =
  | 'Tapa-Buraco'
  | 'Poda de árvore'
  | 'Corte de árvore'
  | 'Vazamento de água'
  | 'Vazamento de esgoto'
  | 'Iluminação pública'
  | 'Limpeza do bueiro'
  | 'Manutenção do bueiro'
  | 'Capina e roçada'
  | 'Sinalização viária'
  | 'Recapeamento'
  | 'Certidão de nascimento'
  | 'Certidão de casamento'
  | 'Carteira de identidade'
  | 'Outros';

export type StatusAtendimento = 
  | 'Pendente'
  | 'Em Andamento'
  | 'Concluído'
  | 'Cancelado';

export interface Atendimento {
  id: string;
  user_id: string;
  nome_completo: string;
  cpf?: string;
  data_nascimento?: string;
  telefone?: string;
  cep?: string;
  rua?: string;
  numero?: string;
  bairro?: string;
  complemento?: string;
  cidade?: string;
  estado?: string;
  tipo_servico: TipoServico;
  status: StatusAtendimento;
  data_solicitacao: string;
  data_conclusao?: string;
  observacoes?: string;
  created_at: string;
  updated_at: string;
}

export interface Anexo {
  id: string;
  atendimento_id: string;
  user_id: string;
  nome_arquivo: string;
  url: string;
  tipo?: string;
  tamanho?: number;
  created_at: string;
}

export interface HistoricoAtendimento {
  id: string;
  atendimento_id: string;
  user_id: string;
  acao: string;
  descricao?: string;
  created_at: string;
}

export interface AtendimentoFormData {
  nome_completo: string;
  cpf?: string;
  data_nascimento?: string;
  telefone?: string;
  cep?: string;
  rua?: string;
  numero?: string;
  bairro?: string;
  complemento?: string;
  cidade?: string;
  estado?: string;
  tipo_servico: TipoServico;
  status?: StatusAtendimento;
  data_solicitacao?: string;
  data_conclusao?: string;
  observacoes?: string;
}

export const TIPOS_SERVICO: TipoServico[] = [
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
];

export const STATUS_ATENDIMENTO: StatusAtendimento[] = [
  'Pendente',
  'Em Andamento',
  'Concluído',
  'Cancelado'
];
