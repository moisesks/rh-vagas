export type TurnoId = "1º turno" | "2º turno" | "Comercial";

export type Turno = { id: TurnoId; entrada: string; saida: string };

export type Escolaridade = "Fundamental" | "Médio" | "Técnico" | "Superior";

export type RequisitoId =
  | "ENSINO-MEDIO"
  | "TECNICO-ELETRO"
  | "NR-10"
  | "NR-11"
  | "NR-12"
  | "EMPILHADEIRA"
  | "CNH-B"
  | "LEITURA-DESENHO"
  | "CLP"
  | "DIAGRAMAS-ELETRICOS";

export type Requisito = {
  id: RequisitoId;
  nome: string;
  /** Requisito de escolaridade: atendido por esse nível ou superior. */
  escolaridadeMinima?: Escolaridade;
};

export type StatusVaga = "ABERTA" | "EM_SELECAO" | "FECHADA";

export type Vaga = {
  id: string;
  cargo: string;
  setor: string;
  status: StatusVaga;
  obrigatorios: RequisitoId[];
  desejaveis: RequisitoId[];
  experienciaDesejadaMeses: number;
  areasExperiencia: string[];
  turnoPrincipal: TurnoId;
  turnosAlternativos: TurnoId[];
  /** Data ISO (AAAA-MM-DD). */
  admissaoDesejada: string;
};

export type Experiencia = { cargo: string; area: string; empresa: string; meses: number };

export type Candidato = {
  id: string;
  nome: string;
  cidade: string;
  bairro: string;
  lat: number;
  lng: number;
  escolaridade: Escolaridade;
  /** Requisitos que o candidato já tem (cursos, habilitações, formações). */
  cursos: RequisitoId[];
  turnosDisponiveis: TurnoId[];
  experiencias: Experiencia[];
  /** IDs das Vagas em que o candidato se aplicou. */
  candidaturas: string[];
};

export type Parada = { id: string; nome: string; lat: number; lng: number };

/** Tipo de dia para os horários das linhas. Feriado usa os horários de domingo. */
export type DiaServico = "util" | "sabado" | "domingo";

export type HorariosDoDia = { ida: string[]; volta: string[] };

export type Linha = {
  id: string;
  nome: string;
  cor: string;
  /** Paradas no sentido da fábrica, com os minutos desde a partida na origem. */
  paradas: { parada: Parada; offset: number }[];
  /** Partidas da origem, no sentido da fábrica ("HH:MM"). */
  partidasIda: string[];
  /** Partidas da Parada da fábrica, no sentido de volta ("HH:MM"). */
  partidasVolta: string[];
  /** Horários de sábado e domingo/feriado; sem a chave, a linha não opera naquele dia. Dia útil usa os campos acima. */
  horariosFimDeSemana?: Partial<Record<Exclude<DiaServico, "util">, HorariosDoDia>>;
};

export type AreaTreinamento = "Segurança" | "Operação" | "Qualidade" | "Idiomas" | "Inclusão";

export type TreinamentoInterno = {
  id: string;
  nome: string;
  area: AreaTreinamento;
  /** Resumo do conteúdo, mostrado quando o treinamento não cobre nenhum Requisito de vaga. */
  descricao?: string;
  cobre: RequisitoId[];
  cargaHoras: number;
  /** Data ISO (AAAA-MM-DD) da próxima turma. */
  proximaTurma: string;
  vagasNaTurma: number;
  custo: 0;
};

export type CursoExterno = {
  nome: string;
  instituicao: string;
  cobre: RequisitoId[];
  cargaHoras: number;
  modalidade: "Presencial" | "Híbrido" | "EAD";
};
