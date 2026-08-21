// Catálogo e estrutura dos "Dados de Projeto" (baseado na planilha de Informações Elementares do Projeto)

export const INPUT_GROUPS = [
  {
    title: "2. Dados de entrada",
    fields: [
      {
        code: "2.1", label: "Envelope de trabalho", type: "number",
        subs: [
          { code: "2.1.1", label: "Altura (mm)", key: "envelope_a" },
          { code: "2.1.2", label: "Largura (mm)", key: "envelope_l" },
          { code: "2.1.3", label: "Comprimento (mm)", key: "envelope_c" },
        ],
      },
      {
        code: "2.2", label: "Túnel dos equipamentos", type: "number",
        subs: [
          { code: "2.2.1", label: "Altura (mm)", key: "tunnel_a" },
          { code: "2.2.2", label: "Largura (mm)", key: "tunnel_l" },
        ],
      },
      { code: "2.3", label: "Capacidade de carga do transportador (kg/m)", keys: ["conveyor_capacity"], type: "number" },
      {
        code: "2.4", label: "Velocidade (m/min)", type: "number",
        subs: [
          { code: "2.4.1", label: "Mínima", key: "speed_min" },
          { code: "2.4.2", label: "Média", key: "speed_avg" },
          { code: "2.4.3", label: "Máxima", key: "speed_max" },
        ],
      },
      {
        code: "2.5", label: "Carga (kg)", type: "number",
        subs: [
          { code: "2.5.1", label: "Mínima", key: "load_min" },
          { code: "2.5.2", label: "Média", key: "load_avg" },
          { code: "2.5.3", label: "Máxima", key: "load_max" },
        ],
      },
      { code: "2.6", label: "Material a ser processado", keys: ["material"], type: "select", options: ["Aço", "Aluminio", "Ferro Fundido", "Perfil de Aluminio", "Plástico", "Madeira"] },
      { code: "2.7", label: "Envelope de trabalho mais pesado (kg)", keys: ["heaviest_envelope"], type: "number" },
      { code: "2.8", label: "Maior espessura de chapa ou seção do fundido (mm)", keys: ["max_thickness"], type: "text" },
    ],
  },
];

export const EQUIPMENT_TYPES = [
  "CABINE CPPE",
  "CABINE CPPE AC",
  "CABINE CPPE AR",
  "CABINE CPCA",
  "CABINE CPVS",
  "CABINE CPVU",
  "CABINE DE JATEAMENTO",
  "CABINE DE LAVAÇÃO",
  "CABINE DE LIXAMENTO",
  "ESTUFA CONTÍNUA",
  "ESTUFA ESTACIONÁRIA",
  "LINHA DE TANQUES",
  "SALA CABINE CPPE",
  "SISTEMA MOVIMENTAÇÃO SOBRE TANQUES",
  "SISTEMA TRANSFERÊNCIA MOVIFLEX",
  "SPRAY",
  "TANQUE ESTUFA",
  "TRANSPORTADOR AÉREO",
  "TRANSPORTADOR DE PISO",
];

export const EQUIPMENT_MODELS = {
  "CABINE CPPE AC": ["AUTOMÁTICA - AÇO CARBONO - FIXA", "AUTOMÁTICA - AÇO CARBONO - ROLL ON/OFF", "AUTOMÁTICA - AÇO INOX - FIXA", "AUTOMÁTICA - AÇO INOX - ROLL ON/OFF"],
  "CABINE CPPE AR": ["AUTOMÁTICA - AÇO CARBONO - FIXA", "AUTOMÁTICA - AÇO CARBONO - ROLL ON/OFF", "AUTOMÁTICA - AÇO INOX - FIXA", "AUTOMÁTICA - AÇO INOX - ROLL ON/OFF"],
  "CABINE CPPE": ["15T", "15 T DUPLA", "22", "FLEX 2F"],
  "CABINE CPCA": ["11", "22", "30", "35", "40"],
  "CABINE CPVS": ["8", "11", "17", "26", "35"],
  "CABINE CPVU": ["CONTÍNUA", "ESTACIONÁRIA", "STOP AND GO"],
  "CABINE DE JATEAMENTO": ["AUTOMÁTICA", "MANUAL", "STOP AND GO"],
  "CABINE DE LAVAÇÃO": ["AUTOMÁTICA", "MANUAL", "STOP AND GO"],
  "CABINE DE LIXAMENTO": ["DOWN DRAFT", "SIDE DRAFT"],
  "ESTUFA CONTÍNUA": ["COM ESTEIRA", "GEMINADA", "IMPREGNAÇÃO", "POWER AND FREE", "TIPO A", "TIPO I"],
  "LINHA DE TANQUES": ["CONTÍNUA", "ESTACIONÁRIA"],
  "SISTEMA MOVIMENTAÇÃO SOBRE TANQUES": ["CARRO TRANSFER", "TALHA ELÉTRICA"],
  "SPRAY": ["01 ESTÁGIO - CONTÍNUO", "02 ESTÁGIOS - CONTÍNUO", "03 ESTÁGIOS - CONTÍNUO", "04 ESTÁGIOS - CONTÍNUO", "05 ESTÁGIOS - CONTÍNUO"],
  "TANQUE ESTUFA": ["CURA", "SECAGEM"],
  "TRANSPORTADOR AÉREO": ["SLOT DOWN", "SLOT UP", "MANUAL", "POWER AND FREE", "VIGA I AUTOMÁTICO"],
  "TRANSPORTADOR DE PISO": ["AUTOMÁTICO", "CORRENTE", "CT-180", "MANUAL", "POWER AND FREE"],
};

// Componentes / perguntas por equipamento — RESP: E.V (Comercial) ou E.A (Engenharia)
export const GENERIC = [
  { component: "APLICAÇÃO", question: "Qual a aplicação do equipamento?", resp: "E.V" },
  { component: "CONJUNTO CORPO", question: "Material? Fixa ou roll on/off?", resp: "E.V" },
  { component: "ESPECIFICAÇÕES / ACESSÓRIOS", question: "Será fornecido algum acessório extra?", resp: "E.V" },
  { component: "MODELO", question: "Configuração / modelo definido?", resp: "E.A" },
];

export const EQUIPMENT_COMPONENTS = {
  "CABINE CPPE AC": [
    { component: "APLICAÇÃO", question: "Manual / automática / robô?", resp: "E.V" },
    { component: "CONJUNTO CORPO", question: "Material? Fixa ou roll on/off?", resp: "E.V" },
    { component: "CAIXA PÓ", question: "Quantidade de caixas totais?", resp: "E.V" },
    { component: "CENTRAL PÓ", question: "Será fornecido? ERZ ou Wagner?", resp: "E.V" },
    { component: "EQUIPAMENTOS PINTURA", question: "Marcas pistolas? Ektra ou Wagner?", resp: "E.V" },
    { component: "OPERADORES", question: "Quantos operadores?", resp: "E.V" },
    { component: "GATILHAMENTO", question: "High, gap ou deep control?", resp: "E.V" },
    { component: "ESPECIFICAÇÕES / ACESSÓRIOS", question: "Será fornecido algum acessório extra?", resp: "E.V" },
    { component: "MODELO", question: "Coletor / ciclone", resp: "E.A" },
    { component: "CONJUNTO RECIPROCADOR", question: "Short ou long stroke?", resp: "E.A" },
    { component: "CAPACIDADE CAIXA PÓ", question: "Capacidade definida?", resp: "E.A" },
    { component: "QUANTIDADE DE PISTOLAS AUTOMÁTICAS", question: "Quantidade?", resp: "E.A" },
  ],
  "CABINE CPCA": [
    { component: "CONJUNTO CORPO", question: "Material?", resp: "E.V" },
    { component: "CONJUNTO ANTEPAROS", question: "Material?", resp: "E.V" },
    { component: "INSUFLAMENTO", question: "Padrão ERZ?", resp: "E.V" },
    { component: "CONJUNTO EXTRATOR BORRA", question: "Será fornecido?", resp: "E.V" },
    { component: "CONJUNTO PLATAFORMA P/ MANUTENÇÃO", question: "Escada marinheiro, acessos?", resp: "E.V" },
  ],
  "ESTUFA CONTÍNUA": [
    { component: "FINALIDADE", question: "Secagem / cura / polimerização?", resp: "E.V" },
    { component: "CONJ. PAINÉIS", question: "Espessura 100 mm ou 150 mm?", resp: "E.V" },
    { component: "ESPECIFICAÇÕES / ACESSÓRIOS", question: "Será fornecido algum acessório extra?", resp: "E.V" },
    { component: "GERADOR DE CALOR", question: "Potência e qtd de geradores?", resp: "E.A" },
    { component: "TROCADOR DE CALOR", question: "Potência e qtd de trocadores?", resp: "E.A" },
    { component: "VENTILADOR CORTINA DE AR", question: "Potência e qtd de ventiladores?", resp: "E.A" },
    { component: "QUEIMADOR", question: "Potência e qtd de queimadores?", resp: "E.A" },
  ],
  "TRANSPORTADOR AÉREO": [
    { component: "SISTEMA GIRO", question: "Necessita sistema de giro?", resp: "E.V" },
    { component: "CONJ. BARRA DE CARGA", question: "Necessita barra de carga? Qtd?", resp: "E.V" },
    { component: "LIFT STATION (P/ P&F SOMENTE)", question: "Necessita carregamento por lift? Qtd?", resp: "E.V" },
    { component: "ESPECIFICAÇÕES / ACESSÓRIOS", question: "Será fornecido algum acessório extra?", resp: "E.V" },
  ],
};

export const componentsFor = (type) => EQUIPMENT_COMPONENTS[type] || GENERIC;

export const parseSpecs = (raw) => {
  try { return JSON.parse(raw || "{}"); } catch { return {}; }
};

/** % de preenchimento do checklist de dados de entrada */
export function inputProgress(data) {
  const keys = INPUT_GROUPS.flatMap((g) =>
    g.fields.flatMap((f) => (f.subs ? f.subs.map((s) => s.key) : f.keys))
  );
  const filled = keys.filter((k) => data?.[k] !== undefined && data?.[k] !== null && data?.[k] !== "").length;
  return Math.round((filled / keys.length) * 100);
}