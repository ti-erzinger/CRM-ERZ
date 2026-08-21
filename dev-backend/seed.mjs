/**
 * Dados de demonstração para o backend local.
 *
 * Não são dados reais da Erzinger — servem para o app abrir populado e permitir
 * mexer na interface sem depender do backend hospedado. Os valores de `stage`,
 * `status` e afins usam as chaves reais de src/lib/constants.js, senão a UI
 * não conseguiria renderizar os cards.
 */

const id = (n) => String(n).padStart(24, '0');

const DAY = 86400000;
const iso = (offsetDays) => new Date(Date.now() + offsetDays * DAY).toISOString();
const date = (offsetDays) => iso(offsetDays).slice(0, 10);

export function buildSeed() {
  const grupo = { id: id(1), name: 'Comercial', permissions: ['crm', 'engenharia'], color: '#006341' };
  const grupoEng = { id: id(2), name: 'Engenharia', permissions: ['engenharia'], color: '#0ea5e9' };

  // O nome importa: useFunnel.jsx procura especificamente "Funil de Vendas"
  // antes de cair no primeiro da lista. E o KanbanBoard casa a coluna com o
  // negócio por `stage.key || stage.label` contra `deal.stage`, então as chaves
  // aqui precisam ser as mesmas de DEAL_STAGES em src/lib/constants.js.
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

  const empresas = [
    { id: id(20), name: 'Metalúrgica Aurora S.A.', cnpj: '12.345.678/0001-90', category: 'cliente', origin: 'indicacao', city: 'Joinville', state: 'SC', segment: 'Autopeças', phone: '(47) 3555-1000', email: 'contato@aurora.com.br' },
    { id: id(21), name: 'Fundição Bandeirante Ltda', cnpj: '98.765.432/0001-10', category: 'cliente', origin: 'inbound', city: 'Sorocaba', state: 'SP', segment: 'Fundição', phone: '(15) 3222-4400', email: 'comercial@bandeirante.ind.br' },
    { id: id(22), name: 'Componentes Vale Verde', cnpj: '45.111.222/0001-33', category: 'prospect', origin: 'feira', city: 'Caxias do Sul', state: 'RS', segment: 'Linha branca', phone: '(54) 3901-7788', email: 'compras@valeverde.com.br' },
  ];

  const contatos = [
    { id: id(30), name: 'Helena Duarte', company_id: id(20), company_name: empresas[0].name, position: 'Gerente de Engenharia', email: 'helena.duarte@aurora.com.br', phone: '(47) 99811-2020' },
    { id: id(31), name: 'Ricardo Salles', company_id: id(21), company_name: empresas[1].name, position: 'Diretor Industrial', email: 'ricardo.salles@bandeirante.ind.br', phone: '(15) 99700-3131' },
    { id: id(32), name: 'Tatiana Moura', company_id: id(22), company_name: empresas[2].name, position: 'Compras', email: 'tatiana@valeverde.com.br', phone: '(54) 99655-4242' },
  ];

  const negocios = [
    {
      id: id(40), code: 'NEG-0001', title: 'Linha de pintura a pó — planta 2',
      company_id: id(20), company_name: empresas[0].name,
      contact_id: id(30), contact_name: contatos[0].name,
      funnel_id: id(10), stage: 'preparacao_proposta', value: 1850000,
      owner_name: 'Gabriel Erzinger', solution: 'Pintura a Pó',
      expected_close_date: date(21), stars: 4,
      created_date: iso(-40), updated_date: iso(-2),
    },
    {
      id: id(41), code: 'NEG-0002', title: 'Retrofit de transportador aéreo',
      company_id: id(21), company_name: empresas[1].name,
      contact_id: id(31), contact_name: contatos[1].name,
      funnel_id: id(10), stage: 'viabilidade_tecnica', value: 640000,
      owner_name: 'Gabriel Erzinger', solution: 'Movimentação',
      expected_close_date: date(45), stars: 3,
      created_date: iso(-18), updated_date: iso(-1),
    },
    {
      id: id(42), code: 'NEG-0003', title: 'Cabine de pintura líquida',
      company_id: id(22), company_name: empresas[2].name,
      contact_id: id(32), contact_name: contatos[2].name,
      funnel_id: id(10), stage: 'negociacao_final', value: 320000,
      owner_name: 'Equipe Comercial', solution: 'Pintura Líquida',
      expected_close_date: date(7), stars: 5,
      created_date: iso(-60), updated_date: iso(-5),
    },
    {
      id: id(43), code: 'NEG-0004', title: 'Túnel de tratamento de superfície',
      company_id: id(20), company_name: empresas[0].name,
      funnel_id: id(10), stage: 'venda', value: 2400000,
      owner_name: 'Gabriel Erzinger', solution: 'Tratamento de Superfície',
      expected_close_date: date(-10), stars: 5,
      win_reason: 'Melhor prazo de entrega',
      created_date: iso(-120), updated_date: iso(-10),
    },
    {
      id: id(44), code: 'NEG-0005', title: 'Estufa de cura contínua',
      company_id: id(21), company_name: empresas[1].name,
      funnel_id: id(10), stage: 'perdido', value: 410000,
      owner_name: 'Equipe Comercial', solution: 'Cura',
      expected_close_date: date(-30), stars: 2,
      loss_reason: 'Preço acima do orçamento do cliente',
      created_date: iso(-150), updated_date: iso(-25),
    },
    {
      id: id(45), code: 'NEG-0006', title: 'Automação de célula de carga',
      company_id: id(22), company_name: empresas[2].name,
      funnel_id: id(10), stage: 'leads', value: 180000,
      owner_name: 'Equipe Comercial', solution: 'Automação',
      expected_close_date: date(60), stars: 2,
      created_date: iso(-4), updated_date: iso(-4),
    },
  ];

  const projetos = [
    { id: id(50), name: 'Linha de pintura a pó — planta 2', code: 'ENG-0001', company_id: id(20), company_name: empresas[0].name, deal_id: id(40), status: 'dimensionamento', responsible_name: 'Eng. Marcos Lima', start_date: date(-25), due_date: date(30) },
    { id: id(51), name: 'Retrofit de transportador aéreo', code: 'ENG-0002', company_id: id(21), company_name: empresas[1].name, deal_id: id(41), status: 'layout', responsible_name: 'Eng. Paula Reis', start_date: date(-10), due_date: date(40) },
  ];

  const tarefas = [
    { id: id(60), project_id: id(50), title: 'Levantamento de layout na planta', status: 'concluido', priority: 'alta', assignee_name: 'Eng. Marcos Lima', due_date: date(-5) },
    { id: id(61), project_id: id(50), title: 'Dimensionar estufa de cura', status: 'em_andamento', priority: 'alta', assignee_name: 'Eng. Marcos Lima', due_date: date(6) },
    { id: id(62), project_id: id(50), title: 'Orçar transportador', status: 'nao_iniciado', priority: 'media', assignee_name: 'Eng. Paula Reis', due_date: date(14) },
    { id: id(63), project_id: id(51), title: 'Medir vão livre do galpão', status: 'em_andamento', priority: 'baixa', assignee_name: 'Eng. Paula Reis', due_date: date(9) },
  ];

  const atividades = [
    { id: id(70), deal_id: id(40), type: 'ligacao', title: 'Ligação de follow-up', notes: 'Cliente pediu revisão do escopo de cura.', done: true, due_date: date(-3), owner_name: 'Gabriel Erzinger' },
    { id: id(71), deal_id: id(40), type: 'reuniao', title: 'Apresentação da proposta', notes: 'Agendada na planta, com o time de engenharia.', done: false, due_date: date(4), owner_name: 'Gabriel Erzinger' },
    { id: id(72), deal_id: id(42), type: 'email', title: 'Enviar condições comerciais', done: false, due_date: date(1), owner_name: 'Equipe Comercial' },
    { id: id(73), deal_id: id(41), type: 'visita', title: 'Visita técnica', done: false, due_date: date(-1), owner_name: 'Equipe Comercial' },
  ];

  const linhas = [
    { id: id(80), deal_id: id(40), name: 'Linha 1 — Pintura a pó', line_type: 'pintura_po', throughput: '120 peças/h', created_date: iso(-30) },
    { id: id(81), deal_id: id(40), name: 'Linha 2 — Pré-tratamento', line_type: 'pre_tratamento', throughput: '120 peças/h', created_date: iso(-30) },
  ];

  const equipamentos = [
    { id: id(90), deal_id: id(40), line_id: id(80), equipment_type: 'Cabine de Pintura', model: 'CP-2400', quantity: 1, specs: '{}' },
    { id: id(91), deal_id: id(40), line_id: id(80), equipment_type: 'Estufa de Cura', model: 'EC-Tunnel', quantity: 1, specs: '{}' },
    { id: id(92), deal_id: id(40), line_id: id(81), equipment_type: 'Túnel de Lavagem', model: 'TL-5E', quantity: 1, specs: '{}' },
  ];

  const fichas = [
    { id: id(100), name: 'Cabine de Pintura', models: '["CP-1800","CP-2400"]', proposal_description: 'Cabine de aplicação de pó com recuperação ciclônica.', sort_order: 1 },
    { id: id(101), name: 'Estufa de Cura', models: '["EC-Tunnel","EC-Batch"]', proposal_description: 'Estufa de cura com circulação forçada de ar.', sort_order: 2 },
    { id: id(102), name: 'Túnel de Lavagem', models: '["TL-3E","TL-5E"]', proposal_description: 'Túnel de pré-tratamento por aspersão, múltiplos estágios.', sort_order: 3 },
  ];

  const lookups = [
    { id: id(110), type: 'solution', label: 'Pintura a Pó', color: '#006341' },
    { id: id(111), type: 'solution', label: 'Pintura Líquida', color: '#00c389' },
    { id: id(112), type: 'solution', label: 'Tratamento de Superfície', color: '#0ea5e9' },
    { id: id(113), type: 'loss_reason', label: 'Preço acima do orçamento do cliente', color: '#f43f5e' },
    { id: id(114), type: 'win_reason', label: 'Melhor prazo de entrega', color: '#10b981' },
  ];

  const produtos = [
    { id: id(120), name: 'Cabine de pintura a pó', description: 'Equipamento principal de aplicação', category: 'Equipamento', price: 480000 },
    { id: id(121), name: 'Projeto executivo', description: 'Engenharia de detalhamento', category: 'Serviço', price: 85000 },
    { id: id(122), name: 'Montagem e comissionamento', description: 'Instalação em campo', category: 'Serviço', price: 190000 },
  ];

  const apontamentos = [
    { id: id(130), deal_id: id(40), user_name: 'Eng. Marcos Lima', entry_date: date(-2), activity: 'dimensionamento', hours: 6.5, notes: 'Cálculo térmico da estufa' },
    { id: id(131), deal_id: id(40), user_name: 'Eng. Marcos Lima', entry_date: date(-1), activity: 'layout', hours: 8, notes: 'Ajuste de layout planta 2' },
    { id: id(132), deal_id: id(41), user_name: 'Eng. Paula Reis', entry_date: date(-1), activity: 'layout', hours: 4, notes: 'Levantamento em campo' },
  ];

  return {
    AccountInfo: [{ id: id(140), company_name: 'Erzinger', cnpj: '80.986.581/0001-11', address: 'Joinville — SC', version: '1.0.0' }],
    UserGroup: [grupo, grupoEng],
    Funnel: [funnel],
    LookupItem: lookups,
    ProductService: produtos,
    EquipmentSheet: fichas,
    EquipmentEntry: [
      { id: id(150), equipment_type: 'Cabine de Pintura', component: 'Recuperação', question: 'Tipo de recuperação?', default_answer: 'Ciclônica', is_default: true, sort_order: 1 },
      { id: id(151), equipment_type: 'Estufa de Cura', component: 'Aquecimento', question: 'Fonte de calor?', default_answer: 'Gás natural', is_default: true, sort_order: 1 },
    ],
    ProposalTemplate: [
      { id: id(160), name: 'Proposta padrão', body: '<h2>Escopo</h2><p>Conteúdo padrão da proposta.</p>', sort_order: 1 },
    ],
    Company: empresas,
    Lead: [
      { id: id(170), name: 'Indústria Novo Horizonte', contact_name: 'Sérgio Braga', email: 'sergio@novohorizonte.com.br', phone: '(41) 99123-4567', status: 'novo', origin: 'inbound', city: 'Curitiba', state: 'PR' },
      { id: id(171), name: 'Estamparia Cruzeiro', contact_name: 'Lúcia Mendes', email: 'lucia@cruzeiro.ind.br', phone: '(11) 98877-1234', status: 'qualificado', origin: 'feira', city: 'São Paulo', state: 'SP' },
    ],
    AppUser: [
      { id: id(180), email: 'dev@local', display_name: 'Dev Local', group_id: id(1), group_name: grupo.name, is_admin: true, is_active: true, role: 'admin', position: 'Administrador' },
      { id: id(181), email: 'marcos@erzinger.com.br', display_name: 'Eng. Marcos Lima', group_id: id(2), group_name: grupoEng.name, is_admin: false, is_active: true, role: 'user', position: 'Engenharia de Aplicação' },
    ],
    Contact: contatos,
    Deal: negocios,
    EngProject: projetos,
    ProjectLine: linhas,
    ProjectEquipment: equipamentos,
    ProjectCost: [
      { id: id(190), deal_id: id(40), equipment_id: id(90), description: 'Cabine CP-2400', material_cost: 320000, labor_hours: 240 },
      { id: id(191), deal_id: id(40), equipment_id: id(91), description: 'Estufa EC-Tunnel', material_cost: 210000, labor_hours: 180 },
    ],
    ProjectInputData: [{ id: id(200), deal_id: id(40), client_segment: 'Autopeças', part_type: 'Chapa estampada', plant_a: '48', plant_l: '120', plant_c: '18' }],
    ProjectCostsMeta: [{ id: id(210), deal_id: id(40), proposal_code: 'PRO-0001', reajuste: 0, sucata: 0 }],
    ProjectRevision: [{ id: id(220), deal_id: id(40), code: 'R00', notes: 'Revisão inicial', created_date: iso(-30) }],
    Proposal: [{ id: id(230), deal_id: id(40), content: '<h2>Escopo</h2><p>Linha de pintura a pó completa.</p>', selected_keys: '[]' }],
    DealActivity: atividades,
    EaRequest: [
      { id: id(240), deal_id: id(41), kind: 'layout', lane: 'layout', status: 'aberto', requested_by: 'Gabriel Erzinger', notes: 'Precisa de layout preliminar', created_date: iso(-3) },
    ],
    OpportunityComment: [
      { id: id(250), deal_id: id(40), author: 'Gabriel Erzinger', text: 'Cliente sinalizou urgência para o Q3.', created_date: iso(-6) },
    ],
    OpportunityLog: [
      { id: id(260), deal_id: id(40), message: 'Etapa alterada para Preparação de Proposta', created_date: iso(-8) },
    ],
    OpportunityResponsible: [
      { id: id(270), deal_id: id(40), user_name: 'Gabriel Erzinger', role: 'comercial' },
    ],
    TimeEntry: apontamentos,
    ProjectTask: tarefas,
  };
}

/** Usuário devolvido por /entities/User/me no modo local. */
export const DEV_USER = {
  id: id(180),
  email: 'dev@local',
  full_name: 'Dev Local',
  display_name: 'Dev Local',
  role: 'admin',
  is_admin: true,
};
