import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAtendimentos, useAtendimentoDetails, useAnexos } from '@/hooks/useAtendimentos';
import { AtendimentoFormData, TIPOS_SERVICO, STATUS_ATENDIMENTO } from '@/types/atendimento';
import { validateCPF, maskCPF, maskPhone, maskCEP, fetchAddressByCEP } from '@/utils/validators';
import { toast } from 'sonner';
import { Loader2, Upload, X, FileText } from 'lucide-react';

export default function Cadastro() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { createAtendimento, updateAtendimento } = useAtendimentos();
  const { atendimento, anexos } = useAtendimentoDetails(id || null);
  const { uploadAnexo, deleteAnexo } = useAnexos(id || '');
  
  const [loading, setLoading] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const [formData, setFormData] = useState<AtendimentoFormData>({
    nome_completo: '',
    cpf: '',
    data_nascimento: '',
    telefone: '',
    cep: '',
    rua: '',
    numero: '',
    bairro: '',
    complemento: '',
    cidade: '',
    estado: '',
    tipo_servico: 'Outros',
    status: 'Pendente',
    data_solicitacao: new Date().toISOString().split('T')[0],
    observacoes: ''
  });

  // Load existing data if editing
  useEffect(() => {
    if (atendimento) {
      setFormData({
        nome_completo: atendimento.nome_completo,
        cpf: atendimento.cpf,
        data_nascimento: atendimento.data_nascimento || '',
        telefone: atendimento.telefone || '',
        cep: atendimento.cep || '',
        rua: atendimento.rua || '',
        numero: atendimento.numero || '',
        bairro: atendimento.bairro || '',
        complemento: atendimento.complemento || '',
        cidade: atendimento.cidade || '',
        estado: atendimento.estado || '',
        tipo_servico: atendimento.tipo_servico,
        status: atendimento.status,
        data_solicitacao: atendimento.data_solicitacao,
        data_conclusao: atendimento.data_conclusao || '',
        observacoes: atendimento.observacoes || ''
      });
    }
  }, [atendimento]);

  const handleInputChange = (field: keyof AtendimentoFormData, value: string) => {
    let formattedValue = value;

    if (field === 'cpf') {
      formattedValue = maskCPF(value);
    } else if (field === 'telefone') {
      formattedValue = maskPhone(value);
    } else if (field === 'cep') {
      formattedValue = maskCEP(value);
    }

    // Clear error when user types
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: false }));
    }

    setFormData(prev => ({ ...prev, [field]: formattedValue }));
  };

  const handleCepBlur = async () => {
    if (formData.cep && formData.cep.length === 9) {
      setLoadingCep(true);
      const address = await fetchAddressByCEP(formData.cep);
      setLoadingCep(false);
      
      if (address) {
        setFormData(prev => ({
          ...prev,
          rua: address.logradouro,
          bairro: address.bairro,
          cidade: address.localidade,
          estado: address.uf,
          complemento: address.complemento || prev.complemento
        }));
        toast.success('Endereço encontrado!');
      } else {
        toast.error('CEP não encontrado');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    const newErrors: Record<string, boolean> = {};

    // Nome é obrigatório
    if (!formData.nome_completo.trim()) {
      newErrors.nome_completo = true;
    }

    // Telefone é obrigatório
    if (!formData.telefone || !formData.telefone.trim()) {
      newErrors.telefone = true;
    }

    // CEP é obrigatório
    if (!formData.cep || !formData.cep.trim()) {
      newErrors.cep = true;
    }

    // Tipo de serviço é obrigatório
    if (!formData.tipo_servico) {
      newErrors.tipo_servico = true;
    }

    // Validate CPF only if provided
    if (formData.cpf && !validateCPF(formData.cpf)) {
      newErrors.cpf = true;
      toast.error('CPF inválido');
      setErrors(newErrors);
      return;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    setErrors({});
    setLoading(true);
    
    try {
      if (id) {
        // Update existing
        await updateAtendimento.mutateAsync({ id, data: formData });
        
        // Upload new files
        for (const file of files) {
          await uploadAnexo.mutateAsync(file);
        }
      } else {
        // Create new
        const result = await createAtendimento.mutateAsync(formData);
        
        // Upload files for new record
        if (result && files.length > 0) {
          // Files will need to be uploaded in a separate step since we need the atendimento ID
          toast.info('Atendimento criado! Anexos podem ser adicionados editando o registro.');
        }
      }
      
      navigate('/atendimentos');
    } catch (error) {
      console.error('Error saving:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8 animate-slide-up">
        <h1 className="text-2xl font-bold text-foreground">
          {id ? 'Editar Atendimento' : 'Novo Cadastro'}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {id ? 'Atualize os dados do atendimento' : 'Preencha os dados para registrar um novo atendimento'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="animate-slide-up space-y-8">
        {/* Dados Pessoais */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Dados Pessoais</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="nome_completo">Nome Completo *</Label>
              <Input
                id="nome_completo"
                value={formData.nome_completo}
                onChange={(e) => handleInputChange('nome_completo', e.target.value)}
                placeholder="Nome completo"
                required
                className={errors.nome_completo ? 'border-red-500 focus-visible:ring-red-500' : ''}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                value={formData.cpf || ''}
                onChange={(e) => handleInputChange('cpf', e.target.value)}
                placeholder="000.000.000-00"
                className={errors.cpf ? 'border-red-500 focus-visible:ring-red-500' : ''}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="data_nascimento">Data de Nascimento</Label>
              <Input
                id="data_nascimento"
                type="date"
                value={formData.data_nascimento}
                onChange={(e) => handleInputChange('data_nascimento', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="telefone">Telefone/WhatsApp *</Label>
              <Input
                id="telefone"
                value={formData.telefone}
                onChange={(e) => handleInputChange('telefone', e.target.value)}
                placeholder="(00) 00000-0000"
                className={errors.telefone ? 'border-red-500 focus-visible:ring-red-500' : ''}
              />
            </div>
          </div>
        </div>

        {/* Endereço */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Endereço</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="cep">CEP *</Label>
              <div className="relative">
                <Input
                  id="cep"
                  value={formData.cep}
                  onChange={(e) => handleInputChange('cep', e.target.value)}
                  onBlur={handleCepBlur}
                  placeholder="00000-000"
                  className={errors.cep ? 'border-red-500 focus-visible:ring-red-500' : ''}
                />
                {loadingCep && (
                  <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-primary" />
                )}
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="rua">Rua</Label>
              <Input
                id="rua"
                value={formData.rua}
                onChange={(e) => handleInputChange('rua', e.target.value)}
                placeholder="Nome da rua"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="numero">Número</Label>
              <Input
                id="numero"
                value={formData.numero}
                onChange={(e) => handleInputChange('numero', e.target.value)}
                placeholder="000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bairro">Bairro</Label>
              <Input
                id="bairro"
                value={formData.bairro}
                onChange={(e) => handleInputChange('bairro', e.target.value)}
                placeholder="Bairro"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="complemento">Complemento</Label>
              <Input
                id="complemento"
                value={formData.complemento}
                onChange={(e) => handleInputChange('complemento', e.target.value)}
                placeholder="Apto, bloco, etc"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cidade">Cidade</Label>
              <Input
                id="cidade"
                value={formData.cidade}
                onChange={(e) => handleInputChange('cidade', e.target.value)}
                placeholder="Cidade"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="estado">Estado</Label>
              <Input
                id="estado"
                value={formData.estado}
                onChange={(e) => handleInputChange('estado', e.target.value)}
                placeholder="UF"
                maxLength={2}
              />
            </div>
          </div>
        </div>

        {/* Atendimento */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Dados do Atendimento</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="tipo_servico">Tipo de Serviço *</Label>
              <Select
                value={formData.tipo_servico}
                onValueChange={(value) => handleInputChange('tipo_servico', value)}
              >
                <SelectTrigger className={errors.tipo_servico ? 'border-red-500 focus:ring-red-500' : ''}>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  {TIPOS_SERVICO.map((tipo) => (
                    <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleInputChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_ATENDIMENTO.map((status) => (
                    <SelectItem key={status} value={status}>{status}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="data_solicitacao">Data da Solicitação</Label>
              <Input
                id="data_solicitacao"
                type="date"
                value={formData.data_solicitacao}
                onChange={(e) => handleInputChange('data_solicitacao', e.target.value)}
              />
            </div>
            {formData.status === 'Concluído' && (
              <div className="space-y-2">
                <Label htmlFor="data_conclusao">Data de Conclusão</Label>
                <Input
                  id="data_conclusao"
                  type="date"
                  value={formData.data_conclusao}
                  onChange={(e) => handleInputChange('data_conclusao', e.target.value)}
                />
              </div>
            )}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea
                id="observacoes"
                value={formData.observacoes}
                onChange={(e) => handleInputChange('observacoes', e.target.value)}
                placeholder="Observações sobre o atendimento..."
                rows={4}
              />
            </div>
          </div>
        </div>

        {/* Anexos */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Anexos</h2>
          
          <div className="mb-4">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary/50 hover:bg-secondary/50">
              <Upload className="h-6 w-6 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Clique para adicionar arquivos</span>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
                accept="image/*,.pdf,.doc,.docx"
              />
            </label>
          </div>

          {/* New files to upload */}
          {files.length > 0 && (
            <div className="mb-4 space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Novos arquivos:</p>
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    <span className="text-sm text-foreground">{file.name}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFile(index)}
                    className="h-8 w-8"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Existing attachments */}
          {anexos.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Arquivos anexados:</p>
              {anexos.map((anexo) => (
                <div key={anexo.id} className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    <a
                      href={anexo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-foreground hover:text-primary"
                    >
                      {anexo.nome_arquivo}
                    </a>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteAnexo.mutate(anexo.id)}
                    className="h-8 w-8"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/atendimentos')}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {id ? 'Atualizar' : 'Cadastrar'}
          </Button>
        </div>
      </form>
    </DashboardLayout>
  );
}
