/**
 * Ordem de dependência das entidades do Erzinger Flow.
 *
 * Derivado dos schemas em base44/entities/ inspecionando os campos `*_id`.
 * Cada nível só pode ser importado depois que todos os anteriores existirem.
 *
 * ATENÇÃO — ciclo real no modelo: Deal.project_id -> EngProject e
 * EngProject.deal_id -> Deal referenciam-se mutuamente. Não existe ordem
 * topológica válida. O import quebra o ciclo em duas fases: cria Deal sem
 * `project_id`, cria EngProject (que já resolve `deal_id`), e depois faz um
 * update em Deal preenchendo `project_id`. Ver DEFERRED_FIELDS.
 */

/** Ordem de criação. Entidades no mesmo nível são independentes entre si. */
export const IMPORT_ORDER = [
  // Nível 1 — sem nenhuma referência
  'AccountInfo',
  'UserGroup',
  'Funnel',
  'LookupItem',
  'ProductService',
  'EquipmentSheet',
  'EquipmentEntry',
  'ProposalTemplate',
  // Nível 2
  'Company',
  'Lead',
  // Nível 3
  'AppUser', // -> UserGroup
  'Contact', // -> Company
  // Nível 4 — Deal entra sem project_id (ver DEFERRED_FIELDS)
  'Deal', // -> Company, Contact, Funnel, Lead
  // Nível 5 — fecha o ciclo
  'EngProject', // -> Company, Deal
  // Nível 6
  'ProjectLine', // -> Deal
  // Nível 7
  'ProjectEquipment', // -> Deal, ProjectLine
  // Nível 8
  'ProjectCost', // -> Deal, ProjectEquipment
  // Nível 9 — dependem apenas de Deal / EngProject
  'ProjectInputData',
  'ProjectCostsMeta',
  'ProjectRevision',
  'Proposal',
  'DealActivity',
  'EaRequest',
  'OpportunityComment',
  'OpportunityLog',
  'OpportunityResponsible',
  'TimeEntry',
  'ProjectTask', // -> EngProject
];

/**
 * Mapa campo -> entidade referenciada, por entidade.
 * Usado para reescrever ids antigos para os novos gerados no destino.
 */
export const REFERENCES = {
  AppUser: { group_id: 'UserGroup' },
  Contact: { company_id: 'Company' },
  Deal: {
    company_id: 'Company',
    contact_id: 'Contact',
    funnel_id: 'Funnel',
    lead_id: 'Lead',
    project_id: 'EngProject',
  },
  EngProject: { company_id: 'Company', deal_id: 'Deal' },
  ProjectLine: { deal_id: 'Deal' },
  ProjectEquipment: { deal_id: 'Deal', line_id: 'ProjectLine' },
  ProjectCost: { deal_id: 'Deal', equipment_id: 'ProjectEquipment' },
  ProjectInputData: { deal_id: 'Deal' },
  ProjectCostsMeta: { deal_id: 'Deal' },
  ProjectRevision: { deal_id: 'Deal' },
  Proposal: { deal_id: 'Deal' },
  DealActivity: { deal_id: 'Deal' },
  EaRequest: { deal_id: 'Deal' },
  OpportunityComment: { deal_id: 'Deal' },
  OpportunityLog: { deal_id: 'Deal' },
  OpportunityResponsible: { deal_id: 'Deal' },
  TimeEntry: { deal_id: 'Deal' },
  ProjectTask: { project_id: 'EngProject' },
};

/**
 * Campos removidos na criação e preenchidos num segundo passe, para quebrar
 * ciclos. Formato: { Entidade: [campos] }.
 */
export const DEFERRED_FIELDS = {
  Deal: ['project_id'],
};

/**
 * Campos gerados pela plataforma. Nunca são enviados na criação.
 * `user_id` em AppUser aponta para a conta de autenticação do Base44, que não
 * é importável — o vínculo se refaz quando a pessoa aceita o convite.
 */
export const STRIPPED_FIELDS = [
  'id',
  'created_date',
  'updated_date',
  'created_by',
  'updated_by',
  'created_by_id',
  'is_sample',
];

/** Entidades geridas pela plataforma — exportadas para conferência, não reimportadas. */
export const READ_ONLY_ENTITIES = ['User'];

/** Todas as entidades do app, incluindo as read-only. */
export const ALL_ENTITIES = [...IMPORT_ORDER, ...READ_ONLY_ENTITIES];
