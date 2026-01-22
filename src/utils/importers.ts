import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';
import { AtendimentoFormData, TipoServico, StatusAtendimento } from '@/types/atendimento';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface ImportedData {
  Nome?: string;
  'Nome Completo'?: string;
  nome_completo?: string;
  CPF?: string;
  cpf?: string;
  Telefone?: string;
  telefone?: string;
  'Data Nascimento'?: string;
  'Data de Nascimento'?: string;
  data_nascimento?: string;
  CEP?: string;
  cep?: string;
  Rua?: string;
  rua?: string;
  Endereço?: string;
  endereco?: string;
  Número?: string;
  numero?: string;
  Bairro?: string;
  bairro?: string;
  Complemento?: string;
  complemento?: string;
  Cidade?: string;
  cidade?: string;
  Estado?: string;
  estado?: string;
  Serviço?: string;
  'Tipo Serviço'?: string;
  'Tipo de Serviço'?: string;
  tipo_servico?: string;
  Status?: string;
  'Status Atual'?: string;
  Situação?: string;
  status?: string;
  'Data Solicitação'?: string;
  'Data da Solicitação'?: string;
  data_solicitacao?: string;
  'Data Conclusão'?: string;
  'Data de Conclusão'?: string;
  data_conclusao?: string;
  Observações?: string;
  observacoes?: string;
  Descrição?: string;
  descricao?: string;
}

// Normalize field names
function normalizeData(record: ImportedData): Partial<AtendimentoFormData> {
  const getValue = (field: keyof ImportedData, ...aliases: (keyof ImportedData)[]): string => {
    const value = record[field] || aliases.reduce((acc, alias) => acc || record[alias], '');
    return value?.toString().trim() || '';
  };

  const tipoServico = mapTipoServico(getValue('tipo_servico', 'Serviço', 'Tipo Serviço', 'Tipo de Serviço'));
  const status = mapStatus(getValue('status', 'Status', 'Status Atual', 'Situação'));

  return {
    nome_completo: getValue('nome_completo', 'Nome Completo', 'Nome'),
    cpf: getValue('cpf', 'CPF') || undefined,
    telefone: getValue('telefone', 'Telefone') || undefined,
    data_nascimento: formatDateForDB(getValue('data_nascimento', 'Data Nascimento', 'Data de Nascimento')) || undefined,
    cep: getValue('cep', 'CEP') || undefined,
    rua: getValue('rua', 'Rua', 'Endereço', 'endereco') || undefined,
    numero: getValue('numero', 'Número') || undefined,
    bairro: getValue('bairro', 'Bairro') || undefined,
    complemento: getValue('complemento', 'Complemento') || undefined,
    cidade: getValue('cidade', 'Cidade') || undefined,
    estado: getValue('estado', 'Estado') || undefined,
    tipo_servico: tipoServico,
    status: status,
    data_solicitacao: formatDateForDB(getValue('data_solicitacao', 'Data Solicitação', 'Data da Solicitação')) || new Date().toISOString().split('T')[0],
    data_conclusao: formatDateForDB(getValue('data_conclusao', 'Data Conclusão', 'Data de Conclusão')) || undefined,
    observacoes: getValue('observacoes', 'Observações', 'Descrição', 'descricao') || undefined
  };
}

// Map status from different sources (SAGA, etc.)
function mapStatus(status: string): StatusAtendimento {
  const statusLower = status.toLowerCase().trim();

  // Mapeamento de status do SAGA e outros sistemas
  const statusMap: Record<string, StatusAtendimento> = {
    'pendente': 'Pendente',
    'novo': 'Pendente',
    'aberto': 'Pendente',
    'em andamento': 'Em Andamento',
    'em análise': 'Em Andamento',
    'em analise': 'Em Andamento',
    'processando': 'Em Andamento',
    'concluído': 'Concluído',
    'concluido': 'Concluído',
    'deferido': 'Concluído',
    'finalizado': 'Concluído',
    'resolvido': 'Concluído',
    'cancelado': 'Cancelado',
    'indeferido': 'Cancelado',
    'arquivado': 'Cancelado',
  };

  return statusMap[statusLower] || 'Pendente';
}

// Map tipo de serviço
function mapTipoServico(tipo: string): TipoServico {
  const tipoLower = tipo.toLowerCase().trim();

  const tipoMap: Record<string, TipoServico> = {
    'tapa-buraco': 'Tapa-Buraco',
    'tapa buraco': 'Tapa-Buraco',
    'buraco': 'Tapa-Buraco',
    'poda de árvore': 'Poda de árvore',
    'poda de arvore': 'Poda de árvore',
    'poda': 'Poda de árvore',
    'corte de árvore': 'Corte de árvore',
    'corte de arvore': 'Corte de árvore',
    'corte': 'Corte de árvore',
    'vazamento de água': 'Vazamento de água',
    'vazamento de agua': 'Vazamento de água',
    'vazamento água': 'Vazamento de água',
    'vazamento de esgoto': 'Vazamento de esgoto',
    'esgoto': 'Vazamento de esgoto',
    'iluminação pública': 'Iluminação pública',
    'iluminacao publica': 'Iluminação pública',
    'iluminação': 'Iluminação pública',
    'luz': 'Iluminação pública',
    'limpeza do bueiro': 'Limpeza do bueiro',
    'limpeza bueiro': 'Limpeza do bueiro',
    'manutenção do bueiro': 'Manutenção do bueiro',
    'manutencao do bueiro': 'Manutenção do bueiro',
    'bueiro': 'Limpeza do bueiro',
    'capina e roçada': 'Capina e roçada',
    'capina e rocada': 'Capina e roçada',
    'capina': 'Capina e roçada',
    'roçada': 'Capina e roçada',
    'sinalização viária': 'Sinalização viária',
    'sinalizacao viaria': 'Sinalização viária',
    'sinalização': 'Sinalização viária',
    'recapeamento': 'Recapeamento',
    'certidão de nascimento': 'Certidão de nascimento',
    'certidao de nascimento': 'Certidão de nascimento',
    'nascimento': 'Certidão de nascimento',
    'certidão de casamento': 'Certidão de casamento',
    'certidao de casamento': 'Certidão de casamento',
    'casamento': 'Certidão de casamento',
    'carteira de identidade': 'Carteira de identidade',
    'identidade': 'Carteira de identidade',
    'rg': 'Carteira de identidade',
  };

  return tipoMap[tipoLower] || 'Outros';
}

// Convert Brazilian date format (DD/MM/YYYY) to database format (YYYY-MM-DD)
function formatDateForDB(dateStr: string): string {
  if (!dateStr) return '';

  // Check if already in YYYY-MM-DD format
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr;
  }

  // Convert DD/MM/YYYY to YYYY-MM-DD
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split('/');
    return `${year}-${month}-${day}`;
  }

  // Convert D/M/YYYY to YYYY-MM-DD
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  return '';
}

// Validate required fields (only nome_completo is required now)
function validateRecord(record: Partial<AtendimentoFormData>): boolean {
  return !!(record.nome_completo && record.nome_completo.trim().length > 0);
}

// Process Excel file
export async function processExcelFile(file: File): Promise<AtendimentoFormData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as ImportedData[];

        const normalized = jsonData
          .map(normalizeData)
          .filter(validateRecord) as AtendimentoFormData[];

        if (normalized.length === 0) {
          reject(new Error('Nenhum registro válido encontrado no arquivo'));
          return;
        }

        resolve(normalized);
      } catch (error) {
        reject(new Error('Erro ao processar arquivo Excel'));
      }
    };

    reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
    reader.readAsArrayBuffer(file);
  });
}

// Process CSV file
export async function processCSVFile(file: File): Promise<AtendimentoFormData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const workbook = XLSX.read(text, { type: 'string' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as ImportedData[];

        const normalized = jsonData
          .map(normalizeData)
          .filter(validateRecord) as AtendimentoFormData[];

        if (normalized.length === 0) {
          reject(new Error('Nenhum registro válido encontrado no arquivo'));
          return;
        }

        resolve(normalized);
      } catch (error) {
        reject(new Error('Erro ao processar arquivo CSV'));
      }
    };

    reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
    reader.readAsText(file);
  });
}

// Process JSON file
export async function processJSONFile(file: File): Promise<AtendimentoFormData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const jsonData = JSON.parse(text);

        // Handle different JSON structures
        let records: ImportedData[] = [];
        if (Array.isArray(jsonData)) {
          records = jsonData;
        } else if (jsonData.atendimentos && Array.isArray(jsonData.atendimentos)) {
          records = jsonData.atendimentos;
        } else if (jsonData.data && Array.isArray(jsonData.data)) {
          records = jsonData.data;
        } else {
          reject(new Error('Formato JSON inválido. Esperado um array ou objeto com propriedade "atendimentos" ou "data"'));
          return;
        }

        const normalized = records
          .map(normalizeData)
          .filter(validateRecord) as AtendimentoFormData[];

        if (normalized.length === 0) {
          reject(new Error('Nenhum registro válido encontrado no arquivo'));
          return;
        }

        resolve(normalized);
      } catch (error) {
        reject(new Error('Erro ao processar arquivo JSON. Verifique se o formato está correto.'));
      }
    };

    reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
    reader.readAsText(file);
  });
}

// Process PDF file
export async function processPDFFile(file: File): Promise<AtendimentoFormData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        let fullText = '';

        // Extract text from all pages
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: { str?: string }) => item.str || '')
            .join(' ');
          fullText += pageText + '\n';
        }

        // Try SAGA format first (Cidadão:, Nascimento - Dia:, etc.)
        let records = tryParseSagaFormat(fullText);

        // Try to parse as table (detect columns by consistent spacing)
        if (records.length === 0) {
          records = tryParseAsTable(fullText);
        }

        // If table parsing fails, try to parse as generic form fields
        if (records.length === 0) {
          records = tryParseAsFormFields(fullText);
        }

        const normalized = records
          .map(normalizeData)
          .filter(validateRecord) as AtendimentoFormData[];

        if (normalized.length === 0) {
          reject(new Error('Nenhum registro válido encontrado no PDF. Verifique se o arquivo contém dados em formato de tabela ou campos identificados (Cidadão:, Nome:, etc.)'));
          return;
        }

        resolve(normalized);
      } catch (error) {
        console.error('PDF processing error:', error);
        reject(new Error('Erro ao processar arquivo PDF. Verifique se o arquivo não está corrompido ou protegido.'));
      }
    };

    reader.onerror = () => reject(new Error('Erro ao ler arquivo PDF'));
    reader.readAsArrayBuffer(file);
  });
}

// Parse SAGA format: "Cidadão: NOME", "Nascimento - Dia: X Mês: Y Ano: Z", etc.
function tryParseSagaFormat(text: string): ImportedData[] {
  // Check if this looks like a SAGA document
  if (!text.includes('Cidadão:') && !text.includes('Cidadao:')) {
    return [];
  }

  const records: ImportedData[] = [];

  // Split by "Cidadão:" to separate each record
  const sections = text.split(/Cidad[ãa]o:\s*/i);

  for (const section of sections) {
    if (section.trim().length < 5) continue;

    const record: ImportedData = {};

    // Extract name (everything before the next field)
    const nameMatch = section.match(/^([A-ZÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ\s]+?)(?=\s*(?:Nascimento|Bairro|CEP|Telefone|$))/i);
    if (nameMatch) {
      record.Nome = nameMatch[1].trim();
    }

    // Extract birth date in SAGA format: "Nascimento - Dia: X Mês: Y Ano: Z"
    const birthMatch = section.match(/Nascimento\s*-?\s*Dia:\s*(\d{1,2})\s*M[êe]s:\s*(\d{1,2})\s*Ano:\s*(\d{4})/i);
    if (birthMatch) {
      const day = birthMatch[1].padStart(2, '0');
      const month = birthMatch[2].padStart(2, '0');
      const year = birthMatch[3];
      record['Data Nascimento'] = `${year}-${month}-${day}`;
    }

    // Extract bairro
    const bairroMatch = section.match(/Bairro:\s*([A-ZÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ\s\-]+?)(?=\s*(?:CEP|Telefone|Cidad[ãa]o|$))/i);
    if (bairroMatch) {
      record.Bairro = bairroMatch[1].trim();
    }

    // Extract CEP (handles format with dots: 31.260-530)
    const cepMatch = section.match(/CEP:\s*([\d.\-]+)/i);
    if (cepMatch) {
      // Remove dots, keep only numbers and hyphen
      record.CEP = cepMatch[1].replace(/\./g, '');
    }

    // Extract telefone
    const telMatch = section.match(/Telefone:\s*([\d\s\-()]+)/i);
    if (telMatch) {
      record.Telefone = telMatch[1].trim();
    }

    // Only add if we found a name
    if (record.Nome && record.Nome.length > 2) {
      records.push(record);
    }
  }

  return records;
}

// Try to parse PDF text as a table with headers
function tryParseAsTable(text: string): ImportedData[] {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);

  if (lines.length < 2) return [];

  // Common header patterns to detect
  const headerPatterns = [
    /nome/i, /cpf/i, /telefone/i, /bairro/i, /status/i, /servi[çc]o/i, /data/i
  ];

  // Find the header line
  let headerIndex = -1;
  for (let i = 0; i < Math.min(10, lines.length); i++) {
    const matchCount = headerPatterns.filter(pattern => pattern.test(lines[i])).length;
    if (matchCount >= 2) {
      headerIndex = i;
      break;
    }
  }

  if (headerIndex === -1) return [];

  // Split header into columns (by multiple spaces or tabs)
  const headerLine = lines[headerIndex];
  const headers = headerLine.split(/\s{2,}|\t/).map(h => h.trim()).filter(h => h.length > 0);

  if (headers.length < 2) return [];

  const records: ImportedData[] = [];

  // Process data lines
  for (let i = headerIndex + 1; i < lines.length; i++) {
    const line = lines[i];

    // Skip empty lines or lines that look like headers/footers
    if (line.length < 5 || /^(página|page|total|rodapé)/i.test(line)) continue;

    // Split line into values
    const values = line.split(/\s{2,}|\t/).map(v => v.trim()).filter(v => v.length > 0);

    if (values.length >= 2) {
      const record: ImportedData = {};

      headers.forEach((header, index) => {
        if (values[index]) {
          // Map common header variations
          const headerKey = mapHeaderToKey(header);
          if (headerKey) {
            (record as Record<string, string>)[headerKey] = values[index];
          }
        }
      });

      if (Object.keys(record).length > 0) {
        records.push(record);
      }
    }
  }

  return records;
}

// Map PDF header text to ImportedData keys
function mapHeaderToKey(header: string): string | null {
  const headerLower = header.toLowerCase().trim();

  const mappings: Record<string, string> = {
    'nome': 'Nome',
    'nome completo': 'Nome Completo',
    'cpf': 'CPF',
    'telefone': 'Telefone',
    'celular': 'Telefone',
    'data nascimento': 'Data Nascimento',
    'data de nascimento': 'Data de Nascimento',
    'nascimento': 'Data Nascimento',
    'cep': 'CEP',
    'rua': 'Rua',
    'endereço': 'Endereço',
    'endereco': 'Endereço',
    'logradouro': 'Rua',
    'número': 'Número',
    'numero': 'Número',
    'nº': 'Número',
    'bairro': 'Bairro',
    'complemento': 'Complemento',
    'cidade': 'Cidade',
    'estado': 'Estado',
    'uf': 'Estado',
    'serviço': 'Serviço',
    'servico': 'Serviço',
    'tipo serviço': 'Tipo Serviço',
    'tipo de serviço': 'Tipo de Serviço',
    'tipo': 'Tipo Serviço',
    'status': 'Status',
    'situação': 'Situação',
    'situacao': 'Situação',
    'data solicitação': 'Data Solicitação',
    'data solicitacao': 'Data Solicitação',
    'solicitação': 'Data Solicitação',
    'data conclusão': 'Data Conclusão',
    'data conclusao': 'Data Conclusão',
    'conclusão': 'Data Conclusão',
    'observações': 'Observações',
    'observacoes': 'Observações',
    'obs': 'Observações',
    'descrição': 'Descrição',
    'descricao': 'Descrição',
  };

  return mappings[headerLower] || null;
}

// Try to parse PDF text as form fields (Nome: João, CPF: 123...)
function tryParseAsFormFields(text: string): ImportedData[] {
  const records: ImportedData[] = [];

  // Patterns to detect field: value format
  const fieldPatterns: { pattern: RegExp; key: keyof ImportedData }[] = [
    { pattern: /nome(?:\s*completo)?[:\s]+([^\n,;]+)/gi, key: 'Nome' },
    { pattern: /cpf[:\s]+([0-9.\-\s]+)/gi, key: 'CPF' },
    { pattern: /telefone[:\s]+([0-9()\-\s]+)/gi, key: 'Telefone' },
    { pattern: /celular[:\s]+([0-9()\-\s]+)/gi, key: 'Telefone' },
    { pattern: /data\s*(?:de\s*)?nascimento[:\s]+([0-9\/\-]+)/gi, key: 'Data Nascimento' },
    { pattern: /cep[:\s]+([0-9\-]+)/gi, key: 'CEP' },
    { pattern: /(?:rua|endere[çc]o|logradouro)[:\s]+([^\n,;]+)/gi, key: 'Rua' },
    { pattern: /n[úu]mero[:\s]+([^\n,;]+)/gi, key: 'Número' },
    { pattern: /bairro[:\s]+([^\n,;]+)/gi, key: 'Bairro' },
    { pattern: /cidade[:\s]+([^\n,;]+)/gi, key: 'Cidade' },
    { pattern: /(?:estado|uf)[:\s]+([^\n,;]+)/gi, key: 'Estado' },
    { pattern: /(?:tipo\s*(?:de\s*)?)?servi[çc]o[:\s]+([^\n,;]+)/gi, key: 'Serviço' },
    { pattern: /status[:\s]+([^\n,;]+)/gi, key: 'Status' },
    { pattern: /situa[çc][ãa]o[:\s]+([^\n,;]+)/gi, key: 'Situação' },
    { pattern: /observa[çc][õo]es[:\s]+([^\n,;]+)/gi, key: 'Observações' },
  ];

  // Try to find multiple records by splitting on common separators
  const possibleRecords = text.split(/(?:---+|===+|_{3,}|\*{3,}|registro\s*\d*[:\s]*)/i);

  for (const section of possibleRecords) {
    if (section.trim().length < 10) continue;

    const record: ImportedData = {};

    for (const { pattern, key } of fieldPatterns) {
      // Reset regex lastIndex
      pattern.lastIndex = 0;
      const match = pattern.exec(section);
      if (match && match[1]) {
        (record as Record<string, string>)[key] = match[1].trim();
      }
    }

    // Only add if we found at least a name
    if (record.Nome || record['Nome Completo']) {
      records.push(record);
    }
  }

  // If no records found with separators, treat whole text as single record
  if (records.length === 0) {
    const record: ImportedData = {};

    for (const { pattern, key } of fieldPatterns) {
      pattern.lastIndex = 0;
      const match = pattern.exec(text);
      if (match && match[1]) {
        (record as Record<string, string>)[key] = match[1].trim();
      }
    }

    if (record.Nome || record['Nome Completo']) {
      records.push(record);
    }
  }

  return records;
}

// Main import function
export async function importFile(file: File): Promise<AtendimentoFormData[]> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  switch (extension) {
    case 'xlsx':
    case 'xls':
      return processExcelFile(file);

    case 'csv':
      return processCSVFile(file);

    case 'json':
      return processJSONFile(file);

    case 'pdf':
      return processPDFFile(file);

    default:
      throw new Error(`Formato de arquivo não suportado: ${extension}. Use Excel, CSV, JSON ou PDF.`);
  }
}
