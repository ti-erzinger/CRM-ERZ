// Tipos de linha disponíveis para os Dados de Projeto
export const LINE_TYPES = [
  "Linha de Pré-Tratamento por Imersão",
  "Linha de Pré-Tratamento por Imersão + Pintura E-coat",
  "Linha Contínua de Pintura a Pó com Pré-Tratamento por Spray",
  "Linha Contínua de Pintura a Líquida com Pré-Tratamento por Spray",
  "Linha Manual de Pintura a Pó",
  "Linha Manual de Pintura a Líquida",
  "Equipamentos Estacionários",
  "Equipamentos Especiais",
  "Retrofitting de Equipamentos ERZ",
  "Retrofitting de Equipamentos Concorrente",
  "Automação e Serviços",
];

/** Nome padrão sequencial: "Linha 01" */
export const defaultLineName = (count) => `Linha ${String(count + 1).padStart(2, "0")}`;