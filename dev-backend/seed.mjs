/**
 * Dados de demonstração para o backend local e para o build autocontido.
 *
 * Não são dados reais da Erzinger — são fictícios, feitos para exercitar as
 * telas: 24 oportunidades espalhadas pelas 8 etapas do funil, com valores,
 * responsáveis, soluções e datas variados o suficiente para os gráficos de BI
 * terem o que mostrar.
 *
 * Os nomes de campo seguem base44/entities/*.jsonc à risca. Vale reparar em
 * dois que enganam: a oportunidade usa `owner` (não `owner_name`), e a
 * atividade usa `subject`/`content`/`responsible`/`status` (não
 * `title`/`notes`/`done`). Errar esses nomes não quebra nada visivelmente —
 * a tela só aparece vazia.
 */

/** Muda quando o seed muda. Um valor novo faz o app recriar os dados. */
export const SEED_VERSION = 3;

const id = (n) => String(n).padStart(24, '0');
const DAY = 86400000;
const iso = (offsetDays) => new Date(Date.now() + offsetDays * DAY).toISOString();
const date = (offsetDays) => iso(offsetDays).slice(0, 10);

const OWNERS = ['Gabriel Erzinger', 'Marina Castro', 'Rafael Prado', 'Juliana Alves'];
const SOLUTIONS = [
  'Pintura a Pó',
  'Pintura Líquida',
  'Tratamento de Superfície',
  'Movimentação e Transporte',
  'Automação',
  'Cura e Secagem',
];

export function buildSeed() {
  const grupos = [
    { id: id(1), name: 'Comercial', permissions: ['crm', 'engenharia'], color: '#006341' },
    { id: id(2), name: 'Engenharia', permissions: ['engenharia'], color: '#0ea5e9' },
    { id: id(3), name: 'Diretoria', permissions: ['crm', 'engenharia', 'config', 'marketing'], color: '#8b5cf6' },
  ];

  // O nome importa: useFunnel.jsx procura especificamente "Funil de Vendas".
  // E o KanbanBoard casa a coluna com a oportunidade por `stage.key || stage.label`
  // contra `deal.stage`, então as chaves têm de ser as de DEAL_STAGES
  // em src/lib/constants.js.
  const funnel = {
    id: id(10),
    name: 'Funil de Vendas',
    sigla: 'PAD',
    stages: JSON.stringify([
      { key: 'leads', label: 'Leads', pct: 10 },
      { key: 'viabilidade_tecnica', label: 'Viabilidade Técnica: EA', pct: 25 },
      { key: 'preparacao_proposta', label: 'Preparação de Proposta', pct: 40 },
      { key: 'viabilidade_comercial', label: 'Viabilidade Comercial: EV', pct: 50 },
      { key: 'negociacao_final', label: 'Em Negociação Final', pct: 75 },
      { key: 'forecast', label: 'Forecast', pct: 90 },
      { key: 'venda', label: 'Venda', pct: 100 },
      { key: 'perdido', label: 'Perdido', pct: 0 },
    ]),
  };

  const empresasRaw = [
    ['Metalúrgica Aurora S.A.', '12.345.678/0001-90', 'Joinville', 'SC', 'Autopeças', 'cliente', 'indicacao'],
    ['Fundição Bandeirante Ltda', '98.765.432/0001-10', 'Sorocaba', 'SP', 'Fundição', 'cliente', 'inbound'],
    ['Componentes Vale Verde', '45.111.222/0001-33', 'Caxias do Sul', 'RS', 'Linha branca', 'prospect', 'feira'],
    ['Implementos Rodoviários Cruzeiro', '33.444.555/0001-22', 'Curitiba', 'PR', 'Implementos', 'cliente', 'indicacao'],
    ['Esquadrias Metalux', '77.888.999/0001-44', 'Belo Horizonte', 'MG', 'Construção civil', 'prospect', 'inbound'],
    ['Tecno Perfis do Nordeste', '21.333.444/0001-55', 'Recife', 'PE', 'Perfis de alumínio', 'prospect', 'outbound'],
    ['Máquinas Agrícolas Planalto', '55.222.111/0001-66', 'Rio Verde', 'GO', 'Agrícola', 'cliente', 'feira'],
    ['Eletrodomésticos Santa Clara', '66.777.111/0001-77', 'Manaus', 'AM', 'Linha branca', 'cliente', 'indicacao'],
    ['Estruturas Metálicas Ipê', '10.202.303/0001-88', 'Goiânia', 'GO', 'Estruturas', 'prospect', 'inbound'],
    ['Móveis de Aço Guarani', '30.404.505/0001-99', 'Bento Gonçalves', 'RS', 'Mobiliário', 'prospect', 'outbound'],
    ['Autopeças Litoral', '40.606.707/0001-11', 'Santos', 'SP', 'Autopeças', 'cliente', 'indicacao'],
    ['Refrigeração Polar Sul', '50.808.909/0001-22', 'Criciúma', 'SC', 'Refrigeração', 'prospect', 'feira'],
  ];
  const empresas = empresasRaw.map(([name, cnpj, city, state, segment, category, origin], i) => ({
    id: id(20 + i), name, cnpj, city, state, segment, category, origin,
    phone: `(${11 + i}) 3${100 + i}-${1000 + i * 7}`,
    email: `comercial@${name.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12)}.com.br`,
  }));

  const contatosRaw = [
    ['Helena Duarte', 0, 'Gerente de Engenharia'],
    ['Ricardo Salles', 1, 'Diretor Industrial'],
    ['Tatiana Moura', 2, 'Compras'],
    ['Paulo Bergamo', 3, 'Gerente de Produção'],
    ['Cláudia Ferrari', 4, 'Engenharia de Processos'],
    ['Marcelo Tavares', 5, 'Diretor Técnico'],
    ['Simone Aguiar', 6, 'Suprimentos'],
    ['Anderson Rocha', 7, 'Gerente Industrial'],
    ['Beatriz Nunes', 8, 'Projetos'],
    ['Otávio Lins', 9, 'Compras Técnicas'],
    ['Renata Camargo', 10, 'Engenharia'],
    ['Fábio Menezes', 11, 'Manutenção'],
  ];
  const contatos = contatosRaw.map(([name, ci, position], i) => ({
    id: id(40 + i), name, position,
    company_id: empresas[ci].id, company_name: empresas[ci].name,
    email: `${name.toLowerCase().split(' ')[0]}@${empresas[ci].email.split('@')[1]}`,
    phone: `(${11 + ci}) 9${8000 + i}-${1000 + i * 11}`,
  }));

  // [título, empresa, etapa, valor, responsável, solução, fecha em (dias), complexidade]
  const dealsRaw = [
    ['Linha de pintura a pó — planta 2', 0, 'preparacao_proposta', 1850000, 0, 0, 21, 4],
    ['Retrofit de transportador aéreo', 1, 'viabilidade_tecnica', 640000, 1, 3, 45, 3],
    ['Cabine de pintura líquida', 2, 'negociacao_final', 320000, 2, 1, 7, 5],
    ['Túnel de tratamento de superfície', 0, 'venda', 2400000, 0, 2, -10, 5],
    ['Estufa de cura contínua', 1, 'perdido', 410000, 3, 5, -30, 2],
    ['Automação de célula de carga', 2, 'leads', 180000, 1, 4, 60, 2],
    ['Linha completa para chassis', 3, 'forecast', 4200000, 0, 0, 35, 5],
    ['Cabine de jateamento', 4, 'viabilidade_comercial', 275000, 2, 2, 28, 3],
    ['Sistema de pintura para perfis', 5, 'preparacao_proposta', 980000, 1, 0, 40, 4],
    ['Transportador power and free', 6, 'viabilidade_tecnica', 1320000, 3, 3, 55, 4],
    ['Estufa de secagem por infravermelho', 7, 'venda', 760000, 0, 5, -22, 4],
    ['Pré-tratamento por aspersão 5 estágios', 8, 'leads', 540000, 2, 2, 75, 3],
    ['Cabine pressurizada para móveis', 9, 'preparacao_proposta', 430000, 1, 0, 18, 3],
    ['Linha de pintura para autopeças', 10, 'negociacao_final', 1650000, 0, 0, 12, 5],
    ['Sistema de exaustão e filtragem', 11, 'viabilidade_comercial', 295000, 3, 1, 33, 2],
    ['Modernização de estufa existente', 3, 'perdido', 220000, 2, 5, -45, 1],
    ['Robô de aplicação eletrostática', 4, 'forecast', 890000, 1, 4, 50, 4],
    ['Linha de decapagem química', 5, 'viabilidade_tecnica', 1120000, 0, 2, 62, 4],
    ['Cabine de retoque manual', 6, 'leads', 95000, 3, 1, 90, 1],
    ['Transportador de piso para peças pesadas', 7, 'preparacao_proposta', 1480000, 2, 3, 26, 4],
    ['Célula de pintura automatizada', 8, 'venda', 3100000, 0, 4, -5, 5],
    ['Forno de cura a gás natural', 9, 'negociacao_final', 670000, 1, 5, 15, 3],
    ['Sistema de recuperação de pó', 10, 'viabilidade_comercial', 385000, 3, 0, 38, 2],
    ['Ampliação de linha existente', 11, 'perdido', 1250000, 2, 0, -60, 3],
  ];

  const negocios = dealsRaw.map(([title, ci, stage, value, oi, si, days, complexity], i) => {
    const emp = empresas[ci];
    const ct = contatos.find((c) => c.company_id === emp.id);
    const d = {
      id: id(100 + i),
      code: `NEG-${String(i + 1).padStart(4, '0')}`,
      title,
      company_id: emp.id,
      company_name: emp.name,
      contact_id: ct?.id,
      contact_name: ct?.name,
      funnel_id: funnel.id,
      stage,
      commercial_stage: stage,
      value,
      owner: OWNERS[oi],
      solution: SOLUTIONS[si],
      expected_close_date: date(days),
      start_date: date(days - 90),
      complexity,
      is_priority: complexity >= 4,
      is_target: value >= 1000000,
      opportunity_source: emp.origin,
      ea_activity_status: ['leads', 'viabilidade_tecnica'].includes(stage) ? 'nao_iniciado' : 'em_andamento',
      // Espalha a criação ao longo do ano para a linha de receita ter curva.
      created_date: iso(-((i % 11) * 28 + 15)),
      updated_date: iso(-(i % 9)),
    };
    if (stage === 'venda') {
      d.win_date = date(days);
      d.win_reason = 'Melhor prazo de entrega';
      d.win_notes = 'Cliente priorizou cronograma sobre preço.';
    }
    if (stage === 'perdido') {
      d.loss_date = date(days);
      d.loss_reason = 'Preço acima do orçamento do cliente';
      d.loss_notes = 'Concorrente entrou com escopo reduzido.';
    }
    return d;
  });

  // --- Funil de Engenharia de Aplicação ---
  // O módulo de Engenharia NÃO usa a entidade EngProject: ele é um segundo
  // funil sobre a própria Deal, marcado por `funnel_id === "ea"` (ver
  // src/pages/eng/Projects.jsx, que filtra por isso e mapeia `status: d.stage`).
  // Por isso o `stage` aqui usa as chaves de PROJECT_STATUS, não as do funil
  // comercial — e Deals.jsx exclui essas oportunidades do quadro comercial.
  const EA = [
    ['Layout preliminar — linha de chassis', 3, 'layout', 'em_andamento', 4],
    ['Quick-win de layout — cabine dupla', 4, 'quick_win_layout', 'em_andamento', 2],
    ['Dimensionamento térmico da estufa', 0, 'dimensionamento', 'em_andamento', 5],
    ['Dimensionamento de transportador', 6, 'dimensionamento', 'pausado', 3],
    ['Composição de custos — pré-tratamento', 1, 'custos', 'em_andamento', 4],
    ['Quick-win de custos — retoque manual', 8, 'quick_win_custos', 'nao_iniciado', 1],
    ['Custos elétricos — célula automatizada', 7, 'custos_eletricos', 'aguardando_orcamento', 4],
    ['Documentos de engenharia — decapagem', 5, 'prep_docs_eng', 'em_andamento', 3],
    ['Refinamento de custos — ampliação', 10, 'refinamento_custos', 'concluido', 3],
    ['Layout de célula robotizada', 9, 'layout', 'nao_iniciado', 4],
  ];
  const negociosEa = EA.map(([title, ci, stage, eaStatus, complexity], i) => {
    const emp = empresas[ci];
    return {
      id: id(150 + i),
      code: `EA-${String(i + 1).padStart(4, '0')}`,
      title,
      company_id: emp.id,
      company_name: emp.name,
      funnel_id: 'ea',
      stage,
      value: 0,
      owner: ['Eng. Marcos Lima', 'Eng. Paula Reis', 'Eng. Diego Antunes'][i % 3],
      complexity,
      is_priority: complexity >= 4,
      is_target: complexity === 5,
      ea_activity_status: eaStatus,
      ea_request_date: date(-(20 - i)),
      ea_layout_date: date(-(10 - i)),
      ea_cost_date: date(5 + i),
      created_date: iso(-(25 - i)),
      updated_date: iso(-(i % 5)),
    };
  });

  // Atividades: algumas vencidas, algumas para hoje, algumas futuras.
  const ATIV = [
    ['ligacao', 'Ligação de follow-up', 'Cliente pediu revisão do escopo de cura.', -3, 'finalizada'],
    ['reuniao', 'Apresentação da proposta', 'Na planta, com o time de engenharia.', 4, 'aberta'],
    ['email', 'Enviar condições comerciais', 'Prazo de pagamento e cronograma.', 1, 'aberta'],
    ['visita', 'Visita técnica', 'Medição em campo para o layout.', -1, 'aberta'],
    ['whatsapp', 'Confirmar recebimento', 'Cliente confirmou leitura da proposta.', 0, 'aberta'],
    ['proposta', 'Revisar proposta v2', 'Ajustar escopo do transportador.', 6, 'aberta'],
    ['nota', 'Registro de reunião', 'Diretoria pediu comparativo de payback.', -8, 'finalizada'],
    ['ligacao', 'Retomar contato', 'Sem retorno há duas semanas.', -5, 'aberta'],
  ];
  const atividades = [];
  ATIV.forEach(([type, subject, content, days, status], i) => {
    const d = negocios[(i * 3) % negocios.length];
    atividades.push({
      id: id(200 + i),
      deal_id: d.id,
      type, subject, content, status,
      author: d.owner,
      responsible: d.owner,
      due_date: date(days),
      due_time: `${9 + (i % 8)}:00`,
      created_date: iso(days - 2),
    });
  });

  const comentarios = [
    { id: id(230), deal_id: negocios[0].id, author: 'Gabriel Erzinger', content: 'Cliente sinalizou urgência para o Q3.', section: 'geral', created_date: iso(-6) },
    { id: id(231), deal_id: negocios[0].id, author: 'Marina Castro', content: 'Engenharia pediu o layout revisado antes do orçamento.', section: 'geral', created_date: iso(-4) },
    { id: id(232), deal_id: negocios[6].id, author: 'Rafael Prado', content: 'Escopo do chassi ainda em definição com o cliente.', section: 'geral', created_date: iso(-2) },
  ];

  const logs = [
    { id: id(240), deal_id: negocios[0].id, type: 'movimentacao', description: 'Etapa alterada para Preparação de Proposta', author: 'Gabriel Erzinger', created_date: iso(-8) },
    { id: id(241), deal_id: negocios[0].id, type: 'complexidade', description: 'Complexidade ajustada para 4', author: 'Marina Castro', created_date: iso(-7) },
    { id: id(242), deal_id: negocios[6].id, type: 'bandeira', description: 'Marcado como prioritário', author: 'Gabriel Erzinger', created_date: iso(-3) },
  ];

  const responsaveis = negocios.slice(0, 8).map((d, i) => ({
    id: id(250 + i), deal_id: d.id, user_name: d.owner, role: 'comercial',
  }));

  // Engenharia: projetos ligados às oportunidades mais avançadas.
  const projetos = negocios
    .filter((d) => ['preparacao_proposta', 'viabilidade_comercial', 'forecast', 'venda'].includes(d.stage))
    .slice(0, 6)
    .map((d, i) => ({
      id: id(300 + i),
      name: d.title,
      code: `ENG-${String(i + 1).padStart(4, '0')}`,
      company_id: d.company_id,
      company_name: d.company_name,
      deal_id: d.id,
      status: ['layout', 'dimensionamento', 'custos', 'quick_win_layout', 'prep_docs_eng', 'refinamento_custos'][i % 6],
      responsible_name: ['Eng. Marcos Lima', 'Eng. Paula Reis', 'Eng. Diego Antunes'][i % 3],
      start_date: date(-30 - i * 5),
      due_date: date(20 + i * 7),
    }));

  const TAREFAS = [
    ['Levantamento de layout na planta', 'concluido', 'alta'],
    ['Dimensionar estufa de cura', 'em_andamento', 'alta'],
    ['Orçar transportador', 'nao_iniciado', 'media'],
    ['Medir vão livre do galpão', 'em_andamento', 'baixa'],
    ['Consolidar custos elétricos', 'atrasado', 'alta'],
    ['Validar consumo de gás', 'bloqueado', 'media'],
  ];
  const tarefas = [];
  projetos.forEach((p, pi) => {
    TAREFAS.slice(0, 3 + (pi % 3)).forEach(([title, status, priority], ti) => {
      tarefas.push({
        id: id(320 + pi * 6 + ti),
        project_id: p.id,
        title, status, priority,
        assignee_name: p.responsible_name,
        due_date: date(-4 + ti * 6),
      });
    });
  });

  const linhas = [
    { id: id(400), deal_id: negocios[0].id, name: 'Linha 1 — Pintura a pó', line_type: 'pintura_po', throughput: '120 peças/h', created_date: iso(-30) },
    { id: id(401), deal_id: negocios[0].id, name: 'Linha 2 — Pré-tratamento', line_type: 'pre_tratamento', throughput: '120 peças/h', created_date: iso(-30) },
    { id: id(402), deal_id: negocios[6].id, name: 'Linha 1 — Chassis', line_type: 'pintura_po', throughput: '40 peças/h', created_date: iso(-20) },
  ];

  const equipamentos = [
    { id: id(410), deal_id: negocios[0].id, line_id: id(400), equipment_type: 'Cabine de Pintura', model: 'CP-2400', quantity: 1, specs: '{}' },
    { id: id(411), deal_id: negocios[0].id, line_id: id(400), equipment_type: 'Estufa de Cura', model: 'EC-Tunnel', quantity: 1, specs: '{}' },
    { id: id(412), deal_id: negocios[0].id, line_id: id(401), equipment_type: 'Túnel de Lavagem', model: 'TL-5E', quantity: 1, specs: '{}' },
    { id: id(413), deal_id: negocios[6].id, line_id: id(402), equipment_type: 'Cabine de Pintura', model: 'CP-1800', quantity: 2, specs: '{}' },
  ];

  const fichas = [
    { id: id(500), name: 'Cabine de Pintura', models: '["CP-1800","CP-2400"]', proposal_description: 'Cabine de aplicação de pó com recuperação ciclônica.', sort_order: 1 },
    { id: id(501), name: 'Estufa de Cura', models: '["EC-Tunnel","EC-Batch"]', proposal_description: 'Estufa de cura com circulação forçada de ar.', sort_order: 2 },
    { id: id(502), name: 'Túnel de Lavagem', models: '["TL-3E","TL-5E"]', proposal_description: 'Túnel de pré-tratamento por aspersão, múltiplos estágios.', sort_order: 3 },
    { id: id(503), name: 'Transportador Aéreo', models: '["TA-Mono","TA-PowerFree"]', proposal_description: 'Transporte contínuo de peças entre estações.', sort_order: 4 },
  ];

  const apontamentos = [];
  ['Eng. Marcos Lima', 'Eng. Paula Reis', 'Eng. Diego Antunes'].forEach((u, ui) => {
    [0, 1, 2, 3, 4].forEach((k) => {
      apontamentos.push({
        id: id(520 + ui * 5 + k),
        deal_id: negocios[ui].id,
        user_name: u,
        entry_date: date(-(k + 1)),
        activity: ['layout', 'dimensionamento', 'custos'][k % 3],
        hours: [8, 6.5, 7, 4, 8][k],
        notes: 'Apontamento de demonstração',
      });
    });
  });

  const lookups = [
    ...SOLUTIONS.map((label, i) => ({ id: id(600 + i), type: 'solution', label, color: ['#006341', '#00c389', '#0ea5e9', '#8b5cf6', '#f59e0b', '#14b8a6'][i] })),
    { id: id(610), type: 'loss_reason', label: 'Preço acima do orçamento do cliente', color: '#f43f5e' },
    { id: id(611), type: 'loss_reason', label: 'Prazo de entrega incompatível', color: '#fb7185' },
    { id: id(612), type: 'win_reason', label: 'Melhor prazo de entrega', color: '#10b981' },
    { id: id(613), type: 'win_reason', label: 'Melhor solução técnica', color: '#059669' },
  ];

  return {
    AccountInfo: [{ id: id(700), company_name: 'Erzinger', cnpj: '80.986.581/0001-11', address: 'Joinville — SC', version: '1.0.0' }],
    UserGroup: grupos,
    Funnel: [funnel],
    LookupItem: lookups,
    ProductService: [
      { id: id(720), name: 'Cabine de pintura a pó', description: 'Equipamento principal de aplicação', category: 'Equipamento', price: 480000 },
      { id: id(721), name: 'Projeto executivo', description: 'Engenharia de detalhamento', category: 'Serviço', price: 85000 },
      { id: id(722), name: 'Montagem e comissionamento', description: 'Instalação em campo', category: 'Serviço', price: 190000 },
      { id: id(723), name: 'Treinamento operacional', description: 'Capacitação da equipe do cliente', category: 'Serviço', price: 24000 },
    ],
    EquipmentSheet: fichas,
    EquipmentEntry: [
      { id: id(740), equipment_type: 'Cabine de Pintura', component: 'Recuperação', question: 'Tipo de recuperação?', default_answer: 'Ciclônica', is_default: true, sort_order: 1 },
      { id: id(741), equipment_type: 'Estufa de Cura', component: 'Aquecimento', question: 'Fonte de calor?', default_answer: 'Gás natural', is_default: true, sort_order: 1 },
      { id: id(742), equipment_type: 'Túnel de Lavagem', component: 'Estágios', question: 'Quantos estágios?', default_answer: '5', is_default: true, sort_order: 1 },
    ],
    ProposalTemplate: [
      { id: id(760), name: 'Proposta padrão', body: '<h2>Escopo</h2><p>Conteúdo padrão da proposta.</p>', sort_order: 1 },
      { id: id(761), name: 'Escopo de montagem', body: '<h2>Montagem</h2><p>Condições de instalação em campo.</p>', sort_order: 2 },
    ],
    Company: empresas,
    Lead: [
      { id: id(780), name: 'Indústria Novo Horizonte', contact_name: 'Sérgio Braga', email: 'sergio@novohorizonte.com.br', phone: '(41) 99123-4567', status: 'novo', origin: 'inbound', city: 'Curitiba', state: 'PR' },
      { id: id(781), name: 'Estamparia Cruzeiro', contact_name: 'Lúcia Mendes', email: 'lucia@cruzeiro.ind.br', phone: '(11) 98877-1234', status: 'qualificado', origin: 'feira', city: 'São Paulo', state: 'SP' },
      { id: id(782), name: 'Serralheria Ouro Preto', contact_name: 'Wagner Dias', email: 'wagner@ouropreto.com.br', phone: '(31) 99456-7788', status: 'contatado', origin: 'site', city: 'Ouro Preto', state: 'MG' },
      { id: id(783), name: 'Perfilados do Sul', contact_name: 'Ana Beatriz Rosa', email: 'ana@perfiladosdosul.com.br', phone: '(51) 99321-8899', status: 'desqualificado', origin: 'outbound', city: 'Porto Alegre', state: 'RS' },
    ],
    AppUser: [
      { id: id(800), email: 'dev@local', display_name: 'Dev Local', group_id: id(3), group_name: 'Diretoria', is_admin: true, is_active: true, role: 'admin', position: 'Administrador' },
      ...OWNERS.map((n, i) => ({
        id: id(801 + i),
        email: `${n.toLowerCase().split(' ')[0]}@erzinger.com.br`,
        display_name: n,
        group_id: id(1), group_name: 'Comercial',
        is_admin: false, is_active: true, role: 'user', position: 'Comercial',
      })),
      { id: id(810), email: 'marcos@erzinger.com.br', display_name: 'Eng. Marcos Lima', group_id: id(2), group_name: 'Engenharia', is_admin: false, is_active: true, role: 'user', position: 'Engenharia de Aplicação' },
    ],
    Contact: contatos,
    Deal: [...negocios, ...negociosEa],
    EngProject: projetos,
    ProjectLine: linhas,
    ProjectEquipment: equipamentos,
    ProjectCost: [
      { id: id(900), deal_id: negocios[0].id, equipment_id: id(410), description: 'Cabine CP-2400', material_cost: 320000, labor_hours: 240 },
      { id: id(901), deal_id: negocios[0].id, equipment_id: id(411), description: 'Estufa EC-Tunnel', material_cost: 210000, labor_hours: 180 },
    ],
    ProjectInputData: [
      { id: id(910), deal_id: negocios[0].id, client_segment: 'Autopeças', part_type: 'Chapa estampada', plant_a: '48', plant_l: '120', plant_c: '18' },
    ],
    ProjectCostsMeta: [{ id: id(920), deal_id: negocios[0].id, proposal_code: 'PRO-0001', reajuste: 0, sucata: 0 }],
    ProjectRevision: [{ id: id(930), deal_id: negocios[0].id, code: 'R00', notes: 'Revisão inicial', created_date: iso(-30) }],
    Proposal: [{ id: id(940), deal_id: negocios[0].id, content: '<h2>Escopo</h2><p>Linha de pintura a pó completa.</p>', selected_keys: '[]' }],
    DealActivity: atividades,
    EaRequest: [
      { id: id(950), deal_id: negocios[1].id, kind: 'layout', lane: 'layout', status: 'aberto', requested_by: 'Marina Castro', notes: 'Precisa de layout preliminar', created_date: iso(-3) },
      { id: id(951), deal_id: negocios[9].id, kind: 'custos', lane: 'custos', status: 'aberto', requested_by: 'Juliana Alves', notes: 'Orçamento do power and free', created_date: iso(-1) },
    ],
    OpportunityComment: comentarios,
    OpportunityLog: logs,
    OpportunityResponsible: responsaveis,
    TimeEntry: apontamentos,
    ProjectTask: tarefas,
  };
}

/** Usuário devolvido por auth.me() nos modos local e autocontido. */
export const DEV_USER = {
  id: id(800),
  email: 'dev@local',
  full_name: 'Dev Local',
  display_name: 'Dev Local',
  role: 'admin',
  is_admin: true,
};
