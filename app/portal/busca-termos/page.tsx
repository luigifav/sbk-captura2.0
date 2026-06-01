'use client';

import { useState } from 'react';
import {
  Plus,
  Pause,
  Play,
  Trash2,
  Edit2,
  Search,
  X,
  Calendar,
  Tag,
  Inbox,
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';

type TipoTermo = 'CPF' | 'CNPJ' | 'Razão Social' | 'Nome de Parte';
type Frequencia = 'real-time' | '1h' | '4h' | 'diaria';
type StatusTermo = 'ativo' | 'pausado';

interface TermoBusca {
  id: string;
  tipo: TipoTermo;
  valor: string;
  fontes: string[];
  frequencia: Frequencia;
  status: StatusTermo;
  criado_em: Date;
  ultimo_match: Date | null;
  total_descobertos: number;
}

const FONTES_DISPONIVEIS = [
  'PDPJ',
  'DJE',
  'TJ-SP',
  'TJ-RJ',
  'TJ-MG',
  'TJ-BA',
  'TJ-RS',
  'TJ-PR',
];

const FREQUENCIA_LABEL: Record<Frequencia, string> = {
  'real-time': 'Tempo real',
  '1h': 'A cada 1 hora',
  '4h': 'A cada 4 horas',
  diaria: 'Diária',
};

const TIPO_OPTIONS: TipoTermo[] = ['CPF', 'CNPJ', 'Razão Social', 'Nome de Parte'];

const MOCK_TERMOS: TermoBusca[] = [
  {
    id: 't-001',
    tipo: 'CNPJ',
    valor: '12.345.678/0001-90',
    fontes: ['PDPJ', 'DJE', 'TJ-SP', 'TJ-RJ'],
    frequencia: '1h',
    status: 'ativo',
    criado_em: new Date(Date.now() - 45 * 24 * 3600 * 1000),
    ultimo_match: new Date(Date.now() - 2 * 3600 * 1000),
    total_descobertos: 184,
  },
  {
    id: 't-002',
    tipo: 'Razão Social',
    valor: 'Banco Exemplo S.A.',
    fontes: ['PDPJ', 'DJE'],
    frequencia: 'real-time',
    status: 'ativo',
    criado_em: new Date(Date.now() - 90 * 24 * 3600 * 1000),
    ultimo_match: new Date(Date.now() - 15 * 60 * 1000),
    total_descobertos: 1247,
  },
  {
    id: 't-003',
    tipo: 'CPF',
    valor: '123.456.789-00',
    fontes: ['PDPJ', 'TJ-SP'],
    frequencia: 'diaria',
    status: 'pausado',
    criado_em: new Date(Date.now() - 60 * 24 * 3600 * 1000),
    ultimo_match: new Date(Date.now() - 12 * 24 * 3600 * 1000),
    total_descobertos: 7,
  },
  {
    id: 't-004',
    tipo: 'CNPJ',
    valor: '99.888.777/0001-66',
    fontes: ['PDPJ', 'DJE', 'TJ-MG', 'TJ-BA'],
    frequencia: '4h',
    status: 'ativo',
    criado_em: new Date(Date.now() - 12 * 24 * 3600 * 1000),
    ultimo_match: new Date(Date.now() - 6 * 3600 * 1000),
    total_descobertos: 42,
  },
  {
    id: 't-005',
    tipo: 'Nome de Parte',
    valor: 'João da Silva',
    fontes: ['TJ-SP'],
    frequencia: 'diaria',
    status: 'ativo',
    criado_em: new Date(Date.now() - 20 * 24 * 3600 * 1000),
    ultimo_match: null,
    total_descobertos: 0,
  },
];

export default function BuscaTermosPage() {
  const [termos, setTermos] = useState<TermoBusca[]>(MOCK_TERMOS);
  const [showModal, setShowModal] = useState(false);
  const [editingTermo, setEditingTermo] = useState<TermoBusca | null>(null);
  const [filtroStatus, setFiltroStatus] = useState<'todos' | StatusTermo>('todos');
  const [busca, setBusca] = useState('');

  const [novoTermo, setNovoTermo] = useState<{
    tipo: TipoTermo;
    valor: string;
    fontes: string[];
    frequencia: Frequencia;
  }>({
    tipo: 'CNPJ',
    valor: '',
    fontes: [],
    frequencia: '1h',
  });

  const termosFiltrados = termos.filter((t) => {
    const matchStatus = filtroStatus === 'todos' || t.status === filtroStatus;
    const matchBusca =
      !busca || t.valor.toLowerCase().includes(busca.toLowerCase());
    return matchStatus && matchBusca;
  });

  const handleToggleStatus = (id: string) => {
    setTermos((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === 'ativo' ? 'pausado' : 'ativo' }
          : t
      )
    );
  };

  const handleExcluir = (id: string) => {
    setTermos((prev) => prev.filter((t) => t.id !== id));
  };

  const handleToggleFonte = (fonte: string) => {
    setNovoTermo((prev) => ({
      ...prev,
      fontes: prev.fontes.includes(fonte)
        ? prev.fontes.filter((f) => f !== fonte)
        : [...prev.fontes, fonte],
    }));
  };

  const handleSalvar = () => {
    if (!novoTermo.valor.trim() || novoTermo.fontes.length === 0) return;

    if (editingTermo) {
      setTermos((prev) =>
        prev.map((t) =>
          t.id === editingTermo.id
            ? { ...t, ...novoTermo }
            : t
        )
      );
    } else {
      const novo: TermoBusca = {
        id: `t-${String(termos.length + 1).padStart(3, '0')}`,
        ...novoTermo,
        status: 'ativo',
        criado_em: new Date(),
        ultimo_match: null,
        total_descobertos: 0,
      };
      setTermos((prev) => [novo, ...prev]);
    }

    setShowModal(false);
    setEditingTermo(null);
    setNovoTermo({ tipo: 'CNPJ', valor: '', fontes: [], frequencia: '1h' });
  };

  const handleEditar = (t: TermoBusca) => {
    setEditingTermo(t);
    setNovoTermo({
      tipo: t.tipo,
      valor: t.valor,
      fontes: t.fontes,
      frequencia: t.frequencia,
    });
    setShowModal(true);
  };

  const totalAtivos = termos.filter((t) => t.status === 'ativo').length;
  const totalDescobertos = termos.reduce(
    (acc, t) => acc + t.total_descobertos,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-brand">Busca por Termos</h1>
          <p className="text-sm text-neutral-500 font-light mt-1">
            Configure os termos que o pipeline usa para descobrir processos nas
            fontes judiciais. Todo processo na Caixa de Entrada veio de um match aqui.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingTermo(null);
            setNovoTermo({ tipo: 'CNPJ', valor: '', fontes: [], frequencia: '1h' });
            setShowModal(true);
          }}
          className="flex items-center gap-2"
        >
          <Plus size={16} />
          Novo termo
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-subtle rounded-md">
              <Tag size={18} className="text-brand" />
            </div>
            <div>
              <p className="text-xs text-neutral-500 font-light uppercase tracking-wide">
                Termos cadastrados
              </p>
              <p className="text-2xl font-semibold text-brand">{termos.length}</p>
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
                Ativos agora
              </p>
              <p className="text-2xl font-semibold text-brand">{totalAtivos}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-subtle rounded-md">
              <Inbox size={18} className="text-brand-secondary" />
            </div>
            <div>
              <p className="text-xs text-neutral-500 font-light uppercase tracking-wide">
                Processos descobertos
              </p>
              <p className="text-2xl font-semibold text-brand">
                {totalDescobertos.toLocaleString('pt-BR')}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-5 bg-brand-subtle/40 border-brand/10">
        <p className="text-xs text-brand font-medium">
          Regra de deduplicação
        </p>
        <p className="text-xs text-brand/80 font-light mt-1">
          Um CNJ que bate em mais de um termo gera exatamente um processo na
          Caixa de Entrada. O detalhe do processo mostra todos os termos que
          originaram a descoberta.
        </p>
      </Card>

      <div className="flex gap-2 items-center">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            placeholder="Buscar por valor do termo..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>
        <div className="flex bg-white border border-neutral-200 rounded-md p-1">
          {(['todos', 'ativo', 'pausado'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFiltroStatus(s)}
              className={`px-3 py-1 text-xs rounded transition-colors capitalize ${
                filtroStatus === s
                  ? 'bg-brand text-white font-semibold'
                  : 'text-neutral-600 hover:bg-brand-offwhite font-light'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        {termosFiltrados.length === 0 ? (
          <EmptyState
            illustration="empty"
            title="Nenhum termo cadastrado"
            description='Clique em "Novo termo" para configurar um CPF, CNPJ ou razão social que o pipeline deve procurar nas fontes judiciais.'
          />
        ) : (
          <table className="w-full">
            <thead className="bg-brand-offwhite border-b border-neutral-200">
              <tr>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-brand">
                  Termo
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-brand">
                  Fontes
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-brand">
                  Frequência
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-brand">
                  Descobertos
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-brand">
                  Último match
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-brand">
                  Status
                </th>
                <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-brand">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {termosFiltrados.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-neutral-100 hover:bg-brand-offwhite/50 transition-colors"
                >
                  <td className="px-5 py-3">
                    <p className="text-sm font-medium text-brand font-mono">
                      {t.valor}
                    </p>
                    <p className="text-[11px] text-neutral-500 font-light mt-0.5">
                      {t.tipo} · criado{' '}
                      {format(t.criado_em, "dd 'de' MMM yyyy", { locale: ptBR })}
                    </p>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-1 flex-wrap">
                      {t.fontes.slice(0, 3).map((f) => (
                        <span
                          key={f}
                          className="px-1.5 py-0.5 bg-brand-subtle text-brand text-[10px] font-semibold rounded"
                        >
                          {f}
                        </span>
                      ))}
                      {t.fontes.length > 3 && (
                        <span className="px-1.5 py-0.5 bg-neutral-100 text-neutral-600 text-[10px] font-semibold rounded">
                          +{t.fontes.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-sm text-neutral-700 font-light">
                    {FREQUENCIA_LABEL[t.frequencia]}
                  </td>
                  <td className="px-5 py-3 text-sm font-semibold text-brand">
                    {t.total_descobertos.toLocaleString('pt-BR')}
                  </td>
                  <td className="px-5 py-3 text-xs text-neutral-600 font-light">
                    {t.ultimo_match
                      ? formatDistanceToNow(t.ultimo_match, {
                          locale: ptBR,
                          addSuffix: true,
                        })
                      : 'Sem matches'}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${
                        t.status === 'ativo'
                          ? 'bg-success-light text-success-foreground'
                          : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {t.status === 'ativo' ? (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-success" />
                          Ativo
                        </>
                      ) : (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                          Pausado
                        </>
                      )}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        title={t.status === 'ativo' ? 'Pausar' : 'Retomar'}
                        onClick={() => handleToggleStatus(t.id)}
                        className="p-1.5 hover:bg-brand-offwhite rounded transition-colors text-neutral-600 hover:text-brand"
                      >
                        {t.status === 'ativo' ? (
                          <Pause size={14} />
                        ) : (
                          <Play size={14} />
                        )}
                      </button>
                      <button
                        title="Editar"
                        onClick={() => handleEditar(t)}
                        className="p-1.5 hover:bg-brand-offwhite rounded transition-colors text-neutral-600 hover:text-brand"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        title="Excluir"
                        onClick={() => handleExcluir(t.id)}
                        className="p-1.5 hover:bg-danger-light rounded transition-colors text-neutral-600 hover:text-danger"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-brand/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl w-full max-w-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-brand">
                {editingTermo ? 'Editar termo' : 'Novo termo de busca'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-brand-offwhite rounded"
              >
                <X size={16} className="text-neutral-500" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="text-xs font-semibold text-brand uppercase tracking-wide mb-2 block">
                  Tipo
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {TIPO_OPTIONS.map((tipo) => (
                    <button
                      key={tipo}
                      onClick={() =>
                        setNovoTermo((p) => ({ ...p, tipo }))
                      }
                      className={`px-3 py-2 text-xs rounded-md border transition-colors ${
                        novoTermo.tipo === tipo
                          ? 'bg-brand text-white border-brand font-semibold'
                          : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand font-light'
                      }`}
                    >
                      {tipo}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-brand uppercase tracking-wide mb-2 block">
                  Valor do termo
                </label>
                <input
                  type="text"
                  placeholder={
                    novoTermo.tipo === 'CPF'
                      ? '123.456.789-00'
                      : novoTermo.tipo === 'CNPJ'
                      ? '00.000.000/0001-00'
                      : 'Texto livre'
                  }
                  value={novoTermo.valor}
                  onChange={(e) =>
                    setNovoTermo((p) => ({ ...p, valor: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-neutral-200 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-brand uppercase tracking-wide mb-2 block">
                  Fontes onde buscar
                </label>
                <div className="flex flex-wrap gap-2">
                  {FONTES_DISPONIVEIS.map((f) => {
                    const ativa = novoTermo.fontes.includes(f);
                    return (
                      <button
                        key={f}
                        onClick={() => handleToggleFonte(f)}
                        className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                          ativa
                            ? 'bg-brand-secondary text-white border-brand-secondary font-semibold'
                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand font-light'
                        }`}
                      >
                        {f}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-brand uppercase tracking-wide mb-2 block">
                  Frequência de varredura
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['real-time', '1h', '4h', 'diaria'] as Frequencia[]).map(
                    (f) => (
                      <button
                        key={f}
                        onClick={() =>
                          setNovoTermo((p) => ({ ...p, frequencia: f }))
                        }
                        className={`px-3 py-2 text-xs rounded-md border transition-colors ${
                          novoTermo.frequencia === f
                            ? 'bg-brand text-white border-brand font-semibold'
                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand font-light'
                        }`}
                      >
                        {FREQUENCIA_LABEL[f]}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-neutral-200 flex items-center justify-end gap-2 bg-brand-offwhite/40">
              <Button
                variant="outline"
                onClick={() => setShowModal(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSalvar}
                disabled={
                  !novoTermo.valor.trim() || novoTermo.fontes.length === 0
                }
              >
                {editingTermo ? 'Salvar alterações' : 'Criar termo'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
