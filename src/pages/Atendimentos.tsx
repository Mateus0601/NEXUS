import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAtendimentos, useAtendimentoDetails } from '@/hooks/useAtendimentos';
import { TIPOS_SERVICO, STATUS_ATENDIMENTO, Atendimento, AtendimentoFormData } from '@/types/atendimento';
import { formatDate, formatDateTime } from '@/utils/validators';
import { cn } from '@/lib/utils';
import { Search, Edit, Trash2, Eye, ChevronLeft, ChevronRight, Loader2, Clock, FileSpreadsheet, FileText, Upload } from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const statusConfig = {
  'Pendente': { className: 'bg-warning/10 text-warning border-warning/20' },
  'Em Andamento': { className: 'bg-primary/10 text-primary border-primary/20' },
  'Concluído': { className: 'bg-success/10 text-success border-success/20' },
  'Cancelado': { className: 'bg-muted text-muted-foreground border-border' },
};

const ITEMS_PER_PAGE = 10;

export default function Atendimentos() {
  const { atendimentos, isLoading, deleteAtendimento, createAtendimento } = useAtendimentos();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [tipoFilter, setTipoFilter] = useState<string>('all');
  const [periodoFilter, setPeriodoFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  // Import progress states
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importTotal, setImportTotal] = useState(0);
  const [cancelImport, setCancelImport] = useState(false);

  // Filter and search
  const filteredAtendimentos = useMemo(() => {
    return atendimentos.filter((a) => {
      // Search
      const searchLower = search.toLowerCase();
      const matchesSearch = !search || 
        a.nome_completo.toLowerCase().includes(searchLower) ||
        a.cpf.includes(search) ||
        a.bairro?.toLowerCase().includes(searchLower);

      // Status filter
      const matchesStatus = statusFilter === 'all' || a.status === statusFilter;

      // Tipo filter
      const matchesTipo = tipoFilter === 'all' || a.tipo_servico === tipoFilter;

      // Periodo filter
      let matchesPeriodo = true;
      if (periodoFilter !== 'all') {
        const dataAtendimento = new Date(a.data_solicitacao);
        const hoje = new Date();
        
        if (periodoFilter === 'hoje') {
          matchesPeriodo = dataAtendimento.toDateString() === hoje.toDateString();
        } else if (periodoFilter === 'semana') {
          const umaSemanaAtras = new Date(hoje.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesPeriodo = dataAtendimento >= umaSemanaAtras;
        } else if (periodoFilter === 'mes') {
          const umMesAtras = new Date(hoje.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesPeriodo = dataAtendimento >= umMesAtras;
        }
      }

      return matchesSearch && matchesStatus && matchesTipo && matchesPeriodo;
    });
  }, [atendimentos, search, statusFilter, tipoFilter, periodoFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredAtendimentos.length / ITEMS_PER_PAGE);
  const paginatedAtendimentos = filteredAtendimentos.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleDelete = async (id: string) => {
    const atendimento = atendimentos.find(a => a.id === id);
    if (!atendimento) return;

    let shouldDelete = true;

    toast(
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-medium">Excluindo "{atendimento.nome_completo}"</p>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-secondary">
          <div className="h-full w-full animate-[shrink_5s_linear] bg-primary origin-right" />
        </div>
      </div>,
      {
        duration: 5000,
        action: {
          label: 'Desfazer',
          onClick: () => {
            shouldDelete = false;
            toast.success('Exclusão cancelada');
          }
        },
        onDismiss: () => {
          if (shouldDelete) {
            deleteAtendimento.mutate(id);
          }
        },
        onAutoClose: () => {
          if (shouldDelete) {
            deleteAtendimento.mutate(id);
          }
        }
      }
    );
  };

  const exportToExcel = () => {
    try {
      const data = filteredAtendimentos.map(a => ({
        'Nome': a.nome_completo,
        'CPF': a.cpf || '',
        'Telefone': a.telefone || '',
        'Bairro': a.bairro || '',
        'Cidade': a.cidade || '',
        'Serviço': a.tipo_servico,
        'Status': a.status,
        'Data Solicitação': formatDate(a.data_solicitacao),
        'Data Conclusão': a.data_conclusao ? formatDate(a.data_conclusao) : '',
        'Observações': a.observacoes || ''
      }));

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Atendimentos');
      XLSX.writeFile(wb, `atendimentos_${new Date().toISOString().split('T')[0]}.xlsx`);

      toast.success('Dados exportados para Excel com sucesso!');
    } catch (error) {
      toast.error('Erro ao exportar para Excel');
    }
  };

  const exportToPDF = () => {
    try {
      const doc = new jsPDF();

      doc.setFontSize(18);
      doc.text('Lista de Atendimentos', 14, 22);

      doc.setFontSize(10);
      doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 14, 30);
      doc.text(`Total: ${filteredAtendimentos.length} atendimentos`, 14, 36);

      autoTable(doc, {
        startY: 42,
        head: [['Nome', 'CPF', 'Serviço', 'Status', 'Data']],
        body: filteredAtendimentos.map(a => [
          a.nome_completo,
          a.cpf || '',
          a.tipo_servico,
          a.status,
          formatDate(a.data_solicitacao)
        ]),
        styles: { fontSize: 8 },
        headStyles: { fillColor: [6, 182, 212] }
      });

      doc.save(`atendimentos_${new Date().toISOString().split('T')[0]}.pdf`);

      toast.success('Dados exportados para PDF com sucesso!');
    } catch (error) {
      toast.error('Erro ao exportar para PDF');
    }
  };

  const convertExcelDate = (value: unknown): string => {
    if (!value) return '';

    // Se já estiver no formato YYYY-MM-DD, retorna
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return value;
    }

    // Se for número (serial date do Excel)
    if (typeof value === 'number') {
      const date = new Date((value - 25569) * 86400 * 1000);
      return date.toISOString().split('T')[0];
    }

    // Se for string de data em outros formatos, tenta converter
    if (typeof value === 'string') {
      // Remove espaços extras
      value = value.trim();

      // Tenta criar data a partir da string
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
    }

    return '';
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { raw: false });

        if (jsonData.length === 0) {
          toast.error('Arquivo vazio ou sem dados válidos');
          return;
        }

        // Initialize import progress
        setImporting(true);
        setImportProgress(0);
        setImportTotal(jsonData.length);
        setCancelImport(false);

        let imported = 0;
        let errors = 0;

        // Import each record
        for (let i = 0; i < jsonData.length; i++) {
          // Check if user cancelled
          if (cancelImport) {
            toast.warning(`Importação cancelada. ${imported} registros importados.`);
            break;
          }

          const row = jsonData[i];
          const getRowValue = (keys: string[], defaultVal = ''): string => {
            for (const key of keys) {
              if (row[key]) return String(row[key]);
            }
            return defaultVal;
          };

          try {
            const atendimentoData: AtendimentoFormData = {
              nome_completo: getRowValue(['Nome', 'nome_completo']),
              cpf: getRowValue(['CPF', 'cpf']),
              telefone: getRowValue(['Telefone', 'telefone']),
              data_nascimento: convertExcelDate(row['Data de Nascimento'] || row['data_nascimento']),
              cep: getRowValue(['CEP', 'cep']),
              rua: getRowValue(['Rua', 'rua']),
              numero: getRowValue(['Número', 'numero']),
              bairro: getRowValue(['Bairro', 'bairro']),
              complemento: getRowValue(['Complemento', 'complemento']),
              cidade: getRowValue(['Cidade', 'cidade']),
              estado: getRowValue(['Estado', 'estado']),
              tipo_servico: getRowValue(['Tipo de Serviço', 'Serviço', 'tipo_servico'], 'Outros') as AtendimentoFormData['tipo_servico'],
              status: getRowValue(['Status', 'status'], 'Pendente') as AtendimentoFormData['status'],
              data_solicitacao: convertExcelDate(row['Data Solicitação'] || row['data_solicitacao']) || new Date().toISOString().split('T')[0],
              observacoes: getRowValue(['Observações', 'observacoes'])
            };

            // Validate required fields
            if (!atendimentoData.nome_completo || !atendimentoData.tipo_servico) {
              errors++;
              setImportProgress(i + 1);
              continue;
            }

            await createAtendimento.mutateAsync(atendimentoData);
            imported++;
            setImportProgress(i + 1);
          } catch (error) {
            errors++;
            setImportProgress(i + 1);
            console.error('Error importing row:', error);
          }
        }

        setImporting(false);

        if (!cancelImport) {
          if (imported > 0 && errors === 0) {
            toast.success(`Importação concluída! ${imported} registro(s) importado(s) com sucesso.`);
          } else if (imported > 0 && errors > 0) {
            toast.success(`Importação concluída! ${imported} registro(s) importado(s). ${errors} com erro.`);
          } else {
            toast.error(`Nenhum registro importado. ${errors} registro(s) com erro.`);
          }
        }
      } catch (error) {
        setImporting(false);
        toast.error('Erro ao ler arquivo Excel');
        console.error('Import error:', error);
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const openDetails = (id: string) => {
    setSelectedId(id);
    setShowDetails(true);
  };

  return (
    <DashboardLayout>
      <div className="mb-8 animate-slide-up flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Atendimentos</h1>
          <p className="mt-1 text-muted-foreground">
            Gerencie todos os atendimentos cadastrados
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={handleImport}
            className="hidden"
            id="import-file"
          />
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => document.getElementById('import-file')?.click()}
          >
            <Upload className="h-4 w-4" />
            Importar
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 animate-slide-up rounded-xl border border-border bg-card p-4">
        <div className="grid gap-4 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, CPF ou bairro..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              {STATUS_ATENDIMENTO.map((status) => (
                <SelectItem key={status} value={status}>{status}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={tipoFilter} onValueChange={setTipoFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Tipo de Serviço" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              {TIPOS_SERVICO.map((tipo) => (
                <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={periodoFilter} onValueChange={setPeriodoFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todo o período</SelectItem>
              <SelectItem value="hoje">Hoje</SelectItem>
              <SelectItem value="semana">Última semana</SelectItem>
              <SelectItem value="mes">Último mês</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="animate-slide-up rounded-xl border border-border bg-card">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredAtendimentos.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">Nenhum atendimento encontrado</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Nome</th>
                    <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">CPF</th>
                    <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Serviço</th>
                    <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Data</th>
                    <th className="px-6 py-4 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedAtendimentos.map((a) => (
                    <tr key={a.id} className="group transition-colors hover:bg-muted/30">
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="font-medium text-foreground">{a.nome_completo}</span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="font-mono text-sm text-muted-foreground">{a.cpf}</span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="text-sm text-muted-foreground">{a.tipo_servico}</span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
                          statusConfig[a.status].className
                        )}>
                          {a.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="text-sm text-muted-foreground">{formatDate(a.data_solicitacao)}</span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDetails(a.id)}
                            className="h-8 w-8"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Link to={`/cadastro/${a.id}`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(a.id)}
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between border-t border-border px-6 py-4">
              <p className="text-sm text-muted-foreground">
                Mostrando {((currentPage - 1) * ITEMS_PER_PAGE) + 1} a {Math.min(currentPage * ITEMS_PER_PAGE, filteredAtendimentos.length)} de {filteredAtendimentos.length} resultados
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground">
                  Página {currentPage} de {totalPages || 1}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Details Modal */}
      <AtendimentoDetailsModal
        atendimentoId={selectedId}
        open={showDetails}
        onClose={() => setShowDetails(false)}
      />

      {/* Import Progress Dialog */}
      <Dialog open={importing} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Importando Dados</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progresso</span>
                <span className="font-medium text-foreground">
                  {importProgress} / {importTotal}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${(importProgress / importTotal) * 100}%` }}
                />
              </div>
              <p className="text-xs text-center text-muted-foreground">
                {Math.round((importProgress / importTotal) * 100)}% concluído
              </p>
            </div>
            <Button
              variant="destructive"
              className="w-full"
              onClick={() => setCancelImport(true)}
            >
              Cancelar Importação
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

function AtendimentoDetailsModal({ 
  atendimentoId, 
  open, 
  onClose 
}: { 
  atendimentoId: string | null; 
  open: boolean; 
  onClose: () => void;
}) {
  const { atendimento, historico, anexos, isLoading } = useAtendimentoDetails(atendimentoId);

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalhes do Atendimento</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : atendimento ? (
          <div className="space-y-6">
            {/* Info Grid */}
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">Nome</p>
                <p className="font-medium text-foreground">{atendimento.nome_completo}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">CPF</p>
                <p className="font-medium text-foreground">{atendimento.cpf}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Telefone</p>
                <p className="font-medium text-foreground">{atendimento.telefone || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Serviço</p>
                <p className="font-medium text-foreground">{atendimento.tipo_servico}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <span className={cn(
                  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
                  statusConfig[atendimento.status].className
                )}>
                  {atendimento.status}
                </span>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Data Solicitação</p>
                <p className="font-medium text-foreground">{formatDate(atendimento.data_solicitacao)}</p>
              </div>
            </div>

            {/* Address */}
            {atendimento.rua && (
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">Endereço</p>
                <p className="text-foreground">
                  {atendimento.rua}, {atendimento.numero}
                  {atendimento.complemento && ` - ${atendimento.complemento}`}
                  <br />
                  {atendimento.bairro} - {atendimento.cidade}/{atendimento.estado}
                  <br />
                  CEP: {atendimento.cep}
                </p>
              </div>
            )}

            {/* Observações */}
            {atendimento.observacoes && (
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">Observações</p>
                <p className="text-foreground">{atendimento.observacoes}</p>
              </div>
            )}

            {/* Timeline */}
            <div>
              <p className="mb-4 text-sm font-medium text-muted-foreground">Histórico</p>
              <div className="space-y-4">
                {historico.map((h) => (
                  <div key={h.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                        <Clock className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 w-px bg-border" />
                    </div>
                    <div className="flex-1 pb-4">
                      <p className="font-medium text-foreground">{h.acao}</p>
                      {h.descricao && <p className="text-sm text-muted-foreground">{h.descricao}</p>}
                      <p className="text-xs text-muted-foreground">{formatDateTime(h.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Anexos */}
            {anexos.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">Anexos</p>
                <div className="space-y-2">
                  {anexos.map((anexo) => (
                    <a
                      key={anexo.id}
                      href={anexo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-lg bg-secondary/50 p-3 transition-colors hover:bg-secondary"
                    >
                      <span className="text-sm text-foreground">{anexo.nome_arquivo}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-center text-muted-foreground">Atendimento não encontrado</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
