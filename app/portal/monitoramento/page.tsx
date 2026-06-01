'use client';

import { useState } from 'react';
import {
  Pause,
  Play,
  Trash2,
  Upload,
  Search,
  X,
  FileText,
  Calendar,
  Activity,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Download,
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Timeline } from '@/components/ui/timeline';
import { EmptyState } from '@/components/ui/empty-state';

type StatusMon = 'ativo' | 'pausado' | 'encerrado';

interface ProcessoMonitorado {
  id: string;
  cnj: string;
  tribunal: string;
  status: StatusMon;
  ativado_em: Date;
  total_andamentos: number;
  ultimo_andamento_em: Date;
  ultimo_andamento_tipo: string;
  origem: 'caixa-entrada' | 'documentos' | 'upload';
}

interface Andamento {
  id: string;
  data: Date;
  tipo: string;
  descricao: string;
  fonte: string;
  tem_documento: boolean;
}

const MOCK_PROCESSOS: ProcessoMonitorado[] = [
  {
    id: 'm-001',
    cnj: '0001234-56.2024.8.26.0100',
    tribunal: 'TJ-SP',
    status: 'ativo',
    ativado_em: new Date(Date.now() - 30 * 24 * 3600 * 1000),
    total_andamentos: 14,
    ultimo_andamento_em: new Date(Date.now() - 2 * 3600 * 1000),
    ultimo_andamento_tipo: 'Intimação',
    origem: 'caixa-entrada',
  },
  {
    id: 'm-002',
    cnj: '0008765-43.2024.8.19.0001',
    tribunal: 'TJ-RJ',
    status: 'ativo',
    ativado_em: new Date(Date.now() - 60 * 24 * 3600 * 1000),
    total_andamentos: 28,
    ultimo_andamento_em: new Date(Date.now() - 1 * 24 * 3600 * 1000),
    ultimo_andamento_tipo: 'Despacho',
    origem: 'upload',
  },
  {
    id: 'm-003',
    cnj: '0005678-90.2023.5.02.0011',
    tribunal: 'TRT-2',
    status: 'pausado',
    ativado_em: new Date(Date.now() - 120 * 24 * 3600 * 1000),
    total_andamentos: 7,
    ultimo_andamento_em: new Date(Date.now() - 15 * 24 * 3600 * 1000),
    ultimo_andamento_tipo: 'Sentença',
    origem: 'documentos',
  },
  {
    id: 'm-004',
    cnj: '0009999-11.2024.8.13.0001',
    tribunal: 'TJ-MG',
    status: 'ativo',
    ativado_em: new Date(Date.now() - 5 * 24 * 3600 * 1000),
    total_andamentos: 3,
    ultimo_andamento_em: new Date(Date.now() - 6 * 3600 * 1000),
    ultimo_andamento_tipo: 'Citação',
    origem: 'caixa-entrada',
  },
];

const gerarAndamentos = (cnj: string): Andamento[] => {
  const tipos = ['Citação', 'Intimação', 'Despacho', 'Sentença', 'Decisão'];
  return Array.from({ length: 8 }, (_, i) => ({
    id: `and-${cnj}-${i}`,
    data: new Date(Date.now() - (i + 1) * 4 * 24 * 3600 * 1000),
    tipo: tipos[i % tipos.length],
    descricao: `Movimentação ${i + 1} registrada no processo ${cnj}.`,
    fonte: ['PDPJ', 'DJE', 'TJ'][i % 3],
    tem_documento: i % 2 === 0,
  }));
};

export default function MonitoramentoPage() {
  const [processos, setProcessos] = useState<ProcessoMonitorado[]>(MOCK_PROCESSOS);
  const [selecionado, setSelecionado] = useState<ProcessoMonitorado | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<'todos' | StatusMon>('todos');

  const processosFiltrados = processos.filter((p) => {
    const matchStatus = filtroStatus === 'todos' || p.status === filtroStatus;
    const matchBusca = !busca || p.cnj.includes(busca);
    return matchStatus && matchBusca;
  });

  const handleToggle = (id: string) => {
    setProcessos((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status: p.status === 'ativo' ? 'pausado' : 'ativo' }
          : p
      )
    );
  };

  const handleEncerrar = (id: string) => {
    setProcessos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'encerrado' } : p))
    );
  };

  const totalAtivos = processos.filter((p) => p.status === 'ativo').length;
  const totalPausados = processos.filter((p) => p.status === 'pausado').length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-brand">
            Monitoramento de Andamentos
          </h1>
          <p className="text-sm text-neutral-500 font-light mt-1">
            Acompanhe processos específicos por CNJ. Adicione via Caixa de Entrada,
            Documentos ou upload em lote.
          </p>
        </div>
        <Button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2"
        >
          <Upload size={16} />
          Adicionar CNJs em lote
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-subtle rounded-md">
              <Activity size={18} className="text-brand" />
            </div>
            <div>
              <p className="text-xs text-neutral-500 font-light uppercase tracking-wide">
                Total monitorando
              </p>
              <p className="text-2xl font-semibold text-brand">
                {processos.length}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-success-light rounded-md">
              <Play size={18} className="text-success" />
            </div>
            <div>
              <p className="text-xs text-neutral-500 font-light uppercase tracking-wide">
                Ativos
              </p>
              <p className="text-2xl font-semibold text-brand">{totalAtivos}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-warning-light rounded-md">
              <Pause size={18} className="text-warning" />
            </div>
            <div>
              <p className="text-xs text-neutral-500 font-light uppercase tracking-wide">
                Pausados
              </p>
              <p className="text-2xl font-semibold text-brand">{totalPausados}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex gap-3 flex-1">
        <Card className="w-2/5 flex flex-col overflow-hidden max-h-[calc(100vh-340px)]">
          <div className="p-4 border-b border-neutral-200 space-y-3">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="text"
                placeholder="Buscar por CNJ..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-neutral-200 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
            <div className="flex bg-brand-offwhite rounded-md p-1">
              {(['todos', 'ativo', 'pausado', 'encerrado'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFiltroStatus(s)}
                  className={`flex-1 px-2 py-1 text-xs rounded transition-colors capitalize ${
                    filtroStatus === s
                      ? 'bg-white text-brand font-semibold shadow-sm'
                      : 'text-neutral-600 hover:text-brand font-light'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {processosFiltrados.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  illustration="empty"
                  title="Nenhum processo monitorado"
                  description="Adicione CNJs em lote ou ative o monitoramento de processos pela Caixa de Entrada."
                  compact
                />
              </div>
            ) : (
              processosFiltrados.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelecionado(p)}
                  className={`w-full text-left p-4 border-b border-neutral-100 transition-colors ${
                    selecionado?.id === p.id
                      ? 'bg-brand-subtle border-l-2 border-l-brand'
                      : 'hover:bg-brand-offwhite/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <code className="text-xs font-mono font-semibold text-brand truncate">
                      {p.cnj}
                    </code>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wide flex-shrink-0 ${
                        p.status === 'ativo'
                          ? 'bg-success-light text-success-foreground'
                          : p.status === 'pausado'
                          ? 'bg-warning-light text-warning-foreground'
                          : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 font-light mb-2">
                    {p.tribunal} ·{' '}
                    {p.total_andamentos} andamento
                    {p.total_andamentos !== 1 ? 's' : ''}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-neutral-500 font-light">
                      Último: {p.ultimo_andamento_tipo}
                    </span>
                    <span className="text-[10px] text-neutral-400 font-light">
                      {formatDistanceToNow(p.ultimo_andamento_em, {
                        locale: ptBR,
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </Card>

        <div className="flex-1">
          {selecionado ? (
            <Card className="h-full flex flex-col overflow-hidden max-h-[calc(100vh-340px)]">
              <div className="p-5 border-b border-neutral-200">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <code className="text-base font-mono font-semibold text-brand">
                      {selecionado.cnj}
                    </code>
                    <p className="text-xs text-neutral-500 font-light mt-1">
                      {selecionado.tribunal} · Ativado em{' '}
                      {format(selecionado.ativado_em, "dd 'de' MMM yyyy", {
                        locale: ptBR,
                      })}{' '}
                      · Origem: {selecionado.origem}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleToggle(selecionado.id)}
                      className="px-3 py-1.5 text-xs rounded border border-neutral-200 hover:bg-brand-offwhite text-brand flex items-center gap-1.5 font-medium"
                    >
                      {selecionado.status === 'ativo' ? (
                        <>
                          <Pause size={12} /> Pausar
                        </>
                      ) : (
                        <>
                          <Play size={12} /> Retomar
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleEncerrar(selecionado.id)}
                      className="px-3 py-1.5 text-xs rounded border border-danger/30 hover:bg-danger-light text-danger flex items-center gap-1.5 font-medium"
                    >
                      <XCircle size={12} /> Encerrar
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <h3 className="text-sm font-semibold text-brand mb-4">
                  Linha do tempo de andamentos
                </h3>
                <div className="space-y-4">
                  {gerarAndamentos(selecionado.cnj).map((a, i) => (
                    <div key={a.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-2 h-2 rounded-full bg-brand mt-1.5" />
                        {i < 7 && (
                          <div className="w-px flex-1 bg-neutral-200 mt-1" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-semibold text-brand">
                            {a.tipo}
                          </span>
                          <span className="text-[11px] text-neutral-500 font-light">
                            {format(a.data, "dd 'de' MMM yyyy, HH:mm", {
                              locale: ptBR,
                            })}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-700 font-light mb-2">
                          {a.descricao}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 bg-brand-subtle text-brand text-[10px] font-semibold rounded">
                            {a.fonte}
                          </span>
                          {a.tem_documento && (
                            <button className="text-[11px] text-brand hover:underline flex items-center gap-1 font-medium">
                              <Download size={11} /> Baixar documento
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ) : (
            <Card className="h-full flex items-center justify-center max-h-[calc(100vh-340px)]">
              <EmptyState
                illustration="empty"
                title="Selecione um processo"
                description="Clique em um processo da lista para ver a linha do tempo de andamentos."
                compact
              />
            </Card>
          )}
        </div>
      </div>

      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
    </div>
  );
}

function UploadModal({ onClose }: { onClose: () => void }) {
  const [etapa, setEtapa] = useState<'input' | 'validacao' | 'confirmado'>(
    'input'
  );
  const [input, setInput] = useState('');

  const handleValidar = () => {
    setEtapa('validacao');
  };

  const handleConfirmar = () => {
    setEtapa('confirmado');
    setTimeout(onClose, 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-brand/40 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-brand">
            Adicionar CNJs em lote
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-brand-offwhite rounded"
          >
            <X size={16} className="text-neutral-500" />
          </button>
        </div>

        {etapa === 'input' && (
          <div className="p-6 space-y-4">
            <p className="text-sm text-neutral-600 font-light">
              Cole uma lista de CNJs (um por linha) ou faça upload de um arquivo CSV.
              O sistema valida o formato antes de confirmar a importação.
            </p>

            <div className="border-2 border-dashed border-neutral-300 rounded-lg p-6 text-center hover:border-brand transition-colors cursor-pointer bg-brand-offwhite/40">
              <Upload size={28} className="mx-auto text-brand mb-2" />
              <p className="text-sm font-medium text-brand">
                Clique para enviar um arquivo CSV
              </p>
              <p className="text-[11px] text-neutral-500 font-light mt-1">
                ou arraste e solte aqui
              </p>
            </div>

            <div className="relative">
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-[11px] text-neutral-500 font-light uppercase tracking-wide">
                ou cole manualmente
              </span>
              <hr className="border-neutral-200" />
            </div>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={6}
              placeholder="0001234-56.2024.8.26.0100&#10;0008765-43.2024.8.19.0001&#10;..."
              className="w-full px-3 py-2 border border-neutral-200 rounded-md text-sm font-mono bg-white focus:outline-none focus:ring-2 focus:ring-brand"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button onClick={handleValidar} disabled={!input.trim()}>
                Validar lista
              </Button>
            </div>
          </div>
        )}

        {etapa === 'validacao' && (
          <div className="p-6 space-y-4">
            <p className="text-sm text-neutral-600 font-light">
              Relatório de validação. Revise antes de confirmar a importação.
            </p>

            <div className="space-y-2">
              <div className="flex items-center gap-3 p-3 bg-success-muted border border-success/20 rounded-md">
                <CheckCircle2 size={18} className="text-success" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-success-foreground">
                    18 CNJs válidos
                  </p>
                  <p className="text-[11px] text-success-foreground/70 font-light">
                    Serão adicionados ao monitoramento.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-warning-muted border border-warning/20 rounded-md">
                <AlertCircle size={18} className="text-warning" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-warning-foreground">
                    3 CNJs já presentes
                  </p>
                  <p className="text-[11px] text-warning-foreground/70 font-light">
                    Serão ignorados sem erro.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-danger-muted border border-danger/20 rounded-md">
                <XCircle size={18} className="text-danger" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-danger-foreground">
                    2 CNJs com formato inválido
                  </p>
                  <p className="text-[11px] text-danger-foreground/70 font-light">
                    Rejeitados: linha 5, linha 12.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEtapa('input')}>
                Voltar
              </Button>
              <Button onClick={handleConfirmar}>
                Confirmar importação de 18 CNJs
              </Button>
            </div>
          </div>
        )}

        {etapa === 'confirmado' && (
          <div className="p-10 text-center space-y-3">
            <div className="mx-auto w-12 h-12 rounded-full bg-success-light flex items-center justify-center">
              <CheckCircle2 size={28} className="text-success" />
            </div>
            <p className="text-base font-semibold text-brand">
              18 processos adicionados ao monitoramento
            </p>
            <p className="text-xs text-neutral-500 font-light">
              Você começará a receber andamentos nas próximas horas.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
