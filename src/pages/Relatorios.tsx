import { useState, useRef } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useEstatisticas, useAtendimentos, DuplicateCheckResult } from '@/hooks/useAtendimentos';
import { DonutChart } from '@/components/charts/DonutChart';
import { BarChartComponent } from '@/components/charts/BarChartComponent';
import { LineChartComponent } from '@/components/charts/LineChartComponent';
import { PolarChart } from '@/components/charts/PolarChart';
import { FileSpreadsheet, FileText, Download, Upload, Loader2, FileUp, X, AlertTriangle, CheckCircle2, Users } from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate } from '@/utils/validators';
import { importFile } from '@/utils/importers';

export default function Relatorios() {
  const { data: estatisticas, isLoading } = useEstatisticas();
  const { bulkImportAtendimentos, checkDuplicates } = useAtendimentos();
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [exporting, setExporting] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);

  // Estados para importação
  const [importing, setImporting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importPreview, setImportPreview] = useState<DuplicateCheckResult | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const filterByPeriod = () => {
    if (!estatisticas?.atendimentos) return [];

    return estatisticas.atendimentos.filter(a => {
      if (!dataInicio && !dataFim) return true;

      const data = new Date(a.data_solicitacao);
      const inicio = dataInicio ? new Date(dataInicio) : new Date(0);
      const fim = dataFim ? new Date(dataFim) : new Date();
      fim.setHours(23, 59, 59);

      return data >= inicio && data <= fim;
    });
  };

  const handleExport = (format: 'excel' | 'pdf' | 'json') => {
    setShowExportDialog(false);
    setExporting(true);

    try {
      if (format === 'excel') {
        exportToExcel();
      } else if (format === 'pdf') {
        exportToPDF();
      } else {
        exportBackup();
      }
    } finally {
      setExporting(false);
    }
  };

  const exportToExcel = () => {
    const filtered = filterByPeriod();
    const data = filtered.map(a => ({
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
    XLSX.writeFile(wb, `relatorio_atendimentos_${new Date().toISOString().split('T')[0]}.xlsx`);

    toast.success('Relatório Excel exportado com sucesso!');
  };

  const exportToPDF = () => {
    const filtered = filterByPeriod();
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('Relatório de Atendimentos', 14, 22);

    doc.setFontSize(10);
    doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 14, 30);

    if (dataInicio || dataFim) {
      doc.text(`Período: ${dataInicio || 'início'} a ${dataFim || 'hoje'}`, 14, 36);
    }

    autoTable(doc, {
      startY: 42,
      head: [['Nome', 'CPF', 'Serviço', 'Status', 'Data']],
      body: filtered.map(a => [
        a.nome_completo,
        a.cpf || '-',
        a.tipo_servico,
        a.status,
        formatDate(a.data_solicitacao)
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [6, 182, 212] }
    });

    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY || 42;
    doc.setFontSize(12);
    doc.text('Resumo', 14, finalY + 10);
    doc.setFontSize(10);
    doc.text(`Total: ${filtered.length}`, 14, finalY + 18);
    doc.text(`Pendentes: ${filtered.filter(a => a.status === 'Pendente').length}`, 14, finalY + 24);
    doc.text(`Em Andamento: ${filtered.filter(a => a.status === 'Em Andamento').length}`, 14, finalY + 30);
    doc.text(`Concluídos: ${filtered.filter(a => a.status === 'Concluído').length}`, 14, finalY + 36);

    doc.save(`relatorio_atendimentos_${new Date().toISOString().split('T')[0]}.pdf`);

    toast.success('Relatório PDF exportado com sucesso!');
  };

  const exportBackup = () => {
    if (!estatisticas?.atendimentos) return;

    const backup = {
      exportDate: new Date().toISOString(),
      atendimentos: estatisticas.atendimentos
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success('Backup exportado com sucesso!');
  };

  // Funções de importação
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setImportPreview(null);
    setShowPreview(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Analisa o arquivo e mostra preview com duplicados
  const handleAnalyzeFile = async () => {
    if (!selectedFile) {
      toast.error('Selecione um arquivo para importar');
      return;
    }

    setChecking(true);

    try {
      const importedData = await importFile(selectedFile);

      if (importedData.length === 0) {
        toast.error('Nenhum dado válido encontrado no arquivo');
        return;
      }

      // Verificar duplicados
      const result = await checkDuplicates(importedData);
      setImportPreview(result);
      setShowPreview(true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao analisar arquivo';
      toast.error(errorMessage);
    } finally {
      setChecking(false);
    }
  };

  // Importa apenas os registros novos (não duplicados)
  const handleImport = async () => {
    if (!importPreview || importPreview.novos.length === 0) {
      toast.error('Nenhum registro novo para importar');
      return;
    }

    setImporting(true);

    try {
      await bulkImportAtendimentos.mutateAsync(importPreview.novos);

      setImportDialogOpen(false);
      setSelectedFile(null);
      setImportPreview(null);
      setShowPreview(false);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao importar arquivo';
      toast.error(errorMessage);
    } finally {
      setImporting(false);
    }
  };

  // Chart data
  const statusChartData = estatisticas ? [
    { name: 'Pendentes', value: estatisticas.pendentes, color: 'hsl(38, 92%, 50%)' },
    { name: 'Em Andamento', value: estatisticas.emAndamento, color: 'hsl(187, 94%, 43%)' },
    { name: 'Concluídos', value: estatisticas.concluidos, color: 'hsl(142, 76%, 36%)' },
    { name: 'Cancelados', value: estatisticas.cancelados, color: 'hsl(240, 5%, 34%)' },
  ].filter(d => d.value > 0) : [];

  const servicosChartData = estatisticas?.porTipoServico
    ? Object.entries(estatisticas.porTipoServico).map(([name, value]) => ({ name, value }))
    : [];

  const evolucaoChartData = estatisticas?.evolucaoMensal
    ? Object.entries(estatisticas.evolucaoMensal).map(([name, value]) => ({ name, value }))
    : [];

  const bairroChartData = estatisticas?.porBairro
    ? Object.entries(estatisticas.porBairro)
        .map(([name, value]) => ({ name, value }))
        .slice(0, 8)
    : [];

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8 animate-slide-up">
        <h1 className="text-2xl font-bold text-foreground">Relatórios</h1>
        <p className="mt-1 text-muted-foreground">
          Visualize estatísticas, exporte relatórios e importe dados
        </p>
      </div>

      {/* Filters and Actions */}
      <div className="mb-8 animate-slide-up rounded-xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-2">
            <Label>Data Início</Label>
            <Input
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Data Fim</Label>
            <Input
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => setShowExportDialog(true)}
              disabled={exporting}
              variant="outline"
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Exportar
            </Button>

            {/* Import Dialog */}
            <Dialog open={importDialogOpen} onOpenChange={(open) => {
              setImportDialogOpen(open);
              if (!open) {
                setSelectedFile(null);
                setImportPreview(null);
                setShowPreview(false);
              }
            }}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-primary text-primary-foreground">
                  <Upload className="h-4 w-4" />
                  Importar Dados
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Importar Dados</DialogTitle>
                  <DialogDescription>
                    Importe atendimentos de arquivos Excel, CSV, JSON ou PDF
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  {/* Drag and Drop Area - Esconde quando mostra preview */}
                  {!showPreview && (
                    <>
                      <div
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        className={`relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
                          dragActive
                            ? 'border-primary bg-primary/10'
                            : 'border-border bg-secondary/50'
                        }`}
                      >
                        <FileUp className={`mb-4 h-12 w-12 ${dragActive ? 'text-primary' : 'text-muted-foreground'}`} />
                        <p className="mb-2 text-center text-sm font-medium text-foreground">
                          Arraste um arquivo aqui ou clique para selecionar
                        </p>
                        <p className="text-center text-xs text-muted-foreground">
                          Formatos suportados: Excel (.xlsx, .xls), CSV (.csv), JSON (.json), PDF (.pdf)
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".xlsx,.xls,.csv,.json,.pdf"
                          onChange={handleFileSelect}
                          className="absolute inset-0 cursor-pointer opacity-0"
                        />
                      </div>

                      {/* Selected File */}
                      {selectedFile && (
                        <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-4">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-primary" />
                            <div>
                              <p className="text-sm font-medium text-foreground">{selectedFile.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {(selectedFile.size / 1024).toFixed(2)} KB
                              </p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={clearSelectedFile}
                            className="h-8 w-8"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )}

                      {/* Import Instructions */}
                      <div className="rounded-lg bg-blue-500/10 p-4">
                        <p className="mb-2 text-sm font-medium text-blue-600 dark:text-blue-400">
                          Formato esperado:
                        </p>
                        <ul className="space-y-1 text-xs text-muted-foreground">
                          <li>• Campo obrigatório: Nome Completo</li>
                          <li>• Campos opcionais: CPF, Telefone, CEP, Endereço, Serviço, Status, etc.</li>
                          <li>• Duplicados são detectados por Nome + Data de Nascimento</li>
                          <li>• Datas no formato DD/MM/YYYY ou YYYY-MM-DD</li>
                        </ul>
                      </div>
                    </>
                  )}

                  {/* Preview com Duplicados */}
                  {showPreview && importPreview && (
                    <div className="space-y-4">
                      {/* Resumo */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-lg bg-green-500/10 p-4 border border-green-500/20">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                            <span className="font-medium text-green-600">Novos</span>
                          </div>
                          <p className="text-2xl font-bold text-green-600">{importPreview.novos.length}</p>
                          <p className="text-xs text-muted-foreground">Serão importados</p>
                        </div>
                        <div className="rounded-lg bg-amber-500/10 p-4 border border-amber-500/20">
                          <div className="flex items-center gap-2 mb-2">
                            <AlertTriangle className="h-5 w-5 text-amber-600" />
                            <span className="font-medium text-amber-600">Duplicados</span>
                          </div>
                          <p className="text-2xl font-bold text-amber-600">{importPreview.duplicados.length}</p>
                          <p className="text-xs text-muted-foreground">Serão ignorados</p>
                        </div>
                      </div>

                      {/* Lista de Novos */}
                      {importPreview.novos.length > 0 && (
                        <div className="rounded-lg border border-border p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <Users className="h-4 w-4 text-green-600" />
                            <span className="font-medium text-sm">Registros Novos ({importPreview.novos.length})</span>
                          </div>
                          <div className="max-h-32 overflow-y-auto space-y-1">
                            {importPreview.novos.slice(0, 10).map((item, idx) => (
                              <div key={idx} className="text-xs text-muted-foreground py-1 border-b border-border/50 last:border-0">
                                {item.nome_completo} {item.data_nascimento && `- ${formatDate(item.data_nascimento)}`}
                              </div>
                            ))}
                            {importPreview.novos.length > 10 && (
                              <p className="text-xs text-muted-foreground pt-2">
                                ... e mais {importPreview.novos.length - 10} registros
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Lista de Duplicados */}
                      {importPreview.duplicados.length > 0 && (
                        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <AlertTriangle className="h-4 w-4 text-amber-600" />
                            <span className="font-medium text-sm text-amber-600">Duplicados Encontrados ({importPreview.duplicados.length})</span>
                          </div>
                          <p className="text-xs text-muted-foreground mb-3">
                            Esses registros já existem no sistema (mesmo nome + data de nascimento) e serão ignorados:
                          </p>
                          <div className="max-h-32 overflow-y-auto space-y-1">
                            {importPreview.duplicados.slice(0, 10).map((item, idx) => (
                              <div key={idx} className="text-xs text-amber-700 dark:text-amber-400 py-1 border-b border-amber-500/20 last:border-0">
                                {item.importado.nome_completo} {item.importado.data_nascimento && `- ${formatDate(item.importado.data_nascimento)}`}
                              </div>
                            ))}
                            {importPreview.duplicados.length > 10 && (
                              <p className="text-xs text-muted-foreground pt-2">
                                ... e mais {importPreview.duplicados.length - 10} duplicados
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Botão para voltar */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setShowPreview(false);
                          setImportPreview(null);
                        }}
                        className="text-xs"
                      >
                        Selecionar outro arquivo
                      </Button>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setImportDialogOpen(false);
                        setSelectedFile(null);
                        setImportPreview(null);
                        setShowPreview(false);
                      }}
                      disabled={importing || checking}
                    >
                      Cancelar
                    </Button>

                    {!showPreview ? (
                      <Button
                        onClick={handleAnalyzeFile}
                        disabled={!selectedFile || checking}
                        className="gap-2"
                      >
                        {checking && <Loader2 className="h-4 w-4 animate-spin" />}
                        Analisar Arquivo
                      </Button>
                    ) : (
                      <Button
                        onClick={handleImport}
                        disabled={!importPreview || importPreview.novos.length === 0 || importing}
                        className="gap-2"
                      >
                        {importing && <Loader2 className="h-4 w-4 animate-spin" />}
                        Importar {importPreview?.novos.length || 0} Novos
                      </Button>
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="mb-8 grid gap-4 animate-slide-up md:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="text-3xl font-bold text-foreground">{estatisticas?.total || 0}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Pendentes</p>
          <p className="text-3xl font-bold text-warning">{estatisticas?.pendentes || 0}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Em Andamento</p>
          <p className="text-3xl font-bold text-primary">{estatisticas?.emAndamento || 0}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Concluídos</p>
          <p className="text-3xl font-bold text-success">{estatisticas?.concluidos || 0}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 animate-slide-up md:grid-cols-2">
        <DonutChart
          data={statusChartData}
          title="Status dos Atendimentos"
          subtitle="Distribuição por status"
        />
        <BarChartComponent
          data={servicosChartData}
          title="Serviços Mais Solicitados"
          subtitle="Por tipo de serviço"
        />
        <LineChartComponent
          data={evolucaoChartData}
          title="Evolução Mensal"
          subtitle="Atendimentos por mês"
        />
        <PolarChart
          data={bairroChartData}
          title="Distribuição por Bairro"
          subtitle="Atendimentos por região"
        />
      </div>

      {/* Export Dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Escolha o formato de exportação</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-4">
            <Button
              onClick={() => handleExport('excel')}
              variant="outline"
              className="gap-2 justify-start"
            >
              <FileSpreadsheet className="h-5 w-5 text-green-500" />
              <div className="text-left">
                <p className="font-medium">Excel (.xlsx)</p>
                <p className="text-xs text-muted-foreground">Ideal para análise em planilhas</p>
              </div>
            </Button>
            <Button
              onClick={() => handleExport('pdf')}
              variant="outline"
              className="gap-2 justify-start"
            >
              <FileText className="h-5 w-5 text-red-500" />
              <div className="text-left">
                <p className="font-medium">PDF (.pdf)</p>
                <p className="text-xs text-muted-foreground">Documento formatado para impressão</p>
              </div>
            </Button>
            <Button
              onClick={() => handleExport('json')}
              variant="outline"
              className="gap-2 justify-start"
            >
              <Download className="h-5 w-5 text-primary" />
              <div className="text-left">
                <p className="font-medium">Backup JSON (.json)</p>
                <p className="text-xs text-muted-foreground">Backup completo dos dados</p>
              </div>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
