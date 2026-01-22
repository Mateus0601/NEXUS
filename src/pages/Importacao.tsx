import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Upload, FileText, Loader2, CheckCircle2, AlertCircle, Download } from 'lucide-react';
import { useAtendimentos } from '@/hooks/useAtendimentos';
import { AtendimentoFormData } from '@/types/atendimento';
import * as XLSX from 'xlsx';

interface ImportPreview {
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
  status?: 'success' | 'error' | 'warning';
  error?: string;
}

export default function Importacao() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [preview, setPreview] = useState<ImportPreview[]>([]);
  const { createAtendimento } = useAtendimentos();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setPreview([]);
    }
  };

  const processExcelFile = async (file: File): Promise<ImportPreview[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          const parsed: ImportPreview[] = jsonData.map((row: Record<string, unknown>) => {
            const getString = (keys: string[]): string => {
              for (const key of keys) {
                if (row[key]) return String(row[key]);
              }
              return '';
            };

            const item: ImportPreview = {
              nome_completo: getString(['Nome', 'nome_completo', 'NOME']),
              cpf: getString(['CPF', 'cpf']),
              data_nascimento: getString(['Data de Nascimento', 'data_nascimento', 'DATA_NASCIMENTO']),
              telefone: getString(['Telefone', 'telefone', 'TELEFONE', 'WhatsApp']),
              cep: getString(['CEP', 'cep']),
              rua: getString(['Rua', 'rua', 'Logradouro', 'logradouro']),
              numero: getString(['Número', 'numero', 'NUMERO']),
              bairro: getString(['Bairro', 'bairro', 'BAIRRO']),
              complemento: getString(['Complemento', 'complemento']),
              cidade: getString(['Cidade', 'cidade', 'CIDADE']),
              estado: getString(['Estado', 'estado', 'UF', 'uf']),
              status: 'success'
            };

            // Validação
            if (!item.nome_completo) {
              item.status = 'error';
              item.error = 'Nome obrigatório';
            }

            return item;
          });

          resolve(parsed);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
      reader.readAsArrayBuffer(file);
    });
  };

  const processPDFFile = async (file: File): Promise<ImportPreview[]> => {
    // Para PDFs, vamos usar uma abordagem simples:
    // O usuário converte PDF -> Excel primeiro
    toast.error('PDFs ainda não suportados. Converta para Excel (.xlsx) primeiro.');
    return [];
  };

  const handlePreview = async () => {
    if (!file) {
      toast.error('Selecione um arquivo');
      return;
    }

    setLoading(true);

    try {
      let data: ImportPreview[] = [];

      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        data = await processExcelFile(file);
      } else if (file.name.endsWith('.pdf')) {
        data = await processPDFFile(file);
      } else {
        toast.error('Formato não suportado. Use Excel (.xlsx) ou PDF');
        setLoading(false);
        return;
      }

      setPreview(data);
      toast.success(`${data.length} registros encontrados`);
    } catch (error) {
      console.error('Error processing file:', error);
      toast.error('Erro ao processar arquivo');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (preview.length === 0) {
      toast.error('Nenhum dado para importar');
      return;
    }

    setImporting(true);
    let successCount = 0;
    let errorCount = 0;

    try {
      for (const item of preview) {
        if (item.status === 'error') {
          errorCount++;
          continue;
        }

        try {
          const formData: AtendimentoFormData = {
            nome_completo: item.nome_completo,
            cpf: item.cpf,
            data_nascimento: item.data_nascimento,
            telefone: item.telefone,
            cep: item.cep,
            rua: item.rua,
            numero: item.numero,
            bairro: item.bairro,
            complemento: item.complemento,
            cidade: item.cidade,
            estado: item.estado,
            tipo_servico: 'Outros',
            status: 'Pendente'
          };

          await createAtendimento.mutateAsync(formData);
          successCount++;
        } catch (error) {
          console.error('Error importing record:', error);
          errorCount++;
        }
      }

      toast.success(`Importação concluída! ${successCount} sucesso, ${errorCount} erros`);

      // Limpar após importação bem-sucedida
      if (successCount > 0) {
        setFile(null);
        setPreview([]);
      }
    } catch (error) {
      toast.error('Erro durante importação');
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    const template = [
      {
        'Nome': 'João da Silva',
        'CPF': '000.000.000-00',
        'Data de Nascimento': '1990-01-15',
        'Telefone': '(31) 99999-9999',
        'CEP': '30000-000',
        'Rua': 'Rua Exemplo',
        'Número': '123',
        'Bairro': 'Centro',
        'Complemento': 'Apto 101',
        'Cidade': 'Belo Horizonte',
        'Estado': 'MG'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Moradores');
    XLSX.writeFile(wb, 'modelo_importacao_nexus.xlsx');

    toast.success('Modelo baixado! Preencha e importe.');
  };

  const validRecords = preview.filter(p => p.status !== 'error').length;
  const errorRecords = preview.filter(p => p.status === 'error').length;

  return (
    <DashboardLayout>
      <div className="mb-8 animate-slide-up">
        <h1 className="text-2xl font-bold text-foreground">Importação de Dados</h1>
        <p className="mt-1 text-muted-foreground">
          Importe cadastros em lote a partir de arquivos Excel
        </p>
      </div>

      <div className="grid gap-6 animate-slide-up">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle>1. Selecionar Arquivo</CardTitle>
            <CardDescription>
              Escolha um arquivo Excel (.xlsx) com os dados dos moradores
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="file-upload" className="cursor-pointer">
                <div className="flex items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary/50 hover:bg-secondary/50">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {file ? file.name : 'Clique para selecionar arquivo'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Excel (.xlsx) ou PDF
                    </p>
                  </div>
                </div>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".xlsx,.xls,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </Label>
            </div>

            <div className="flex gap-2">
              <Button onClick={downloadTemplate} variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                Baixar Modelo
              </Button>
              <Button onClick={handlePreview} disabled={!file || loading} className="gap-2">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4" />
                    Visualizar
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Preview Section */}
        {preview.length > 0 && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>2. Preview dos Dados</CardTitle>
                <CardDescription>
                  Revise os dados antes de importar ({validRecords} válidos, {errorRecords} com erro)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="max-h-96 overflow-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-secondary">
                      <tr>
                        <th className="p-2 text-left">Status</th>
                        <th className="p-2 text-left">Nome</th>
                        <th className="p-2 text-left">CPF</th>
                        <th className="p-2 text-left">Telefone</th>
                        <th className="p-2 text-left">Bairro</th>
                        <th className="p-2 text-left">Cidade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.slice(0, 100).map((item, index) => (
                        <tr key={index} className="border-b border-border">
                          <td className="p-2">
                            {item.status === 'error' ? (
                              <AlertCircle className="h-4 w-4 text-destructive" title={item.error} />
                            ) : (
                              <CheckCircle2 className="h-4 w-4 text-success" />
                            )}
                          </td>
                          <td className="p-2">{item.nome_completo}</td>
                          <td className="p-2">{item.cpf || '-'}</td>
                          <td className="p-2">{item.telefone || '-'}</td>
                          <td className="p-2">{item.bairro || '-'}</td>
                          <td className="p-2">{item.cidade || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {preview.length > 100 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Mostrando 100 de {preview.length} registros
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>3. Confirmar Importação</CardTitle>
                <CardDescription>
                  Os dados serão adicionados ao banco de dados
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleImport}
                  disabled={importing || validRecords === 0}
                  size="lg"
                  className="w-full gap-2"
                >
                  {importing ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Importando {validRecords} registros...
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5" />
                      Importar {validRecords} Cadastros
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
