// Check-lists da planilha "Informações Elementares do Projeto"

export const LAYOUT_CHECKLIST = [
  { code: "2.1", label: "Possui algum projeto referência para indicar?" },
  { code: "2.2", label: "Trata-se de uma ampliação de linha" },
  { code: "2.3", label: "O projeto deve ser preparado para futura ampliação?" },
  { code: "2.4", label: "Em caso de retrofitting, existe algum material que o cliente deseja aproveitar de sua linha atual? Especificar." },
  { code: "2.5", label: "Cliente disposto a realizar obra civil (fosso para spray/jato/tanque/etc.)" },
  { code: "2.6", label: "As chaminés serão fornecidas pela Erzinger? Especificar equipamentos" },
  { code: "2.7", label: "O cliente já possui tempos de secagem/cura/pol. específicos" },
  { code: "2.8", label: "Cliente possui especificação/escopo técnico para o projeto?" },
];

export const COST_CHECKLIST = [
  { code: "3.1", label: "Cliente informou tensão e frequência da rede? Especificar" },
  { code: "3.2", label: "Cliente possui caderno de encargos?" },
  { code: "3.3", label: "Cliente possui lista de itens homologados?" },
  { code: "3.4", label: "O projeto requer: laudos / ART / try-out na Erzinger / etc." },
  { code: "3.5", label: "O projeto requer: cálculo de VOC por diluição?" },
  { code: "3.6", label: "Possui boletim técnico dos produtos químicos (FISPQ)" },
  { code: "3.7", label: "Frete por conta do cliente?" },
  { code: "3.8", label: "Ajudantes por conta do cliente?" },
  { code: "3.9", label: "Utilidades por conta do cliente? (ex.: empilhadeira, plataforma elev.)" },
  { code: "3.10", label: "Deve ser considerado o desenvolvimento de gancheira e/ou spinners?" },
  { code: "3.11", label: "Deve ser considerado integração com supervisório do cliente?" },
  { code: "3.12", label: "Iluminância especificada pelo cliente?" },
];

export const parseJson = (raw) => {
  try { return JSON.parse(raw || "{}"); } catch { return {}; }
};

/** Cálculo de produção conforme a planilha */
export function productionInfo(d = {}) {
  const pitch = Number(d.rack_pitch) || 0;
  const speed = Number(d.process_max_speed) || 0;
  const pieces = Number(d.pieces_per_rack) || 0;
  const weight = Number(d.weight_per_piece) || 0;
  const hours = Number(d.hours_per_shift) || 0;
  const shifts = Number(d.shifts) || 0;
  const days = Number(d.days_per_month) || 0;
  const eff = (Number(d.efficiency) || 0) / 100;

  const cycle = speed ? pitch / speed : 0;
  const racksHour = cycle ? (60 / cycle) * eff : 0;
  const piecesHour = racksHour * pieces;
  const piecesDay = piecesHour * hours * shifts;
  const piecesMonth = piecesDay * days;

  return {
    cycle,
    racksHour,
    piecesHour,
    piecesDay,
    piecesMonth,
    kgHour: piecesHour * weight,
    kgDay: piecesDay * weight,
    kgMonth: piecesMonth * weight,
  };
}